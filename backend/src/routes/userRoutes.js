import {Router} from 'express';
import {authenticate, authorizeRoles} from "../middlewares/authMiddleware.js";
import * as userController from "../controllers/userController.js";

const router = new Router();

router.get('/me', authenticate, userController.getMe);
router.patch('/me', authenticate, userController.updateMe);
router.get('/', authenticate, authorizeRoles('admin'), userController.getUsers);
router.patch('/:id/role', authenticate, authorizeRoles('admin'), userController.patchUserRole);
export default router;