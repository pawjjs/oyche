import {Router} from "express";
import {register, login, logout} from "../controllers/authController.js";
import requireAuth from "../middlewares/authMiddleware.js";

const router = Router();

// POST /register
router.post("/register", register);

// POST /login
router.post("/login", login);

// POST /logout
//dodanie middleware requireAuth aby sprawdzić czy użytkownik jest zalogowany przed wylogowaniem
router.post("/logout", requireAuth, logout);

export default router;
