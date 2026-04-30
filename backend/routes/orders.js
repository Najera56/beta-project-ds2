const express = require('express');
const router = express.Router();
const { createOrder, getOrders, getOrderById } = require('../controllers/ordersController');

// POST /orders - Create a new order
router.post('/', createOrder);

// GET /orders - Return all orders
router.get('/', getOrders);

// GET /orders/:id - Return order details
router.get('/:id', getOrderById);

module.exports = router;
