const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs').promises;
const bcrypt = require('bcryptjs');
const { nanoid } = require('nanoid');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const DB_FILE = path.join(__dirname, 'db.json');

async function readDB() {
  try {
    const txt = await fs.readFile(DB_FILE, 'utf8');
    const parsed = JSON.parse(txt || '{}');
    if (!parsed.users) parsed.users = [];
    return parsed;
  } catch (err) {
    if (err.code === 'ENOENT') return { users: [] };
    console.error('Error reading DB:', err);
    return { users: [] };
  }
}

async function writeDB(data) {
  try {
    await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing DB:', err);
  }
}

async function initDB() {
  try {
    // Cek apakah file ada
    try {
      await fs.access(DB_FILE);
    } catch {
      // File tidak ada, buat baru
      await fs.writeFile(DB_FILE, JSON.stringify({ users: [] }, null, 2), 'utf8');
    }
  } catch (err) {
    console.error('Init DB error:', err);
  }
}

app.get('/api/ping', (req, res) => {
  res.json({ ok: true });
});

const SECRET_KEY = process.env.SECRET_KEY || 'dev_secret_key';

app.post('/api/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Missing username or password' });
    const dbData = await readDB();
    const exists = dbData.users.find(u => u.username === username);
    if (exists) return res.status(409).json({ error: 'Username already exists' });
    const hashed = await bcrypt.hash(password, 10);
    const newUser = {
      id: nanoid(),
      username,
      password: hashed,
      totalPoints: 0,
      points: 0,
      streak: 0,
      maxStreak: 0,
      lastLoginDate: null,
      joinDate: new Date().toISOString(),
      bio: '',
      email: '',
      moodCount: 0,
      tasksCompleted: 0,
      breathingCount: 0,
      postsCount: 0
    };
    dbData.users.push(newUser);
    await writeDB(dbData);
    const safeUser = { ...newUser };
    delete safeUser.password;
    const token = jwt.sign({ id: newUser.id }, SECRET_KEY, { expiresIn: '7d' });
    res.json({ user: safeUser, token });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Missing username or password' });
    const dbData = await readDB();
    const user = dbData.users.find(u => u.username === username);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const safeUser = { ...user };
    delete safeUser.password;
    const token = jwt.sign({ id: user.id }, SECRET_KEY, { expiresIn: '7d' });
    res.json({ user: safeUser, token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Authentication middleware
function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'Missing authorization header' });
  const parts = auth.split(' ');
  if (parts.length !== 2) return res.status(401).json({ error: 'Invalid authorization header' });
  const token = parts[1];
  try {
    const payload = jwt.verify(token, SECRET_KEY);
    req.userId = payload.id;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

app.get('/api/users/:id', async (req, res) => {
  try {
    const dbData = await readDB();
    const user = dbData.users.find(u => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const safeUser = { ...user };
    delete safeUser.password;
    res.json(safeUser);
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

app.put('/api/users/:id', authMiddleware, async (req, res) => {
  try {
    const dbData = await readDB();
    const userIndex = dbData.users.findIndex(u => u.id === req.params.id);
    if (userIndex === -1) return res.status(404).json({ error: 'User not found' });
    // allow users to update only their own profile
    if (req.userId !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
    const existing = dbData.users[userIndex];
    const incoming = req.body;
    // Prevent replacing password directly unless provided
    if (incoming.password) {
      incoming.password = await bcrypt.hash(incoming.password, 10);
    } else {
      delete incoming.password;
    }
    const updated = { ...existing, ...incoming };
    dbData.users[userIndex] = updated;
    await writeDB(dbData);
    const safeUser = { ...updated };
    delete safeUser.password;
    res.json(safeUser);
  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Migration endpoint: accept array of users and insert if username not exist
app.post('/api/migrate', async (req, res) => {
  try {
    const migrateKey = req.headers['x-migrate-key'] || process.env.MIGRATE_KEY || 'migrate_secret';
    if (req.headers['x-migrate-key'] !== migrateKey) {
      return res.status(403).json({ error: 'Invalid migrate key' });
    }
    const { users } = req.body;
    if (!Array.isArray(users)) return res.status(400).json({ error: 'Invalid payload' });
    const dbData = await readDB();
    const added = [];
    for (const u of users) {
      if (!u.username) continue;
      const exists = dbData.users.find(x => x.username === u.username);
      if (exists) continue;
      const password = u.password ? await bcrypt.hash(u.password, 10) : await bcrypt.hash(nanoid(8), 10);
      const newUser = {
        id: u.id || nanoid(),
        username: u.username,
        password,
        totalPoints: u.totalPoints || 0,
        points: u.points || 0,
        streak: u.streak || 0,
        maxStreak: u.maxStreak || 0,
        lastLoginDate: u.lastLoginDate || null,
        joinDate: u.joinDate || new Date().toISOString(),
        bio: u.bio || '',
        email: u.email || '',
        moodCount: u.moodCount || 0,
        tasksCompleted: u.tasksCompleted || 0,
        breathingCount: u.breathingCount || 0,
        postsCount: u.postsCount || 0
      };
      dbData.users.push(newUser);
      added.push({ id: newUser.id, username: newUser.username });
    }
    await writeDB(dbData);
    res.json({ added });
  } catch (err) {
    console.error('Migration error:', err);
    res.status(500).json({ error: 'Migration failed' });
  }
});

app.get('/api/users', async (req, res) => {
  try {
    const dbData = await readDB();
    const users = dbData.users.map(u => {
      const s = { ...u };
      delete s.password;
      return s;
    });
    res.json(users);
  } catch (err) {
    console.error('List users error:', err);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;
(async () => {
  try {
    await initDB();
    app.listen(PORT, () => {
      console.log(`Health Buddy API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
})();
