import * as productService from '../services/productService.js';

export async function listCatalog(req, res, next) {
  try {
    res.json(await productService.listCatalog(req.query.search));
  } catch (err) {
    next(err);
  }
}

export async function listAll(req, res, next) {
  try {
    res.json(await productService.listAll(req.query.search));
  } catch (err) {
    next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    res.json(await productService.getCatalogProduct(req.params.id));
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    res.status(201).json(await productService.createProduct(req.body));
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    res.json(await productService.updateProduct(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await productService.deactivateProduct(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}