import {Router} from "express";
import {authenticate} from "../middlewares/authMiddleware.js";
import {putReview, deleteReview} from "../controllers/reviewController.js";

const router = Router();

router.put('/:reviewId', authenticate, putReview);
router.delete('/:reviewId', authenticate, deleteReview);

export default router;