import * as cartService from '../services/cartService.js';

export async function getCart(req, res, next) {
    try {
        const result = await cartService.getCart(req.user.id);
        return res.json(result);
    } catch (error) {
        next(error);
    }
}

export async function addCartItem(req, res, next) {
    try {
        const result = await cartService.addItemToCart(req.user.id, req.body);
        return res.status(201).json(result);
    } catch (error) {
        next(error);
    }
}

export async function patchCartItem(req, res, next) {
    try {
        const result = await cartService.updateCartItemQuantity(req.user.id, req.params.productId, req.body.quantity);
        return res.json(result);
    } catch (error) {
        next(error);
    }
}

export async function deleteCartItem(req, res, next) {
    try {
        const result = await cartService.removeItemFromCart(req.user.id, req.params.productId);
        return res.json(result);
    } catch (error) {
        next(error);
    }
}

export async function deleteCart(req, res, next) {
    try {
        const result = await cartService.clearCart(req.user.id);
        return res.json(result);
    } catch (error) {
        next(error);
    }
}