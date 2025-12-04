// routes/cartRoutes.js
const express = require('express');
const router = express.Router();

const cartController = require('../controllers/cartController');

const checkAuthenticated = (req, res, next) => {
    if (!req.session.user) {
        req.flash('error', 'Please login first.');
        return res.redirect('/login');
    }
    next();
};

// VIEW CART
router.get('/', checkAuthenticated, cartController.viewCart);

// ADD ITEM
router.post('/add/:id', checkAuthenticated, cartController.addToCart);

// REMOVE ITEM
router.get('/remove/:id', checkAuthenticated, cartController.removeItem);

// CHECKOUT PAGE
router.get('/checkout', checkAuthenticated, cartController.checkoutPage);

// COMPLETE ORDER
router.post('/checkout', checkAuthenticated, cartController.processCheckout);

// UPDATE QUANTITY
router.post('/update/:id', checkAuthenticated, cartController.updateQuantity);

module.exports = router;
