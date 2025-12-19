const PlaylistsHandler = require('./handler');
const routes = require('./routes');

module.exports = {
  name: 'playlists',
  version: '1.0.0',
  register: (
    server,
    {
      service,
      activitiesService,
      collaborationsService,
      playlistsValidator,
      playlistSongsValidator,
    },
  ) => {
    const handler = new PlaylistsHandler(
      service,
      activitiesService,
      collaborationsService,
      playlistsValidator,
      playlistSongsValidator,
    );

    server.route(routes(handler));
  },
};
