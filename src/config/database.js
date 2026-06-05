const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../../gastos.db');

let db = null;

/**
 * Guarda la base de datos en disco (sql.js trabaja en memoria,
 * así que hay que persistir explícitamente después de cada escritura).
 */
function saveDb() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

/**
 * Inicializa la base de datos.
 * Carga el archivo .db si existe, o crea uno nuevo.
 * Crea las tablas si no existen.
 * @returns {Promise<void>}
 */
async function initDatabase() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`PRAGMA foreign_keys = ON;`);

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL,
      email      TEXT    NOT NULL UNIQUE,
      password   TEXT    NOT NULL,
      created_at TEXT    DEFAULT (datetime('now'))
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS expenses (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id     INTEGER NOT NULL,
      description TEXT    NOT NULL,
      amount      REAL    NOT NULL,
      category    TEXT    NOT NULL,
      date        TEXT    NOT NULL,
      notes       TEXT,
      created_at  TEXT    DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  saveDb();
  console.log('✅ Base de datos lista en:', DB_PATH);
}

/**
 * Helpers para ejecutar consultas de forma similar a better-sqlite3
 * pero con sql.js (que es síncrono también una vez inicializado).
 */
const dbHelper = {
  /** Ejecuta un SELECT y retorna el primer resultado o undefined */
  get(sql, params = []) {
    try {
      const stmt = db.prepare(sql);
      stmt.bind(params);
      if (stmt.step()) {
        const row = stmt.getAsObject();
        stmt.free();
        return row;
      }
      stmt.free();
      return undefined;
    } catch (e) {
      throw e;
    }
  },

  /** Ejecuta un SELECT y retorna todos los resultados */
  all(sql, params = []) {
    try {
      const results = [];
      const stmt = db.prepare(sql);
      stmt.bind(params);
      while (stmt.step()) {
        results.push(stmt.getAsObject());
      }
      stmt.free();
      return results;
    } catch (e) {
      throw e;
    }
  },

  /**
   * Ejecuta INSERT/UPDATE/DELETE.
   * Retorna { lastInsertRowid, changes }
   */
  run(sql, params = []) {
    try {
      db.run(sql, params);
      const lastId = db.exec('SELECT last_insert_rowid() as id')[0];
      const rowid = lastId ? lastId.values[0][0] : null;
      saveDb();
      return { lastInsertRowid: rowid, changes: db.getRowsModified() };
    } catch (e) {
      throw e;
    }
  },

  close() {
    if (db) db.close();
  }
};

module.exports = { initDatabase, db: dbHelper };
