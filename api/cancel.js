import { Redis } from '@upstash/redis';
import { Client } from '@upstash/qstash';

// Initialize Redis client
const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
});

// Initialize QStash client
const qstash = new Client({
  token: process.env.QSTASH_TOKEN,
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

    // Get QStash message ID for cancellation
    const qstashMessageId = await redis.get(`qstash:${sessionId}`);
    
    let qstashCancelled = false;
    
    // Try to cancel QStash message if it exists
    if (qstashMessageId) {
      try {
        await qstash.messages.delete(qstashMessageId);
        qstashCancelled = true;
        console.log(`QStash message cancelled: ${qstashMessageId}`);
      } catch (qstashError) {
        console.warn(`Failed to cancel QStash message ${qstashMessageId}:`, qstashError.message);
        // Continue with cleanup even if QStash cancellation fails
      }
    }

    // Remove timer data from Redis
    await redis.del(`timer:${sessionId}`);
    await redis.del(`qstash:${sessionId}`);

    console.log(`Timer cancelled: ${sessionId}`);

    res.status(200).json({ 
      success: true, 
      sessionId,
      qstashCancelled,
      qstashMessageId: qstashMessageId || null,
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