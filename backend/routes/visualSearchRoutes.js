const express = require('express');
const router = express.Router();
const { analyzeImageAndSearch } = require('../controllers/visualSearchController');

router.post('/', analyzeImageAndSearch);

module.exports = router;
