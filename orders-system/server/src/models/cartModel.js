import pool from '../config/db.js';

export async function getOrCreateCartId(userId) {
  const [rows] = await pool.query('SELECT id FROM carts WHERE user_id = ?', [userId]);
  if (rows[0]) {
    return rows[0].id;
  }
  const [result] = await pool.query('INSERT INTO carts (user_id) VALUES (?)', [userId]);
  return result.insertId;
}

export async function getItems(cartId) {
  const [rows] = await pool.query(
    `SELECT p.id AS product_id, p.name, p.price, p.stock, p.active, p.image_url, ci.quantity
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.cart_id = ?
     ORDER BY ci.id`,
    [cartId]
  );
  return rows;
}

export async function getItem(cartId, productId) {
  const [rows] = await pool.query(
    'SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ?',
    [cartId, productId]
  );
  return rows[0] || null;
}

export async function upsertItem(cartId, productId, quantity) {
  await pool.query(
    `INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE quantity = VALUES(quantity)`,
    [cartId, productId, quantity]
  );
}

export async function removeItem(cartId, productId) {
  await pool.query('DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?', [
    cartId,
    productId,
  ]);
}

export async function clear(cartId) {
  await pool.query('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);
}