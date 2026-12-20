import GameLogic from "../models/gameLogic.js";

export function createGameService(gameRepository) {
    return {
        async createGame(hostId) {

            //sprawdzenie czy gra o danym id istnieje
            // ID gry jest generowane automatycznie przez bazę danych

            const game = await gameRepository.create({hostId, status: 'waiting'});

            if (!game) {
                console.log('Nie udało się utworzyć gry!');
                return null;
            }

            await gameRepository.addPlayer({ gameId: game.id, userId: hostId, color: ''});

            return game;
        },

        async joinGame ({gameId, userId}) {
            const game = await gameRepository.findById(gameId);
            //czy gra istnieje
            if (!game) {
                console.log('Gra o takim id nie istnieje!');
                return null;
            }

            const players = await gameRepository.getPlayers(gameId);
            //czy dany uzytkownik juz jest w grze
            const findPlayer = players.find(p => p.user_id === userId);

            if (findPlayer) {
                console.log('Użytkownik już jest w grze!');
                return null;
            }

            const playerCount = players.length;

            if(playerCount === 4) {
                console.log('Maksymalna liczba graczy!');
                return null;
            }

            if (game.status !== 'waiting') {
                console.log('Gra sie juz rozpoczela!');
                return null;
            }

            const player = await gameRepository.addPlayer({
                gameId,
                userId,
                color: '',
            });

            return player;
        },

        async startGame(gameId, userId) {

            // Pobieramy gre
            const game = await gameRepository.findById(gameId);

            if (!game) {
                return null;
            }

            // Sprawdzamy czy uzytkownik jest wlascicielem
            if (game.host_id !== userId) {
                return null;
            }

            // Sprawdzamy czy gra nie jest juz rozpoczeta
            if (game.status !== 'waiting') {
                return null;
            }

            // Pobieramy graczy
            const players = await gameRepository.getPlayers(gameId);

            // Minimum 2 graczy
            if (players.length < 2) {
                return null;
            }

            // Tworzymy logikę gry dla okreslonej liczby graczy, nie wiem ocb tam do konca, wiec zostawiam tak
            const gameLogic = new GameLogic(players.length);

            // Zmieniamy status gry w bazie
            await gameRepository.start(gameId);

            return {
                gameId,
                players,
                gameLogic
            };
        },

        async getGame(gameId) {
            const game = await gameRepository.findById(gameId);

            const players = await gameRepository.showPlayerNames(gameId);

            return {
                game,
                players
            };
        },

        async showGames(){
            const games = await gameRepository.getAllGames();

            return {
                games
            };
        },

        async leaveGame(gameId, userId) {
            //sprawdzenie czy gra istnieje
            const game = await gameRepository.findById(gameId);

            if (!game) {
                return null;
            }

            //sprawdzenie czy uzytkownik jest graczem w tej grze
            const players = await gameRepository.getPlayers(gameId);
            const isPlayer = players.some(p => p.user_id === userId);

            if (!isPlayer) {
                return null;
            }

            //jesli wlasciciel opuszcza poczekalnie zamykamy gre
            if (game.host_id === userId && game.status === 'waiting') {
                await gameRepository.closeGame(gameId);
            }

            //usuniecie gracza z gry
            return await gameRepository.removePlayer(gameId, userId);
        }
    }
}
