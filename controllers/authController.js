import * as authService from "../services/authService.js";

export async function register(req, res) {

    try{
        // Wyciągam dane z req
        const {username, email, password } = req.body;
        // Przekazuje dane do serwisu
        const newUser = await authService.register(username, email, password);

        // Jeżeli nie uda się utworzyć użytkownika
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
    }catch(err){
        res.status(500).json({
            message: "Blad podczas rejestracji"
        })
    }
    
}

export async function login(req, res) {

    try{
        const {username, password} = req.body;
        const userFound = await authService.login(username, password);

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
    }catch(err){
        res.status(500).json({
            message: "Blad podczas logowania"
        })
    }
    
}

export function logout(req, res) {
    const result = authService.logout();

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