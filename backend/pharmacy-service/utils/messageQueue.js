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

export const initMessageQueue = (ch) => {
  channel = ch;
};
