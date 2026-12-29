import {Router} from "express";
import * as orderController from '../controllers/orderController.js';
import {authenticate, authorizeRoles} from "../middlewares/authMiddleware.js";

const router = Router();
router.use(authenticate);

router.post('/', orderController.postOrder);
router.get('/', orderController.getOrders);
router.get('/:id', orderController.getOrder);
router.patch('/:id/status', authorizeRoles('admin'), orderController.patchOrderStatus);
export default router;