# Voice AI Assistant Builder - Frontend Documentation

React SPA with Tailwind CSS, Framer Motion, and component-based architecture.

## 📁 Folder Structure

```
frontend/
├── src/
│   ├── components/              # Reusable UI components
│   │   ├── HeroSection.jsx
│   │   ├── HowItWorks.jsx
│   │   ├── UseCases.jsx
│   │   ├── WhyChooseUs.jsx
│   │   ├── CTASection.jsx
│   │   ├── Header.jsx
│   │   ├── ProgressBar.jsx
│   │   ├── Footer.jsx
│   │   ├── Step1SelectAssistantType.jsx
│   │   ├── Step2SelectBusinessCategory.jsx
│   │   ├── Step3SelectServiceType.jsx
│   │   ├── Step4AgentConfiguration.jsx
│   │   ├── Step5KnowledgeInput.jsx
│   │   ├── Step6BuildAgent.jsx
│   │   ├── Step7TestAgent.jsx
│   │   └── WizardNavigation.jsx
│   │
│   ├── pages/                   # Page-level components
│   │   ├── HomePage.jsx
│   │   └── WizardPage.jsx
│   │
│   ├── hooks/                   # Custom React hooks
│   │   └── useWizardState.js    # Wizard state management
│   │
│   ├── api/                     # API integration
│   │   └── client.js            # Axios instance & API calls
│   │
│   ├── constants/               # Constants and static data
│   │   └── data.js              # Business types, services, voices, etc.
│   │
│   ├── App.jsx                  # Root component
│   ├── main.jsx                 # Entry point
│   └── globals.css              # Global styles
│
├── public/                       # Static assets
├── index.html                    # HTML template
├── vite.config.js               # Vite configuration
├── tailwind.config.js           # Tailwind CSS configuration
├── postcss.config.js            # PostCSS configuration
├── package.json                 # Dependencies
└── .gitignore
```

## 🎯 Component Overview

### Landing Page Components

#### HeroSection
- Main headline with gradient text
- Subheading and CTA buttons
- Stats display (6s, 1000+, 99.9%)
- Animation: staggered fade-in

#### HowItWorks
- 4-step process visualization
- Connection lines between steps
- Icons and descriptions

#### UseCases
- 8 use case cards in grid
- Icons and descriptions
- Hover animations

#### WhyChooseUs
- 6 feature cards
- Icons, titles, descriptions
- Grid layout

#### CTASection
- Large gradient background
- Prominent call-to-action
- Final conversion push

#### Footer
- Company info
- Links (Product, Company, Connect)
- Social media links
- Legal links

### Wizard Components

#### Header
- Logo/branding
- Step indicator display
- Minimal, always visible

#### ProgressBar
- Top of page progress indication
- Animated width based on step
- Visual feedback for progress

#### Step 1: Select Assistant Type
- Two large card options
- Personal vs Business
- Feature lists for each
- Selection animation

#### Step 2: Select Business Category
- 12 category cards in grid
- Icons, labels, descriptions
- Hover animations
- Selection feedback

#### Step 3: Select Service Type
- List-based service selection
- Dynamic loading based on category
- Descriptions
- Smooth transitions

#### Step 4: Agent Configuration
- Text input for agent name
- Personality selection (4 options)
- Voice selection (4 voices)
- Language selection (4 languages)
- Large textarea for prompt
- Form layout with clear labels

#### Step 5: Knowledge Input
- Tab-based upload method selection
- Document upload area
- URL input form
- Textarea for business description
- Added knowledge list with delete

#### Step 6: Build Agent
- Dual state (building/success)
- Loading animation (6-7 seconds)
- Progress bar
- Stage indicators
- Success screen with checkmarks

#### Step 7: Test Agent
- Dual state (waiting/calling)
- Phone call simulation
- Message chat interface
- Voice controls (mic, volume)
- Message input and send button

#### WizardNavigation
- Previous/Next buttons
- Step indicator
- Progress bar
- Disabled state for invalid steps

## 🎨 Styling System

### Tailwind Configuration

**Colors:**
- Primary: #7c3aed (purple)
- Secondary: #0f172a (dark blue/navy)
- Neutrals: gray shades

**Components (defined in globals.css):**
```css
.btn-primary      /* Primary button style */
.btn-secondary    /* Secondary button style */
.btn-outline      /* Outline button style */
.card            /* Card component style */
.badge           /* Badge/label style */
```

### Responsive Design
- Mobile-first approach
- Tailwind breakpoints: sm, md, lg
- Flexible grid layouts
- Touch-friendly buttons (min 48px)

## 🔗 API Integration

### API Client (`api/client.js`)

Configured Axios instance with:
- Base URL routing to `/api`
- CORS handling
- Request/response interceptors
- Error handling

### API Methods

```javascript
agentAPI.getVoices()                          // GET /voices
agentAPI.getBusinessServices(business)        // GET /business-services/{business}
agentAPI.getBusinessTypes()                   // GET /business-types
agentAPI.createAgent(data)                    // POST /agents/create
agentAPI.uploadKnowledge(agentId, formData)   // POST /agents/{id}/knowledge
agentAPI.buildAgent(agentId)                  // POST /agents/{id}/build
agentAPI.testAgent(agentId, message)          // POST /agents/{id}/test
agentAPI.getAgentStatus(agentId)              // GET /agents/{id}/status
```

## ⚙️ Hooks

### useWizardState

Custom hook for wizard state management:

```javascript
const {
  currentStep,           // Current step (1-7)
  wizardData,           // Form data object
  updateWizardData,     // Function to update data
  nextStep,             // Go to next step
  prevStep,             // Go to previous step
  goToStep,             // Jump to specific step
  resetWizard          // Reset to initial state
} = useWizardState(7);
```

## 📊 Constants (`constants/data.js`)

Exported data includes:
- `BUSINESS_TYPES` - 12 business categories
- `BUSINESS_SERVICES` - Services per business type
- `VOICES` - 4 voice options
- `LANGUAGES` - 4 language options
- `PERSONALITIES` - 4 personality types
- `PROMPT_TEMPLATES` - Example prompts
- `USE_CASES` - 8 use case categories

## 🎬 Animations

### Framer Motion Usage

**Variants Pattern:**
```javascript
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.2 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};
```

**Common Animations:**
- Fade in/out
- Slide in (y-axis)
- Scale on hover
- Rotate (loading states)
- Stagger children
- Spring animations

## 🚀 Development

### Run Dev Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## 📦 Dependencies

- react@18.2.0
- react-dom@18.2.0
- react-router-dom@6.20.0
- framer-motion@10.16.0
- lucide-react@0.292.0
- axios@1.6.0
- tailwindcss@3.3.0
- vite@5.0.0

## 💡 Best Practices

1. **Component Composition**: Break UI into small, reusable components
2. **State Management**: Use custom hooks for shared state logic
3. **API Calls**: Centralized in `api/client.js`
4. **Animations**: Use Framer Motion for smooth, performant animations
5. **Styling**: Leverage Tailwind utility classes
6. **Responsive**: Design mobile-first, enhance for larger screens
7. **Accessibility**: Semantic HTML, ARIA labels where needed
8. **Performance**: Lazy loading, code splitting, optimized images

## 🔍 Code Quality

### ESLint Configuration
```bash
npm run lint
```

### File Structure
- One component per file
- Descriptive file names
- Clear prop interfaces
- Proper error handling

## 📱 Mobile Optimization

- Responsive grid layouts
- Touch-friendly button sizes
- Mobile-optimized navigation
- Proper viewport settings
- Fast load times

---

**Built with React + Tailwind + Framer Motion 🚀**
