import pool from '../config/db.js';

const BASE_QUERY = `
  SELECT o.id, o.user_id, o.status, o.total, o.created_at,
         u.name AS customer_name, u.email AS customer_email,
         u.zip_code, u.address_number, u.address_complement
  FROM orders o
  JOIN users u ON u.id = o.user_id`;

export async function findAll(status) {
  if (status) {
    const [rows] = await pool.query(
      `${BASE_QUERY} WHERE o.status = ? ORDER BY o.created_at DESC, o.id DESC`,
      [status]
    );
    return rows;
  }
  const [rows] = await pool.query(`${BASE_QUERY} ORDER BY o.created_at DESC, o.id DESC`);
  return rows;
}

export async function findById(orderId) {
  const [rows] = await pool.query(`${BASE_QUERY} WHERE o.id = ?`, [orderId]);
  return rows[0] || null;
}