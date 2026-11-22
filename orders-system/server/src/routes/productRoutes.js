import { Router } from 'express';
import * as productController from '../controllers/productController.js';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', productController.listCatalog);

// precisa vir antes de '/:id', senão "admin" seria lido como um id
router.get('/admin/list', authenticate, authorize('ADMIN'), productController.listAll);

router.get('/:id', productController.getOne);

router.post('/', authenticate, authorize('ADMIN'), productController.create);
router.put('/:id', authenticate, authorize('ADMIN'), productController.update);
router.delete('/:id', authenticate, authorize('ADMIN'), productController.remove);

export default router;