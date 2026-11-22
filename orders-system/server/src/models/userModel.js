import pool from '../config/db.js';

export async function findByEmail(email) {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0] || null;
}

export async function findById(id) {
  const [rows] = await pool.query(
    `SELECT id, name, email, role, zip_code, address_number, address_complement
     FROM users WHERE id = ?`,
    [id]
  );
  return rows[0] || null;
}

export async function createCustomer({ name, email, passwordHash, zipCode, addressNumber, addressComplement }) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO users (name, email, password_hash, role, zip_code, address_number, address_complement)
       VALUES (?, ?, ?, 'CUSTOMER', ?, ?, ?)`,
      [name, email, passwordHash, zipCode, addressNumber, addressComplement || null]
    );
    await conn.query('INSERT INTO carts (user_id) VALUES (?)', [result.insertId]);

    await conn.commit();
    return result.insertId;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}