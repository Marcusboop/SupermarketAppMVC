// controllers/cartController.js
const db = require('../db');

const cartController = {

    // VIEW CART
    viewCart(req, res) {
        res.render('cart', {
            cart: req.session.cart || [],
            user: req.session.user
        });
    },

    // ADD ITEM TO CART (AJAX or normal POST)
    addToCart(req, res) {
        const productId = parseInt(req.params.id);
        const quantity = parseInt(req.body.quantity) || 1;

        db.query('SELECT * FROM products WHERE id = ?', [productId], (err, results) => {
            if (err) return res.status(500).send('DB error');
            if (results.length === 0) return res.status(404).send('Product not found');

            const product = results[0];

            if (!req.session.cart) req.session.cart = [];

            const existing = req.session.cart.find(item => item.id === product.id);

            if (existing) {
                existing.quantity += quantity;
            } else {
                req.session.cart.push({
                    id: product.id,
                    productName: product.productName,
                    price: product.price,
                    quantity,
                    image: product.image
                });
            }

            // For your shopping page, we just send a simple OK text
            return res.status(200).send('OK');
        });
    },

    // REMOVE ITEM
    removeItem(req, res) {
        const id = parseInt(req.params.id);
        req.session.cart = (req.session.cart || []).filter(item => item.id !== id);
        res.redirect('/cart');
    },

    // CHECKOUT PAGE
    checkoutPage(req, res) {
        res.render('checkout', {
            cart: req.session.cart || [],
            user: req.session.user
        });
    },

    // PROCESS CHECKOUT + SAVE ORDER HISTORY (SESSION-BASED)
    processCheckout(req, res) {
        const { name, address, payment } = req.body;
        const cart = req.session.cart || [];

        // Calculate total
        let total = 0;
        cart.forEach(item => {
            total += item.price * item.quantity;
        });

        // Order timestamp
        const orderTime = new Date();

        // Store order in session-based history (Option C)
        if (!req.session.orderHistory) req.session.orderHistory = [];

        req.session.orderHistory.push({
            id: Date.now(), // pseudo unique
            date: orderTime.toLocaleString(),
            total,
            payment,
            address,
            items: cart.map(i => ({ ...i }))
        });

        // Clear cart after checkout
        req.session.cart = [];

        // Render receipt page
        res.render('receipt', {
            name,
            address,
            payment,
            cart,
            total,
            user: req.session.user,
            time: orderTime
        });
    },

    // UPDATE QUANTITY IN CART
    updateQuantity(req, res) {
        const productId = parseInt(req.params.id);
        const qty = parseInt(req.body.quantity);

        if (req.session.cart) {
            const item = req.session.cart.find(x => x.id === productId);
            if (item && !isNaN(qty) && qty > 0) {
                item.quantity = qty;
            }
        }

        res.redirect('/cart');
    }
};

module.exports = cartController;
