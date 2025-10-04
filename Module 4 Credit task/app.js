const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');
const routes = require('./Routes');
const os = require('os');

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());
app.use(morgan('dev'));

const MONGO_URI = process.env.MONGO_URI;
mongoose.connect(MONGO_URI, {})
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
});
app.set('trust proxy', true);
// Routes
app.use('/', routes);

// Centralized error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  const msg = err.message || 'Internal server error';
  if (status >= 500) console.error(err);
  res.status(status).json({ error: msg });
});

app.use((req, res, next) => {
  res.setHeader('X-Instance', os.hostname()); // shows which EC2 handled it
  next();
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
