import amqp from 'amqplib';

let channel = null;

export const publishToQueue = async (queueName, message) => {
  if (!channel) {
    throw new Error('RabbitMQ channel not initialized');
  }
  
  try {
    await channel.assertQueue(queueName, { durable: true });
    channel.sendToQueue(queueName, Buffer.from(JSON.stringify(message)), {
      persistent: true
    });
    return true;
  } catch (error) {
    console.error('Publish to queue error:', error);
    return false;
  }
};

export const consumeFromQueue = async (queueName, callback) => {
  if (!channel) {
    throw new Error('RabbitMQ channel not initialized');
  }
  
  try {
    await channel.assertQueue(queueName, { durable: true });
    channel.consume(queueName, async (msg) => {
      if (msg !== null) {
        try {
          const content = JSON.parse(msg.content.toString());
          await callback(content);
          channel.ack(msg);
        } catch (error) {
          console.error('Message processing error:', error);
          channel.nack(msg, false, false);
        }
      }
    });
  } catch (error) {
    console.error('Consume from queue error:', error);
  }
};

export const initMessageQueue = (ch) => {
  channel = ch;
};
