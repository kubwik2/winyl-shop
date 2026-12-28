import {addReview, editReview, listProductReviews, removeReview} from "../services/reviewService.js";

export async function getProductReviews(req, res, next) {
    try {
        const productReviews = await listProductReviews(req.params.id);
        return res.json(productReviews);
    } catch (error) {
        next(error);
    }
}

export async function postProductReview(req, res, next) {
    try {
        const review = await addReview(req.params.id, req.user, req.body);
        return res.status(201).json(review);
    } catch (error) {
        next(error);
    }
}

export async function putReview(req, res, next) {
    try {
        const review = await editReview(req.params.reviewId, req.user, req.body);
        return res.json(review);
    } catch (error) {
        next(error);
    }
}

export async function deleteReview(req, res, next) {
    try {
        const review = await removeReview(req.params.reviewId, req.user);
        return res.json({message: "Opinia została usunięta"});
    } catch (error) {
        next(error);
    }
}