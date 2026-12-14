export function UserRepository(db) {
    const insertUser = db.prepare(
        'INSERT INTO USERS (username, email, password_hash) VALUES (?, ?, ?)'
    );
    const selectByUsernameOrEmail = db.prepare(
        'SELECT id, username, email FROM USERS WHERE username = ? OR email = ?'
    );
    const selectByUsername = db.prepare(
        'SELECT id, username, email, password_hash FROM USERS WHERE username = ?'
    );

    return {
        async findByUsernameOrEmail(username, email) {
            return selectByUsernameOrEmail.get(username, email) ?? null;
        },

        async findByUsername(username) {
            return selectByUsername.get(username) ?? null;
        },

        async addUser({ username, email, passwordHash }) {
            const result = insertUser.run(
                username,
                email,
                passwordHash
            );
            //zwraca id
            return Number(result.lastInsertRowid);
        }
    };
}