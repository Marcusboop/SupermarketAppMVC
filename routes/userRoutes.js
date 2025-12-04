const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// Middleware for admin-only access
const checkAdmin = (req, res, next) => {
    if (!req.session.user || req.session.user.role !== 'admin') {
        req.flash('error', 'Access denied.');
        return res.redirect('/');
    }
    next();
};

// Forms
router.get('/register', userController.registerForm);
router.get('/login', userController.loginForm);

// Actions
router.post('/register', userController.register);
router.post('/login', userController.login);

// -------------------
// ADMIN USER MANAGEMENT
// -------------------

router.get('/admin/users', checkAdmin, userController.listUsers);
router.get('/admin/users/edit/:id', checkAdmin, userController.editUserForm);
router.post('/admin/users/edit/:id', checkAdmin, userController.updateUser);
router.get('/admin/users/delete/:id', checkAdmin, userController.deleteUser);

module.exports = router;

