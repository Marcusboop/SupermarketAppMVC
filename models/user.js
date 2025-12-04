const db = require('../db');

const User = {

    add(data, callback) {
        db.query(
            `INSERT INTO users (username, email, password, address, contact, role)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [data.username, data.email, data.password, data.address, data.contact, data.role],
            callback
        );
    },

    getByEmail(email, callback) {
        db.query(`SELECT * FROM users WHERE email = ?`, [email], (err, results) => {
            callback(err, results[0]);
        });
    },

    getById(id, callback) {
        db.query(`SELECT * FROM users WHERE id = ?`, [id], (err, results) => {
            callback(err, results[0]);
        });
    },

    getAll(callback) {
        db.query(`SELECT * FROM users ORDER BY id ASC`, callback);
    },

    update(id, data, callback) {
        let query = `UPDATE users SET username=?, email=?, address=?, contact=?, role=?`;
        let params = [
            data.username,
            data.email,
            data.address,
            data.contact,
            data.role
        ];

        if (data.password) {
            query += `, password=?`;
            params.push(data.password);
        }

        query += ` WHERE id=?`;
        params.push(id);

        db.query(query, params, callback);
    },

    delete(id, callback) {
        db.query(`DELETE FROM users WHERE id=?`, [id], callback);
    }
};

module.exports = User;
