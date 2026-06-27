let rabbitmqChannel = null;

export function setChannel(channel) {
  rabbitmqChannel = channel;
}

export async function publishToQueue(queueName, message) {
  if (!rabbitmqChannel) {
    console.warn('RabbitMQ channel not initialized');
    return;
  }
  
  try {
    await rabbitmqChannel.assertQueue(queueName, { durable: true });
    rabbitmqChannel.sendToQueue(queueName, Buffer.from(JSON.stringify(message)), { persistent: true });
  } catch (error) {
    console.error(`Failed to publish to queue ${queueName}:`, error);
  }
}
