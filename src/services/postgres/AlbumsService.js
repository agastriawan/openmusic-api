const { nanoid } = require('nanoid');
const pool = require('./db');
const NotFoundError = require('../../exceptions/NotFoundError');

class AlbumsService {
  constructor(songsService) {
    this._songsService = songsService;
  }

  async addAlbum({ name, year }) {
    const id = `album-${nanoid(16)}`;
    const now = new Date().toISOString();

    const query = {
      text: 'INSERT INTO albums (id, name, year, created_at, updated_at) VALUES ($1,$2,$3,$4,$5) RETURNING id',
      values: [id, name, year, now, now],
    };

    const result = await pool.query(query);
    return result.rows[0].id;
  }

  async getAlbumById(id) {
    const query = {
      text: 'SELECT id, name, year FROM albums WHERE id = $1',
      values: [id],
    };

    const result = await pool.query(query);

    if (!result.rowCount) {
      throw new NotFoundError('Album tidak ditemukan');
    }

    const album = result.rows[0];

    const songs = await this._songsService.getSongsByAlbumId(id);

    return {
      id: album.id,
      name: album.name,
      year: album.year,
      songs: songs || [],
    };
  }

  async editAlbumById(id, { name, year }) {
    const now = new Date().toISOString();
    const query = {
      text: 'UPDATE albums SET name=$1, year=$2, updated_at=$3 WHERE id=$4 RETURNING id',
      values: [name, year, now, id],
    };

    const result = await pool.query(query);
    if (!result.rowCount) {
      throw new NotFoundError('Gagal memperbarui album. Id tidak ditemukan');
    }
  }

  async deleteAlbumById(id) {
    const query = {
      text: 'DELETE FROM albums WHERE id=$1 RETURNING id',
      values: [id],
    };

    const result = await pool.query(query);
    if (!result.rowCount) {
      throw new NotFoundError('Gagal menghapus album. Id tidak ditemukan');
    }
  }
}

module.exports = AlbumsService;
