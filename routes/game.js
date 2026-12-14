import {Router} from "express";
import {newGame, joinGame, startGame} from "../controllers/gameController.js";
import requireAuth from "../middlewares/authMiddleware.js";

const router = Router();

// GET /newGame
// router.use("/newGame", requireAuth);
router.get("/newGame", requireAuth, newGame);

// GET /game/KOD/join
router.get("/game/:id/join", joinGame);

// GET /game/KOD/start
router.get("/game/:id/start", startGame);

export default router;