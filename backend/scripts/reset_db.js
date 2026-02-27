const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '..', 'vault.db');

async function resetDatabase() {
    console.log('--- Database Reset Initiated ---');

    if (!fs.existsSync(DB_PATH)) {
        console.error(`Error: Database file not found at ${DB_PATH}`);
        process.exit(1);
    }

    const db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');

    try {
        // Delete all records
        console.log('Cleaning up tables...');
        db.prepare('DELETE FROM transactions').run();
        db.prepare('DELETE FROM audit_logs').run();
        db.prepare('DELETE FROM users').run();

        // Reset sequences (important for SQLite)
        db.prepare("DELETE FROM sqlite_sequence WHERE name IN ('users', 'transactions', 'audit_logs')").run();

        console.log('Re-seeding admin user...');
        const adminHash = bcrypt.hashSync('v4ult_4dm1n_n0t_4_h1nt!', 12);

        const stmt = db.prepare(`
      INSERT INTO users (username, password_hash, role, account_number, balance)
      VALUES (?, ?, ?, ?, ?)
    `);

        stmt.run('admin', adminHash, 'admin', 'GST-0000-0001', 9999999.99);

        console.log('--- Database Reset Successful ---');
        console.log('All customer users, transactions, and logs have been removed.');
        console.log('Admin account (admin) has been restored.');
    } catch (err) {
        console.error('Error during database reset:', err);
        process.exit(1);
    } finally {
        db.close();
    }
}

resetDatabase();
