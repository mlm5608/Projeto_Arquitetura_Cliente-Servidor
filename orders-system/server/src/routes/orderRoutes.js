import { Router } from 'express';
import * as orderController from '../controllers/orderController.js';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(authenticate, authorize('CUSTOMER'));

router.post('/', orderController.checkout);
router.get('/', orderController.list);
router.get('/:id', orderController.getOne);
router.patch('/:id/cancel', orderController.cancel);

export default router;