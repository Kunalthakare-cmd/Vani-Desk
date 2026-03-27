# Voice AI Assistant Builder - Production SaaS Platform

Build custom voice AI agents in minutes. No coding required.

## 🎯 Overview

A modern SaaS platform for creating and deploying voice AI assistants for businesses and personal use. Built with React, Tailwind CSS, Framer Motion, and Flask.

**Features:**
- ⚡ Create agents in 6-7 seconds
- 🎤 Real-time voice conversations
- 📚 Custom knowledge ingestion
- 🌐 Multi-language support
- 🏢 Enterprise-ready security
- 🚀 Easy deployment

## 📁 Project Structure

```
Voice AI Assistant Builder/
├── frontend/                    # React SPA
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/              # Page components
│   │   ├── hooks/              # Custom React hooks
│   │   ├── api/                # API client
│   │   ├── constants/          # Constants & data
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── globals.css
│   ├── public/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── package.json
│   └── .gitignore
│
├── backend/                     # Flask REST API
│   ├── app/
│   │   ├── routes/             # API endpoints
│   │   ├── services/           # Business logic
│   │   ├── models/             # Data models
│   │   └── __init__.py
│   ├── config.py               # Configuration
│   ├── run.py                  # Entry point
│   ├── requirements.txt        # Python dependencies
│   ├── README.md
│   └── .gitignore
│
└── README.md                    # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ & npm
- Python 3.10+
- Git

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

Frontend runs on `http://localhost:3000` (or 5173 with Vite)

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run development server
python run.py
```

Backend runs on `http://localhost:5000`

## 🏗️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool & dev server
- **Tailwind CSS** - Utility-first CSS
- **Framer Motion** - Animations
- **Lucide React** - Icons
- **Axios** - HTTP client

### Backend
- **Flask** - Web framework
- **Flask-CORS** - Cross-origin support
- **Werkzeug** - WSGI utilities
- **Python 3.10+**

## 📖 Website Structure

### 1. Landing Page (Home)
- Hero section with CTA buttons
- How It Works flow (4 steps)
- Use Cases grid (8 categories)
- Why Choose Us features
- Final CTA section
- Footer with links

### 2. Wizard Flow (7 Steps)

**Step 1: Select Assistant Type**
- Personal Voice Assistant
- Business Voice Assistant

**Step 2: Select Business Category**
- Healthcare, Banking, Hotel, Real Estate, Retail, Education, Logistics, Government, Insurance, E-Commerce, Restaurants, Telecom

**Step 3: Select Service Type**
- Dynamically loaded based on selected category
- ~4 services per category

**Step 4: Agent Configuration**
- Agent name input
- Personality selection (Friendly, Professional, Formal, Casual)
- Voice selection (4 voices with preview)
- Language selection (English, Hindi, Marathi, Mixed)
- Agent prompt/instructions textarea

**Step 5: Knowledge Input**
- Document upload (PDF, DOCX, TXT)
- FAQ CSV upload
- Website URL scraping
- Manual business description

**Step 6: Build Agent**
- Loading animation (6-7 seconds)
- Progress indication
- Success screen

**Step 7: Test Agent**
- Phone call interface simulation
- Voice call button with animations
- Chat transcript panel
- Message input
- Mic on/off toggle

## 🔌 API Endpoints

### Agents
```
GET    /api/agents                    # List all agents
POST   /api/agents/create             # Create new agent
GET    /api/agents/<agent_id>         # Get agent details
POST   /api/agents/<agent_id>/knowledge # Upload knowledge
POST   /api/agents/<agent_id>/build   # Build agent
POST   /api/agents/<agent_id>/test    # Test agent
GET    /api/agents/<agent_id>/status  # Get build status
```

### Voices
```
GET    /api/voices                    # Get all voices
GET    /api/voices/<voice_id>         # Get voice details
GET    /api/voices/<voice_id>/preview # Preview voice
```

### Business
```
GET    /api/business-types            # Get all business types
GET    /api/business-types/<id>       # Get business type details
GET    /api/business-services/<id>    # Get services for business
```

## 📊 Component Hierarchy

```
App
├── HomePage
│   ├── HeroSection
│   ├── HowItWorks
│   ├── UseCases
│   ├── WhyChooseUs
│   ├── CTASection
│   └── Footer
│
└── WizardPage
    ├── Header
    ├── ProgressBar
    ├── Step1SelectAssistantType
    ├── Step2SelectBusinessCategory
    ├── Step3SelectServiceType
    ├── Step4AgentConfiguration
    ├── Step5KnowledgeInput
    ├── Step6BuildAgent
    ├── Step7TestAgent
    └── WizardNavigation
```

## 🎨 UI/UX Features

- **Modern SaaS Design**: Clean, minimal, professional
- **Soft Gradients**: Primary color gradients throughout
- **Smooth Animations**: Framer Motion for fluid transitions
- **Responsive Design**: Mobile-first, tablet & desktop support
- **Component-Based**: Reusable, maintainable components
- **Progress Indicators**: Step indicators, progress bars
- **Empty States**: Illustrated empty state designs
- **Hover Effects**: Interactive feedback

## 🔐 Security Features

- CORS enabled for frontend/backend communication
- File upload validation (size & type)
- Input sanitization
- Secure session handling
- Environment variables for sensitive data

## 📱 Responsive Breakpoints

- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

## 🎯 Key Features Implemented

✅ 7-step wizard with validation
✅ Real-time form state management
✅ Progressive step animations
✅ Voice call simulation interface
✅ Drag-and-drop knowledge upload (UI ready)
✅ Business category service mapping
✅ Multi-language support
✅ RESTful API with proper error handling
✅ Data persistence in JSON files
✅ Smooth navigation and transitions
✅ Loading states and animations
✅ Success confirmations

## 🔄 Workflow

1. User lands on homepage
2. Clicks "Create AI Agent" CTA
3. Selects assistant type (Personal or Business)
4. Selects business category (if Business)
5. Selects service type (if Business)
6. Configures agent (name, voice, personality, language, prompt)
7. Uploads knowledge base (optional)
8. Agent builds for 6-7 seconds
9. Tests agent with simulated voice call
10. Gets agent ID for deployment

## 🚀 Deployment

### Frontend (Vercel/Netlify)
```bash
# Build
npm run build

# Deploy
# Push to GitHub and connect to Vercel/Netlify
```

### Backend (Heroku/Railway/Render)
```bash
# Create Procfile
echo "web: gunicorn run:app" > Procfile

# Deploy
git push heroku main
```

### Environment Variables

**Frontend (.env)**
```
VITE_API_URL=https://api.yourdomain.com/api
```

**Backend (.env)**
```
FLASK_ENV=production
DATABASE_URL=<your-db-url>
```

## 📚 Data Models

### Agent
```
{
  id: string
  name: string
  type: 'personal' | 'business'
  personality: 'friendly' | 'professional' | 'formal' | 'casual'
  voice: string (voice_id)
  language: string
  prompt: string
  businessCategory: string
  serviceType: string
  status: 'pending' | 'building' | 'ready' | 'error'
  createdAt: ISO8601
  updatedAt: ISO8601
  builtAt: ISO8601
}
```

### Voice
```
{
  id: string
  name: string
  gender: 'Male' | 'Female'
  language: string
  accent: string
  audioUrl: string
  sampleRate: number
}
```

## 🎓 Learning Resources

- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion)
- [Flask Documentation](https://flask.palletsprojects.com)
- [Vite Documentation](https://vitejs.dev)

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📝 License

MIT License - feel free to use this for your projects!

## 📧 Support

For issues or questions, please open an issue on GitHub or contact support@voiceai.app

---

**Built with ❤️ for creators and businesses**
