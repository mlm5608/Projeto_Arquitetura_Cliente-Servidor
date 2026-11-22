import * as orderService from '../services/orderService.js';

export async function checkout(req, res, next) {
  try {
    const order = await orderService.checkout(req.user.id, req.body ?? {});
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
}

export async function list(req, res, next) {
  try {
    res.json(await orderService.listOrders(req.user.id));
  } catch (err) {
    next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    res.json(await orderService.getOrder(req.user.id, req.params.id));
  } catch (err) {
    next(err);
  }
}

export async function cancel(req, res, next) {
  try {
    res.json(await orderService.cancelOrder(req.user.id, req.params.id));
  } catch (err) {
    next(err);
  }
}