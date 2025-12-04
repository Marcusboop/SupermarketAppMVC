// routes/orderRoutes.js
const express = require('express');
const router = express.Router();

// ✅ Safe auth middleware (avoids crashing if req.session is undefined)
const checkAuthenticated = (req, res, next) => {
    if (!req.session || !req.session.user) {
        // If session or user is missing, redirect to login
        if (req.flash) {
            req.flash('error', 'Please login first.');
        }
        return res.redirect('/login');
    }
    next();
};

// ✅ View order history (Option C - session-based)
router.get('/history', checkAuthenticated, (req, res) => {
    const history = req.session.orderHistory || [];

    res.render('orderHistory', {
        history: history,
        user: req.session.user
    });
});

module.exports = router;
