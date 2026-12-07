import * as authService from "../services/authService.js";
import { UserRepository } from "../repositories/authRepository.js";
import { openDatabase } from "../db.js";

function createService() {
    const db = openDatabase();
    const authRepository = UserRepository(db);
    return authService.UserService(authRepository);
}

export async function register(req, res) {
    try {
        const { username, email, password } = req.body;
        const service = createService();

        const newUser = await service.addUser(username, email, password);
        console.log(newUser);

        if (!newUser) {
            return res.status(400).json({
                error: {
                    code: "USER_CREATION_FAILED",
                    message: "Nie udało się utworzyć użytkownika."
                }
            });
        }

        return res.status(201).json(newUser);
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            error: {
                code: "INTERNAL_SERVER_ERROR",
                message: "Blad podczas rejestracji"
            }
        });
    }
}

export async function login(req, res) {
    try {
        const { username, password } = req.body;
        const service = createService();

        const userFound = await service.login(username, password);

        if (!userFound) {
            return res.status(401).json({
                error: {
                    code: "LOGIN_FAILED",
                    message: "Nie udało się zalogować użytkownika."
                }
            });
        }

        return res.status(200).json(userFound);
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            error: {
                code: "INTERNAL_SERVER_ERROR",
                message: "Blad podczas logowania"
            }
        });
    }
}

export async function logout(req, res) {
    try {
        const service = createService();
        const result = await service.logout();

        if (!result) {
            return res.status(400).json({
                error: {
                    code: "LOGOUT_FAILED",
                    message: "Nie udało się wylogować użytkownika."
                }
            });
        }

        return res.status(200).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            error: {
                code: "INTERNAL_SERVER_ERROR",
                message: "Blad podczas wylogowania"
            }
        });
    }
}