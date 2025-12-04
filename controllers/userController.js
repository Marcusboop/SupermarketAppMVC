const User = require('../models/user');
const crypto = require('crypto');

const userController = {

    registerForm(req, res) {
        res.render('register');
    },

    register(req, res) {
        const data = {
            username: req.body.username,
            email: req.body.email,
            password: crypto.createHash('sha1').update(req.body.password).digest('hex'),
            address: req.body.address,
            contact: req.body.contact,
            role: req.body.role
        };

        User.add(data, (err) => {
            if (err) return res.status(500).send('Database error');
            req.flash('success', 'Registration successful! Please log in.');
            res.redirect('/login');
        });
    },

    loginForm(req, res) {
        res.render('login');
    },

    login(req, res) {
        const { email, password } = req.body;

        User.getByEmail(email, (err, user) => {
            if (err) return res.status(500).send('Database error');

            const hashedPassword = crypto.createHash('sha1').update(password).digest('hex');

            if (!user || user.password !== hashedPassword) {
                req.flash('error', 'Invalid email or password.');
                return res.redirect('/login');
            }

            req.session.user = user;

            if (user.role === 'admin') return res.redirect('/inventory');
            return res.redirect('/shopping');
        });
    },


    
    // -------------------------------
    // ADMIN USER MANAGEMENT FUNCTIONS
    // -------------------------------

    listUsers(req, res) {
        User.getAll((err, users) => {
            if (err) return res.status(500).send('Database error');
            res.render('adminUsers', { users, user: req.session.user });
        });
    },

    editUserForm(req, res) {
        User.getById(req.params.id, (err, userData) => {
            if (err) return res.status(500).send('Database error');
            if (!userData) return res.status(404).send('User not found');

            res.render('adminEditUser', {
                userData,
                user: req.session.user
            });
        });
    },

    updateUser(req, res) {
        const updatedData = {
            username: req.body.username,
            email: req.body.email,
            address: req.body.address,
            contact: req.body.contact,
            role: req.body.role
        };

        // Optional password reset
        if (req.body.password && req.body.password.trim() !== "") {
            updatedData.password = crypto.createHash('sha1').update(req.body.password).digest('hex');
        }

        User.update(req.params.id, updatedData, (err) => {
            if (err) return res.status(500).send('Database error');

            req.flash('success', 'User updated successfully');
            res.redirect('/admin/users');
        });
    },

    deleteUser(req, res) {
        User.delete(req.params.id, (err) => {
            if (err) return res.status(500).send('Database error');

            req.flash('success', 'User deleted');
            res.redirect('/admin/users');
        });
    }
};

module.exports = userController;


