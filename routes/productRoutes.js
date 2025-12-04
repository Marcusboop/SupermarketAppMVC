const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const multer = require('multer');

// ----------------------------------------------------
// MULTER CONFIG (Image Upload)
// ----------------------------------------------------
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'public/images'),
    filename: (req, file, cb) => cb(null, file.originalname)
});
const upload = multer({ storage });

// ----------------------------------------------------
// MIDDLEWARES
// ----------------------------------------------------
const checkAuthenticated = (req, res, next) => {
    if (!req.session.user) {
        req.flash('error', 'Please login first');
        return res.redirect('/login');
    }
    next();
};

const checkAdmin = (req, res, next) => {
    if (req.session.user.role !== 'admin') {
        req.flash('error', 'Access denied');
        return res.redirect('/');
    }
    next();
};

// ----------------------------------------------------
// ADMIN DASHBOARD (NEW ROUTE)
// ----------------------------------------------------
router.get('/admin/dashboard', checkAuthenticated, checkAdmin, productController.adminDashboard);

// ----------------------------------------------------
// USER ROUTES
// ----------------------------------------------------

// Shopping page
router.get('/shopping', checkAuthenticated, productController.shoppingPage);

// Product details page
router.get('/product/:id', checkAuthenticated, productController.details);

// ----------------------------------------------------
// ADMIN ROUTES
// ----------------------------------------------------

// Inventory dashboard page
router.get('/inventory', checkAuthenticated, checkAdmin, productController.inventoryPage);

// Add product
router.get('/admin/add', checkAuthenticated, checkAdmin, productController.createForm);
router.post(
    '/admin/add',
    checkAuthenticated,
    checkAdmin,
    upload.single('image'),
    productController.create
);

// Edit product
router.get('/admin/edit/:id', checkAuthenticated, checkAdmin, productController.editForm);
router.post(
    '/admin/edit/:id',
    checkAuthenticated,
    checkAdmin,
    upload.single('image'),
    productController.update
);

// Delete product
router.get('/admin/delete/:id', checkAuthenticated, checkAdmin, productController.remove);

// ----------------------------------------------------
// EXPORT ROUTER
// ----------------------------------------------------
module.exports = router;
