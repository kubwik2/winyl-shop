import {Router} from "express";
import {
    deleteProduct,
    getGenres,
    getProduct,
    getProducts,
    postProduct,
    putProduct
} from "../controllers/productController.js";
import {authenticate, authorizeRoles} from "../middlewares/authMiddleware.js";

const router = Router();
router.get('/', getProducts);
router.get('/genres', getGenres);
router.get('/:id', getProduct);
router.post('/', authenticate, authorizeRoles('admin'), postProduct);
router.put('/:id', authenticate, authorizeRoles('admin'), putProduct);
router.delete('/:id', authenticate, authorizeRoles('admin'), deleteProduct);

export default router;