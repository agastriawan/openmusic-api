export default class ExportsHandler {
  constructor(service, playlistsService) {
    this._service = service;
    this._playlistsService = playlistsService;
  }

  async postExportPlaylist(request, h) {
    const { playlistId } = request.params;
    const { targetEmail } = request.payload;
    const { id: userId } = request.auth.credentials;

    await this._playlistsService.verifyPlaylistOwner(playlistId, userId);

    await this._service.sendExportMessage({ playlistId, targetEmail });

    return h
      .response({
        status: "success",
        message: "Permintaan Anda sedang kami proses",
      })
      .code(201);
  }
}
