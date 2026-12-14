import argon2 from 'argon2';
import jwt from "jsonwebtoken";


const JWT_SECRET = "tajny_klucz_JWT";

export let currentlyLogged = null;
// let users = [];
// // licznik id dla użytkowników
// let idForUser = 1;

const DUMMY_HASH = await argon2.hash('silne-haslo-123');
export function UserService(userRepository) {
    return {
        async register(username, email, password) {
            //walidacja czy uzytkownik podal wszystkie dane
            if (!username || !email || !password) {
                return null;
            }

            // Sprawdzamy, czy użytkownik istnieje
            const ifUserExist = await userRepository.findByUsername(username);

            if (ifUserExist) {
                console.log("Użytkownik istnieje!");
                return null;
            }
            // hashowanie argon2
            const passwordHash = await argon2.hash(password);
            // dodawanie uzytkownika, zwraca id!!!
            const addedUser = await  userRepository.addUser({username, email, passwordHash})
            //id
            return addedUser
        },

        async login(username, password) {

            //sprawdzenie czy pola nie sa puste
            if (!username || !password) {
                return null
            }

            //znalezienie uzytkownika po loginie
            const user = await userRepository.findByUsername(username);


            //sprawdzenie czy haslo jest poprawne
            const valid = await argon2.verify(user?.password_hash ?? DUMMY_HASH, password);

            //jesli cos jest nie tak z userem albo ze sprawdzonym haslem
            if(!user || !valid) {
                return null;
            }

            //stworzenie tokena JWT na 15 minut z id i username
            const accessToken = jwt.sign(
                { id: user.id, username: user.username },
                JWT_SECRET,
                {
                    expiresIn: '15m',
                    algorithm: 'HS256'
                }
            );

            //zwrocenie obiektu z danymi usera oraz tokenem
            return {
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email
                },
                accessToken
            };
        }
    };
}
//AKTUALNIE TOKEN DZIALA NA FRONCIE TYLKO WIEC WYLOGOWYWANIE BACKENDU JEST ZBEDNE.
//ZOSTALO BO GENEERUJE BLEDY M.IN. Z IMPORTAMI
//ZOSTAWILEM BO I TAK NIE PRZESZKADZA
export function logout(token) {
    
    return true;
}