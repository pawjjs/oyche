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
    });
}

export function notifyGamePlayers(gameId) {
    if (!wss) return;
    
    // Do wszystkich klientów którzy mają otwarte połączenie i maja ID gry takie samo jak te w argumencie
    wss.clients.forEach(client => {
        if (client.readyState === client.OPEN && client.gameId == gameId) {
        // Wysyłam wiadomość NOWI_GRACZE
        client.send('REFRESH_PLAYERS');
        }
    });
}