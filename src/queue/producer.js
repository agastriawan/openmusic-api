import amqp from "amqplib";

export const sendMessage = async (queue, message) => {
  const connection = await amqp.connect(process.env.RABBITMQ_SERVER);
  const channel = await connection.createChannel();

  await channel.assertQueue(queue, { durable: true });
  channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)));

  setTimeout(() => {
    connection.close();
  }, 1000);
};
