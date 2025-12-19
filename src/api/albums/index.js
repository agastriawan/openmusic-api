const AlbumsHandler = require('./handler');
const routes = require('./routes');

module.exports = {
  name: 'albums',
  register: async (server, { service }) => {
    const handler = new AlbumsHandler(service);
    server.route(routes(handler));
  },
};
