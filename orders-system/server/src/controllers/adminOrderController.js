import * as adminOrderService from '../services/adminOrderService.js';

export async function list(req, res, next) {
  try {
    res.json(await adminOrderService.listOrders(req.query.status));
  } catch (err) {
    next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    res.json(await adminOrderService.getOrder(req.params.id));
  } catch (err) {
    next(err);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const { status } = req.body ?? {};
    res.json(await adminOrderService.updateStatus(req.params.id, status));
  } catch (err) {
    next(err);
  }
}