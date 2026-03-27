# Voice AI Assistant Builder - Backend

Python Flask REST API for the Voice AI Assistant Builder.

## Project Structure

```
backend/
├── app/
│   ├── __init__.py          # Flask app factory
│   ├── routes/              # API endpoints
│   │   ├── agents.py        # Agent management
│   │   ├── voices.py        # Voice selection
│   │   └── business.py      # Business types & services
│   ├── services/            # Business logic
│   │   ├── agent_service.py # Agent operations
│   │   └── knowledge_service.py # Knowledge management
│   └── models/              # Data models
│       └── models.py        # Agent and Voice models
├── config.py                # Configuration
├── run.py                   # Entry point
└── requirements.txt         # Dependencies
```

## Setup & Installation

### 1. Install Python 3.10+

### 2. Create Virtual Environment

\`\`\`bash
python -m venv venv

# Windows
venv\\Scripts\\activate

# macOS/Linux
source venv/bin/activate
\`\`\`

### 3. Install Dependencies

\`\`\`bash
pip install -r requirements.txt
\`\`\`

### 4. Run Development Server

\`\`\`bash
python run.py
\`\`\`

Server will run on `http://localhost:5000`

## API Endpoints

### Agents
- `GET /api/agents` - List all agents
- `POST /api/agents/create` - Create new agent
- `GET /api/agents/<agent_id>` - Get agent details
- `POST /api/agents/<agent_id>/knowledge` - Upload knowledge
- `POST /api/agents/<agent_id>/build` - Build agent
- `POST /api/agents/<agent_id>/test` - Test agent
- `GET /api/agents/<agent_id>/status` - Get build status

### Voices
- `GET /api/voices` - Get all voices
- `GET /api/voices/<voice_id>` - Get voice details
- `GET /api/voices/<voice_id>/preview` - Preview voice

### Business
- `GET /api/business-types` - Get all business types
- `GET /api/business-types/<business_id>` - Get business type details
- `GET /api/business-services/<business_id>` - Get services for business

## Environment Variables

Create a `.env` file:

\`\`\`
FLASK_ENV=development
FLASK_APP=run.py
\`\`\`

## Testing

\`\`\`bash
python -m pytest
\`\`\`

## Production Deployment

For production, use WSGI server like Gunicorn:

\`\`\`bash
gunicorn --bind 0.0.0.0:5000 run:app
\`\`\`
