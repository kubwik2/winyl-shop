import {AppError} from "../utils/AppError.js";
import {
    clearUserCart,
    deleteCartItem,
    findCartItem,
    findCartItemsByUserId,
    upsertCartItem
} from "../models/cartModel.js";
import {findProductById} from "../models/productModel.js";

function parsePositiveInt(rawValue, label) {
    const value = Number(rawValue);
    if (!Number.isInteger(value) || value <= 0) {
        throw new AppError(`Nieprawidłowe ${label}`, 400);
    }
    return value;
}


export async function getCart(userId) {
    const rows = await findCartItemsByUserId(userId);
    const items = rows.map((row) => {
        const price = Number(row.price);
        return {
            productId: row.product_id,
            title: row.title,
            artist: row.artist,
            price,
            stock: row.stock,
            cover: row.cover,
            quantity: row.quantity,
            subtotal: Number((price * row.quantity).toFixed(2)),
        };
    });
    const totalItems = items.reduce((total, item) => total + item.quantity, 0);
    const totalPrice = Number(items.reduce((total, item) => total + item.subtotal, 0).toFixed(2));
    return {items, totalItems, totalPrice};
}

export async function addItemToCart(userId, {productId: rawId, quantity: rawQuantity = 1}) {
    const productId = parsePositiveInt(rawId, 'ID produktu');
    const quantity = parsePositiveInt(rawQuantity, 'ilość');
    const product = await findProductById(productId);
    if (!product) {
        throw new AppError(`Product not found: ${productId}`, 404);
    }
    const existing = await findCartItem(userId, productId);
    const newQuantity = (existing ? existing.quantity : 0) + quantity;
    if (newQuantity > product.stock) {
        throw new AppError(`Dostępne tylko ${product.stock} szt.`, 400);
    }
    await upsertCartItem(userId, productId, newQuantity);
    return await getCart(userId);
}

export async function updateCartItemQuantity(userId, rawProductId, rawQuantity) {
    const productId = parsePositiveInt(rawProductId, 'ID produktu');
    const quantity = parsePositiveInt(rawQuantity, 'ilość');
    const product = await findProductById(productId);

    if (!product) {
        throw new AppError(`Product not found: ${productId}`, 404);
    }
    const existing = await findCartItem(userId, productId);
    if (!existing) {
        throw new AppError(`Ten produkt nie znajduje sie w koszyku`, 404);
    }
    if (quantity > product.stock) {
        throw new AppError(`Dostępne tylko ${product.stock} szt.`, 400);
    }
    await upsertCartItem(userId, productId, quantity);
    return await getCart(userId);
}

export async function removeItemFromCart(userId, rawProductId) {
    const productId = parsePositiveInt(rawProductId, 'ID produktu');
    const deleted = await deleteCartItem(userId, productId);
    if (!deleted) {
        throw new AppError(`Product not found: ${productId}`, 404);
    }
    return await getCart(userId);
}

export async function clearCart(userId) {
    await clearUserCart(userId);
    return await getCart(userId);
}