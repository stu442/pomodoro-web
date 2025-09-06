import { Redis } from '@upstash/redis';

// Initialize Redis client
const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
});

export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST' && req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({ 
        error: 'Missing required field: sessionId' 
      });
    }

    // Check if timer exists
    const timerData = await redis.get(`timer:${sessionId}`);
    
    if (!timerData) {
      return res.status(404).json({ 
        error: 'Timer not found',
        sessionId
      });
    }

    // Remove timer data
    await redis.del(`timer:${sessionId}`);
    
    // Remove from active timers list
    const activeTimersKey = 'active_timers';
    const activeTimers = await redis.get(activeTimersKey) || [];
    const updatedActiveTimers = activeTimers.filter(id => id !== sessionId);
    await redis.set(activeTimersKey, updatedActiveTimers);

    console.log(`Timer cancelled: ${sessionId}`);

    res.status(200).json({ 
      success: true, 
      sessionId,
      message: 'Timer cancelled successfully'
    });

  } catch (error) {
    console.error('Cancel error:', error);
    res.status(500).json({ 
      error: 'Failed to cancel timer',
      details: error.message
    });
  }
}