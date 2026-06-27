import amqp from 'amqplib';
import logger from '../utils/logger.js';

let connection = null;
let channel = null;

// Connect to RabbitMQ
export async function connectRabbitMQ(url = process.env.RABBITMQ_URL || 'amqp://localhost') {
  try {
    connection = await amqp.connect(url);
    channel = await connection.createChannel();
    
    logger.info('RabbitMQ connected successfully');
    
    // Handle connection errors
    connection.on('error', (err) => {
      logger.error('RabbitMQ connection error:', err);
    });
    
    connection.on('close', () => {
      logger.warn('RabbitMQ connection closed');
    });
    
    return { connection, channel };
  } catch (error) {
    logger.error('Failed to connect to RabbitMQ:', error);
    throw error;
  }
}

// Get current channel
export function getChannel() {
  if (!channel) {
    throw new Error('RabbitMQ channel not initialized');
  }
  return channel;
}

// Publish message to queue
export async function publishToQueue(queueName, message) {
  try {
    const ch = getChannel();
    await ch.assertQueue(queueName, { durable: true });
    
    const messageBuffer = Buffer.from(JSON.stringify(message));
    ch.sendToQueue(queueName, messageBuffer, { persistent: true });
    
    logger.info(`Message published to queue: ${queueName}`);
    return true;
  } catch (error) {
    logger.error(`Failed to publish to queue ${queueName}:`, error);
    throw error;
  }
}

// Consume messages from queue
export async function consumeFromQueue(queueName, callback) {
  try {
    const ch = getChannel();
    await ch.assertQueue(queueName, { durable: true });
    
    ch.consume(queueName, async (msg) => {
      if (msg !== null) {
        try {
          const content = JSON.parse(msg.content.toString());
          await callback(content);
          ch.ack(msg);
        } catch (error) {
          logger.error(`Error processing message from ${queueName}:`, error);
          ch.nack(msg, false, false); // Don't requeue failed messages
        }
      }
    });
    
    logger.info(`Started consuming from queue: ${queueName}`);
  } catch (error) {
    logger.error(`Failed to consume from queue ${queueName}:`, error);
    throw error;
  }
}

// Publish to exchange
export async function publishToExchange(exchangeName, routingKey, message) {
  try {
    const ch = getChannel();
    await ch.assertExchange(exchangeName, 'topic', { durable: true });
    
    const messageBuffer = Buffer.from(JSON.stringify(message));
    ch.publish(exchangeName, routingKey, messageBuffer, { persistent: true });
    
    logger.info(`Message published to exchange: ${exchangeName} with key: ${routingKey}`);
    return true;
  } catch (error) {
    logger.error(`Failed to publish to exchange ${exchangeName}:`, error);
    throw error;
  }
}

// Close RabbitMQ connection
export async function closeRabbitMQ() {
  try {
    if (channel) {
      await channel.close();
      logger.info('RabbitMQ channel closed');
    }
    if (connection) {
      await connection.close();
      logger.info('RabbitMQ connection closed');
    }
  } catch (error) {
    logger.error('Error closing RabbitMQ:', error);
  }
}
