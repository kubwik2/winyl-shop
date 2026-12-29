import {
    createOrderFromCartTransaction,
    findAllOrders,
    findOrderById,
    findOrderItems,
    findOrdersByUserId,
    updateOrderStatus,
} from '../models/orderModel.js';
import {AppError} from '../utils/AppError.js';

const ALLOWED_ORDER_STATUSES = ['Złożone', 'Opłacone', 'Wysłane', 'Dostarczone', 'Anulowane'];

function parseOrderId(rawId) {
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError('Nieprawidłowe ID zamówienia', 400);
    }
    return id;
}

function formatOrder(order, rawItems) {
    const items = rawItems.map((item) => {
        const unitPrice = Number(item.unit_price);
        return {
            productId: item.product_id,
            title: item.title || 'Płyta niedostępna',
            artist: item.artist || null,
            cover: item.cover || null,
            quantity: item.quantity,
            unitPrice,
            subtotal: Number((unitPrice * item.quantity).toFixed(2)),
        };
    });

    return {
        id: order.id,
        userId: order.user_id,
        ...(order.username ? {username: order.username} : {}),
        status: order.status,
        totalPrice: Number(order.total_price),
        createdAt: order.created_at,
        items,
    };
}

export async function placeOrder(userId) {
    const orderId = await createOrderFromCartTransaction(userId);
    const order = await findOrderById(orderId);
    const items = await findOrderItems(orderId);
    return formatOrder(order, items);
}

export async function listOrders(currentUser, {all = false} = {}) {
    const orders =
        all && currentUser.role === 'admin'
            ? await findAllOrders()
            : await findOrdersByUserId(currentUser.id);

    return await Promise.all(
        orders.map(async (order) => {
            const items = await findOrderItems(order.id);
            return formatOrder(order, items);
        })
    );
}

export async function getOrderById(rawOrderId, currentUser) {
    const orderId = parseOrderId(rawOrderId);
    const order = await findOrderById(orderId);
    if (!order) {
        throw new AppError('Nie znaleziono zamówienia o podanym ID', 404);
    }

    const isOwner = order.user_id === currentUser.id;
    const isAdmin = currentUser.role === 'admin';
    if (!isOwner && !isAdmin) {
        throw new AppError('Brak dostępu do tego zamówienia', 403);
    }

    const items = await findOrderItems(orderId);
    return formatOrder(order, items);
}

export async function changeOrderStatus(rawOrderId, status) {
    const orderId = parseOrderId(rawOrderId);
    if (!ALLOWED_ORDER_STATUSES.includes(status)) {
        throw new AppError(
            `Nieprawidłowy status zamówienia. Dozwolone: ${ALLOWED_ORDER_STATUSES.join(', ')}`,
            400
        );
    }

    const updated = await updateOrderStatus(orderId, status);
    if (!updated) {
        throw new AppError('Nie znaleziono zamówienia o podanym ID', 404);
    }

    const items = await findOrderItems(orderId);
    return formatOrder(updated, items);
}
