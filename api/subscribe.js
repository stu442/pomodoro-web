import { Redis } from '@upstash/redis';
import { Client } from '@upstash/qstash';
import { v4 as uuidv4 } from 'uuid';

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

    // Store timer data in Redis (for webhook access)
    const timerData = {
      subscription,
      sessionType,
      endTime,
      userId: subscription.endpoint,
      createdAt: Date.now()
    };

    await redis.set(`timer:${sessionId}`, timerData);

    // Get the current domain for webhook URL
    const protocol = req.headers['x-forwarded-proto'] || 'https';
    const host = req.headers.host;
    const webhookUrl = `${protocol}://${host}/api/push`;

    // Schedule delayed message with QStash
    const delaySeconds = durationMinutes * 60;
    const qstashResponse = await qstash.publishJSON({
      url: webhookUrl,
      delay: delaySeconds,
      body: { sessionId },
      headers: {
        "Content-Type": "application/json"
      }
    });

    // Store the QStash message ID for potential cancellation
    await redis.set(`qstash:${sessionId}`, qstashResponse.messageId);

    console.log(`Timer scheduled: ${sessionId}, QStash messageId: ${qstashResponse.messageId}, ends at: ${new Date(endTime)}`);

    res.status(200).json({ 
      success: true, 
      sessionId,
      qstashMessageId: qstashResponse.messageId,
      message: 'Timer scheduled successfully with QStash'
    });

  } catch (error) {
    console.error('Subscribe error:', error);
    res.status(500).json({ 
      error: 'Failed to schedule timer',
      details: error.message
    });
  }
}