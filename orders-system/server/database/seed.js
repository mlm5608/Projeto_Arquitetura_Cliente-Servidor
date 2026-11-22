import 'dotenv/config';
import bcrypt from 'bcryptjs';
import pool from '../src/config/db.js';

const ADMIN_EMAIL = 'admin@orders.com';
const ADMIN_PASSWORD = 'admin12345';

const products = [
  ['Camiseta Básica', 'Camiseta de algodão', 49.9, 30],
  ['Caneca de Cerâmica', 'Caneca 300ml', 24.5, 50],
  ['Mochila Urbana', 'Mochila com compartimento para notebook', 189.9, 15],
  ['Fone de Ouvido', 'Fone com fio e microfone', 79.0, 20],
  ['Caderno Universitário', 'Caderno 200 folhas', 18.75, 100],
];

async function seed() {
  const [admins] = await pool.query('SELECT id FROM users WHERE email = ?', [ADMIN_EMAIL]);
  if (admins.length === 0) {
    const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await pool.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'ADMIN')",
      ['Administrator', ADMIN_EMAIL, hash]
    );
    console.log(`Admin created: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  } else {
    console.log('Admin already exists');
  }

  const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM products');
  if (total === 0) {
    await pool.query(
      'INSERT INTO products (name, description, price, stock) VALUES ?',
      [products]
    );
    console.log('Sample products created');
  } else {
    console.log('Products already exist');
  }

  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});