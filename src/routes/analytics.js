const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { authenticate, optionalAuth } = require('../middleware/auth');

// Public tracking endpoints
router.post('/track/pageview', optionalAuth, analyticsController.trackPageView);
router.post('/track/click', optionalAuth, analyticsController.trackClick);
router.post('/track/event', optionalAuth, analyticsController.trackEvent);

// Protected analytics endpoints
router.get('/dashboard', authenticate, analyticsController.getDashboard);
router.get('/pages', authenticate, analyticsController.getPageStats);
router.get('/popular', authenticate, analyticsController.getPopularContent);
router.get('/resource/:type/:id', authenticate, analyticsController.getResourceStats);
router.get('/online', authenticate, analyticsController.getCurrentOnline);

router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'analytics-service' });
});

module.exports = router;