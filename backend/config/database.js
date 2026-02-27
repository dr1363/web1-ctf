const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'vault.db');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    initializeDatabase();
  }
  return db;
}

function initializeDatabase() {
  // Create users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'customer',
      account_number TEXT UNIQUE NOT NULL,
      balance REAL DEFAULT 10000.00,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create transactions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Create audit_logs table
  db.exec(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      action TEXT NOT NULL,
      ip_address TEXT,
      user_agent TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Seed default users if they don't exist
  const existingUsers = db.prepare('SELECT COUNT(*) as count FROM users').get();

  if (existingUsers.count === 0) {
    const adminHash = bcrypt.hashSync('v4ult_4dm1n_n0t_4_h1nt!', 12);

    db.prepare(`
      INSERT INTO users (username, password_hash, role, account_number, balance)
      VALUES (?, ?, ?, ?, ?)
    `).run('admin', adminHash, 'admin', 'GST-0000-0001', 9999999.99);

    // Add some seed transactions for realism (will be assigned to new users)
    console.log('[DB] Database initialized with default admin user');
  }
}

function createUser(username, passwordHash) {
  const accountNumber = 'GST-' + Math.random().toString(36).substr(2, 4).toUpperCase() + '-' +
    Math.floor(Math.random() * 9000 + 1000);

  const stmt = db.prepare(`
    INSERT INTO users (username, password_hash, role, account_number, balance)
    VALUES (?, ?, 'customer', ?, ?)
  `);

  const result = stmt.run(username, passwordHash, accountNumber,
    10000.00);

  // Seed some fake transactions
  const txStmt = db.prepare(`
    INSERT INTO transactions (user_id, type, amount, description)
    VALUES (?, ?, ?, ?)
  `);

  const fakeTransactions = [
    ['credit', 5000.00, 'Salary — Global Tech Corp'],
    ['debit', 1234.56, 'Amazon.in Purchase'],
    ['debit', 499.00, 'Netflix Subscription'],
    ['credit', 2500.00, 'Freelance Payment'],
    ['debit', 850.00, 'Electricity Bill'],
    ['debit', 1200.00, 'Grocery — BigBasket'],
  ];

  for (const [type, amount, description] of fakeTransactions) {
    txStmt.run(result.lastInsertRowid, type, amount, description);
  }

  return result.lastInsertRowid;
}

function getUserByUsername(username) {
  return db.prepare('SELECT * FROM users WHERE username = ?').get(username);
}

function getUserById(id) {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

function getTransactions(userId) {
  return db.prepare(
    'SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 10'
  ).all(userId);
}

function logAudit(userId, action, ip, userAgent) {
  db.prepare(`
    INSERT INTO audit_logs (user_id, action, ip_address, user_agent)
    VALUES (?, ?, ?, ?)
  `).run(userId, action, ip, userAgent);
}

function getAuditLogs(userId) {
  return db.prepare(
    'SELECT * FROM audit_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 8'
  ).all(userId);
}

function transferFunds(senderId, recipientAccountNumber, amount) {
  if (amount <= 0) throw new Error('Transfer amount must be positive');
  const sender = getUserById(senderId);
  const recipient = db.prepare('SELECT * FROM users WHERE account_number = ?').get(recipientAccountNumber);

  if (!sender) throw new Error('Sender not found');
  if (!recipient) throw new Error('Recipient account not found');
  if (sender.id === recipient.id) throw new Error('Cannot transfer to self');
  if (sender.balance < amount) throw new Error('Insufficient funds');

  const transfer = db.transaction(() => {
    // Deduct from sender
    db.prepare('UPDATE users SET balance = balance - ? WHERE id = ?').run(amount, senderId);
    // Add to recipient
    db.prepare('UPDATE users SET balance = balance + ? WHERE id = ?').run(amount, recipient.id);

    // Log transactions
    const txStmt = db.prepare(`
      INSERT INTO transactions (user_id, type, amount, description)
      VALUES (?, ?, ?, ?)
    `);

    txStmt.run(senderId, 'debit', amount, `Transfer to ${recipient.username} (${recipientAccountNumber})`);
    txStmt.run(recipient.id, 'credit', amount, `Transfer from ${sender.username} (${sender.account_number})`);

    return true;
  });

  return transfer();
}

module.exports = {
  getDb,
  createUser,
  getUserByUsername,
  getUserById,
  getTransactions,
  logAudit,
  getAuditLogs,
  transferFunds
};
