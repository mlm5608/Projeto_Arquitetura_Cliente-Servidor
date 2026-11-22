import * as orderModel from '../models/orderModel.js';
import { withTransaction } from '../utils/transaction.js';
import { approvePayment } from '../utils/payment.js';
import AppError from '../utils/AppError.js';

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
    items: items.map((i) => ({
      productId: i.product_id,
      name: i.name,
      quantity: i.quantity,
      unitPrice: i.unit_price,
      subtotal: round2(i.unit_price * i.quantity),
    })),
  };
}

export async function checkout(userId, payment = {}) {
  // Qualquer "total" enviado no body é ignorado: o total sai do banco (RN-05).
  const orderId = await withTransaction(async (conn) => {
    const cartId = await orderModel.getCartId(conn, userId);
    const items = cartId ? await orderModel.lockCartItems(conn, cartId) : [];

    if (items.length === 0) {
      throw new AppError('Carrinho vazio');
    }

    // Estoque validado de novo, já com as linhas bloqueadas (RN-02)
    const problems = items.filter((i) => !i.active || i.stock < i.quantity);
    if (problems.length > 0) {
      const names = problems.map((i) => i.name).join(', ');
      throw new AppError(`Estoque insuficiente ou produto indisponível: ${names}`, 409);
    }

    const totalCents = items.reduce((sum, i) => sum + Math.round(i.price * 100) * i.quantity, 0);
    const total = totalCents / 100;

    if (!approvePayment(payment)) {
      throw new AppError('Pagamento recusado', 402);
    }

    const newOrderId = await orderModel.insertOrder(conn, userId, total); // total fixado (RN-06)
    await orderModel.insertOrderItems(conn, newOrderId, items); // guarda o preço da compra

    for (const item of items) {
      await orderModel.decrementStock(conn, item.product_id, item.quantity); // RN-03
    }
    await orderModel.clearCart(conn, cartId);

    return newOrderId;
  });

  return getOrder(userId, orderId);
}

export async function listOrders(userId) {
  const orders = await orderModel.findByUser(userId);
  const items = await orderModel.findItemsByOrderIds(orders.map((o) => o.id));
  return orders.map((order) =>
    format(order, items.filter((i) => i.order_id === order.id))
  );
}

export async function getOrder(userId, orderId) {
  const id = parseId(orderId);
  const order = await orderModel.findById(id);

  if (!order) {
    throw new AppError('Pedido não encontrado', 404);
  }
  if (order.user_id !== userId) {
    throw new AppError('Acesso proibido', 403);
  }

  const items = await orderModel.findItemsByOrderIds([id]);
  return format(order, items);
}

export async function cancelOrder(userId, orderId) {
  const id = parseId(orderId);

  await withTransaction(async (conn) => {
    const order = await orderModel.lockById(conn, id);

    if (!order) {
      throw new AppError('Pedido não encontrado', 404);
    }
    if (order.user_id !== userId) {
      throw new AppError('Acesso proibido', 403);
    }
    if (order.status !== 'PENDING') {
      throw new AppError('Só é possível cancelar pedidos com status Pendente', 409); // RN-04
    }

    const items = await orderModel.getItemsForCancel(conn, id);
    for (const item of items) {
      await orderModel.incrementStock(conn, item.product_id, item.quantity); // RN-08
    }
    await orderModel.setStatus(conn, id, 'CANCELLED');
  });

  return getOrder(userId, id);
}