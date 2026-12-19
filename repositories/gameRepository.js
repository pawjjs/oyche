export function gameRepository(db) {
    const insertGame = db.prepare('INSERT INTO games (host_id, status) VALUES (?, ?)');
    const findGameById = db.prepare('SELECT id, host_id, status FROM games WHERE id = ?');
    const findPlayersByGameId = db.prepare('SELECT user_id, color FROM game_players WHERE game_id = ?');
    const insertPlayer = db.prepare('INSERT INTO game_players (game_id, user_id, color) VALUES (?, ?, ?)');
    const startGameQuery = db.prepare(`UPDATE games SET status = 'playing' WHERE id = ?`);
    const showPlayerNames = db.prepare(`
        SELECT game_players.user_id, users.username, game_players.color
        FROM game_players
                 JOIN users ON users.id = game_players.user_id
        WHERE game_players.game_id = ?
    `);

    // robimy joina zeby dostac liczbe graczy w danej grze
    const showGames = db.prepare(`
        SELECT
            g.id,
            g.host_id,
            g.status,
            COUNT(gp.user_id) AS player_count
        FROM games g
                 JOIN game_players gp ON gp.game_id = g.id
        GROUP BY g.id, g.host_id, g.status
        ORDER BY g.id DESC
    `);

    return {
        async create({ hostId, status = 'waiting' }) {
            const result = insertGame.run(hostId, status);
            return findGameById.get(Number(result.lastInsertRowid)) || null;
        },

        async addPlayer({ gameId, userId, color = '' }) {
            insertPlayer.run(gameId, userId, color);
            return { gameId, userId, color };
        },

        async findById(gameId) {
            const result = findGameById.get(gameId);
            return result || null;
        },

        async getPlayers(gameId) {
            return findPlayersByGameId.all(gameId);
        },

        async start(gameId) {
            startGameQuery.run(gameId);
            return true;
        },

        async showPlayerNames(gameId) {
            return showPlayerNames.all(gameId);
        },

        async getAllGames() {
            return showGames.all();
        }
    };
}