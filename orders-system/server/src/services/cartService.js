import * as cartModel from '../models/cartModel.js';
import * as productModel from '../models/productModel.js';
import AppError from '../utils/AppError.js';

const round2 = (value) => Math.round(value * 100) / 100;

function parseQuantity(value) {
  const quantity = Number(value);
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new AppError('A quantidade deve ser um número inteiro maior ou igual a 1');
  }
  return quantity;
}

function parseProductId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError('Produto inválido');
  }
  return id;
}

async function getActiveProduct(productId) {
  const product = await productModel.findById(productId);
  if (!product || !product.active) {
    throw new AppError('Produto não encontrado', 404);
  }
  return product;
}

function ensureStock(product, quantity) {
  if (quantity > product.stock) {
    throw new AppError(
      `Estoque insuficiente para "${product.name}". Disponível: ${product.stock}`,
      409
    );
  }
}

export async function getCart(userId) {
  const cartId = await cartModel.getOrCreateCartId(userId);
  const rows = await cartModel.getItems(cartId);

  const items = rows.map((row) => ({
    productId: row.product_id,
    name: row.name,
    imageUrl: row.image_url,
    price: row.price,
    quantity: row.quantity,
    subtotal: round2(row.price * row.quantity),
    stock: row.stock,
    available: Boolean(row.active) && row.stock >= row.quantity,
  }));

  const total = round2(items.reduce((sum, item) => sum + item.subtotal, 0));
  return { items, total };
}

export async function addItem(userId, { productId, quantity }) {
  const id = parseProductId(productId);
  const qty = parseQuantity(quantity);

  const product = await getActiveProduct(id);
  const cartId = await cartModel.getOrCreateCartId(userId);
  const existing = await cartModel.getItem(cartId, id);

  const newQuantity = (existing ? existing.quantity : 0) + qty;
  ensureStock(product, newQuantity);

  await cartModel.upsertItem(cartId, id, newQuantity);
  return getCart(userId);
}

export async function updateItem(userId, productId, quantity) {
  const id = parseProductId(productId);
  const qty = parseQuantity(quantity);

  const cartId = await cartModel.getOrCreateCartId(userId);
  const existing = await cartModel.getItem(cartId, id);
  if (!existing) {
    throw new AppError('Item não encontrado no carrinho', 404);
  }

  const product = await getActiveProduct(id);
  ensureStock(product, qty);

  await cartModel.upsertItem(cartId, id, qty);
  return getCart(userId);
}

export async function removeItem(userId, productId) {
  const id = parseProductId(productId);
  const cartId = await cartModel.getOrCreateCartId(userId);
  await cartModel.removeItem(cartId, id);
  return getCart(userId);
}

export async function clearCart(userId) {
  const cartId = await cartModel.getOrCreateCartId(userId);
  await cartModel.clear(cartId);
  return getCart(userId);
}