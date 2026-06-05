const { db } = require('../config/database');

const UserModel = {
  findByEmail(email) {
    return db.get('SELECT * FROM users WHERE email = ?', [email]);
  },

  findById(id) {
    return db.get('SELECT id, name, email, created_at FROM users WHERE id = ?', [id]);
  },

  create(name, email, hashedPassword) {
    const result = db.run(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword]
    );
    return { id: result.lastInsertRowid, name, email };
  },
};

module.exports = UserModel;
