const { getRedisClient } = require('../config/redis');

class Analytics {
  static getClient() {
    return getRedisClient();
  }

  // Page Views
  static async trackPageView(data) {
    const client = this.getClient();
    const { page, userId, sessionId, referrer, userAgent } = data;
    
    const today = new Date().toISOString().split('T')[0];
    const timestamp = Date.now();

    // Increment page view counter
    await client.incr(`pageviews:${page}:${today}`);
    await client.incr(`pageviews:total:${today}`);
    await client.incr(`pageviews:${page}:all`);

    // Store detailed view data
    const viewData = {
      page,
      userId: userId || 'anonymous',
      sessionId,
      referrer: referrer || 'direct',
      userAgent: userAgent || 'unknown',
      timestamp
    };

    await client.lPush(`pageviews:${page}:details`, JSON.stringify(viewData));
    await client.expire(`pageviews:${page}:details`, 2592000); // 30 days

    // Track unique visitors
    if (userId) {
      await client.sAdd(`unique_visitors:${today}`, userId.toString());
    }
    await client.sAdd(`unique_sessions:${today}`, sessionId);

    return true;
  }

  static async getPageViews(page, days = 7) {
    const client = this.getClient();
    const views = [];

    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const count = await client.get(`pageviews:${page}:${dateStr}`);
      views.unshift({
        date: dateStr,
        count: parseInt(count) || 0
      });
    }

    return views;
  }

  static async getTotalPageViews(page) {
    const client = this.getClient();
    const count = await client.get(`pageviews:${page}:all`);
    return parseInt(count) || 0;
  }

  // Project/Content Tracking
  static async trackClick(resourceType, resourceId, userId) {
    const client = this.getClient();
    const today = new Date().toISOString().split('T')[0];

    await client.incr(`clicks:${resourceType}:${resourceId}:${today}`);
    await client.incr(`clicks:${resourceType}:${resourceId}:all`);

    if (userId) {
      await client.sAdd(`clicks:${resourceType}:${resourceId}:users`, userId.toString());
    }

    return true;
  }

  static async getClickCount(resourceType, resourceId, period = 'all') {
    const client = this.getClient();
    const key = period === 'all' 
      ? `clicks:${resourceType}:${resourceId}:all`
      : `clicks:${resourceType}:${resourceId}:${period}`;

    const count = await client.get(key);
    return parseInt(count) || 0;
  }

  static async getPopularContent(resourceType, limit = 10) {
    const client = this.getClient();
    const keys = await client.keys(`clicks:${resourceType}:*:all`);
    
    const results = await Promise.all(
      keys.map(async (key) => {
        const count = await client.get(key);
        const id = key.split(':')[2];
        return { id, count: parseInt(count) || 0 };
      })
    );

    return results
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }

  // Visitor Stats
  static async getUniqueVisitors(date) {
    const client = this.getClient();
    const dateStr = date || new Date().toISOString().split('T')[0];
    
    const count = await client.sCard(`unique_visitors:${dateStr}`);
    return count;
  }

  static async getUniqueSessions(date) {
    const client = this.getClient();
    const dateStr = date || new Date().toISOString().split('T')[0];
    
    const count = await client.sCard(`unique_sessions:${dateStr}`);
    return count;
  }

  // Referrer Tracking
  static async trackReferrer(referrer) {
    const client = this.getClient();
    const today = new Date().toISOString().split('T')[0];
    
    await client.zIncrBy(`referrers:${today}`, 1, referrer);
    await client.expire(`referrers:${today}`, 2592000); // 30 days
  }

  static async getTopReferrers(date, limit = 10) {
    const client = this.getClient();
    const dateStr = date || new Date().toISOString().split('T')[0];
    
    const referrers = await client.zRangeWithScores(`referrers:${dateStr}`, 0, limit - 1, {
      REV: true
    });

    return referrers.map(item => ({
      referrer: item.value,
      count: item.score
    }));
  }

  // Dashboard Stats
  static async getDashboardStats() {
    const client = this.getClient();
    const today = new Date().toISOString().split('T')[0];
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    const [
      todayViews,
      yesterdayViews,
      uniqueVisitors,
      uniqueSessions
    ] = await Promise.all([
      client.get(`pageviews:total:${today}`),
      client.get(`pageviews:total:${yesterdayStr}`),
      this.getUniqueVisitors(today),
      this.getUniqueSessions(today)
    ]);

    return {
      today: {
        views: parseInt(todayViews) || 0,
        visitors: uniqueVisitors,
        sessions: uniqueSessions
      },
      yesterday: {
        views: parseInt(yesterdayViews) || 0
      },
      change: {
        views: ((parseInt(todayViews) || 0) - (parseInt(yesterdayViews) || 0))
      }
    };
  }

  // Real-time Stats
  static async getCurrentOnline() {
    const client = this.getClient();
    const fiveMinutesAgo = Date.now() - 300000;
    
    const sessions = await client.keys('session:*');
    let activeCount = 0;

    for (const session of sessions) {
      const lastActive = await client.get(session);
      if (lastActive && parseInt(lastActive) > fiveMinutesAgo) {
        activeCount++;
      }
    }

    return activeCount;
  }

  static async updateSessionActivity(sessionId) {
    const client = this.getClient();
    await client.set(`session:${sessionId}`, Date.now(), {
      EX: 300 // 5 minutes expiry
    });
  }

  // Event Tracking
  static async trackEvent(eventName, eventData) {
    const client = this.getClient();
    const today = new Date().toISOString().split('T')[0];
    
    await client.incr(`events:${eventName}:${today}`);
    
    const event = {
      name: eventName,
      data: eventData,
      timestamp: Date.now()
    };
    
    await client.lPush(`events:${eventName}:log`, JSON.stringify(event));
    await client.lTrim(`events:${eventName}:log`, 0, 999); // Keep last 1000 events
  }

  static async getEventCount(eventName, date) {
    const client = this.getClient();
    const dateStr = date || new Date().toISOString().split('T')[0];
    
    const count = await client.get(`events:${eventName}:${dateStr}`);
    return parseInt(count) || 0;
  }
}

module.exports = Analytics;