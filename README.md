# CareerQuest Job Tracker Pro 🚀

A full-stack job tracking application with gamified UX, AI-powered resume insights, and modern drag-and-drop Kanban board interface.

![Job Tracker Pro](https://img.shields.io/badge/Job%20Tracker%20Pro-v1.0.0-blue)
![Next.js](https://img.shields.io/badge/Next.js-14.0.4-black)
![Express](https://img.shields.io/badge/Express-4.18.2-green)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue)
![Redis](https://img.shields.io/badge/Redis-7-red)

## ✨ Features

### 🎯 Core Functionality
- **User Authentication** - Secure JWT-based login/signup
- **Job Management** - Add, edit, delete, and track job applications
- **Kanban Board** - Drag-and-drop interface with status columns (Applied, Interview, Offer, Rejected)
- **Timeline View** - Chronological view of all applications
- **Search & Filter** - Find jobs by company, role, or notes

### 🎮 Gamified Experience
- **Progress Tracking** - Visual progress bar showing application pipeline
- **Streak Counter** - Daily application streak with motivational messages
- **Achievement System** - Track milestones and celebrate progress
- **Modern UI** - Beautiful, responsive design with smooth animations

### 🤖 AI-Powered Insights
- **Resume Analysis** - Upload PDF resume for keyword extraction
- **Job Matching** - Compare resume keywords with job descriptions
- **Match Scoring** - Get percentage match between resume and job
- **Recommendations** - AI suggestions for improving application success

### 🛠 Technical Features
- **Real-time Updates** - Zustand state management
- **Caching** - Redis for improved performance
- **File Upload** - PDF resume processing with NLP
- **Responsive Design** - Mobile-first approach
- **Docker Ready** - Complete containerization setup

## 🏗 Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Smooth animations
- **Zustand** - Lightweight state management
- **React Beautiful DnD** - Drag and drop functionality
- **React Hot Toast** - Beautiful notifications

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **PostgreSQL** - Primary database
- **Redis** - Caching layer
- **JWT** - Authentication
- **Multer** - File upload handling
- **Natural** - NLP for keyword extraction
- **PDF-Parse** - Resume text extraction

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Nginx** - Reverse proxy (production)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Docker & Docker Compose
- Git

### Option 1: Docker Compose (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd JobTrackerProj
   ```

2. **Start all services**
   ```bash
   docker-compose up -d
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - PostgreSQL: localhost:5432
   - Redis: localhost:6379

### Option 2: Development Setup

1. **Clone and install dependencies**
   ```bash
   git clone <repository-url>
   cd JobTrackerProj
   npm install
   ```

2. **Set up environment variables**
   ```bash
   # Backend
   cd backend
   cp env.example .env
   # Edit .env with your configuration
   
   # Frontend
   cd ../frontend
   # Create .env.local if needed
   ```

3. **Start development servers**
   ```bash
   # From root directory
   npm run dev
   ```

## 📁 Project Structure

```
JobTrackerProj/
├── backend/                 # Express.js API
│   ├── config/             # Database & Redis config
│   ├── middleware/          # Auth middleware
│   ├── routes/              # API routes
│   ├── uploads/             # File uploads
│   ├── Dockerfile           # Production container
│   ├── Dockerfile.dev       # Development container
│   └── package.json
├── frontend/                # Next.js application
│   ├── app/                 # App Router pages
│   ├── components/          # React components
│   ├── lib/                 # Utilities & store
│   ├── Dockerfile           # Production container
│   ├── Dockerfile.dev       # Development container
│   └── package.json
├── docker-compose.yml       # Production setup
├── docker-compose.dev.yml   # Development setup
└── README.md
```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_here
DB_HOST=localhost
DB_PORT=5432
DB_NAME=jobtracker
DB_USER=postgres
DB_PASSWORD=password
REDIS_URL=redis://localhost:6379
UPLOAD_DIR=uploads
```

#### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## 🎯 Usage Guide

### Getting Started
1. **Sign Up** - Create your account with email and password
2. **Add Jobs** - Click "Add Job" to track new applications
3. **Drag & Drop** - Move jobs between columns to update status
4. **Upload Resume** - Add your PDF resume for AI analysis
5. **Get Insights** - Use AI insights to improve your applications

### Kanban Board
- **Applied** - New job applications
- **Interview** - Scheduled or completed interviews
- **Offer** - Received job offers
- **Rejected** - Applications that didn't work out

### AI Insights
1. Upload your resume (PDF format)
2. Paste a job description
3. Get match score and keyword analysis
4. Follow recommendations to improve your application

## 🐳 Docker Commands

### Development
```bash
# Start development environment
docker-compose -f docker-compose.dev.yml up -d

# View logs
docker-compose -f docker-compose.dev.yml logs -f

# Stop services
docker-compose -f docker-compose.dev.yml down
```

### Production
```bash
# Start production environment
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Remove volumes (WARNING: deletes data)
docker-compose down -v
```

## 🔍 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Jobs
- `GET /api/jobs` - Get all user jobs
- `POST /api/jobs` - Create new job
- `PUT /api/jobs/:id` - Update job
- `DELETE /api/jobs/:id` - Delete job
- `GET /api/jobs/search/:query` - Search jobs

### Users
- `GET /api/users/stats` - Get user statistics
- `POST /api/users/upload-resume` - Upload resume
- `POST /api/users/ai-insights` - Get AI insights

## 🎨 UI Components

### Key Components
- **Dashboard** - Main application interface
- **KanbanBoard** - Drag-and-drop job management
- **TimelineView** - Chronological job history
- **JobCard** - Individual job display
- **AIInsightsWidget** - Resume analysis results
- **ProgressBar** - Application progress tracking
- **AddJobModal** - Job creation/editing form

### Design System
- **Colors** - Primary blue, success green, warning yellow, danger red
- **Typography** - Inter font family
- **Spacing** - Consistent 4px grid system
- **Animations** - Framer Motion for smooth transitions
- **Icons** - Lucide React icon library

## 🚀 Deployment

### Production Deployment
1. **Build images**
   ```bash
   docker-compose build
   ```

2. **Start services**
   ```bash
   docker-compose up -d
   ```

3. **Configure reverse proxy** (optional)
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
       }
       
       location /api {
           proxy_pass http://localhost:5000;
       }
   }
   ```

### Environment Setup
- Set `NODE_ENV=production`
- Use strong JWT secrets
- Configure database credentials
- Set up SSL certificates
- Configure domain names

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

### E2E Tests
```bash
npm run test:e2e
```

## 📊 Performance

### Caching Strategy
- **Redis** - Caches frequently accessed job data
- **Next.js** - Built-in optimization and caching
- **Database** - Indexed queries for fast retrieval

### Optimization
- **Image Optimization** - Next.js automatic optimization
- **Code Splitting** - Automatic route-based splitting
- **Bundle Analysis** - Optimized bundle sizes
- **Lazy Loading** - Components loaded on demand

## 🔒 Security

### Authentication
- **JWT Tokens** - Secure token-based authentication
- **Password Hashing** - bcrypt with salt rounds
- **Rate Limiting** - API request throttling
- **CORS** - Configured cross-origin requests

### Data Protection
- **Input Validation** - Server-side validation
- **SQL Injection** - Parameterized queries
- **File Upload** - Secure file handling
- **Environment Variables** - Sensitive data protection

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Next.js Team** - Amazing React framework
- **Express.js** - Robust backend framework
- **Tailwind CSS** - Beautiful utility-first CSS
- **Framer Motion** - Smooth animations
- **React Beautiful DnD** - Drag and drop functionality

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/Vikhram-S/CareerQuest/issues) page
2. Create a new issue with detailed information
3. Contact the development team

---

**Built with ❤️ for job seekers everywhere!**

*Track your applications, land your dream job, and level up your career with Job Tracker Pro!* 🎯
