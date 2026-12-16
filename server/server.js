// Entry point of the SkillSwap API.
// Loads environment variables, connects to MongoDB, registers middleware and routes, then starts listening.
require('dotenv').config({ quiet: true });
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

// ---- Global middleware ----
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' })); // allow the React app to call us
app.use(express.json()); // parse JSON request bodies into req.body

// ---- Routes ----
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/swaps', require('./routes/swapRoutes'));

// Unknown /api/... URLs get a JSON 404 (not the React page).
app.use('/api', notFound);

// ---- Serve the built React app (production / single-server mode) ----
// After "npm run build", client/dist holds the compiled frontend. Express serves it,
// so the whole app runs on ONE address: http://localhost:5000
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(path.join(clientDist, 'index.html'))) {
  app.use(express.static(clientDist));
  // Any other URL (e.g. /dashboard) returns index.html and React Router shows the right page.
  app.get('/{*splat}', (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

// ---- Error handling (must be registered last) ----
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`SkillSwap running on http://localhost:${PORT}`));
});
