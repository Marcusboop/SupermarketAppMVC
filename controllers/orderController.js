// controllers/orderController.js

const orderController = {
    userHistory(req, res) {
        const user = req.session.user;
        const history = req.session.orderHistory || [];

        res.render('ordersHistory', {
            user,
            history
        });
    }
};

module.exports = orderController;
