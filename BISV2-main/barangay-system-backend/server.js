// server.js
import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';
import { errorHandler, notFoundHandler, AppError, catchAsync, handleDatabaseError } from './middleware/errorHandler.js';
import { activityLogger, getRecentActivities } from './middleware/activityLogger.js';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());



// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// ====== Multer setup for official signatures ======
const signaturesDir = 'uploads/signatures';
fs.mkdirSync(signaturesDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, signaturesDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext);
    cb(null, `${Date.now()}-${base}${ext}`);
  },
});

const upload = multer({ storage });

// MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'barangay_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function query(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

// Apply activity logger middleware
app.use(activityLogger(pool));

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

// ===== Email transporter setup =====
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || '',
  },
});

// ===== Helper: send email =====
async function sendEmail(to, subject, html) {
  try {
    await transporter.sendMail({ from: process.env.EMAIL_USER, to, subject, html });
    return true;
  } catch (err) {
    console.error('Email sending error:', err.message);
    return false;
  }
}

// ===== Helper: token from header =====
function getTokenFromHeader(req) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return null;
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  return authHeader;
}

// ===== Middleware: verify token =====
function verifyToken(req, res, next) {
  const token = getTokenFromHeader(req);
  if (!token) return res.status(401).json({ message: 'No token provided' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { id, username, role, full_name }
    next();
  } catch (err) {
    console.error('JWT error:', err.message);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// ===== Helpers for resident import =====
function splitFullName(fullName = '') {
  const cleaned = fullName.trim().replace(/\s+/g, ' ');
  if (!cleaned) return { first_name: '', last_name: '', middle_name: '', suffix: '' };

  if (cleaned.includes(',')) {
    const [last, rest] = cleaned.split(',', 2).map((part) => part.trim());
    const restParts = (rest || '').split(' ').filter(Boolean);
    const first = restParts.shift() || '';
    const middle = restParts.join(' ');
    return { first_name: first, last_name: last, middle_name: middle, suffix: '' };
  }

  const parts = cleaned.split(' ').filter(Boolean);
  const last = parts.pop() || '';
  const first = parts.shift() || '';
  const middle = parts.join(' ');
  return { first_name: first, last_name: last, middle_name: middle, suffix: '' };
}

function normalizeDateString(value) {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed)) return null;
  return parsed.toISOString().slice(0, 10);
}

function pickField(obj, keys) {
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const val = obj[key];
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        return val;
      }
    }
  }
  return '';
}

function isStrongPassword(pw = '') {
  // At least 8 chars, upper, lower, number, and symbol
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(pw);
}

// ===================== AUTH =====================

// POST /api/auth/register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, password, email, full_name, role } = req.body;

    if (!username || !password || !email || !full_name) {
      return res
        .status(400)
        .json({ message: 'username, password, email, and full_name are required.' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format.' });
    }

    if (!isStrongPassword(password)) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 8 characters and include upper, lower, number, and symbol.' });
    }

    // Check if username exists
    const existing = await query('SELECT id FROM users WHERE username = ?', [
      username,
    ]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Username already taken.' });
    }

    // Check if email exists
    const emailExists = await query('SELECT id FROM users WHERE email = ?', [email]);
    if (emailExists.length > 0) {
      return res.status(400).json({ message: 'Email already registered.' });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const result = await query(
      `INSERT INTO users (username, email, password_hash, full_name, role)
       VALUES (?, ?, ?, ?, ?)`,
      [username, email, password_hash, full_name, role || 'Staff']
    );

    const created = await query('SELECT id, username, email, full_name, role FROM users WHERE id = ?', [
      result.insertId,
    ]);

    res.status(201).json(created[0]);
  } catch (err) {
    console.error('Error registering user:', err);
    res.status(500).json({ message: 'Error registering user' });
  }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: 'username and password are required.' });
    }

    const users = await query(
      'SELECT * FROM users WHERE username = ? LIMIT 1',
      [username]
    );
    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    const user = users[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    const payload = {
      id: user.id,
      username: user.username,
      full_name: user.full_name,
      role: user.role,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });

    res.json({
      token,
      user: payload,
    });
  } catch (err) {
    console.error('Error in login:', err);
    res.status(500).json({ message: 'Error logging in' });
  }
});

// GET /api/auth/me (current user)
app.get('/api/auth/me', verifyToken, async (req, res) => {
  res.json(req.user);
});

// POST /api/auth/forgot-password
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'email is required.' });
    }

    const users = await query('SELECT id, username, email FROM users WHERE email = ? LIMIT 1', [email]);
    if (users.length === 0) {
      // Do not reveal existence; respond success generically
      return res.json({ message: 'If the account exists, a reset link was sent to the email.' });
    }

    const user = users[0];
    const resetToken = jwt.sign(
      { id: user.id, username: user.username, email: user.email, purpose: 'password_reset' },
      JWT_SECRET,
      { expiresIn: '15m' }
    );

    // Build reset link (for production, use your frontend URL)
    const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;

    // Send email
    const emailSent = await sendEmail(
      user.email,
      'Password Reset Request',
      `
        <h2>Password Reset Request</h2>
        <p>You requested a password reset. Click the link below to reset your password (valid for 15 minutes):</p>
        <a href="${resetLink}" style="display: inline-block; padding: 10px 20px; background-color: #0052CC; color: white; text-decoration: none; border-radius: 5px;">Reset Password</a>
        <p>Or copy this token and use it in the app: <code>${resetToken}</code></p>
        <p>If you did not request this, please ignore this email.</p>
      `
    );

    res.json({
      message: 'If the account exists, a reset link was sent to the email.',
      token: resetToken,
      expires_in_minutes: 15,
    });
  } catch (err) {
    console.error('Error in forgot-password:', err);
    res.status(500).json({ message: 'Error processing password reset request' });
  }
});

// POST /api/auth/reset-password
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token, new_password } = req.body;
    if (!token || !new_password) {
      return res.status(400).json({ message: 'token and new_password are required.' });
    }

    if (!isStrongPassword(new_password)) {
      return res.status(400).json({ message: 'Password must be at least 8 characters and include upper, lower, number, and symbol.' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return res.status(400).json({ message: 'Invalid or expired reset token.' });
    }

    if (decoded.purpose !== 'password_reset') {
      return res.status(400).json({ message: 'Invalid reset token.' });
    }

    const users = await query('SELECT id FROM users WHERE id = ? LIMIT 1', [decoded.id]);
    if (users.length === 0) {
      return res.status(400).json({ message: 'Invalid reset token.' });
    }

    const password_hash = await bcrypt.hash(new_password, 10);
    await query('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash, decoded.id]);

    res.json({ message: 'Password has been reset successfully.' });
  } catch (err) {
    console.error('Error in reset-password:', err);
    res.status(500).json({ message: 'Error resetting password' });
  }
});

// ===================== RESIDENTS =====================

// GET /api/residents - public view
app.get('/api/residents', async (req, res) => {
  try {
    const residents = await query(
      'SELECT * FROM residents ORDER BY last_name, first_name'
    );
    res.json(residents);
  } catch (err) {
    console.error('Error fetching residents:', err);
    res.status(500).json({ message: 'Error fetching residents' });
  }
});

// POST /api/residents - create (protected)
app.post('/api/residents', verifyToken, async (req, res) => {
  try {
    const {
      last_name,
      first_name,
      middle_name,
      suffix,
      sex,
      birthdate,
      civil_status,
      contact_no,
      address,
    } = req.body;

    if (!last_name || !first_name || !sex) {
      return res
        .status(400)
        .json({ message: 'last_name, first_name, and sex are required.' });
    }

    const result = await query(
      `INSERT INTO residents
       (last_name, first_name, middle_name, suffix, sex, birthdate,
        civil_status, contact_no, address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        last_name,
        first_name,
        middle_name || null,
        suffix || null,
        sex,
        birthdate || null,
        civil_status || null,
        contact_no || null,
        address || null,
      ]
    );

    const created = await query('SELECT * FROM residents WHERE id = ?', [
      result.insertId,
    ]);

    res.status(201).json(created[0]);
  } catch (err) {
    console.error('Error creating resident:', err);
    res.status(500).json({ message: 'Error creating resident' });
  }
});

// POST /api/residents/import - bulk import from Excel/JSON (protected)
app.post('/api/residents/import', verifyToken, async (req, res) => {
  try {
    const { residents } = req.body || {};

    if (!Array.isArray(residents) || residents.length === 0) {
      return res
        .status(400)
        .json({ message: 'Provide residents as a non-empty array.' });
    }

    const results = { inserted: 0, skipped: [] };

    for (let index = 0; index < residents.length; index += 1) {
      const raw = residents[index] || {};
      const lowered = {};

      // Normalize keys to lowercase for flexible column names
      Object.entries(raw).forEach(([k, v]) => {
        if (typeof k === 'string') {
          lowered[k.toLowerCase().trim()] = v;
        }
      });

      const fullName = pickField(lowered, ['full name', 'fullname', 'name']);
      const sex = pickField(lowered, ['sex', 'gender']);
      const birthdateRaw = pickField(lowered, ['birthdate', 'date of birth', 'dob']);
      const civil_status = pickField(lowered, ['civil status', 'civil_status', 'status']);
      const address = pickField(lowered, ['address', 'residence', 'home address']);

      const nameParts = splitFullName(fullName);
      const birthdate = normalizeDateString(birthdateRaw);

      if (!nameParts.first_name || !nameParts.last_name || !sex) {
        results.skipped.push({
          index,
          fullName: fullName || '',
          reason: 'Missing required fields (full name and sex are required).',
        });
        continue;
      }

      try {
        await query(
          'INSERT INTO residents (last_name, first_name, middle_name, suffix, sex, birthdate, civil_status, contact_no, address) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [
            nameParts.last_name,
            nameParts.first_name,
            nameParts.middle_name || null,
            nameParts.suffix || null,
            sex,
            birthdate,
            civil_status || null,
            null,
            address || null,
          ]
        );

        results.inserted += 1;
      } catch (err) {
        console.error(`Error importing resident row ${index}:`, err.message);
        results.skipped.push({
          index,
          fullName: fullName || '',
          reason: 'Database error while inserting row.',
        });
      }
    }

    res.status(201).json({
      message: 'Import completed',
      inserted: results.inserted,
      skipped: results.skipped,
    });
  } catch (err) {
    console.error('Error importing residents:', err);
    res.status(500).json({ message: 'Error importing residents' });
  }
});

// PUT /api/residents/:id - update (protected)
app.put('/api/residents/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      last_name,
      first_name,
      middle_name,
      suffix,
      sex,
      birthdate,
      civil_status,
      contact_no,
      address,
    } = req.body;

    await query(
      `UPDATE residents
       SET last_name = ?, first_name = ?, middle_name = ?, suffix = ?,
           sex = ?, birthdate = ?, civil_status = ?, contact_no = ?, address = ?
       WHERE id = ?`,
      [
        last_name,
        first_name,
        middle_name || null,
        suffix || null,
        sex,
        birthdate || null,
        civil_status || null,
        contact_no || null,
        address || null,
        id,
      ]
    );

    const updated = await query('SELECT * FROM residents WHERE id = ?', [id]);
    res.json(updated[0]);
  } catch (err) {
    console.error('Error updating resident:', err);
    res.status(500).json({ message: 'Error updating resident' });
  }
});

// ===================== HOUSEHOLDS =====================

// Helper to generate a lightweight household code
const generateHouseholdCode = () => `HH-${Date.now().toString(36).toUpperCase()}`;

// GET /api/households
app.get('/api/households', async (req, res) => {
  try {
    const households = await query(
      `SELECT h.*,
              COUNT(hm.id) AS member_count,
              hh.first_name AS head_first_name,
              hh.last_name AS head_last_name
       FROM households h
       LEFT JOIN household_members hm ON hm.household_id = h.id
       LEFT JOIN residents hh ON hh.id = h.household_head_id
       GROUP BY h.id
       ORDER BY h.household_name`
    );
    res.json(households);
  } catch (err) {
    console.error('Error fetching households:', err);
    res.status(500).json({ message: 'Error fetching households' });
  }
});

// POST /api/households (protected)
app.post('/api/households', verifyToken, async (req, res) => {
  try {
    const {
      household_name,
      address,
      purok,
      barangay_zone,
      household_head_id,
      status,
      income_level,
      housing_type,
      classification,
      is_4ps_beneficiary,
      has_senior,
      has_pwd,
      is_indigent,
      water_access,
      electricity_access,
      date_registered,
      last_verified_at,
      notes,
    } = req.body;

    if (!household_name || !address) {
      return res
        .status(400)
        .json({ message: 'household_name and address are required.' });
    }

    const household_code = req.body.household_code || generateHouseholdCode();

    const result = await query(
      `INSERT INTO households (
         household_name,
         address,
         purok,
         barangay_zone,
         household_head_id,
         household_code,
         status,
         income_level,
         housing_type,
         classification,
         is_4ps_beneficiary,
         has_senior,
         has_pwd,
         is_indigent,
         water_access,
         electricity_access,
         date_registered,
         last_verified_at,
         notes
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        household_name,
        address,
        purok || null,
        barangay_zone || null,
        household_head_id || null,
        household_code,
        status || 'active',
        income_level || null,
        housing_type || null,
        classification || null,
        is_4ps_beneficiary ? 1 : 0,
        has_senior ? 1 : 0,
        has_pwd ? 1 : 0,
        is_indigent ? 1 : 0,
        water_access ? 1 : 0,
        electricity_access ? 1 : 0,
        date_registered || new Date(),
        last_verified_at || null,
        notes || null,
      ]
    );

    const created = await query('SELECT * FROM households WHERE id = ?', [
      result.insertId,
    ]);
    res.status(201).json(created[0]);
  } catch (err) {
    console.error('Error creating household:', err);
    res.status(500).json({ message: 'Error creating household' });
  }
});

// PUT /api/households/:id (protected)
app.put('/api/households/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      household_name,
      address,
      purok,
      barangay_zone,
      household_head_id,
      status,
      income_level,
      housing_type,
      classification,
      is_4ps_beneficiary,
      has_senior,
      has_pwd,
      is_indigent,
      water_access,
      electricity_access,
      date_registered,
      last_verified_at,
      notes,
    } = req.body;

    await query(
      `UPDATE households
       SET household_name = ?,
           address = ?,
           purok = ?,
           barangay_zone = ?,
           household_head_id = ?,
           status = ?,
           income_level = ?,
           housing_type = ?,
           classification = ?,
           is_4ps_beneficiary = ?,
           has_senior = ?,
           has_pwd = ?,
           is_indigent = ?,
           water_access = ?,
           electricity_access = ?,
           date_registered = ?,
           last_verified_at = ?,
           notes = ?
       WHERE id = ?`,
      [
        household_name,
        address,
        purok || null,
        barangay_zone || null,
        household_head_id || null,
        status || 'active',
        income_level || null,
        housing_type || null,
        classification || null,
        is_4ps_beneficiary ? 1 : 0,
        has_senior ? 1 : 0,
        has_pwd ? 1 : 0,
        is_indigent ? 1 : 0,
        water_access ? 1 : 0,
        electricity_access ? 1 : 0,
        date_registered || null,
        last_verified_at || null,
        notes || null,
        id,
      ]
    );

    const updated = await query('SELECT * FROM households WHERE id = ?', [id]);
    res.json(updated[0]);
  } catch (err) {
    console.error('Error updating household:', err);
    res.status(500).json({ message: 'Error updating household' });
  }
});

// GET /api/households/:id/members
app.get('/api/households/:id/members', async (req, res) => {
  try {
    const householdId = req.params.id;
    const members = await query(
      `SELECT hm.id,
              r.id AS resident_id,
              r.first_name,
              r.last_name,
              hm.relation_to_head
       FROM household_members hm
       JOIN residents r ON r.id = hm.resident_id
       WHERE hm.household_id = ?
       ORDER BY r.last_name, r.first_name`,
      [householdId]
    );
    res.json(members);
  } catch (err) {
    console.error('Error fetching household members:', err);
    res.status(500).json({ message: 'Error fetching household members' });
  }
});

// POST /api/households/:id/members (protected)
app.post('/api/households/:id/members', verifyToken, async (req, res) => {
  try {
    const householdId = req.params.id;
    const { resident_id, relation_to_head } = req.body;

    if (!resident_id) {
      return res
        .status(400)
        .json({ message: 'resident_id is required to add member.' });
    }

    const result = await query(
      `INSERT INTO household_members (household_id, resident_id, relation_to_head)
       VALUES (?, ?, ?)`,
      [householdId, resident_id, relation_to_head || null]
    );

    const created = await query(
      `SELECT hm.id,
              r.id AS resident_id,
              r.first_name,
              r.last_name,
              hm.relation_to_head
       FROM household_members hm
       JOIN residents r ON r.id = hm.resident_id
       WHERE hm.id = ?`,
      [result.insertId]
    );

    res.status(201).json(created[0]);
  } catch (err) {
    console.error('Error adding household member:', err);
    res.status(500).json({ message: 'Error adding household member' });
  }
});

// ===================== INCIDENTS =====================

// Helper to generate case ID
const generateCaseId = () => `CASE-${Date.now().toString(36).toUpperCase()}`;

// GET /api/incidents
app.get('/api/incidents', async (req, res) => {
  try {
    const incidents = await query(
      `SELECT i.*,
              c.first_name AS complainant_first_name,
              c.last_name AS complainant_last_name,
              r.first_name AS respondent_first_name,
              r.last_name AS respondent_last_name,
              rep.first_name AS reporter_first_name,
              rep.last_name AS reporter_last_name,
              sus.first_name AS suspect_first_name,
              sus.last_name AS suspect_last_name
       FROM incidents i
       LEFT JOIN residents c ON c.id = i.complainant_id
       LEFT JOIN residents r ON r.id = i.respondent_id
       LEFT JOIN residents rep ON rep.id = i.reporter_id
       LEFT JOIN residents sus ON sus.id = i.suspect_id
       ORDER BY i.incident_date DESC`
    );
    res.json(incidents);
  } catch (err) {
    console.error('Error fetching incidents:', err);
    res.status(500).json({ message: 'Error fetching incidents' });
  }
});

// POST /api/incidents (protected)
app.post('/api/incidents', verifyToken, async (req, res) => {
  try {
    const {
      incident_date,
      incident_type,
      severity,
      location,
      zone_purok,
      description,
      complainant_id,
      respondent_id,
      reporter_id,
      suspect_id,
      status,
      report_date,
      immediate_action,
      assigned_officer_id,
      resolution_method,
      resolution_date,
      police_case_number,
      escalated_to_police,
      victim_support_needed,
      follow_up_needed,
      follow_up_date,
      witness_count,
      remarks,
    } = req.body;

    if (!incident_date || !incident_type) {
      return res
        .status(400)
        .json({ message: 'incident_date and incident_type are required.' });
    }

    const case_id = generateCaseId();

    const result = await query(
      `INSERT INTO incidents
       (case_id, incident_date, incident_type, severity, location, zone_purok,
        description, complainant_id, respondent_id, reporter_id, suspect_id,
        status, report_date, immediate_action, assigned_officer_id,
        resolution_method, resolution_date, police_case_number,
        escalated_to_police, victim_support_needed, follow_up_needed,
        follow_up_date, witness_count, remarks, recorded_by_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        case_id,
        incident_date,
        incident_type,
        severity || null,
        location || null,
        zone_purok || null,
        description || null,
        complainant_id || null,
        respondent_id || null,
        reporter_id || null,
        suspect_id || null,
        status || 'reported',
        report_date || new Date(),
        immediate_action || null,
        assigned_officer_id || null,
        resolution_method || null,
        resolution_date || null,
        police_case_number || null,
        escalated_to_police ? 1 : 0,
        victim_support_needed || null,
        follow_up_needed ? 1 : 0,
        follow_up_date || null,
        witness_count || 0,
        remarks || null,
        req.userId,
      ]
    );

    const created = await query('SELECT * FROM incidents WHERE id = ?', [
      result.insertId,
    ]);
    res.status(201).json(created[0]);
  } catch (err) {
    console.error('Error creating incident:', err);
    res.status(500).json({ message: 'Error creating incident' });
  }
});

// PUT /api/incidents/:id (protected)
app.put('/api/incidents/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      incident_date,
      incident_type,
      severity,
      location,
      zone_purok,
      description,
      complainant_id,
      respondent_id,
      reporter_id,
      suspect_id,
      status,
      report_date,
      immediate_action,
      assigned_officer_id,
      resolution_method,
      resolution_date,
      police_case_number,
      escalated_to_police,
      victim_support_needed,
      follow_up_needed,
      follow_up_date,
      witness_count,
      remarks,
    } = req.body;

    await query(
      `UPDATE incidents
       SET incident_date = ?, incident_type = ?, severity = ?, location = ?,
           zone_purok = ?, description = ?, complainant_id = ?, respondent_id = ?,
           reporter_id = ?, suspect_id = ?, status = ?, report_date = ?,
           immediate_action = ?, assigned_officer_id = ?, resolution_method = ?,
           resolution_date = ?, police_case_number = ?, escalated_to_police = ?,
           victim_support_needed = ?, follow_up_needed = ?, follow_up_date = ?,
           witness_count = ?, remarks = ?
       WHERE id = ?`,
      [
        incident_date,
        incident_type,
        severity || null,
        location || null,
        zone_purok || null,
        description || null,
        complainant_id || null,
        respondent_id || null,
        reporter_id || null,
        suspect_id || null,
        status || 'reported',
        report_date || null,
        immediate_action || null,
        assigned_officer_id || null,
        resolution_method || null,
        resolution_date || null,
        police_case_number || null,
        escalated_to_police ? 1 : 0,
        victim_support_needed || null,
        follow_up_needed ? 1 : 0,
        follow_up_date || null,
        witness_count || 0,
        remarks || null,
        id,
      ]
    );

    const updated = await query('SELECT * FROM incidents WHERE id = ?', [id]);
    res.json(updated[0]);
  } catch (err) {
    console.error('Error updating incident:', err);
    res.status(500).json({ message: 'Error updating incident' });
  }
});

// ===================== SERVICES =====================

// GET /api/services
app.get('/api/services', async (req, res) => {
  try {
    const services = await query(
      `SELECT s.*,
              COUNT(sb.id) AS beneficiary_count
       FROM services s
       LEFT JOIN service_beneficiaries sb ON sb.service_id = s.id
       GROUP BY s.id
       ORDER BY s.service_date DESC, s.service_name`
    );
    res.json(services);
  } catch (err) {
    console.error('Error fetching services:', err);
    res.status(500).json({ message: 'Error fetching services' });
  }
});

// POST /api/services (protected)
app.post('/api/services', verifyToken, async (req, res) => {
  try {
    const { service_name, description, service_date, location } = req.body;

    if (!service_name) {
      return res.status(400).json({ message: 'service_name is required.' });
    }

    const result = await query(
      `INSERT INTO services (service_name, description, service_date, location)
       VALUES (?, ?, ?, ?)`,
      [service_name, description || null, service_date || null, location || null]
    );

    const created = await query('SELECT * FROM services WHERE id = ?', [
      result.insertId,
    ]);
    res.status(201).json(created[0]);
  } catch (err) {
    console.error('Error creating service:', err);
    res.status(500).json({ message: 'Error creating service' });
  }
});

// PUT /api/services/:id (protected)
app.put('/api/services/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { service_name, description, service_date, location } = req.body;

    await query(
      `UPDATE services
       SET service_name = ?, description = ?, service_date = ?, location = ?
       WHERE id = ?`,
      [service_name, description || null, service_date || null, location || null, id]
    );

    const updated = await query('SELECT * FROM services WHERE id = ?', [id]);
    res.json(updated[0]);
  } catch (err) {
    console.error('Error updating service:', err);
    res.status(500).json({ message: 'Error updating service' });
  }
});

// GET /api/services/:id/beneficiaries
app.get('/api/services/:id/beneficiaries', async (req, res) => {
  try {
    const serviceId = req.params.id;
    const beneficiaries = await query(
      `SELECT sb.id,
              r.id AS resident_id,
              r.first_name,
              r.last_name,
              sb.notes
       FROM service_beneficiaries sb
       JOIN residents r ON r.id = sb.resident_id
       WHERE sb.service_id = ?
       ORDER BY r.last_name, r.first_name`,
      [serviceId]
    );
    res.json(beneficiaries);
  } catch (err) {
    console.error('Error fetching beneficiaries:', err);
    res.status(500).json({ message: 'Error fetching beneficiaries' });
  }
});

// POST /api/services/:id/beneficiaries (protected)
app.post('/api/services/:id/beneficiaries', verifyToken, async (req, res) => {
  try {
    const serviceId = req.params.id;
    const { resident_id, notes } = req.body;

    if (!resident_id) {
      return res
        .status(400)
        .json({ message: 'resident_id is required for beneficiary.' });
    }

    const result = await query(
      `INSERT INTO service_beneficiaries (service_id, resident_id, notes)
       VALUES (?, ?, ?)`,
      [serviceId, resident_id, notes || null]
    );

    const created = await query(
      `SELECT sb.id,
              r.id AS resident_id,
              r.first_name,
              r.last_name,
              sb.notes
       FROM service_beneficiaries sb
       JOIN residents r ON r.id = sb.resident_id
       WHERE sb.id = ?`,
      [result.insertId]
    );

    res.status(201).json(created[0]);
  } catch (err) {
    console.error('Error adding beneficiary:', err);
    res.status(500).json({ message: 'Error adding beneficiary' });
  }
});

// Root
app.get('/', (req, res) => {
  res.send('Barangay System API running...');
});
// ===================== BARANGAY PROFILE =====================

// GET /api/barangay-profile
app.get('/api/barangay-profile', async (req, res) => {
  try {
    const rows = await query(
      'SELECT id, barangay_name, municipality, province, place_issued FROM barangay_profile LIMIT 1'
    );

    if (rows.length === 0) {
      // No record yet – send some defaults (optional)
      return res.json(null);
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('Error fetching barangay profile:', err);
    res.status(500).json({ message: 'Error fetching barangay profile' });
  }
});

// PUT /api/barangay-profile (protected, upsert)
app.put('/api/barangay-profile', verifyToken, async (req, res) => {
  try {
    const { barangay_name, municipality, province, place_issued } = req.body;

    if (!barangay_name || !municipality || !province) {
      return res.status(400).json({
        message: 'barangay_name, municipality, and province are required.',
      });
    }

    const existing = await query(
      'SELECT id FROM barangay_profile LIMIT 1'
    );

    if (existing.length > 0) {
      const id = existing[0].id;
      await query(
        `UPDATE barangay_profile
         SET barangay_name = ?, municipality = ?, province = ?, place_issued = ?
         WHERE id = ?`,
        [barangay_name, municipality, province, place_issued || null, id]
      );
    } else {
      await query(
        `INSERT INTO barangay_profile
         (barangay_name, municipality, province, place_issued)
         VALUES (?, ?, ?, ?)`,
        [barangay_name, municipality, province, place_issued || null]
      );
    }

    const rows = await query(
      'SELECT id, barangay_name, municipality, province, place_issued FROM barangay_profile LIMIT 1'
    );
    res.json(rows[0]);
  } catch (err) {
    console.error('Error saving barangay profile:', err);
    res.status(500).json({ message: 'Error saving barangay profile' });
  }
});


// ===================== OFFICIALS =====================

// GET /api/officials
app.get('/api/officials', async (req, res) => {
  try {
    const officials = await query(
      `SELECT id, full_name, position, order_no,
              is_captain, is_secretary, signature_path,
              contact_no, email, term_start, term_end,
              status, office_location, remarks
       FROM officials
       ORDER BY order_no, position, full_name`
    );
    res.json(officials);
  } catch (err) {
    console.error('Error fetching officials:', err);
    res.status(500).json({ message: 'Error fetching officials' });
  }
});

// POST /api/officials (protected, with signature upload)
app.post(
  '/api/officials',
  verifyToken,
  upload.single('signature'),
  async (req, res) => {
    try {
      const { full_name, position, order_no, is_captain, is_secretary,
              contact_no, email, term_start, term_end, status,
              office_location, remarks } = req.body;

      if (!full_name || !position) {
        return res
          .status(400)
          .json({ message: 'full_name and position are required.' });
      }

      const signature_path = req.file
        ? `/uploads/signatures/${req.file.filename}`
        : null;

      const result = await query(
        `INSERT INTO officials
         (full_name, position, order_no, is_captain, is_secretary, signature_path,
          contact_no, email, term_start, term_end, status, office_location, remarks)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          full_name,
          position,
          order_no || 0,
          is_captain === '1' ? 1 : 0,
          is_secretary === '1' ? 1 : 0,
          signature_path,
          contact_no || null,
          email || null,
          term_start || null,
          term_end || null,
          status || 'Active',
          office_location || null,
          remarks || null,
        ]
      );

      const created = await query(
        'SELECT * FROM officials WHERE id = ?',
        [result.insertId]
      );
      res.status(201).json(created[0]);
    } catch (err) {
      console.error('Error creating official:', err);
      res.status(500).json({ message: 'Error creating official' });
    }
  }
);

// PUT /api/officials/:id (protected, optional new signature)
app.put(
  '/api/officials/:id',
  verifyToken,
  upload.single('signature'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { full_name, position, order_no, is_captain, is_secretary,
              contact_no, email, term_start, term_end, status,
              office_location, remarks } = req.body;

      let signature_path = null;

      if (req.file) {
        signature_path = `/uploads/signatures/${req.file.filename}`;
        await query(
          `UPDATE officials
           SET full_name = ?, position = ?, order_no = ?,
               is_captain = ?, is_secretary = ?, signature_path = ?,
               contact_no = ?, email = ?, term_start = ?, term_end = ?,
               status = ?, office_location = ?, remarks = ?
           WHERE id = ?`,
          [
            full_name,
            position,
            order_no || 0,
            is_captain === '1' ? 1 : 0,
            is_secretary === '1' ? 1 : 0,
            signature_path,
            contact_no || null,
            email || null,
            term_start || null,
            term_end || null,
            status || 'Active',
            office_location || null,
            remarks || null,
            id,
          ]
        );
      } else {
        await query(
          `UPDATE officials
           SET full_name = ?, position = ?, order_no = ?,
               is_captain = ?, is_secretary = ?,
               contact_no = ?, email = ?, term_start = ?, term_end = ?,
               status = ?, office_location = ?, remarks = ?
           WHERE id = ?`,
          [
            full_name,
            position,
            order_no || 0,
            is_captain === '1' ? 1 : 0,
            is_secretary === '1' ? 1 : 0,
            contact_no || null,
            email || null,
            term_start || null,
            term_end || null,
            status || 'Active',
            office_location || null,
            remarks || null,
            id,
          ]
        );
      }

      const updated = await query('SELECT * FROM officials WHERE id = ?', [
        id,
      ]);
      res.json(updated[0]);
    } catch (err) {
      console.error('Error updating official:', err);
      res.status(500).json({ message: 'Error updating official' });
    }
  }
);

// DELETE /api/officials/:id (protected)
app.delete('/api/officials/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM officials WHERE id = ?', [id]);
    res.json({ message: 'Official deleted successfully' });
  } catch (err) {
    console.error('Error deleting official:', err);
    res.status(500).json({ message: 'Error deleting official' });
  }
});

// ===================== CERTIFICATES =====================

// GET /api/certificates - get all certificates
app.get('/api/certificates', async (req, res) => {
  try {
    const certificates = await query('SELECT * FROM certificates ORDER BY issue_date DESC');
    res.json(certificates);
  } catch (err) {
    console.error('Error fetching certificates:', err);
    res.status(500).json({ message: 'Error fetching certificates' });
  }
});

// ===================== SYSTEM SETTINGS =====================

// GET /api/system-settings - get all system settings
app.get('/api/system-settings', verifyToken, async (req, res) => {
  try {
    const settings = await query('SELECT setting_key, setting_value FROM system_settings');
    const result = {};
    settings.forEach(s => {
      result[s.setting_key] = s.setting_value === 'true' ? true : s.setting_value === 'false' ? false : s.setting_value;
    });
    res.json(result);
  } catch (err) {
    console.error('Error fetching system settings:', err);
    res.status(500).json({ message: 'Error fetching system settings' });
  }
});

// PUT /api/system-settings - update system settings (admin only)
app.put('/api/system-settings', verifyToken, async (req, res) => {
  try {
    const updates = req.body; // { maintenance_mode: true, auto_backup: false, ... }
    const userId = req.user.id;

    for (const [key, value] of Object.entries(updates)) {
      const stringValue = typeof value === 'boolean' ? String(value) : String(value);
      await query(
        `INSERT INTO system_settings (setting_key, setting_value, updated_by_id)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE setting_value = ?, updated_by_id = ?`,
        [key, stringValue, userId, stringValue, userId]
      );
    }

    const settings = await query('SELECT setting_key, setting_value FROM system_settings');
    const result = {};
    settings.forEach(s => {
      result[s.setting_key] = s.setting_value === 'true' ? true : s.setting_value === 'false' ? false : s.setting_value;
    });
    res.json(result);
  } catch (err) {
    console.error('Error updating system settings:', err);
    res.status(500).json({ message: 'Error updating system settings' });
  }
});

// ===================== ACTIVITIES =====================

// GET /api/activities/recent - get recent activities
app.get('/api/activities/recent', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const activities = await getRecentActivities(pool, limit);
    res.json(activities);
  } catch (err) {
    console.error('Error fetching activities:', err);
    res.status(500).json({ message: 'Error fetching activities' });
  }
});

// ===================== ERROR HANDLERS =====================

// Handle 404 - Not Found
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
