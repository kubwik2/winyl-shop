import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import {env} from '../config/env.js'

export function signAccessToken(user){
    const payload = {sub:user.id, username: user.username, role: user.role};
    return jwt.sign(payload,env.jwtSecret,{expiresIn: env.jwtExpiresIn});
}
export function signRefreshToken(user){
    return jwt.sign(
        {sub: user.id, jti: crypto.randomUUID()},
        env.jwtRefreshSecret,
        {expiresIn: env.jwtRefreshExpiresIn}
    );
}
export function verifyAccessToken(token){
    return jwt.verify(token,env.jwtSecret)
}
export function verifyRefreshToken(token){
    return jwt.verify(token,env.jwtRefreshSecret)
}
export function hashToken(token){
    return crypto.createHash('sha256').update(token).digest('hex')
}