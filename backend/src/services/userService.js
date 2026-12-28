import {
    findAllUsers,
    findUserById,
    findUserByUsernameOrEmail,
    updateUsername,
    updateUserRole
} from "../models/userModel.js";
import {AppError} from "../utils/AppError.js";

export async function getProfile(userId) {
    const result = await findUserById(userId);
    if (!result) {
        throw new AppError("User not found", 404);
    }
    return result;
}

export async function updateProfile(userId, {username}) {
    const cleanUsername = username?.trim() || '';
    if (cleanUsername.length < 3) {
        throw new AppError("Nazwa użytkownika musi mieć conajmniej 3 znaki", 400);
    }
    const existing = await findUserByUsernameOrEmail(cleanUsername);
    if (existing && existing.id !== userId) {
        throw new AppError("Nazwa użytkownika jest zajęta", 409);
    }
    return await updateUsername(userId, cleanUsername);
}

export async function listUsers() {
    return await findAllUsers();
}

export async function changeUserRole(rawId, role) {
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError("Błędny user id", 400);
    }
    if (!['user', 'admin'].includes(role)) {
        throw new AppError("Niedozwolona rola", 400);
    }
    const updated = await updateUserRole(id, role);
    if (!updated) {
        throw new AppError("Nie udało się zaaktualizować roli", 404);
    }
    return updated;
}