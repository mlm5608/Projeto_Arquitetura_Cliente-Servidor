import pool from '../config/db.js';

// ---------- usadas dentro da transação (recebem a conexão) ----------

export async function getCartId(conn, userId) {
  const [rows] = await conn.query('SELECT id FROM carts WHERE user_id = ?', [userId]);
  return rows[0] ? rows[0].id : null;
}

// Bloqueia as linhas do carrinho e dos produtos até o fim da transação.
// ORDER BY p.id mantém sempre a mesma ordem de bloqueio, evitando deadlock.
export async function lockCartItems(conn, cartId) {
  const [rows] = await conn.query(
    `SELECT ci.product_id, ci.quantity, p.name, p.price, p.stock, p.active
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.cart_id = ?
     ORDER BY p.id
     FOR UPDATE`,
    [cartId]
  );
  return rows;
}

export async function insertOrder(conn, userId, total) {
  const [result] = await conn.query(
    "INSERT INTO orders (user_id, status, total) VALUES (?, 'PENDING', ?)",
    [userId, total]
  );
  return result.insertId;
}

export async function insertOrderItems(conn, orderId, items) {
  const values = items.map((i) => [orderId, i.product_id, i.quantity, i.price]);
  await conn.query(
    'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ?',
    [values]
  );
}

export async function decrementStock(conn, productId, quantity) {
  await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [quantity, productId]);
}

export async function incrementStock(conn, productId, quantity) {
  await conn.query('UPDATE products SET stock = stock + ? WHERE id = ?', [quantity, productId]);
}

export async function clearCart(conn, cartId) {
  await conn.query('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);
}

export async function lockById(conn, orderId) {
  const [rows] = await conn.query('SELECT * FROM orders WHERE id = ? FOR UPDATE', [orderId]);
  return rows[0] || null;
}

export async function getItemsForCancel(conn, orderId) {
  const [rows] = await conn.query(
    'SELECT product_id, quantity FROM order_items WHERE order_id = ? ORDER BY product_id',
    [orderId]
  );
  return rows;
}

export async function setStatus(conn, orderId, status) {
  await conn.query('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
}

// ---------- consultas simples ----------

export async function findByUser(userId) {
  const [rows] = await pool.query(
    'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC',
    [userId]
  );
  return rows;
}

export async function findById(orderId) {
  const [rows] = await pool.query('SELECT * FROM orders WHERE id = ?', [orderId]);
  return rows[0] || null;
}

export async function findItemsByOrderIds(orderIds) {
  if (orderIds.length === 0) {
    return [];
  }
  const [rows] = await pool.query(
    `SELECT oi.order_id, oi.product_id, p.name, oi.quantity, oi.unit_price
     FROM order_items oi
     JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id IN (?)
     ORDER BY oi.id`,
    [orderIds]
  );
  return rows;
}