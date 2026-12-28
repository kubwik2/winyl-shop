import {AppError} from "../utils/AppError.js";
import {verifyAccessToken} from "../utils/jwt.js";

export function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new AppError('Unauthorized', 401));
    }
    const token = authHeader.slice(7);
    try {
        const payload = verifyAccessToken(token);
        req.user = {
            id: payload.sub,
            username: payload.username,
            role: payload.role
        };
        next();
    } catch (error) {
        return next(new AppError('Nieprawidłowy token dostępu', 401));
    }
}

export function authorizeRoles(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user) {
            return next(new AppError('Wymagane logowanie', 401));
        }
        if (!allowedRoles.includes(req.user.role)) {
            return next(new AppError('Brak uprawnień do tej operacji', 403));
        }
        next();
    };
}