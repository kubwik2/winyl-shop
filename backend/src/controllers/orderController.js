import * as orderService from '../services/orderService.js';

export async function postOrder(req, res, next) {
    try {
        const result = await orderService.placeOrder(req.user.id);
        return res.status(201).json(result);
    } catch (error) {
        next(error);
    }
}

export async function getOrders(req, res, next) {
    try {
        const all = req.query.all === 'true';
        const result = await orderService.listOrders(req.user, {all});
        return res.json(result);
    } catch (error) {
        next(error);
    }
}

export async function getOrder(req, res, next) {
    try {
        const result = await orderService.getOrderById(req.params.id, req.user);
        return res.json(result);
    } catch (error) {
        next(error);
    }
}

export async function patchOrderStatus(req, res, next) {
    try {
        const result = await orderService.changeOrderStatus(req.params.id, req.body.status);
        return res.json(result);
    } catch (error) {
        next(error);
    }
}