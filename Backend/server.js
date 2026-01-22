const express = require('express');
const cors = require('cors');
const pool = require('./config/db.js'); // Import the connection pool we just made
const authRoutes = require('./routes/authRoutes.js');

const app = express();
// Middleware
app.use(cors());
app.use(express.json()); // Allows us to receive JSON data from the frontend

//ROUTES
app.use('/api/auth', authRoutes);



// Basic Test Route
app.get('/test-db', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ message: 'Database Connected!', time: result.rows[0] });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Database connection error');
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Rentify server is running on port ${PORT}`);
});