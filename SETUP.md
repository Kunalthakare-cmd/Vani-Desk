# 🚀 Voice AI Assistant Builder - Complete Setup Guide

## System Requirements

- **Node.js**: 18.0.0 or higher
- **npm**: 9.0.0 or higher
- **Python**: 3.10 or higher
- **Git**: Latest version
- **RAM**: 4GB minimum
- **Disk Space**: 2GB for dependencies

## 📋 Pre-Setup Checklist

- [ ] Node.js and npm installed and verified
- [ ] Python installed and verified
- [ ] Git installed and configured
- [ ] Code editor (VS Code recommended)
- [ ] Admin/sudo access if needed

## 🔧 Step-by-Step Setup

### 1. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create environment file
# Create a file named .env.local with:
# VITE_API_URL=http://localhost:5000/api

# Run development server
npm run dev
```

**Expected Output:**
```
  VITE v5.0.0  ready in 234 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Upgrade pip
pip install --upgrade pip

# Install dependencies
pip install -r requirements.txt

# Create required directories
mkdir agents_data knowledge_data uploads

# Run development server
python run.py
```

**Expected Output:**
```
 * Running on http://127.0.0.1:5000
 * Debug mode: on
```

## ✅ Verification

### Check Frontend
Open browser: `http://localhost:3000` or `http://localhost:5173`
- You should see the landing page
- Hero section visible
- All sections load correctly

### Check Backend
Open browser: `http://localhost:5000/api`
- Should see JSON response with API info
- Status: 200 OK

### Check Frontend-Backend Communication
1. Open landing page
2. Click "Create AI Agent"
3. Navigate through wizard steps
4. Should see smooth transitions without errors

## 🌐 Environment Variables

### Frontend (.env.local or .env)
```env
VITE_API_URL=http://localhost:5000/api
```

### Backend (.env)
```env
FLASK_ENV=development
FLASK_DEBUG=1
```

## 📦 Installing Additional Packages

### Frontend
```bash
cd frontend
npm install package-name
```

### Backend
```bash
cd backend
pip install package-name
pip freeze > requirements.txt
```

## 🛠️ Troubleshooting

### Frontend Issues

**Port 3000/5173 already in use:**
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:3000 | xargs kill -9
```

**Node modules issue:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Backend Issues

**Python virtual environment not activating:**
```bash
# Ensure you're in the backend directory
cd backend

# Try alternative activation
python -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # macOS/Linux
```

**Port 5000 already in use:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9
```

**Dependencies installation fails:**
```bash
# Upgrade pip first
pip install --upgrade pip

# Try installing with verbose output
pip install -r requirements.txt -v
```

## 🎯 Quick Development Workflow

### Terminal Setup (Recommended)

**Option 1: Two Terminal Windows**
```bash
# Terminal 1: Backend
cd backend
source venv/bin/activate  # or venv\Scripts\activate
python run.py

# Terminal 2: Frontend
cd frontend
npm run dev
```

**Option 2: Using npm-run-all (One Terminal)**
```bash
# In root directory, install globally
npm install -g npm-run-all

# Create scripts in package.json
"dev": "npm-run-all -p backend frontend"
"backend": "cd backend && python run.py"
"frontend": "cd frontend && npm run dev"
```

## 🧪 Testing the Application

### Manual Testing Checklist

- [ ] Landing page loads
- [ ] All animations work smoothly
- [ ] Hero CTA button navigates to wizard
- [ ] Wizard Step 1 (Type selection) works
- [ ] Wizard Step 2 (Category selection) works
- [ ] Wizard Step 3 (Service selection) works
- [ ] Wizard Step 4 (Configuration) works
- [ ] Wizard Step 5 (Knowledge upload) works
- [ ] Wizard Step 6 (Build) shows 6-7 second animation
- [ ] Wizard Step 7 (Test) simulates call correctly
- [ ] Navigation buttons work (Previous/Next)
- [ ] API calls return correct data
- [ ] No console errors

## 📱 Testing on Different Devices

### Desktop
- Test on 1920x1080, 1366x768, 1024x768
- Test with different browsers (Chrome, Firefox, Safari)

### Tablet
- iPad (768x1024)
- iPad Pro (1024x1366)

### Mobile
- iPhone 12 (390x844)
- Android devices (375x667)

## 🔄 Git Workflow

```bash
# Initialize git (if not already)
git init

# Stage changes
git add .

# Commit
git commit -m "Initialize Voice AI Assistant Builder"

# Add remote (optional)
git remote add origin <your-repo-url>

# Push
git push -u origin main
```

## 📊 Project Size

- Frontend dependencies: ~400MB
- Backend dependencies: ~100MB
- Total with source: ~500MB

## 🚀 Next Steps

1. **Customize Colors**: Edit `frontend/tailwind.config.js`
2. **Add More Voices**: Update `backend/app/routes/voices.py`
3. **Implement Real AI**: Integrate with OpenAI, Anthropic, etc.
4. **Database**: Add PostgreSQL/MongoDB for persistence
5. **Authentication**: Add user login with Auth0 or Firebase
6. **Deployment**: Deploy to Vercel (frontend) and Heroku (backend)

## 📚 Useful Commands

### Frontend
```bash
# Development
npm run dev

# Build
npm run build

# Preview build
npm run preview

# Lint
npm run lint
```

### Backend
```bash
# Development
python run.py

# Production
gunicorn --bind 0.0.0.0:5000 run:app

# Create requirements file
pip freeze > requirements.txt
```

## 🆘 Getting Help

- Check the README.md files in frontend/ and backend/
- Review component comments and JSDoc
- Check browser console for errors (F12)
- Check terminal output for server errors
- Read the main README.md for architecture details

## 🎓 Learning Resources

- [React Documentation](https://react.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Framer Motion Documentation](https://www.framer.com/motion/)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [Vite Documentation](https://vitejs.dev/guide/)

---

**Happy coding! 🚀**

If you encounter any issues, please check the troubleshooting section or review the component-specific README files.
