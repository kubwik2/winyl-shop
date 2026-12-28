import {changeUserRole, getProfile, listUsers, updateProfile} from "../services/userService.js";

export async function getMe(req, res, next) {
    try {
        const result = await getProfile(req.user.id);
        res.json(result);
    } catch (error) {
        next(error);
    }
}

export async function updateMe(req, res, next) {
    try {
        const result = await updateProfile(req.user.id, {username: req.body.username});
        return res.json(result);
    } catch (error) {
        next(error);
    }
}

export async function getUsers(req, res, next) {
    try {
        const users = await listUsers();
        return res.json(users);
    } catch (error) {
        next(error);
    }
}

export async function patchUserRole(req, res, next) {
    try {
        const result = await changeUserRole(req.params.id, req.body.role);
        res.json(result);
    } catch (error) {
        next(error);
    }
}