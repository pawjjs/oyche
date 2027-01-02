import { createGameService } from "../services/gameService.js";
import { gameRepository } from "../repositories/gameRepository.js";
import { openDatabase } from "../db.js";
import GameLogic from "../models/gameLogic.js";

function createService() {
    const db = openDatabase();
    const repository = gameRepository(db);
    return createGameService(repository);
}

const gameService = createService();
const gameLogic = new GameLogic();

export async function newGame(req, res) {

    //pobranie danych usera z tokenu
    const user = {id: req.auth.id, username: req.auth.username};

    //wyslanie danych usera (wlasciciela) i stworzenie nowej gry
    const newGame = await gameService.createGame(user.id);

    // console.log("newGame: ", newGame);

    if (!newGame) {
        // Status 400 Bad Request
        return res.status(400).json({
            error: {
                code: "GAME_CREATION_FAILED",
                message: "Nie udało się utworzyć gry."
            }
        });
    }

    // Status 201 Created
    res.status(201).json(newGame);
}


export async function joinGame(req, res) {
    // const {id} = req.params;
    //dane uzytkownika chcacego dolaczyc do gry (z tokenu)
    const user = {id: req.auth.id, username: req.auth.username};

    //pobranie id (kodu) gry z prompta
    const gameId = Number(req.params.id);

    // console.log("gameId COntroller: ", gameId);

    //wyslanie danych do serwisu
    const gameToJoin = await gameService.joinGame({gameId, userId: user.id});

    console.log("gameToJoin: ", gameToJoin);

    //jesli cos sie nie udalo to blad 400
    if (!gameToJoin) {
        // Status 400 Bad Request
        return res.status(400).json({
            error: {
                code: "GAME_JOIN_FAILED",
                message: "Nie udało się dołączyć do gry."
            }
        });
    }

    // Status 200 OK
    res.status(200).json(gameToJoin);
}


export async function startGame(req, res) {
    const {id} = req.params;

    const user = {id: req.auth.id, username: req.auth.username};

    const gameToStart = await gameService.startGame(Number(id), user.id);

    if (!gameToStart) {
        // Status 400 Bad Request
        return res.status(400).json({
            error: {
                code: "GAME_START_FAILED",
                message: "Nie udało się rozpocząć gry."
            }
        });
    }

    // Status 200 OK
    res.status(200).json(gameToStart);
}


//funkcja zwracajaca dane gry po id (kodzie) gry
export async function getGame(req, res) {
    //kod gry z url
    const gameId = Number(req.params.id);

    //dane usera z tokenu
    const user = {id: req.auth.id, username: req.auth.username};

    //wyslanie danych do serwisu i pobranie danych gry
    const game = await gameService.getGame(gameId, user.id);

    //jesli cos nie tak
    if (!game) {
        // Status 404 Not Found
        return res.status(404).json({
            error: {
                code: "GAME_NOT_FOUND",
                message: "Nie znaleziono gry."
            }
        });
    }

    // Status 200 OK
    res.status(200).json(game);
}

export async function showGames(req, res) {
    try {
        const result = await gameService.showGames();
        return res.status(200).json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Nie udało się pobrać gier' });
    }
}

export async function leaveGame(req, res) {
    //dane uzytkownika z tokenu
    const user = {id: req.auth.id, username: req.auth.username};

    //id gry z adresu
    const gameId = Number(req.params.id);

    //wyslanie danych do serwisu
    const result = await gameService.leaveGame(gameId, user.id);

    if (!result) {
        return res.status(400).json({
            error: {
                code: "GAME_LEAVE_FAILED",
                message: "Nie udało się opuścić gry."
            }
        });
    }

    return res.status(200).json({
        message: "Opuszczono grę."
    });
}  

// zwraca wynik oczek dla kostki oraz stan pionków
export function rollDice(req, res) {
    //wykonanie rzutu kostka i ruchu pionka
    const result = gameLogic.rollTheDice();

    //jesli cos nie tak
    if (!result) {
        // Status 400 Bad Request
        return res.status(400).json({
            error: {
                code: "ROLL_DICE_FAILED",
                message: "Nie udało się rzucić kostką."
            }
        });
    }

    // Status 200 OK
    return res.status(200).json(result);
}
