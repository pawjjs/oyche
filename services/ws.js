import { WebSocketServer } from "ws";

let wss = null;

export function initWss(server) {
    wss = new WebSocketServer({ server });

    wss.on('connection', (client, req) => {
        // Pobranie ID gry z parametrów URL
        // GameView łączy sie do websocketa przez URL ws://localhost:3000?gameId=${route.params.id}
        const gameId = new URLSearchParams(req.url.split('?')[1]).get('gameId');

        // Do klienta przypisuje ID gry do której się podłączył
        client.gameId = gameId;

        // client.on('message', (msg) => {
        //   console.log(`${msg}`);
        // });

        // Klient wysyła wiadomość do serwera
        client.on('message', (msg) => {
            // Odczytanie z JSONa
            const data = JSON.parse(msg);

            // Jeżeli typ wiadomości to CHAT_MESSAGE
            if (data.type === "CHAT_MESSAGE") {
                sendMessageToGamePlayers(gameId, { type: "CHAT_MESSAGE", payload: data.payload });
            };
        });
    });
}

// Funkcja wysyłająca wiadomość do wszystkich graczy w grze o danym ID
function sendMessageToGamePlayers(gameId, payload) {
    if (!wss) return;

    const msg = { type: "CHAT_MESSAGE", payload: payload };

    // Do wszystkich klientów którzy mają otwarte połączenie i maja ID gry takie samo jak te w argumencie
    wss.clients.forEach(client => {
        if (client.readyState === client.OPEN && client.gameId == gameId) {
            // Wysyłam wiadomość w formacie JSON którą dostał serwer
            client.send(JSON.stringify(msg));
        }
    });
}

// Funkcja powiadamiająca graczy w grze o danym ID że trzeba odświeżyć listę graczy
// Wykorzystywana w gameController.js (leaveGame, joinGame) dlatego export
export function notifyGamePlayers(gameId) {
    if (!wss) return;
    
    // Do wszystkich klientów którzy mają otwarte połączenie i maja ID gry takie samo jak te w argumencie
    wss.clients.forEach(client => {
        if (client.readyState === client.OPEN && client.gameId == gameId) {
            // Wysyłam wiadomość REFRESH_PLAYERS
            const message = { type: "REFRESH_PLAYERS" };
            client.send(JSON.stringify(message));
        }
    });
}