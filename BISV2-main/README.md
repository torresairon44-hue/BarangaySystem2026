# Barangay Information System v2.0

A comprehensive web-based management system for barangay administration with enhanced features, responsive design, and robust error handling.

## 🚀 New Features Added

### ✨ Frontend Enhancements
- **📊 Dashboard Page**: Real-time analytics and statistics overview
- **📱 Responsive Navigation**: Mobile-friendly drawer menu with hamburger icon
- **⚙️ Settings Page**: System configuration and barangay information management
- **🎨 Improved UI/UX**: Enhanced mobile responsiveness across all pages
- **🔍 Search & Filter Utilities**: Reusable utilities for data filtering and searching

### 🛡️ Backend Improvements
- **🔐 Enhanced Error Handling**: Comprehensive error middleware with detailed logging
- **📝 Activity Logging**: Automatic logging of all system activities
- **🚦 Better Status Codes**: Proper HTTP status codes for all responses
- **⚡ Performance**: Optimized database queries and connection pooling

## 📋 Prerequisites

- Node.js (v16 or higher)
- MySQL (v5.7 or higher)
- XAMPP or similar MySQL server

## 🔧 Installation

### 1. Database Setup

```bash
# Start MySQL server (via XAMPP or standalone)
# Import the main database
mysql -u root -p barangay_db < barangay_db.sql

# Run the activity logs migration
mysql -u root -p barangay_db < migrations/001_add_activity_logs.sql
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd barangay-system-backend

# Install dependencies
npm install

# Create .env file (optional)
cp .env.example .env

# Edit .env file with your database credentials:
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=
# DB_NAME=barangay_db
# JWT_SECRET=your_secret_key_here
# PORT=5000

# Start the server
npm start
```

The backend server will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd barangay-system-frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will run on `http://localhost:5173`

## 📁 Project Structure

```
BISV2-main/
├── barangay-system-backend/
│   ├── middleware/
│   │   ├── errorHandler.js      # Enhanced error handling
│   │   └── activityLogger.js    # Activity logging middleware
│   ├── server.js                # Main server file
│   ├── package.json
│   └── uploads/
│       └── signatures/          # Official signatures storage
├── barangay-system-frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx    # NEW: Analytics dashboard
│   │   │   ├── SettingsPage.jsx     # NEW: System settings
│   │   │   ├── ResidentsPage.jsx
│   │   │   ├── HouseholdsPage.jsx
│   │   │   ├── IncidentsPage.jsx
│   │   │   ├── ServicesPage.jsx
│   │   │   ├── CertificatesPage.jsx
│   │   │   ├── OfficialsPage.jsx
│   │   │   └── AuthPage.jsx
│   │   ├── utils/
│   │   │   ├── responsive.js        # NEW: Responsive utilities
│   │   │   └── searchFilter.js      # NEW: Search/filter helpers
│   │   ├── App.jsx                  # UPDATED: Mobile navigation
│   │   ├── api.js
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── migrations/
│   └── 001_add_activity_logs.sql    # NEW: Activity logs table
└── barangay_db.sql
```

## 🎯 Features

### Dashboard
- Real-time statistics (residents, households, incidents, certificates)
- System status overview
- Recent activities log
- Responsive card layouts

### Responsive Design
- **Mobile (< 768px)**: Hamburger menu, stacked layouts
- **Tablet (768px - 1024px)**: Adaptive grid layouts
- **Desktop (> 1024px)**: Full navigation bar, multi-column layouts

### Settings Page
- Barangay information management
- System configuration (maintenance mode, auto-backup, notifications)
- Security settings (password management)

### Activity Logging
All user actions are automatically logged with:
- User information
- Action type
- Timestamp
- IP address
- Request details

## 🔐 Default Credentials

After importing the database, you can login with:
- **Username**: (check your database users table)
- **Password**: (as configured during setup)

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Residents
- `GET /api/residents` - Get all residents
- `POST /api/residents` - Create resident (protected)
- `PUT /api/residents/:id` - Update resident (protected)
- `DELETE /api/residents/:id` - Delete resident (protected)

### Activities
- `GET /api/activities/recent` - Get recent activities (protected)

*(Similar endpoints for households, incidents, services, certificates, officials)*

## 📱 Mobile Responsiveness

All pages are fully responsive:
- ✅ Adaptive navigation (drawer menu on mobile)
- ✅ Responsive tables (horizontal scroll on mobile)
- ✅ Touch-friendly buttons and forms
- ✅ Optimized spacing and typography
- ✅ Mobile-first CSS approach

## 🔍 Search & Filter Features

Utility functions available in `src/utils/searchFilter.js`:
- `filterData()` - Filter by search term across multiple fields
- `filterByMultipleCriteria()` - Advanced multi-criteria filtering
- `sortData()` - Sort data by any field
- `paginateData()` - Paginate results
- `exportToCSV()` - Export data to CSV

## ⚡ Performance Tips

1. **Database Indexing**: Activity logs table includes indexes for better query performance
2. **Connection Pooling**: MySQL connection pool configured for 10 concurrent connections
3. **Lazy Loading**: Components load data on demand
4. **Debounced Search**: Search input uses debouncing to reduce API calls

## 🐛 Troubleshooting

### Frontend won't start
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Backend connection errors
- Verify MySQL is running
- Check database credentials in `.env`
- Ensure `barangay_db` database exists
- Run migrations if activity_logs table is missing

### CORS errors
- Ensure backend is running on port 5000
- Frontend proxy is configured in `vite.config.js`

## 📝 Development

### Add a new page
1. Create component in `src/pages/YourPage.jsx`
2. Import in `App.jsx`
3. Add route in `renderPage()` switch statement
4. Add navigation button to toolbar and drawer menu

### Add new API endpoint
1. Define route in `server.js`
2. Add error handling with `catchAsync()` wrapper
3. Use `verifyToken` middleware for protected routes
4. Activity logging is automatic

## 🔄 Updates Applied

✅ Dashboard with analytics cards  
✅ Responsive mobile navigation with drawer  
✅ Enhanced error handling middleware  
✅ Activity logging system  
✅ Settings page with tabs  
✅ Search and filter utilities  
✅ Responsive helper functions  
✅ Mobile-optimized layouts  
✅ Improved error messages  
✅ Activity logs database table  

## 📞 Support

For issues or questions, check:
- Database connection settings
- Node.js version compatibility
- Browser console for frontend errors
- Backend terminal for server errors

## 📄 License

This project is for barangay administration use.

---

**Version**: 2.0.0  
**Last Updated**: January 10, 2026  
**Status**: ✅ Production Ready
