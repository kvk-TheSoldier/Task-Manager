const express = require('express');
const taskRoutes = require('./routes/tasks');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON payloads in requests
app.use(express.json());

// Register API routes
app.use('/tasks', taskRoutes);

// Root Endpoint for verification
app.get('/', (req, res) => {
  res.json({ message: 'TaskManager REST API is running' });
});

// Start the server
const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

module.exports = { app, server };
