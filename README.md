# Analytics Service

Analytics and tracking microservice for the DevPortfolio application. Handles page views, user activity tracking, statistics, and real-time analytics.

## 🚀 Features

- Page view tracking
- User activity monitoring
- Real-time analytics
- Popular content tracking
- Visit statistics
- Geographic data (optional)
- Custom event tracking
- Analytics dashboard data
- Performance metrics

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Cache/Database:** Redis
- **Authentication:** JWT verification (for admin routes)
- **Security:** Helmet, express-rate-limit

## 📋 Prerequisites

- Node.js (v14 or higher)
- Redis (v6 or higher)
- npm or yarn

## 🔧 Installation

1. Clone the repository:
\\\ash
git clone https://github.com/yourusername/analytics-service.git
cd analytics-service
\\\

2. Install dependencies:
\\\ash
npm install
\\\

3. Create a \.env\ file:
\\\nv
PORT=3006
NODE_ENV=development
REDIS_URL=redis://localhost:6379

AUTH_SERVICE_URL=http://localhost:3001
ALLOWED_ORIGINS=http://localhost:3000
\\\

4. Start Redis:
\\\ash
redis-server
# or on Windows with Redis service
net start Redis
\\\

5. Start the service:
\\\ash
npm start
\\\

## 📡 API Endpoints

### Public Routes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | \/api/analytics/track\ | Track page view/event | No |
| GET | \/api/analytics/popular\ | Get popular content | No |

### Admin Routes (Auth Required)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | \/api/analytics/stats\ | Get overall statistics | Yes |
| GET | \/api/analytics/views/:resource\ | Get views for resource | Yes |
| GET | \/api/analytics/events\ | Get tracked events | Yes |
| GET | \/api/analytics/realtime\ | Get real-time data | Yes |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | \/\ | Service health check |

## 📝 Example Requests

### Track Page View
\\\ash
curl -X POST http://localhost:3006/api/analytics/track \\
  -H "Content-Type: application/json" \\
  -d '{
    "type": "page_view",
    "resource": "/projects/my-project",
    "resourceId": "123",
    "userId": "456",
    "metadata": {
      "referrer": "https://google.com",
      "userAgent": "Mozilla/5.0..."
    }
  }'
\\\

### Track Custom Event
\\\ash
curl -X POST http://localhost:3006/api/analytics/track \\
  -H "Content-Type: application/json" \\
  -d '{
    "type": "button_click",
    "resource": "download_resume",
    "metadata": {
      "buttonId": "resume-btn"
    }
  }'
\\\

### Get Statistics (Admin)
\\\ash
curl -X GET http://localhost:3006/api/analytics/stats \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
\\\

### Get Popular Content
\\\ash
curl -X GET http://localhost:3006/api/analytics/popular?limit=10
\\\

### Get Views for Specific Resource (Admin)
\\\ash
curl -X GET http://localhost:3006/api/analytics/views/project-123 \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
\\\

## 🗄️ Redis Data Structure

### Page Views Counter
\\\
Key: views:{resourceType}:{resourceId}
Type: String (counter)
Example: views:project:123 -> "150"
\\\

### Events List
\\\
Key: events:{date}
Type: List
Example: events:2024-01-01 -> [{event1}, {event2}, ...]
\\\

### Popular Content (Sorted Set)
\\\
Key: popular:{resourceType}
Type: Sorted Set
Example: popular:projects -> {project_id: view_count}
\\\

### Real-time Activity
\\\
Key: realtime:active
Type: Sorted Set (with timestamps)
Example: realtime:active -> {user_id: last_active_timestamp}
\\\

## 🔒 Security Features

- JWT token verification for admin routes
- HTTP security headers with Helmet
- Rate limiting on tracking endpoints
- CORS configuration
- Input validation
- Redis connection encryption (production)

## 🌐 Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| PORT | Server port | No | 3006 |
| NODE_ENV | Environment | No | development |
| REDIS_URL | Redis connection string | Yes | - |
| AUTH_SERVICE_URL | Auth service URL | Yes | - |
| ALLOWED_ORIGINS | CORS origins | No | * |

## 📊 Analytics Metrics

### Tracked Metrics
- Page views per resource
- Unique visitors
- Popular content
- Real-time active users
- Event tracking
- Session duration
- Referrer data
- User agent info

### Time-based Analytics
- Views per day/week/month
- Peak activity times
- Trending content
- User retention

## 🚀 Deployment

### Railway/Render

1. Push to GitHub
2. Connect repository
3. Add environment variables
4. Add Redis database (or use Redis Cloud)
5. Deploy!

### Docker

\\\dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3006
CMD ["npm", "start"]
\\\

### Docker Compose (with Redis)

\\\yaml
version: '3.8'
services:
  analytics:
    build: .
    ports:
      - "3006:3006"
    environment:
      - REDIS_URL=redis://redis:6379
    depends_on:
      - redis
  
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data

volumes:
  redis-data:
\\\

## 📊 Project Structure

\\\
analytics-service/
├── src/
│   ├── config/
│   │   └── redis.js
│   ├── controllers/
│   │   └── analyticsController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── rateLimit.js
│   ├── routes/
│   │   └── analytics.js
│   ├── services/
│   │   └── analyticsService.js
│   └── server.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
\\\

## 🔍 Use Cases

1. **Portfolio Dashboard:** Display view counts on projects/blog posts
2. **Admin Analytics:** Monitor site performance and popular content
3. **A/B Testing:** Track user interactions with different features
4. **Performance Monitoring:** Identify slow pages or issues
5. **User Behavior:** Understand how visitors navigate your site

## 📈 Future Enhancements

- Geographic analytics
- Custom funnel tracking
- Conversion tracking
- A/B testing framework
- Heat maps
- Session replay
- Advanced reporting

## 📄 License

MIT

## 👤 Author

Your Name
- GitHub: [@yourusername](https://github.com/yourusername)
