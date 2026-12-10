import { expressjwt } from "express-jwt";

const JWT_SECRET = "tajny_klucz_JWT";

const requireAuth = expressjwt({ 
    secret: JWT_SECRET,
    algorithms: ["HS256"] 
});

export default requireAuth;

// https://expressjs.com/en/5x/guide/writing-middleware/