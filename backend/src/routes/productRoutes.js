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
import {getProductReviews, postProductReview} from "../controllers/reviewController.js";

const router = Router();
router.get('/', getProducts);
router.get('/genres', getGenres);
router.get('/:id', getProduct);
router.post('/', authenticate, authorizeRoles('admin'), postProduct);
router.put('/:id', authenticate, authorizeRoles('admin'), putProduct);
router.delete('/:id', authenticate, authorizeRoles('admin'), deleteProduct);
router.get('/:id/reviews', getProductReviews);
router.post('/:id/reviews', authenticate, postProductReview);

export default router;