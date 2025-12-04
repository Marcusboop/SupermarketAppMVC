const db = require('../db');

const productController = {

    // -------------------------------------
    // USER: SHOPPING PAGE
    // -------------------------------------
    shoppingPage(req, res) {
        const search = req.query.search;  // get ?search= from URL

        let sql = "SELECT * FROM products";
        let params = [];

        if (search) {
            sql = "SELECT * FROM products WHERE productName LIKE ?";
            params.push(`%${search}%`);
        }

        db.query(sql, params, (err, products) => {
            if (err) return res.status(500).send('Database error');

            res.render('shopping', { 
                products, 
                user: req.session.user,
                search
            });
        });
    },


    // -------------------------------------
    // USER: PRODUCT DETAILS PAGE
    // -------------------------------------
    details(req, res) {
        const id = req.params.id;

        db.query('SELECT * FROM products WHERE id = ?', [id], (err, results) => {
            if (err) return res.status(500).send('Database error');
            if (results.length === 0) return res.status(404).send('Product not found');

            res.render('product', { product: results[0], user: req.session.user });
        });
    },

    // -------------------------------------
    // ADMIN: DASHBOARD (NEW)
    // -------------------------------------
    adminDashboard(req, res) {

        const getProducts = `SELECT * FROM products`;
        const getTotalUsers = `SELECT COUNT(*) AS totalUsers FROM users`;
        const getLowStock = `SELECT * FROM products WHERE quantity < 20`;

        db.query(getProducts, (err, products) => {
            if (err) return res.status(500).send('Database error');

            db.query(getTotalUsers, (err2, userCount) => {
                if (err2) return res.status(500).send('Database error');

                db.query(getLowStock, (err3, lowStock) => {
                    if (err3) return res.status(500).send('Database error');

                    const totalProducts = products.length;
                    const totalQuantity = products.reduce((sum, p) => sum + p.quantity, 0);
                    const totalUsers = userCount[0].totalUsers;

                    res.render('adminDashboard', {
                        user: req.session.user,
                        products,
                        lowStock,
                        totalProducts,
                        totalQuantity,
                        totalUsers
                    });
                });
            });
        });
    },

    // -------------------------------------
    // ADMIN: INVENTORY PAGE
    // -------------------------------------
    inventoryPage(req, res) {
        const search = req.query.search; // <-- get search text

        let sql = "SELECT * FROM products";
        let params = [];

        if (search) {
            sql = "SELECT * FROM products WHERE productName LIKE ?";
            params.push(`%${search}%`);
        }

        db.query(sql, params, (err, products) => {
            if (err) return res.status(500).send('Database error');

            res.render('inventory', { 
                products, 
                user: req.session.user,
                search
            });
        });
    }
    ,

    // -------------------------------------
    // ADMIN: ADD PRODUCT (FORM)
    // -------------------------------------
    createForm(req, res) {
        res.render('addProduct', { user: req.session.user });
    },

    // -------------------------------------
    // ADMIN: ADD PRODUCT (POST)
    // -------------------------------------
    create(req, res) {
        const { name, quantity, price } = req.body;
        const image = req.file ? req.file.filename : null;

        db.query(
            'INSERT INTO products (productName, quantity, price, image) VALUES (?, ?, ?, ?)',
            [name, quantity, price, image],
            (err) => {
                if (err) return res.status(500).send('Database error');
                res.redirect('/inventory');
            }
        );
    },

    // -------------------------------------
    // ADMIN: EDIT PRODUCT (FORM)
    // -------------------------------------
    editForm(req, res) {
        const id = req.params.id;

        db.query('SELECT * FROM products WHERE id = ?', [id], (err, results) => {
            if (err) return res.status(500).send('Database error');
            if (results.length === 0) return res.status(404).send('Product not found');

            res.render('updateProduct', { product: results[0], user: req.session.user });
        });
    },

    // -------------------------------------
    // ADMIN: EDIT PRODUCT (POST)
    // -------------------------------------
    update(req, res) {
        const id = req.params.id;
        const { name, quantity, price } = req.body;
        const image = req.file ? req.file.filename : req.body.currentImage;

        db.query(
            'UPDATE products SET productName=?, quantity=?, price=?, image=? WHERE id=?',
            [name, quantity, price, image, id],
            (err) => {
                if (err) return res.status(500).send('Database error');

                res.send(`
                    <script>
                        alert("Product updated successfully!");
                        window.location.href = "/inventory";
                    </script>
                `);
            }
        );
    },

    // -------------------------------------
    // ADMIN: DELETE PRODUCT
    // -------------------------------------
    remove(req, res) {
        const id = req.params.id;

        db.query('DELETE FROM products WHERE id=?', [id], (err) => {
            if (err) return res.status(500).send('Database error');
            res.redirect('/inventory');
        });
    }
};

module.exports = productController;
