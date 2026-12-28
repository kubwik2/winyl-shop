import * as authService from '../services/authService.js';

export async function register(req, res, next) {
    const {username, email, password} = req.body;
    try {
        const result = await authService.register({username, email, password});
        return res.status(201).json(result);
    } catch (error) {
        next(error);
    }
}

export async function login(req, res, next) {
    const identifier = req.body.identifier || req.body.username || req.body.email;
    try {
        const result = await authService.login({identifier, password: req.body.password});
        return res.json(result);
    } catch (error) {
        next(error);
    }
}

export async function refresh(req, res, next) {
    const {refreshToken} = req.body;
    try {
        const result = await authService.refresh(refreshToken);
        return res.json(result);
    } catch (error) {
        next(error);
    }
}

export async function logout(req, res, next) {
    const {refreshToken} = req.body;
    try {
        await authService.logout(refreshToken);
        return res.json({message: "Logged out"});
    } catch (error) {
        next(error);
    }
}