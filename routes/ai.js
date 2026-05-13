const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

// Routes for AI Analyst
router.post('/chat', aiController.chat);
router.post('/analyze', aiController.analyze);
router.post('/predict', aiController.predict);
router.post('/scout', aiController.scout);
router.delete('/history', aiController.clearHistory);
router.post('/plan', aiController.plan);
router.post('/generate-professional', aiController.generateProfessional);
router.get('/status', aiController.status);

module.exports = router;
