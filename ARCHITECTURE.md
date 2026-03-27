# 📖 Architecture & Developer Guide

## System Architecture

### High-Level Architecture

```
┌─────────────────────┐
│   Web Browser       │
├─────────────────────┤
│  React SPA (Vite)   │
│  - Components       │
│  - State Management │
│  - Routing          │
├─────────────────────┤
│  HTTP/REST API      │
│  (Axios Client)     │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Flask Backend     │
├─────────────────────┤
│  Routes             │
│  - /agents          │
│  - /voices          │
│  - /business        │
├─────────────────────┤
│  Services           │
│  - Agent Service    │
│  - Knowledge Service│
├─────────────────────┤
│  Data Storage       │
│  - JSON Files       │
└─────────────────────┘
```

### Data Flow

```
User Input (Frontend)
        ↓
React Component State
        ↓
API Call (Axios)
        ↓
Flask Route Handler
        ↓
Service Layer Logic
        ↓
Data Persistence
        ↓
Response JSON
        ↓
Frontend State Update
        ↓
UI Re-render
```

## Component State Management

### useWizardState Hook

The wizard uses a custom hook for state management:

```javascript
// State structure
{
  assistantType: 'personal' | 'business' | null,
  businessCategory: string | null,
  serviceType: string | null,
  agentName: string,
  personality: 'friendly' | 'professional' | 'formal' | 'casual',
  voice: string (voice_id),
  language: string (language_id),
  prompt: string,
  knowledge: Array<string>,
  agentId: string | null
}
```

### Step Validation Logic

```
Step 1: ✓ assistantType selected
Step 2: ✓ businessCategory selected (or personal)
Step 3: ✓ serviceType selected (or personal)
Step 4: ✓ agentName, personality, voice, language, prompt filled
Step 5: ✓ agentName filled (knowledge optional)
Step 6: → Automatic build process
Step 7: ✓ Testing interface
```

## API Response Formats

### Create Agent Response
```json
{
  "agentId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Agent created successfully",
  "agent": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Sarah Healthcare Bot",
    "type": "business",
    "personality": "friendly",
    "voice": "voice1",
    "language": "en",
    "prompt": "You are a polite healthcare...",
    "businessCategory": "healthcare",
    "serviceType": "appointments",
    "status": "created",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Build Agent Response
```json
{
  "agentId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "ready",
  "message": "Agent built successfully",
  "buildTime": 6.5
}
```

### Test Agent Response
```json
{
  "agentId": "550e8400-e29b-41d4-a716-446655440000",
  "userMessage": "I need to book an appointment",
  "agentResponse": "That's a great question! Let me help you with that.",
  "timestamp": "2024-01-15T10:35:00.000Z"
}
```

## File Organization Best Practices

### Frontend File Naming
- Components: PascalCase (.jsx)
- Hooks: camelCase with 'use' prefix (.js)
- Utilities: camelCase (.js)
- Constants: camelCase or UPPER_CASE (.js)
- CSS: kebab-case (.css)

### Backend File Naming
- Routes: module_name.py (lowercase)
- Services: snake_case.py
- Models: models.py or dataclasses
- Config: config.py

## Performance Optimization

### Frontend Optimizations

1. **Code Splitting**
   ```javascript
   // Future: Lazy load routes
   const WizardPage = lazy(() => import('./pages/WizardPage'));
   ```

2. **Image Optimization**
   - Use WebP format with fallbacks
   - Implement lazy loading
   - Optimize SVGs

3. **Bundle Analysis**
   ```bash
   npm install -D rollup-plugin-visualizer
   ```

### Backend Optimizations

1. **Caching**
   ```python
   from functools import lru_cache
   
   @lru_cache(maxsize=128)
   def get_business_types():
       return BUSINESS_TYPES
   ```

2. **Database Indexing** (when upgrading to DB)
   - Index agent_id, user_id, created_at

3. **API Rate Limiting**
   ```python
   from flask_limiter import Limiter
   limiter = Limiter(app)
   @limiter.limit("100 per hour")
   ```

## Error Handling

### Frontend Error Handling

```javascript
try {
  const response = await agentAPI.createAgent(data);
  // Success
} catch (error) {
  // Handle different error types
  if (error.response?.status === 400) {
    // Bad request - validation error
  } else if (error.response?.status === 500) {
    // Server error
  } else if (error.code === 'ECONNABORTED') {
    // Timeout
  }
}
```

### Backend Error Handling

```python
@agents_bp.route('/create', methods=['POST'])
def create_agent():
    try:
        data = request.get_json()
        # Validation
        if not data.get('agentName'):
            return jsonify({'error': 'Agent name required'}), 400
        # Processing
        return jsonify(result), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500
```

## Testing Strategy

### Frontend Testing
```javascript
// Component testing with Vitest
describe('Step1SelectAssistantType', () => {
  it('should select assistant type', () => {
    // Test implementation
  });
});
```

### Backend Testing
```python
# API testing with pytest
def test_create_agent(client):
    response = client.post('/api/agents/create', json={
        'agentName': 'Test Agent',
        # ... other fields
    })
    assert response.status_code == 201
```

## Security Considerations

### Frontend Security
- ✅ Input validation before API calls
- ✅ Sanitize user input
- ✅ HTTPS only in production
- ✅ Secure storage of tokens (if added)
- ✅ CSP headers

### Backend Security
- ✅ CORS properly configured
- ✅ Input validation on server
- ✅ File upload validation
- ✅ SQL injection prevention (when using DB)
- ✅ HTTPS enforcement
- ✅ Rate limiting
- ✅ Secure headers (Helmet.js equivalent)

## Deployment Checklist

### Before Deployment

**Frontend**
- [ ] Remove console.log statements
- [ ] Update API URL to production
- [ ] Test in production mode: `npm run build && npm run preview`
- [ ] Check bundle size
- [ ] Test on multiple devices/browsers
- [ ] Update analytics/tracking codes

**Backend**
- [ ] Set FLASK_ENV=production
- [ ] Update CORS origins
- [ ] Configure proper database (if needed)
- [ ] Set up logging
- [ ] Configure secret keys
- [ ] Test with production server (Gunicorn)
- [ ] Set up monitoring/alerts

### Deployment Platforms

**Frontend**
- Vercel (recommended - free tier available)
- Netlify
- AWS S3 + CloudFront
- GitHub Pages (static only)

**Backend**
- Heroku (deprecated but still available)
- Railway (recommended)
- Render
- AWS EC2
- DigitalOcean

## Monitoring & Logging

### Frontend Logging
```javascript
// Use environment-based logging
const log = (message, data) => {
  if (import.meta.env.DEV) {
    console.log(message, data);
  }
};
```

### Backend Logging
```python
import logging

logger = logging.getLogger(__name__)

@app.before_request
def log_request():
    logger.info(f"{request.method} {request.path}")
```

## Future Enhancements

### Phase 2 Features
- Real AI integration (OpenAI, Anthropic)
- User authentication & authorization
- Persistent database (PostgreSQL)
- Agent editing & updating
- Real voice call integration
- Analytics dashboard
- Payment integration (Stripe)

### Phase 3 Features
- Multi-language support enhancements
- Advanced NLP capabilities
- Agent marketplace
- Team collaboration
- API for third-party integration
- Mobile app (React Native)

## Debugging Tips

### Frontend
```javascript
// React DevTools browser extension
// Vite debug mode
import.meta.hot?.accept()

// Component inspect
console.log(JSON.stringify(wizardData, null, 2))
```

### Backend
```python
# Flask debug toolbar
from flask_debugtoolbar import DebugToolbarExtension
toolbar = DebugToolbarExtension(app)

# Logging
app.logger.debug(f"Agent data: {agent_data}")

# Python debugger
import pdb; pdb.set_trace()
```

## Configuration Files Reference

### vite.config.js
```javascript
- Port configuration
- Proxy setup for API
- Build optimization
```

### tailwind.config.js
```javascript
- Theme colors
- Custom fonts
- Responsive breakpoints
- Custom utilities
```

### Flask config.py
```python
- Debug mode
- File upload limits
- CORS settings
- Database URL
```

---

This guide provides a comprehensive overview of the system architecture and development practices. For specific implementation details, refer to the component-specific README files.
