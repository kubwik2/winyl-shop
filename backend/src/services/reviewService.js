import {findProductById} from '../models/productModel.js';
import {
    createReview,
    deleteReview,
    findReviewById,
    findReviewByUserAndProductId,
    findReviewsByProductId,
    updateReview,
} from '../models/reviewModel.js';
import {AppError} from '../utils/AppError.js';

function parseId(rawId, label = 'ID') {
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError(`Nieprawidłowe ${label}`, 400);
    }
    return id;
}

function validateReviewData({email, rating, text} = {}) {
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!cleanEmail || !cleanEmail.includes('@')) {
        throw new AppError('Podaj poprawny adres e-mail', 400);
    }

    const parsedRating = Number(rating);
    if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
        throw new AppError('Ocena musi być liczbą całkowitą od 1 do 5', 400);
    }

    const cleanText = typeof text === 'string' ? text.trim() : '';
    if (!cleanText) {
        throw new AppError('Treść opinii jest wymagana', 400);
    }

    return {
        email: cleanEmail,
        rating: parsedRating,
        text: cleanText,
    };
}

export async function listProductReviews(rawProductId) {
    const productId = parseId(rawProductId, 'ID produktu');
    const product = await findProductById(productId);
    if (!product) {
        throw new AppError('Nie znaleziono płyty o podanym ID', 404);
    }

    return await findReviewsByProductId(productId);
}

export async function addReview(rawProductId, currentUser, data) {
    const productId = parseId(rawProductId, 'ID produktu');
    const product = await findProductById(productId);
    if (!product) {
        throw new AppError('Nie znaleziono płyty o podanym ID', 404);
    }

    const validated = validateReviewData(data);

    const existing = await findReviewByUserAndProductId(currentUser.id, productId);
    if (existing) {
        throw new AppError('Możesz dodać tylko jedną opinię do tego produktu', 409);
    }

    return await createReview({
        userId: currentUser.id,
        productId,
        ...validated,
    });
}

export async function editReview(rawReviewId, currentUser, data = {}) {
    const reviewId = parseId(rawReviewId, 'ID opinii');
    const review = await findReviewById(reviewId);
    if (!review) {
        throw new AppError('Nie znaleziono opinii o podanym ID', 404);
    }

    if (review.user_id !== currentUser.id) {
        throw new AppError('Możesz edytować tylko własne opinie', 403);
    }

    const validated = validateReviewData({
        email: data.email ?? review.email,
        rating: data.rating ?? review.rating,
        text: data.text ?? review.text,
    });

    return await updateReview(reviewId, validated);
}

export async function removeReview(rawReviewId, currentUser) {
    const reviewId = parseId(rawReviewId, 'ID opinii');
    const review = await findReviewById(reviewId);
    if (!review) {
        throw new AppError('Nie znaleziono opinii o podanym ID', 404);
    }

    const isOwner = review.user_id === currentUser.id;
    const isAdmin = currentUser.role === 'admin';
    if (!isOwner && !isAdmin) {
        throw new AppError('Brak uprawnień do usunięcia tej opinii', 403);
    }

    await deleteReview(reviewId);
}
