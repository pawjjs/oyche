import * as authService from "../services/authService.js";
import { UserRepository } from "../repositories/authRepository.js";
import { openDatabase } from "../db.js";

function createService() {
    const db = openDatabase();
    const authRepository = UserRepository(db);
    return authService.UserService(authRepository);
}

export async function register(req, res) {
    const {username, email, password} = req.body;
    // Przekazuje dane do serwisu
    const service = createService();
    const newUser = await service.register(username, email, password);
    console.log("id zarejestrowanego uzytkownika:", newUser);

    if (!newUser) {
        // Status 400 Bad Request
        return res.status(400).json({
            error: {
                code: "USER_CREATION_FAILED",
                message: "Nie udało się utworzyć użytkownika."
            }
        });
    }
    
    // W inny przypadku zwracam utworzonego użytkownika
    // Status 201 Created
    res.status(201).json(newUser);
}

export async function login(req, res) {
    //pobranie danych usera po zalogowaniu (inputy)
    const {username, password} = req.body;
    const service = createService();

    //wyslanie danych do serwisu
    const userFound = await service.login(username, password);

    //jesli nie istnieje/ cos poszlo nie tak to blad 401
    if (!userFound) {
        // Status 401 Unauthorized
        return res.status(401).json({
            error: {
                code: "LOGIN_FAILED",
                message: "Nie udało się zalogować użytkownika."
            }
        });
    }

    // Status 200 OK
    res.status(200).json(userFound);
}

export async function logout(req, res) {
    const token = req.token;

    const service = createService();
    const result = await service.logout()

    if(!result) {
        // Status 400 Bad Request
        return res.status(400).json({
            error: {
                code: "LOGOUT_FAILED",
                message: "Nie udało się wylogować użytkownika."
            }
        });
    }

    // Status 200 OK
    res.status(200).json(result);
}