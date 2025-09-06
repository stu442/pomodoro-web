import { Redis } from '@upstash/redis';
import webpush from 'web-push';

// Initialize Redis client
const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
});

// Set VAPID details
webpush.setVapidDetails(
  process.env.VAPID_SUBJECT,
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  try {
    const currentTime = Date.now();
    const activeTimersKey = 'active_timers';
    const activeTimers = await redis.get(activeTimersKey) || [];
    
    let completedTimers = [];
    let remainingTimers = [];
    let notificationsSent = 0;
    let errors = [];

    console.log(`Checking ${activeTimers.length} active timers...`);

    // Check each active timer
    for (const sessionId of activeTimers) {
      try {
        const timerData = await redis.get(`timer:${sessionId}`);
        
        if (!timerData) {
          // Timer data not found, remove from active list
          console.log(`Timer ${sessionId} not found, removing...`);
          continue;
        }

        if (currentTime >= timerData.endTime) {
          // Timer completed, send notification
          const payload = JSON.stringify({
            title: timerData.sessionType === 'work' 
              ? '🍅 Work session completed!' 
              : '☕ Break time is over!',
            body: timerData.sessionType === 'work'
              ? 'Great job! Time for a break.'
              : 'Ready to get back to work?',
            icon: '/favicon/android-icon-192x192.png',
            badge: '/favicon/favicon-96x96.png',
            data: {
              sessionType: timerData.sessionType,
              completedAt: currentTime
            },
            actions: [
              {
                action: 'start_break',
                title: timerData.sessionType === 'work' ? 'Start Break' : 'Start Work'
              },
              {
                action: 'dismiss',
                title: 'Dismiss'
              }
            ]
          });

          await webpush.sendNotification(timerData.subscription, payload);
          notificationsSent++;
          completedTimers.push(sessionId);
          
          console.log(`Notification sent for ${sessionId} (${timerData.sessionType})`);
          
          // Delete completed timer data
          await redis.del(`timer:${sessionId}`);
          
        } else {
          // Timer still active
          remainingTimers.push(sessionId);
        }
        
      } catch (error) {
        console.error(`Error processing timer ${sessionId}:`, error);
        errors.push({ sessionId, error: error.message });
        
        // Remove problematic timer from active list
        if (error.statusCode === 410) {
          // Subscription is no longer valid
          console.log(`Subscription expired for ${sessionId}, cleaning up...`);
          await redis.del(`timer:${sessionId}`);
        } else {
          // Keep timer active for retry
          remainingTimers.push(sessionId);
        }
      }
    }

    // Update active timers list
    await redis.set(activeTimersKey, remainingTimers);

    const response = {
      success: true,
      checked: activeTimers.length,
      completed: completedTimers.length,
      remaining: remainingTimers.length,
      notifications_sent: notificationsSent,
      errors: errors.length,
      timestamp: new Date().toISOString()
    };

    console.log('Push job completed:', response);
    res.status(200).json(response);

  } catch (error) {
    console.error('Push job error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to process push notifications',
      details: error.message,
      timestamp: new Date().toISOString()
    });
  }
}