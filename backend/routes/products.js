const express = require('express');
const router = express.Router();
const { getProducts } = require('../controllers/productsController');

// GET /products - Return all active products with their category
router.get('/', getProducts);

module.exports = router;
