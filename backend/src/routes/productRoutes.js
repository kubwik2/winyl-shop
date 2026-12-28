import {Router} from "express";
import {getGenres, getProduct, getProducts} from "../controllers/productController.js";

const router = Router();
router.get('/', getProducts);
router.get('/genres', getGenres);
router.get('/:id', getProduct);

export default router;