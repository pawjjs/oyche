import Player from "./player.js";

// miejsca startowe pionków
const BOARD_CONFIG = {
    Czerwony: {
        startFieldId: 50,
        pawns: [
            { id: 5, baseFieldId: 89 },
            { id: 6, baseFieldId: 90 },
            { id: 7, baseFieldId: 91 },
            { id: 8, baseFieldId: 92 }
        ]
    },
    Niebieski: {
        startFieldId: 24,
        pawns: [
            { id: 13, baseFieldId: 97 },
            { id: 14, baseFieldId: 98 },
            { id: 15, baseFieldId: 99 },
            { id: 16, baseFieldId: 100 }
        ]
    },
    Zielony: {
        startFieldId: 11,
        pawns: [
            { id: 1, baseFieldId: 93 },
            { id: 2, baseFieldId: 94 },
            { id: 3, baseFieldId: 95 },
            { id: 4, baseFieldId: 96 }
        ]
    },
    Zolty: {
        startFieldId: 37,
        pawns: [
            { id: 9, baseFieldId: 101 },
            { id: 10, baseFieldId: 102 },
            { id: 11, baseFieldId: 103 },
            { id: 12, baseFieldId: 104 }
        ]
    }
};

// zmieniłem nazwę klasy z Game na GameLogic bo w server.js mamy już Game, precyzyjniejsza nazwa
export default class GameLogic {
    constructor(playerCount = 4) {
        this.boardSize = 52;
        this.players = [];
        const colors = ['Czerwony', 'Niebieski', 'Zielony', 'Zolty'];
        const symbols = ['[1]', '[2]', '[3]', '[4]'];

        for (let i = 0; i < playerCount; i++) {
            const color = colors[i];
            const player = new Player(color, symbols[i]);
            player.pawns = BOARD_CONFIG[color].pawns.map((pawn) => ({
                id: pawn.id,
                baseFieldId: pawn.baseFieldId,
                position: -1 // pionek w bazie
            }));
            this.players.push(player);
        }
        this.currentTurnIndex = 0;
    }

    getBoardFieldId(playerName, pawn) {
        const config = BOARD_CONFIG[playerName];
        if (!config) {
            return null;
        }
        if (pawn.position === -1) {
            return pawn.baseFieldId;
        }

        let fieldId = config.startFieldId - pawn.position;
        if (fieldId <= 0) {
            fieldId += this.boardSize;
        }
        return fieldId;
    }

    rollTheDice() {
        const player = this.players[this.currentTurnIndex];
        const roll = Math.floor(Math.random() * 6) + 1;

        const pawnInBase = player.pawns.find((p) => p.position === -1);
        const pawnOnBoard = player.pawns.find((p) => p.position !== -1);

        if (roll === 6 && pawnInBase) {
            pawnInBase.position = 0;
            const victim = this.checkCapture(player, pawnInBase);
        } else if (pawnOnBoard) {
            const oldPos = pawnOnBoard.position;
            pawnOnBoard.position = (pawnOnBoard.position + roll) % this.boardSize;
            const victim = this.checkCapture(player, pawnOnBoard);
        } 

        this.currentTurnIndex = (this.currentTurnIndex + 1) % this.players.length;

        return {
            roll,
            players: this.players.map((p) => ({ ...p, // kopiowanie danych gracza
                pawns: p.pawns.map((pawn) => ({...pawn, fieldId: this.getBoardFieldId(p.name, pawn) //kopiowanie danych pionka i przeliczanie pozycji
                }))
            })),
            turn: this.currentTurnIndex // numer gracza, ktory wlasnie gra
        };
    }


    // funkcja jeszcze nie sprawdzona
    checkCapture(movingPlayer, movingPawn) {
        if (movingPawn.position === -1) {
            return null; // pionek w bazie nie moze zbic innego pionka
        }
        const movingFieldId = this.getBoardFieldId(movingPlayer.name, movingPawn);

        for (const player of this.players) {
            if (player !== movingPlayer) {
                for (const otherPawn of player.pawns) {
                    if (otherPawn.position !== -1 && this.getBoardFieldId(player.name, otherPawn) === movingFieldId) {
                        otherPawn.position = -1; // zbity pionek wraca do bazy
                        return { player, pawn: otherPawn };
                    }
                }
            }
        }
        return null;
    }
}