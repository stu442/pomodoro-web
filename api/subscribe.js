import { Redis } from '@upstash/redis';
import { v4 as uuidv4 } from 'uuid';

// Initialize Redis client
const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
});

export default async function handler(req, res) {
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
    const { subscription, sessionType, durationMinutes } = req.body;

    if (!subscription || !sessionType || !durationMinutes) {
      return res.status(400).json({ 
        error: 'Missing required fields: subscription, sessionType, durationMinutes' 
      });
    }

    // Generate unique session ID
    const sessionId = uuidv4();
    
    // Calculate end time
    const endTime = Date.now() + (durationMinutes * 60 * 1000);

    // Store timer data in KV
    const timerData = {
      subscription,
      sessionType,
      endTime,
      userId: subscription.endpoint, // Use endpoint as unique user identifier
      createdAt: Date.now()
    };

    await redis.set(`timer:${sessionId}`, timerData);
    
    // Also store in active timers list for easy cleanup
    const activeTimersKey = 'active_timers';
    const activeTimers = await redis.get(activeTimersKey) || [];
    activeTimers.push(sessionId);
    await redis.set(activeTimersKey, activeTimers);

    console.log(`Timer scheduled: ${sessionId}, ends at: ${new Date(endTime)}`);

    res.status(200).json({ 
      success: true, 
      sessionId,
      message: 'Timer scheduled successfully'
    });

  } catch (error) {
    console.error('Subscribe error:', error);
    res.status(500).json({ 
      error: 'Failed to schedule timer',
      details: error.message
    });
  }
}