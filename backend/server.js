const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');

const production = process.env.NODE_ENV === 'production' || process.env.RENDER === 'true';
if (!production) {
  require('dotenv').config({ path: path.join(__dirname, '.env') });
}

const configLocation = production
  ? 'Set them on the Render web service under Environment.'
  : 'Set them in backend/.env or in the shell.';
const PORT = Number(process.env.PORT || 5000);
const MONGO_URI = process.env.MONGO_URI?.trim();
const FRONTEND_URL = process.env.FRONTEND_URL?.trim();

const missing = ['JWT_SECRET', ...(production ? ['MONGO_URI', 'PORT'] : [])]
  .filter((key) => !process.env[key]?.trim());
if (missing.length) {
  console.error('Missing or blank required environment variables: ' + missing.join(', ') + '. ' + configLocation);
  process.exit(1);
}
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  console.error('PORT must be an integer from 1 to 65535.');
  process.exit(1);
}
if (MONGO_URI && !/^mongodb(?:\+srv)?:\/\//.test(MONGO_URI)) {
  console.error('MONGO_URI must start with mongodb:// or mongodb+srv://. Enter the URI value without the variable name or surrounding quotes.');
  process.exit(1);
}

const app = express();
if (FRONTEND_URL) {
  app.use(cors({ origin: FRONTEND_URL }));
} else if (!production) {
  app.use(cors());
}
app.use(express.json({ limit: '100kb' }));
app.use(morgan('dev'));

// ---- API routes ----
app.get('/api/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'unavailable',
    db: connected ? 'connected' : 'disconnected',
  });
});
app.use('/api/auth', require('./routes/auth'));
app.use('/api/expenses', require('./routes/expenses'));
app.use('/api/budget', require('./routes/budget'));

app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found' }));

// ---- Serve the built frontend (after `npm run build` in /frontend) ----
const dist = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

// ---- Error handler ----
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON' });
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Request body is too large' });
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((e) => e.message).join(', ');
    return res.status(400).json({ message });
  }
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id or value' });
  if (err.code === 11000) return res.status(409).json({ message: 'That record already exists' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server' });
});

mongoose
  .connect(MONGO_URI || 'mongodb://127.0.0.1:27017/spendly', { serverSelectionTimeoutMS: 10000 })
  .then(() => {
    console.log('Connected to MongoDB');
    const host = production ? '0.0.0.0' : '127.0.0.1';
    app.listen(PORT, host, () => console.log(`Spendly listening on ${host}:${PORT}`))
      .on('error', (err) => {
        console.error('Could not start the HTTP server:', err.code || err.name);
        process.exit(1);
      });
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB (' + err.name + '). Check MONGO_URI and database network access.');
    process.exit(1);
  });
