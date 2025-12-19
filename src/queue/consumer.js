import amqp from "amqplib";
import PlaylistService from "../services/postgres/PlaylistsService.js";
import MailSender from "../mail/MailSender.js";

const init = async () => {
  const connection = await amqp.connect(process.env.RABBITMQ_SERVER);
  const channel = await connection.createChannel();

  await channel.assertQueue("export:playlists", { durable: true });

  channel.consume("export:playlists", async (msg) => {
    const { playlistId, targetEmail } = JSON.parse(msg.content.toString());

    const playlistService = new PlaylistService();
    const mailSender = new MailSender();

    const playlist = await playlistService.getPlaylistForExport(playlistId);

    await mailSender.sendEmail(
      targetEmail,
      JSON.stringify({ playlist })
    );

    channel.ack(msg);
  });
};

init();
