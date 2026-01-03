const Analytics = require('../models/Analytics');
const { v4: uuidv4 } = require('uuid');

exports.trackPageView = async (req, res) => {
  try {
    const { page, referrer } = req.body;
    const userAgent = req.headers['user-agent'];
    
    let sessionId = req.headers['x-session-id'];
    if (!sessionId) {
      sessionId = uuidv4();
    }

    await Analytics.trackPageView({
      page,
      userId: req.userId,
      sessionId,
      referrer,
      userAgent
    });

    await Analytics.updateSessionActivity(sessionId);

    if (referrer && referrer !== 'direct') {
      await Analytics.trackReferrer(referrer);
    }

    res.json({ 
      success: true,
      sessionId
    });
  } catch (error) {
    console.error('Track page view error:', error);
    res.status(500).json({ error: 'Failed to track page view' });
  }
};

exports.trackClick = async (req, res) => {
  try {
    const { resourceType, resourceId } = req.body;

    await Analytics.trackClick(resourceType, resourceId, req.userId);

    res.json({ success: true });
  } catch (error) {
    console.error('Track click error:', error);
    res.status(500).json({ error: 'Failed to track click' });
  }
};

exports.trackEvent = async (req, res) => {
  try {
    const { eventName, eventData } = req.body;

    await Analytics.trackEvent(eventName, eventData);

    res.json({ success: true });
  } catch (error) {
    console.error('Track event error:', error);
    res.status(500).json({ error: 'Failed to track event' });
  }
};

exports.getPageStats = async (req, res) => {
  try {
    const { page, days } = req.query;

    const views = await Analytics.getPageViews(page, parseInt(days) || 7);
    const total = await Analytics.getTotalPageViews(page);

    res.json({ views, total });
  } catch (error) {
    console.error('Get page stats error:', error);
    res.status(500).json({ error: 'Failed to fetch page stats' });
  }
};

exports.getDashboard = async (req, res) => {
  try {
    const stats = await Analytics.getDashboardStats();
    const currentOnline = await Analytics.getCurrentOnline();
    const topReferrers = await Analytics.getTopReferrers(null, 5);

    res.json({
      stats,
      currentOnline,
      topReferrers
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
};

exports.getPopularContent = async (req, res) => {
  try {
    const { type, limit } = req.query;

    const content = await Analytics.getPopularContent(
      type || 'project',
      parseInt(limit) || 10
    );

    res.json({ content });
  } catch (error) {
    console.error('Get popular content error:', error);
    res.status(500).json({ error: 'Failed to fetch popular content' });
  }
};

exports.getResourceStats = async (req, res) => {
  try {
    const { type, id } = req.params;

    const totalClicks = await Analytics.getClickCount(type, id, 'all');
    const todayClicks = await Analytics.getClickCount(type, id, new Date().toISOString().split('T')[0]);

    res.json({
      resource: { type, id },
      totalClicks,
      todayClicks
    });
  } catch (error) {
    console.error('Get resource stats error:', error);
    res.status(500).json({ error: 'Failed to fetch resource stats' });
  }
};

exports.getCurrentOnline = async (req, res) => {
  try {
    const count = await Analytics.getCurrentOnline();
    res.json({ online: count });
  } catch (error) {
    console.error('Get current online error:', error);
    res.status(500).json({ error: 'Failed to fetch online count' });
  }
};