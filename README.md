# Advanced Citizen Crime Reporting Module

A comprehensive MERN stack application for secure, anonymous crime reporting with real-time tracking and AI-powered crime classification.

## 🚀 Features

- **Anonymous Crime Reporting**: Secure and private crime submission
- **Automatic Location Detection**: GPS-based location tracking with map integration
- **Media Upload**: Support for images and videos via Cloudinary
- **NLP-Powered Crime Classification**: Automatic crime type detection
- **Credibility Scoring**: AI-based report validation
- **Real-time SOS Alerts**: Emergency reporting with instant notifications
- **Report Status Tracking**: Live updates on report progress
- **Admin Dashboard**: Comprehensive crime management system
- **Interactive Maps**: Leaflet.js integration for location visualization

## 🛠️ Technology Stack

### Frontend
- React.js 18
- React Router DOM
- Axios
- Leaflet.js (Maps)
- Socket.io Client
- CSS3 with responsive design

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- Socket.io
- JWT Authentication
- Cloudinary (Media Storage)
- Natural (NLP Library)
- Bcrypt.js

## 📋 Prerequisites

Before running this project, ensure you have:

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- Cloudinary Account (for image/video uploads)
- npm or yarn package manager

## ⚙️ Installation

### 1. Clone the Repository
```bash
unzip crime-reporting-system.zip
cd crime-reporting-system
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/crime-reporting
JWT_SECRET=your_jwt_secret_key_here_change_in_production
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
NODE_ENV=development
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

Create a `.env` file in the frontend directory:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

## 🚀 Running the Application

### Start Backend Server
```bash
cd backend
npm start
```
Backend will run on `http://localhost:5000`

### Start Frontend Development Server
```bash
cd frontend
npm start
```
Frontend will run on `http://localhost:3000`

## 👤 Default Admin Credentials

After seeding the database:
- **Email**: admin@crimereport.com
- **Password**: admin123

## 📁 Project Structure

```
crime-reporting-system/
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── cloudinary.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── reportController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   └── Report.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── reports.js
│   │   └── admin.js
│   ├── utils/
│   │   ├── nlpProcessor.js
│   │   └── credibilityScorer.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   ├── ReportForm.js
│   │   │   ├── MapPicker.js
│   │   │   ├── ReportList.js
│   │   │   ├── ReportDetails.js
│   │   │   ├── AdminDashboard.js
│   │   │   └── SOSButton.js
│   │   ├── pages/
│   │   │   ├── Home.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js
│   │   │   └── Admin.js
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── socket.js
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   └── package.json
└── README.md
```

## 🔑 Key Functionalities

### For Citizens
1. **Submit Crime Report**: Anonymous or authenticated reporting
2. **Upload Evidence**: Attach photos/videos
3. **Track Reports**: Monitor status in real-time
4. **SOS Emergency**: Instant emergency alerts

### For Admins
1. **View All Reports**: Comprehensive report dashboard
2. **Update Status**: Change report states
3. **Verify Reports**: Validate credibility
4. **Real-time Alerts**: Receive SOS notifications
5. **Analytics**: View crime statistics and trends

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Anonymous reporting option
- Secure API endpoints
- Input validation and sanitization
- Rate limiting
- CORS protection

## 🧠 NLP Crime Classification

The system uses Natural NLP to automatically classify crimes based on description:
- **Violent Crimes**: Assault, murder, robbery
- **Property Crimes**: Theft, burglary, vandalism
- **Drug-Related**: Drug trafficking, possession
- **Cyber Crimes**: Hacking, online fraud
- **Traffic Violations**: DUI, reckless driving
- **Other**: Miscellaneous crimes

## 📊 Credibility Scoring

Reports are scored based on:
- Description completeness
- Evidence provided (images/videos)
- Location accuracy
- Historical user reliability
- Content coherence

## 🗺️ Map Integration

- Interactive crime location mapping
- Automatic GPS detection
- Manual location selection
- Heatmap visualization (admin)

## 🔄 Report Status Flow

1. **Submitted** → New report created
2. **Under Review** → Admin reviewing
3. **Verified** → Report validated
4. **Action Taken** → Authorities responded
5. **Closed** → Case resolved

## 🚨 SOS Emergency Feature

- One-click emergency reporting
- Automatic location capture
- Real-time Socket.io alerts to admin
- High-priority processing

## 📱 API Endpoints

### Authentication
- POST `/api/auth/register` - Register user
- POST `/api/auth/login` - Login user
- GET `/api/auth/me` - Get current user

### Reports
- POST `/api/reports` - Submit report
- GET `/api/reports` - Get all reports
- GET `/api/reports/:id` - Get report by ID
- PUT `/api/reports/:id` - Update report
- GET `/api/reports/user/my-reports` - Get user's reports

### Admin
- GET `/api/admin/reports` - Get all reports (admin)
- PUT `/api/admin/reports/:id/status` - Update report status
- GET `/api/admin/stats` - Get statistics

## 🧪 Testing

### Test User Credentials
Create test users after starting the application using the registration form.

### Sample Crime Reports
The system includes test data seeding. Run:
```bash
cd backend
node seedData.js
```

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running locally
- Check MONGODB_URI in .env file
- For MongoDB Atlas, whitelist your IP

### Cloudinary Upload Errors
- Verify Cloudinary credentials
- Check file size limits
- Ensure proper API permissions

### Socket.io Connection Problems
- Check CORS settings
- Verify socket URL in frontend .env
- Ensure backend server is running

## 🔮 Future Enhancements

- [ ] Mobile application (React Native)
- [ ] AI-based crime prediction
- [ ] Multi-language support
- [ ] Email/SMS notifications
- [ ] Advanced analytics dashboard
- [ ] Integration with police systems
- [ ] Geofencing alerts
- [ ] Witness protection features

## 📄 License

This project is licensed under the MIT License.

## 👥 Contributors

- Project developed as part of TTL Project

## 📞 Support

For issues and questions:
- Create an issue in the repository
- Contact: support@crimereport.com

## 🙏 Acknowledgments

- Natural NLP Library
- Leaflet.js for mapping
- Cloudinary for media management
- Socket.io for real-time features
- MongoDB team for excellent documentation

---

**Note**: This is an educational project. For production deployment, ensure proper security audits, legal compliance, and data protection measures are in place.
#   A d v a n c e d - C r i m e - R e p o r t i n g - S y s t e m  
 #   A d v a n c e d - C r i m e - R e p o r t i n g - S y s t e m  
 