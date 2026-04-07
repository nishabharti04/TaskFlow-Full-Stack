const { pool } = require('./db');
require('dotenv').config();

const migrate = async () => {
  const connection = await pool.getConnection();
  try {
    console.log('🚀 Running migrations...');

    // Users table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        name        VARCHAR(100) NOT NULL,
        email       VARCHAR(150) NOT NULL UNIQUE,
        password    VARCHAR(255) NOT NULL,
        role        ENUM('user', 'admin') NOT NULL DEFAULT 'user',
        is_active   BOOLEAN NOT NULL DEFAULT TRUE,
        created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_email (email),
        INDEX idx_role  (role)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('  ✅ users table');

    // Refresh tokens table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS refresh_tokens (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        user_id     INT NOT NULL,
        token       VARCHAR(512) NOT NULL UNIQUE,
        expires_at  DATETIME NOT NULL,
        created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_token   (token),
        INDEX idx_user_id (user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('  ✅ refresh_tokens table');

    // Tasks table (secondary CRUD entity)
    await connection.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        title       VARCHAR(200) NOT NULL,
        description TEXT,
        status      ENUM('todo', 'in_progress', 'done') NOT NULL DEFAULT 'todo',
        priority    ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
        due_date    DATE,
        user_id     INT NOT NULL,
        created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id),
        INDEX idx_status  (status),
        INDEX idx_priority(priority)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('  ✅ tasks table');

    // Seed default admin
    const bcrypt = require('bcryptjs');
    const hash = await bcrypt.hash('Admin@1234', 12);
    await connection.query(`
      INSERT IGNORE INTO users (name, email, password, role)
      VALUES ('Super Admin', 'admin@taskflow.com', ?, 'admin')
    `, [hash]);
    console.log('  ✅ default admin seeded (admin@taskflow.com / Admin@1234)');

    console.log('\n✅ Migration complete!\n');
  } catch (err) {
    console.error('❌ Migration failed:', err);
  } finally {
    connection.release();
    process.exit(0);
  }
};

migrate();
