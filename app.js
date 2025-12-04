// app.js
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
require('dotenv').config();

const app = express();

// ========================
// VIEW ENGINE & STATIC
// ========================
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

// ========================
// SESSION & FLASH
// ========================
app.use(session({
    secret: 'secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 }
}));

app.use(flash());

// Make user + flash messages available in all views
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    res.locals.error = req.flash('error');
    res.locals.success = req.flash('success');
    next();
});

// ========================
// ROUTES (MVC)
// ========================
const userRoutes    = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes    = require('./routes/cartRoutes');
const orderRoutes   = require('./routes/orderRoutes');

// Landing page
app.get('/', (req, res) => {
    res.render('index');
});

// Attach route groups
app.use('/', userRoutes);        // /login, /register, etc.
app.use('/', productRoutes);     // /shopping, /product/:id, /inventory, /admin/...
app.use('/cart', cartRoutes);    // /cart, /cart/add/:id, etc.
app.use('/orders', orderRoutes); // /orders/history

// Logout
app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});

// ========================
// SERVER
// ========================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
