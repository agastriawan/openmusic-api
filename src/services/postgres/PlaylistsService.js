const { nanoid } = require('nanoid');
const pool = require('./db');
const InvariantError = require('../../exceptions/InvariantError');
const NotFoundError = require('../../exceptions/NotFoundError');
const AuthorizationError = require('../../exceptions/AuthorizationError');

class PlaylistsService {
  constructor(songsService) {
    this._songsService = songsService;
  }

  async addPlaylist({ name, owner }) {
    const id = `playlist-${nanoid(16)}`;

    const query = {
      text: 'INSERT INTO playlists (id, name, owner) VALUES ($1,$2,$3) RETURNING id',
      values: [id, name, owner],
    };

    const result = await pool.query(query);
    if (!result.rowCount) {
      throw new InvariantError('Playlist gagal ditambahkan');
    }

    return result.rows[0].id;
  }

  async getPlaylists(owner) {
    const query = {
      text: `
        SELECT p.id, p.name, u.username
        FROM playlists p
        LEFT JOIN collaborations c ON c.playlist_id = p.id
        LEFT JOIN users u ON u.id = p.owner
        WHERE p.owner=$1 OR c.user_id=$1
        GROUP BY p.id, p.name, u.username
      `,
      values: [owner],
    };

    const result = await pool.query(query);
    return result.rows;
  }

  async deletePlaylistById(id) {
    const query = {
      text: 'DELETE FROM playlists WHERE id=$1 RETURNING id',
      values: [id],
    };

    const result = await pool.query(query);
    if (!result.rowCount) {
      throw new NotFoundError('Playlist gagal dihapus. Id tidak ditemukan');
    }
  }

  async addSongToPlaylist(playlistId, songId) {
    await this._songsService.getSongById(songId);

    const id = `playlist-song-${nanoid(16)}`;

    const query = {
      text: 'INSERT INTO playlist_songs (id, playlist_id, song_id) VALUES ($1,$2,$3) RETURNING id',
      values: [id, playlistId, songId],
    };

    try {
      await pool.query(query);
    } catch (error) {
      if (error.code === '23505') {
        throw new InvariantError('Lagu gagal ditambahkan ke playlist. Lagu sudah ada');
      }
      throw error;
    }
  }

  async getSongsFromPlaylist(playlistId) {
    const query = {
      text: `
        SELECT p.id, p.name, u.username,
               s.id AS song_id, s.title, s.performer
        FROM playlists p
        LEFT JOIN users u ON u.id = p.owner
        LEFT JOIN playlist_songs ps ON ps.playlist_id = p.id
        LEFT JOIN songs s ON s.id = ps.song_id
        WHERE p.id=$1
      `,
      values: [playlistId],
    };

    const result = await pool.query(query);
    if (!result.rowCount) {
      throw new NotFoundError('Playlist tidak ditemukan');
    }

    const { id, name, username } = result.rows[0];

    const songs = result.rows
      .filter((r) => r.song_id)
      .map((r) => ({
        id: r.song_id,
        title: r.title,
        performer: r.performer,
      }));

    return {
      id,
      name,
      username,
      songs,
    };
  }

  async deleteSongFromPlaylist(playlistId, songId) {
    const query = {
      text: 'DELETE FROM playlist_songs WHERE playlist_id=$1 AND song_id=$2 RETURNING id',
      values: [playlistId, songId],
    };

    const result = await pool.query(query);
    if (!result.rowCount) {
      throw new InvariantError('Lagu gagal dihapus dari playlist. Id lagu tidak ditemukan');
    }
  }

  async verifyPlaylistOwner(id, owner) {
    const query = {
      text: 'SELECT owner FROM playlists WHERE id=$1',
      values: [id],
    };

    const result = await pool.query(query);
    if (!result.rowCount) {
      throw new NotFoundError('Playlist tidak ditemukan');
    }

    if (result.rows[0].owner !== owner) {
      throw new AuthorizationError('Anda tidak berhak mengakses resource ini');
    }
  }

  async verifyPlaylistAccess(playlistId, userId, collaborationsService) {
    try {
      await this.verifyPlaylistOwner(playlistId, userId);
    } catch (error) {
      if (error instanceof AuthorizationError) {
        await collaborationsService.verifyCollaborator(playlistId, userId);
      } else {
        throw error;
      }
    }
  }

  async getPlaylistForExport(playlistId) {
    const query = {
      text: `
        SELECT p.id, p.name,
              s.id AS song_id, s.title, s.performer
        FROM playlists p
        LEFT JOIN playlist_songs ps ON ps.playlist_id = p.id
        LEFT JOIN songs s ON s.id = ps.song_id
        WHERE p.id=$1
      `,
      values: [playlistId],
    };

    const result = await pool.query(query);
    if (!result.rowCount) {
      throw new NotFoundError('Playlist tidak ditemukan');
    }

    const { id, name } = result.rows[0];

    const songs = result.rows
      .filter((r) => r.song_id)
      .map((r) => ({
        id: r.song_id,
        title: r.title,
        performer: r.performer,
      }));

    return {
      playlist: {
        id,
        name,
        songs,
      },
    };
  }

}

module.exports = PlaylistsService;
