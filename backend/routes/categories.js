const express = require('express');
const router = express.Router();
const { getCategories } = require('../controllers/productsController');

// GET /categories - Return all categories
router.get('/', getCategories);

module.exports = router;
