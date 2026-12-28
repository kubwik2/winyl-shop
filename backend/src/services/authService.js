import {hashToken, signAccessToken, signRefreshToken, verifyRefreshToken} from "../utils/jwt.js";
import {deleteRefreshToken, findRefreshToken, saveRefreshToken} from "../models/refreshTokenModel.js";
import {AppError} from "../utils/AppError.js";
import {createUser, findUserById, findUserByUsernameOrEmail} from "../models/userModel.js";
import bcrypt from "bcryptjs";

async function issueTokens(user) {
    const accessToken = signAccessToken(user)
    const refreshToken = signRefreshToken(user)
    const decoded = verifyRefreshToken(refreshToken);
    const expiresAt = new Date(decoded.exp * 1000);
    await saveRefreshToken({userId: user.id, tokenHash: hashToken(refreshToken), expiresAt: expiresAt});
    return {accessToken, refreshToken};
}

export async function register({username, email, password}) {
    const cleanUsername = username?.trim() || '';
    const cleanEmail = email?.trim().toLowerCase() || '';
    if (!cleanUsername || cleanUsername.length < 3) {
        throw new AppError('Nazwa użytkownika musi mieć conajmniej 3 znaki', 400)
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
        throw new AppError('Podaj poprawny adres email', 400)
    }
    if (!password || password.length < 8) {
        throw new AppError('Hasło musi mieć minimum 8 znaków', 400)
    }
    if (await findUserByUsernameOrEmail(cleanEmail) || await findUserByUsernameOrEmail(cleanUsername)) {
        throw new AppError('Użytkownik o takiej samej nazwie lub e-mailu już istnieje', 409)
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await createUser({
        username: cleanUsername,
        email: cleanEmail,
        passwordHash,
    });
    const tokens = await issueTokens(user);
    return {user, ...tokens};
}

export async function login({identifier, password}) {
    if (!password || !identifier) {
        throw new AppError('Podaj poprawny identifier i hasło', 400)
    }
    const user = await findUserByUsernameOrEmail(identifier.trim());
    const isValid = user ? await bcrypt.compare(password, user.password_hash) : false;
    if (!isValid) {
        throw new AppError('Nieprawidłowa nazwa użytkownika lub hasło', 401)
    }
    const safeUser = {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.created_at,
    }
    const tokens = await issueTokens(safeUser);
    return {user: safeUser, ...tokens};
}

export async function refresh(refreshToken) {
    if (!refreshToken) {
        throw new AppError('Podaj poprawny refresh token', 400)
    }
    try {
        verifyRefreshToken(refreshToken);
    } catch (error) {
        throw new AppError('Nieprawidłowy lub wygasły token', 401)
    }
    const tokenHash = hashToken(refreshToken);
    const stored = await findRefreshToken(tokenHash)
    if (!stored) {
        throw new AppError('Nieprawidłowy lub wygasły token', 401)
    }
    const user = await findUserById(stored.user_id)
    if (!user) {
        throw new AppError('Nieprawidłowy lub wygasły token', 401)
    }
    await deleteRefreshToken(tokenHash)
    const tokens = await issueTokens(user);
    return {user, ...tokens};
}

export async function logout(refreshToken) {
    if (!refreshToken) return;
    await deleteRefreshToken(hashToken(refreshToken));
}