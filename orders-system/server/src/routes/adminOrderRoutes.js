import { Router } from 'express';
import * as adminOrderController from '../controllers/adminOrderController.js';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/', adminOrderController.list);
router.get('/:id', adminOrderController.getOne);
router.patch('/:id/status', adminOrderController.updateStatus);

export default router;