import nodemailer from "nodemailer";

export default class MailSender {
  constructor() {
    this._transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }

  async sendEmail(targetEmail, content) {
    await this._transporter.sendMail({
      from: "OpenMusic <no-reply@openmusic.com>",
      to: targetEmail,
      subject: "Ekspor Playlist",
      text: content,
    });
  }
}
