const { nanoid } = require('nanoid');
const pool = require('./db');
const NotFoundError = require('../../exceptions/NotFoundError');

class SongsService {
  async addSong({
    title, year, genre, performer, duration, albumId,
  }) {
    const id = `song-${nanoid(16)}`;
    const now = new Date().toISOString();

    const query = {
      text: 'INSERT INTO songs (id, title, year, genre, performer, duration, album_id, created_at, updated_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id',
      values: [id, title, year, genre, performer, duration, albumId, now, now],
    };

    const result = await pool.query(query);
    return result.rows[0].id;
  }

  async getSongs({ title, performer }) {
    const params = [];
    const conditions = [];

    if (title) {
      params.push(`%${title.toLowerCase()}%`);
      conditions.push(`LOWER(title) LIKE $${params.length}`);
    }

    if (performer) {
      params.push(`%${performer.toLowerCase()}%`);
      conditions.push(`LOWER(performer) LIKE $${params.length}`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = {
      text: `SELECT id, title, performer FROM songs ${whereClause}`,
      values: params,
    };

    const result = await pool.query(query);
    return result.rows;
  }

  async getSongById(id) {
    const query = {
      text: 'SELECT id, title, year, genre, performer, duration, album_id AS "albumId" FROM songs WHERE id = $1',
      values: [id],
    };

    const result = await pool.query(query);
    if (!result.rowCount) {
      throw new NotFoundError('Lagu tidak ditemukan');
    }

    return result.rows[0];
  }

  async editSongById(id, {
    title, year, genre, performer, duration, albumId,
  }) {
    const now = new Date().toISOString();
    const query = {
      text: 'UPDATE songs SET title=$1, year=$2, genre=$3, performer=$4, duration=$5, album_id=$6, updated_at=$7 WHERE id=$8 RETURNING id',
      values: [title, year, genre, performer, duration, albumId, now, id],
    };

    const result = await pool.query(query);
    if (!result.rowCount) {
      throw new NotFoundError('Gagal memperbarui lagu. Id tidak ditemukan');
    }
  }

  async deleteSongById(id) {
    const query = {
      text: 'DELETE FROM songs WHERE id = $1 RETURNING id',
      values: [id],
    };

    const result = await pool.query(query);
    if (!result.rowCount) {
      throw new NotFoundError('Gagal menghapus lagu. Id tidak ditemukan');
    }
  }

  async getSongsByAlbumId(albumId) {
    const query = {
      text: 'SELECT id, title, performer FROM songs WHERE album_id = $1',
      values: [albumId],
    };

    const result = await pool.query(query);
    return result.rows;
  }
}

module.exports = SongsService;
