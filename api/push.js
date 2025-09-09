import { Redis } from '@upstash/redis';
import { verifySignatureAppRouter } from '@upstash/qstash/nextjs';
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

// Wrapper function to handle QStash signature verification
async function handleQStashWebhook(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Extract sessionId from QStash webhook payload
    const { sessionId } = req.body;
    
    if (!sessionId) {
      return res.status(400).json({ error: 'Missing sessionId in webhook payload' });
    }

    console.log(`Processing QStash webhook for session: ${sessionId}`);

    // Get timer data from Redis
    const timerData = await redis.get(`timer:${sessionId}`);
    
    if (!timerData) {
      console.log(`Timer ${sessionId} not found in Redis`);
      return res.status(404).json({ error: 'Timer not found' });
    }

    // Send push notification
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
        completedAt: Date.now()
      },
      actions: [
        {
          action: timerData.sessionType === 'work' ? 'start_break' : 'start_work',
          title: timerData.sessionType === 'work' ? 'Start Break' : 'Start Work'
        },
        {
          action: 'dismiss',
          title: 'Dismiss'
        }
      ]
    });

    await webpush.sendNotification(timerData.subscription, payload);
    
    console.log(`Push notification sent for ${sessionId} (${timerData.sessionType})`);
    
    // Cleanup: Delete completed timer data from Redis
    await redis.del(`timer:${sessionId}`);
    await redis.del(`qstash:${sessionId}`);

    const response = {
      success: true,
      sessionId,
      sessionType: timerData.sessionType,
      message: 'Push notification sent successfully',
      timestamp: new Date().toISOString()
    };

    console.log('QStash webhook processed:', response);
    res.status(200).json(response);

  } catch (error) {
    console.error('QStash webhook error:', error);
    
    // Handle specific push notification errors
    if (error?.statusCode === 410 && req?.body?.sessionId) {
      console.log(`Subscription expired for session ${req.body.sessionId}, cleaning up...`);
      try {
        await redis.del(`timer:${req.body.sessionId}`);
        await redis.del(`qstash:${req.body.sessionId}`);
      } catch (e) {
        console.warn('Cleanup after 410 failed:', e);
      }
    }
    
    res.status(500).json({ 
      success: false,
      error: 'Failed to process QStash webhook',
      details: error.message,
      timestamp: new Date().toISOString()
    });
  }
}

// Main handler - verify QStash signature when possible
export default async function handler(req, res) {
  // For development and testing, bypass signature verification
  if (process.env.NODE_ENV === 'development' || !process.env.QSTASH_CURRENT_SIGNING_KEY) {
    return handleQStashWebhook(req, res);
  }
  
  // For production, verify QStash signature
  try {
    return await verifySignatureAppRouter(handleQStashWebhook)(req, res);
  } catch (error) {
    console.error('QStash signature verification failed:', error);
    return res.status(401).json({ error: 'Invalid signature' });
  }
}