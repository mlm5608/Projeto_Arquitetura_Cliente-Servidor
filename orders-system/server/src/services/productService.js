import * as productModel from '../models/productModel.js';
import AppError from '../utils/AppError.js';

function validate(data) {
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const price = Number(data.price);
  const stock = Number(data.stock);

  if (!name) {
    throw new AppError('O nome do produto é obrigatório');
  }
  if (!Number.isFinite(price) || price <= 0) {
    throw new AppError('O preço deve ser maior que zero');
  }
  if (!Number.isInteger(stock) || stock < 0) {
    throw new AppError('O estoque deve ser um número inteiro maior ou igual a zero');
  }

  return {
    name,
    description: data.description || null,
    price: Math.round(price * 100) / 100,
    stock,
    imageUrl: data.imageUrl || null,
  };
}

export function listCatalog(search) {
  return productModel.findAll({ search, onlyActive: true });
}

export function listAll(search) {
  return productModel.findAll({ search, onlyActive: false });
}

export async function getCatalogProduct(id) {
  const product = await productModel.findById(id);
  if (!product || !product.active) {
    throw new AppError('Produto não encontrado', 404);
  }
  return product;
}

export async function createProduct(data) {
  const id = await productModel.create(validate(data));
  return productModel.findById(id);
}

export async function updateProduct(id, data) {
  const existing = await productModel.findById(id);
  if (!existing) {
    throw new AppError('Produto não encontrado', 404);
  }

  const fields = validate(data);
  const active = data.active === undefined ? existing.active : data.active ? 1 : 0;

  await productModel.update(id, { ...fields, active });
  return productModel.findById(id);
}

export async function deactivateProduct(id) {
  const existing = await productModel.findById(id);
  if (!existing) {
    throw new AppError('Produto não encontrado', 404);
  }
  await productModel.setActive(id, 0);
}