import { sendMessage } from "../queue/producer.js";

export default class ExportService {
  async sendExportMessage(message) {
    await sendMessage("export:playlists", message);
  }
}
