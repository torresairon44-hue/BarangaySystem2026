// middleware/activityLogger.js
import mysql from 'mysql2/promise';

// Activity logging middleware
export const activityLogger = (pool) => {
  return async (req, res, next) => {
    // Store original send method
    const originalSend = res.send;

    // Override send method to log after response
    res.send = function (data) {
      // Only log successful requests (2xx status codes)
      if (res.statusCode >= 200 && res.statusCode < 300) {
        logActivity(pool, req, res).catch(err => {
          console.error('Error logging activity:', err);
        });
      }
      
      // Call original send
      originalSend.call(this, data);
    };

    next();
  };
};

async function logActivity(pool, req, res) {
  try {
    const userId = req.user?.id || null;
    const username = req.user?.username || 'System';
    const action = `${req.method} ${req.path}`;
    const details = {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      ip: req.ip,
      userAgent: req.get('user-agent'),
    };

    // Skip logging for certain routes
    const skipRoutes = ['/api/auth/me', '/api/activities'];
    if (skipRoutes.some(route => req.path.includes(route))) {
      return;
    }

    const [result] = await pool.query(
      `INSERT INTO activity_logs (user_id, username, action, details, ip_address, created_at)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [userId, username, action, JSON.stringify(details), req.ip]
    );
  } catch (err) {
    // Don't throw error if logging fails
    console.error('Failed to log activity:', err);
  }
}

// Get recent activities
export const getRecentActivities = async (pool, limit = 50) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, username, action, created_at as timestamp
       FROM activity_logs
       ORDER BY created_at DESC
       LIMIT ?`,
      [limit]
    );
    return rows;
  } catch (err) {
    console.error('Error fetching activities:', err);
    return [];
  }
};
