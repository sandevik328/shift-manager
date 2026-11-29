// Builds the Express application: middleware and routes.

const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const shiftRoutes = require('./routes/shiftRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.disable('x-powered-by'); // do not tell everybody which framework we use

app.use(cors({ origin: process.env.CLIENT_URL })); // allow only our frontend to call the API
app.use(express.json({ limit: '10kb' }));          // read JSON request bodies

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/shifts', shiftRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
