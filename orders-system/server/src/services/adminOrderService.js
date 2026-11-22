import * as adminOrderModel from '../models/adminOrderModel.js';
import * as orderModel from '../models/orderModel.js';
import { withTransaction } from '../utils/transaction.js';
import AppError from '../utils/AppError.js';

const STATUSES = ['PENDING', 'CONFIRMED', 'DELIVERED', 'CANCELLED'];

// Única transição que o admin pode fazer a partir de cada status (RN-07)
const NEXT_STATUS = {
  PENDING: 'CONFIRMED',
  CONFIRMED: 'DELIVERED',
};

const round2 = (value) => Math.round(value * 100) / 100;

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError('Pedido inválido');
  }
  return id;
}

function format(order, items) {
  return {
    id: order.id,
    status: order.status,
    total: order.total,
    createdAt: order.created_at,
    customer: {
      id: order.user_id,
      name: order.customer_name,
      email: order.customer_email,
      zipCode: order.zip_code,
      addressNumber: order.address_number,
      addressComplement: order.address_complement,
    },
    items: items.map((i) => ({
      productId: i.product_id,
      name: i.name,
      quantity: i.quantity,
      unitPrice: i.unit_price,
      subtotal: round2(i.unit_price * i.quantity),
    })),
  };
}

export async function listOrders(status) {
  if (status && !STATUSES.includes(status)) {
    throw new AppError('Status inválido');
  }

  const orders = await adminOrderModel.findAll(status);
  const items = await orderModel.findItemsByOrderIds(orders.map((o) => o.id));
  return orders.map((order) =>
    format(order, items.filter((i) => i.order_id === order.id))
  );
}

export async function getOrder(orderId) {
  const id = parseId(orderId);
  const order = await adminOrderModel.findById(id);

  if (!order) {
    throw new AppError('Pedido não encontrado', 404);
  }

  const items = await orderModel.findItemsByOrderIds([id]);
  return format(order, items);
}

export async function updateStatus(orderId, newStatus) {
  const id = parseId(orderId);

  if (!STATUSES.includes(newStatus)) {
    throw new AppError('Status inválido');
  }

  await withTransaction(async (conn) => {
    const order = await orderModel.lockById(conn, id);

    if (!order) {
      throw new AppError('Pedido não encontrado', 404);
    }

    if (NEXT_STATUS[order.status] !== newStatus) {
      throw new AppError(
        `Transição de status não permitida: ${order.status} → ${newStatus}`,
        409
      );
    }

    await orderModel.setStatus(conn, id, newStatus);
  });

  return getOrder(id);
}