export default (handler) => [
  {
    method: "POST",
    path: "/export/playlists/{playlistId}",
    handler: handler.postExportPlaylist,
    options: {
      auth: "openmusic_jwt",
    },
  },
];
