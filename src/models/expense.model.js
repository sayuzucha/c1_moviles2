const { db } = require('../config/database');

const ExpenseModel = {
  findAllByUser(userId) {
    return db.all(
      `SELECT id, description, amount, category, date, notes, created_at
       FROM expenses WHERE user_id = ?
       ORDER BY date DESC, created_at DESC`,
      [userId]
    );
  },

  findByIdAndUser(id, userId) {
    return db.get(
      `SELECT id, description, amount, category, date, notes, created_at
       FROM expenses WHERE id = ? AND user_id = ?`,
      [id, userId]
    );
  },

  create(userId, { description, amount, category, date, notes }) {
    const result = db.run(
      `INSERT INTO expenses (user_id, description, amount, category, date, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, description, amount, category, date, notes || null]
    );
    return this.findByIdAndUser(result.lastInsertRowid, userId);
  },

  update(id, userId, { description, amount, category, date, notes }) {
    db.run(
      `UPDATE expenses
       SET description = ?, amount = ?, category = ?, date = ?, notes = ?
       WHERE id = ? AND user_id = ?`,
      [description, amount, category, date, notes || null, id, userId]
    );
    return this.findByIdAndUser(id, userId);
  },

  delete(id, userId) {
    const result = db.run(
      'DELETE FROM expenses WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.changes > 0;
  },
};

module.exports = ExpenseModel;
