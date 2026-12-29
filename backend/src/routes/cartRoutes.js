import {Router} from "express";
import * as cartController from "../controllers/cartController.js";
import {authenticate} from "../middlewares/authMiddleware.js";

const router = Router();
router.use(authenticate);

router.get('/', cartController.getCart);
router.post('/items', cartController.addCartItem);
router.patch('/items/:productId', cartController.patchCartItem);
router.delete('/items/:productId', cartController.deleteCartItem);
router.delete('/', cartController.deleteCart);

export default router;