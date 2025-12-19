const SongsHandler = require('./handler');
const routes = require('./routes');

module.exports = {
  name: 'songs',
  register: async (server, { service }) => {
    const handler = new SongsHandler(service);
    server.route(routes(handler));
  },
};
