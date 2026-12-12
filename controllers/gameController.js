import * as gameService from "../services/gameService.js";


export function newGame(req, res) {
    //pobranie danych usera z tokenu
    const user = {id: req.auth.id, username: req.auth.username};

    //wyslanie danych usera (wlasciciela) i stworzenie nowej gry
    const newGame = gameService.newGame(user);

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

export function joinGame(req, res){
    // const {id} = req.params;
    //dane uzytkownika chcacego dolaczyc do gry (z tokenu)
    const user = {id: req.auth.id, username: req.auth.username};
    //pobranie id (kodu) gry z prompta
    const gameId = req.params.id;

    // console.log("gameId COntroller: ", gameId);

    //wyslanie danych do serwisu
    const gameToJoin = gameService.joinGame(gameId, user);

    console.log("gameToJoin: ", gameToJoin);

    //jesli cos sie nie udalo to blad 400
    if(!gameToJoin){
        // Status 400 Bad Request
        return res.status(400).json({
            error: {
                code: "GAME_JOIN_FAILED",
                message: "Nie udało się dołączyć do gry."
            }
        })
    }

    // Status 200 OK
    res.status(200).json(gameToJoin);
}

export function startGame(req, res){
    const {id} = req.params;
    const gameToStart = gameService.startGame(id);

    if(!gameToStart){
        // Status 400 Bad Request
        return res.status(400).json({
            error: {
                code: "GAME_START_FAILED",
                message: "Nie udało się rozpocząć gry."
            }
        })
    }

    // Status 200 OK
    res.status(200).json(gameToStart);
}

//funkcja zwracajaca dane gry po id (kodzie) gry
export function getGame( req, res){
    //kod gry z url
    const gameId = req.params.id;
    //dane usera z tokenu
    const user = {id: req.auth.id, username: req.auth.username};

    //wyslanie danych do serwisu i pobranie danych gry
    const game = gameService.getGame(gameId, user);

    //jesli cos nie tak
    if(!game){
        // Status 404 Not Found
        return res.status(404).json({
            error: {
                code: "GAME_NOT_FOUND",
                message: "Nie znaleziono gry."
            }
        })
    }
    // Status 200 OK
    res.status(200).json(game);
}