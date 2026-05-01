# 🚀 Installation Guide - Crime Reporting System

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** (v4.4 or higher) - [Download here](https://www.mongodb.com/try/download/community)
  - OR use MongoDB Atlas (cloud database)
- **Git** (optional, for version control)

## Step 1: Extract the Project

```bash
unzip crime-reporting-system.zip
cd crime-reporting-system
```

## Step 2: Set Up MongoDB

### Option A: Local MongoDB
1. Start MongoDB service:
   ```bash
   # On Windows
   mongod

   # On macOS (with Homebrew)
   brew services start mongodb-community

   # On Linux
   sudo systemctl start mongod
   ```

2. Your MongoDB will be available at: `mongodb://localhost:27017`

### Option B: MongoDB Atlas (Cloud)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account and cluster
3. Get your connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)
4. Whitelist your IP address in Atlas security settings

## Step 3: Get Cloudinary Credentials (For Image/Video Upload)

1. Go to [Cloudinary](https://cloudinary.com/)
2. Sign up for a free account
3. From your dashboard, copy:
   - Cloud Name
   - API Key
   - API Secret

## Step 4: Backend Setup

```bash
cd backend
npm install
```

### Configure Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cp .env.example .env
```

Edit `.env` and add your configurations:

```env
PORT=5000
NODE_ENV=development

# MongoDB - Use ONE of these:
# For local MongoDB:
MONGODB_URI=mongodb://localhost:27017/crime-reporting

# For MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/crime-reporting

# JWT Secret (change this to a random string)
JWT_SECRET=your_super_secret_jwt_key_12345_CHANGE_THIS

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name_here
CLOUDINARY_API_KEY=your_api_key_here
CLOUDINARY_API_SECRET=your_api_secret_here

# CORS
CORS_ORIGIN=http://localhost:3000
```

### Seed the Database (Optional)

```bash
npm run seed
```

This will create:
- Admin user (email: admin@crimereport.com, password: admin123)
- Test users
- Sample reports

## Step 5: Frontend Setup

```bash
cd ../frontend
npm install
```

### Configure Frontend Environment

Create a `.env` file in the `frontend` directory:

```bash
cp .env.example .env
```

The file should contain:

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

## Step 6: Running the Application

### Start Backend Server

```bash
cd backend
npm start
```

You should see:
```
╔═══════════════════════════════════════════════════════╗
║   Advanced Citizen Crime Reporting System - Backend   ║
╠═══════════════════════════════════════════════════════╣
║   Server running in development mode                  ║
║   Port: 5000                                          ║
╚═══════════════════════════════════════════════════════╝
```

### Start Frontend Development Server

Open a NEW terminal:

```bash
cd frontend
npm start
```

The browser will automatically open at `http://localhost:3000`

## Step 7: Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api

### Default Credentials

After running the seed script:

**Admin Account:**
- Email: admin@crimereport.com
- Password: admin123

**Test User 1:**
- Email: john@example.com
- Password: password123

**Test User 2:**
- Email: jane@example.com
- Password: password123

## 🎯 Quick Start Commands

### Development Mode
```bash
# Terminal 1 - Backend
cd backend && npm start

# Terminal 2 - Frontend
cd frontend && npm start
```

### Production Build
```bash
# Build frontend
cd frontend
npm run build

# The build folder will contain production-ready files
```

## 🔧 Troubleshooting

### Port Already in Use

If port 5000 or 3000 is already in use:

**Backend** - Change PORT in `backend/.env`:
```env
PORT=5001
```

**Frontend** - React will automatically suggest an available port

### MongoDB Connection Error

1. Verify MongoDB is running:
   ```bash
   # Check if MongoDB is running
   ps aux | grep mongod
   ```

2. Check your connection string in `.env`

3. For Atlas, ensure your IP is whitelisted

### Cloudinary Upload Errors

1. Verify your credentials in `backend/.env`
2. Check Cloudinary dashboard for API limits
3. Ensure the upload folder permissions

### npm install Errors

1. Clear npm cache:
   ```bash
   npm cache clean --force
   ```

2. Delete node_modules and reinstall:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

## 📱 Features to Test

1. **User Registration/Login**
   - Register a new user
   - Login with test credentials

2. **Submit Crime Report**
   - Click "Report a Crime"
   - Fill in the form
   - Select location on map
   - Upload images/videos
   - Submit

3. **View Dashboard**
   - See your submitted reports
   - Track report status

4. **Admin Dashboard** (login as admin)
   - View all reports
   - Update report status
   - View statistics

5. **SOS Emergency**
   - Click the SOS button (bottom right)
   - Submit emergency report

## 🌐 Environment Variables Reference

### Backend (.env)

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| PORT | No | Server port | 5000 |
| MONGODB_URI | Yes | Database connection | mongodb://localhost:27017/crime-reporting |
| JWT_SECRET | Yes | JWT signing key | random_secret_string_12345 |
| CLOUDINARY_CLOUD_NAME | Yes | Cloudinary cloud name | your_cloud_name |
| CLOUDINARY_API_KEY | Yes | Cloudinary API key | 123456789012345 |
| CLOUDINARY_API_SECRET | Yes | Cloudinary API secret | abc123xyz456 |
| CORS_ORIGIN | No | Allowed origin | http://localhost:3000 |

### Frontend (.env)

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| REACT_APP_API_URL | Yes | Backend API URL | http://localhost:5000/api |
| REACT_APP_SOCKET_URL | Yes | Socket.io server URL | http://localhost:5000 |

## 📚 Next Steps

1. Customize the UI colors and branding
2. Add more crime types
3. Implement email notifications
4. Add maps heatmap visualization
5. Deploy to production (Heroku, AWS, DigitalOcean)

## 🆘 Need Help?

- Check the main README.md for detailed documentation
- Review the code comments
- Check browser console for frontend errors
- Check backend terminal for API errors

## 🎉 Success!

If you see the home page at http://localhost:3000, you're all set!

Try creating a report and exploring the dashboard.

---

**Important**: This is a development setup. For production deployment, you'll need to:
- Use production MongoDB instance
- Set NODE_ENV=production
- Configure proper security headers
- Set up SSL/HTTPS
- Use environment-specific secrets
- Implement rate limiting
- Set up proper logging
- Configure backup strategies
