import * as cartService from '../services/cartService.js';

export async function getCart(req, res, next) {
  try {
    res.json(await cartService.getCart(req.user.id));
  } catch (err) {
    next(err);
  }
}

export async function addItem(req, res, next) {
  try {
    res.status(201).json(await cartService.addItem(req.user.id, req.body));
  } catch (err) {
    next(err);
  }
}

export async function updateItem(req, res, next) {
  try {
    res.json(
      await cartService.updateItem(req.user.id, req.params.productId, req.body.quantity)
    );
  } catch (err) {
    next(err);
  }
}

export async function removeItem(req, res, next) {
  try {
    res.json(await cartService.removeItem(req.user.id, req.params.productId));
  } catch (err) {
    next(err);
  }
}

export async function clearCart(req, res, next) {
  try {
    res.json(await cartService.clearCart(req.user.id));
  } catch (err) {
    next(err);
  }
}