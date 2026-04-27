const express = require('express');
const cors = require('cors');
const path = require('path');
const leadsRouter = require('./routes/leads');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend files from /public
app.use(express.static(path.join(__dirname, 'public')));

// API routes
app.use('/api/leads', leadsRouter);

// Start server
app.listen(PORT, () => {
  console.log(`VibeCRM server running at http://localhost:${PORT}`);
});
