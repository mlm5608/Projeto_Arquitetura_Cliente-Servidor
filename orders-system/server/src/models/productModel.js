import pool from '../config/db.js';

export async function findAll({ search, onlyActive }) {
  let sql = 'SELECT * FROM products WHERE 1 = 1';
  const params = [];

  if (onlyActive) {
    sql += ' AND active = 1';
  }
  if (search) {
    sql += ' AND name LIKE ?';
    params.push(`%${search}%`);
  }
  sql += ' ORDER BY name';

  const [rows] = await pool.query(sql, params);
  return rows;
}

export async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
  return rows[0] || null;
}

export async function create({ name, description, price, stock, imageUrl }) {
  const [result] = await pool.query(
    'INSERT INTO products (name, description, price, stock, image_url) VALUES (?, ?, ?, ?, ?)',
    [name, description, price, stock, imageUrl]
  );
  return result.insertId;
}

export async function update(id, { name, description, price, stock, imageUrl, active }) {
  await pool.query(
    `UPDATE products
     SET name = ?, description = ?, price = ?, stock = ?, image_url = ?, active = ?
     WHERE id = ?`,
    [name, description, price, stock, imageUrl, active, id]
  );
}

export async function setActive(id, active) {
  await pool.query('UPDATE products SET active = ? WHERE id = ?', [active, id]);
}