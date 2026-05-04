import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import sqlite3 from 'sqlite3';
import bcrypt from 'bcryptjs';
import * as jose from 'jose';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- Constants ---
const PORT = 3000;
const DB_PATH = path.join(__dirname, 'database.sqlite');
const UPLOAD_DIR = path.join(__dirname, 'uploads');
const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'cvru-fyp-secret-key-2026');

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// --- Database Setup ---
const db = new sqlite3.Database(DB_PATH);

db.serialize(() => {
  // Users
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT CHECK(role IN ('student', 'professor', 'admin')) NOT NULL,
    roll_number TEXT,
    department TEXT,
    phone TEXT,
    profile_picture TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_active INTEGER DEFAULT 1
  )`);

  // Projects
  db.run(`CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    abstract TEXT,
    department TEXT,
    student_id TEXT,
    mentor_id TEXT,
    status TEXT DEFAULT 'draft',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    submission_date DATETIME,
    github_url TEXT,
    demo_url TEXT,
    tech_stack TEXT,
    FOREIGN KEY(student_id) REFERENCES users(id),
    FOREIGN KEY(mentor_id) REFERENCES users(id)
  )`);

  // Project Files
  db.run(`CREATE TABLE IF NOT EXISTS project_files (
    id TEXT PRIMARY KEY,
    project_id TEXT,
    file_name TEXT,
    file_path TEXT,
    file_type TEXT,
    file_size INTEGER,
    uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    uploaded_by TEXT,
    FOREIGN KEY(project_id) REFERENCES projects(id),
    FOREIGN KEY(uploaded_by) REFERENCES users(id)
  )`);

  // Evaluations
  db.run(`CREATE TABLE IF NOT EXISTS evaluations (
    id TEXT PRIMARY KEY,
    project_id TEXT,
    professor_id TEXT,
    marks_obtained INTEGER,
    total_marks INTEGER,
    grade TEXT,
    feedback_text TEXT,
    evaluation_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    criteria_scores TEXT, -- JSON string
    FOREIGN KEY(project_id) REFERENCES projects(id),
    FOREIGN KEY(professor_id) REFERENCES users(id)
  )`);

  // Messages
  db.run(`CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    sender_id TEXT,
    receiver_id TEXT,
    project_id TEXT,
    message_text TEXT,
    sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_read INTEGER DEFAULT 0,
    message_type TEXT,
    FOREIGN KEY(sender_id) REFERENCES users(id),
    FOREIGN KEY(receiver_id) REFERENCES users(id),
    FOREIGN KEY(project_id) REFERENCES projects(id)
  )`);

  // Notifications
  db.run(`CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    title TEXT,
    body TEXT,
    type TEXT,
    is_read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);

  // Announcements
  db.run(`CREATE TABLE IF NOT EXISTS announcements (
    id TEXT PRIMARY KEY,
    created_by TEXT,
    title TEXT,
    content TEXT,
    target_role TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME,
    FOREIGN KEY(created_by) REFERENCES users(id)
  )`);
});

// --- Middleware ---
const app = express();
app.use(express.json());

// API Auth Middleware
async function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'No token provided' });

  try {
    const { payload } = await jose.jwtVerify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
}

// --- File Upload Setup ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const project_id = req.params.project_id;
    const dir = path.join(UPLOAD_DIR, project_id);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}_${file.originalname}`;
    cb(null, uniqueName);
  }
});
const upload = multer({ 
  storage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB
});

app.post('/api/system/seed', async (req, res) => {
  const adminId = uuidv4();
  const prof1Id = uuidv4();
  const prof2Id = uuidv4();
  const password = await bcrypt.hash('password123', 10);

  db.serialize(() => {
    // Check if seeded
    db.get(`SELECT count(*) as count FROM users`, (err, row: any) => {
      if (row.count > 0) return res.status(200).json({ message: 'Already seeded' });

      db.run(`INSERT INTO users (id, full_name, email, password_hash, role, department) VALUES 
        (?, 'System Admin', 'admin@cvru.edu.in', ?, 'admin', 'Management'),
        (?, 'Dr. Rajesh Kumar', 'rajesh@cvru.edu.in', ?, 'professor', 'CSE'),
        (?, 'Dr. Sneha Singh', 'sneha@cvru.edu.in', ?, 'professor', 'IT')`,
        [adminId, password, prof1Id, password, prof2Id, password]);

      // Add a demo student and project
      const studentId = uuidv4();
      const projectId = uuidv4();
      db.run(`INSERT INTO users (id, full_name, email, password_hash, role, roll_number, department) VALUES 
        (?, 'Apurva Kumar', 'student@cvru.edu.in', ?, 'student', '2022/CSE/001', 'CSE')`,
        [studentId, password]);

      db.run(`INSERT INTO projects (id, title, abstract, department, student_id, mentor_id, tech_stack) VALUES 
        (?, 'Next-Gen Smart Campus Navigation', 'A comprehensive study on indoor positioning systems using BLE beacons and React Native for Bihar research environments...', 'CSE', ?, ?, 'React Native, Python, BLE')`,
        [projectId, studentId, prof1Id]);

      res.json({ message: 'Seeding complete. Use password123 for all accounts.' });
    });
  });
});


app.post('/api/projects/:project_id/files', authenticateToken, upload.single('file'), (req: any, res: any) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  
  const id = uuidv4();
  const { project_id } = req.params;
  const { file_type } = req.body;
  const { filename, size } = req.file;

  db.run(
    `INSERT INTO project_files (id, project_id, file_name, file_path, file_type, file_size, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, project_id, req.file.originalname, filename, file_type, size, req.user.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id, file_name: req.file.originalname });
    }
  );
});

// Update the storage definition slightly to use original name for DB
const upload_v2 = multer({ storage }); // Keep using the one defined above


// Auth
app.post('/api/auth/register', async (req, res) => {
  const { full_name, email, password, role, roll_number, department, phone } = req.body;
  const id = uuidv4();
  const hashedPassword = await bcrypt.hash(password, 10);

  db.run(
    `INSERT INTO users (id, full_name, email, password_hash, role, roll_number, department, phone) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, full_name, email, hashedPassword, role, roll_number || null, department || null, phone || null],
    async (err) => {
      if (err) return res.status(400).json({ error: 'User already exists or invalid data' });
      
      const token = await new jose.SignJWT({ id, role, email, name: full_name })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('24h')
        .sign(JWT_SECRET);

      res.status(201).json({ token, user: { id, full_name, email, role } });
    }
  );
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password, role } = req.body;

  db.get(`SELECT * FROM users WHERE email = ? AND role = ?`, [email, role], async (err, user: any) => {
    if (err || !user) return res.status(401).json({ error: 'Invalid credentials' });

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) return res.status(401).json({ error: 'Invalid credentials' });

    const token = await new jose.SignJWT({ id: user.id, role: user.role, email: user.email, name: user.full_name })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('24h')
      .sign(JWT_SECRET);

    res.json({ token, user: { id: user.id, full_name: user.full_name, email: user.email, role: user.role, department: user.department } });
  });
});

// User fetching
app.get('/api/users/professors', authenticateToken, (req, res) => {
  db.all(`SELECT id, full_name, department FROM users WHERE role = 'professor'`, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Projects
app.post('/api/projects', authenticateToken, (req: any, res: any) => {
  const { title, abstract, department, mentor_id, tech_stack, github_url, demo_url } = req.body;
  const id = uuidv4();
  const student_id = req.user.id;

  db.run(
    `INSERT INTO projects (id, title, abstract, department, student_id, mentor_id, tech_stack, github_url, demo_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, title, abstract, department, student_id, mentor_id, tech_stack, github_url, demo_url],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id, title });
    }
  );
});

app.get('/api/projects/my', authenticateToken, (req: any, res: any) => {
  const query = req.user.role === 'student' 
    ? `SELECT p.*, u.full_name as mentor_name FROM projects p LEFT JOIN users u ON p.mentor_id = u.id WHERE p.student_id = ?`
    : `SELECT p.*, u.full_name as student_name FROM projects p LEFT JOIN users u ON p.student_id = u.id WHERE p.mentor_id = ?`;
  
  db.all(query, [req.user.id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get('/api/projects/:id', authenticateToken, (req, res) => {
  db.get(
    `SELECT p.*, s.full_name as student_name, m.full_name as mentor_name 
     FROM projects p 
     JOIN users s ON p.student_id = s.id 
     JOIN users m ON p.mentor_id = m.id 
     WHERE p.id = ?`,
    [req.params.id],
    (err, project: any) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!project) return res.status(404).json({ error: 'Project not found' });
      
      db.all(`SELECT * FROM project_files WHERE project_id = ?`, [req.params.id], (err, files) => {
        db.get(`SELECT * FROM evaluations WHERE project_id = ?`, [req.params.id], (err, evaluation) => {
          res.json({ ...project, files, evaluation });
        });
      });
    }
  );
});

// Serving static files from uploads
app.use('/api/uploads', authenticateToken, express.static(UPLOAD_DIR));

// Evaluations
app.post('/api/evaluations', authenticateToken, (req: any, res: any) => {
  const { project_id, marks_obtained, total_marks, grade, feedback_text, criteria_scores, status } = req.body;
  const id = uuidv4();

  db.run(
    `INSERT INTO evaluations (id, project_id, professor_id, marks_obtained, total_marks, grade, feedback_text, criteria_scores) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, project_id, req.user.id, marks_obtained, total_marks, grade, feedback_text, criteria_scores],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      
      db.run(`UPDATE projects SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [status, project_id], () => {
        res.status(201).json({ id, message: 'Evaluation saved' });
      });
    }
  );
});

// Vite Middleware for development
async function startServer() {

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
