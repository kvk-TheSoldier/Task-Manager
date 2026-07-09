const express = require('express');
const router = express.Router();
const fs = require('fs');
const { exec, execFile } = require('child_process');
const path = require('path');
const crypto = require('crypto');

// In-memory task database
let tasks = [
  { id: 1, title: 'Learn Git & GitHub', completed: true },
  { id: 2, title: 'Build DevSecOps Security Gate', completed: false }
];

// Vulnerability 1: Path Traversal (CWE-22) - FIXED
// We now use path.basename to extract only the filename, preventing traversal attacks like '../../'
router.get('/report/read', (req, res) => {
  const filename = req.query.filename;
  if (!filename) {
    return res.status(400).json({ error: 'Filename is required' });
  }

  const safeFilename = path.basename(filename);
  const reportsDir = path.join(__dirname, '../reports');
  const safePath = path.join(reportsDir, safeFilename);

  try {
    // Check if the file exists and is within the intended directory
    if (!fs.existsSync(safePath)) {
      return res.status(404).json({ error: 'File not found' });
    }
    const content = fs.readFileSync(safePath, 'utf8');
    res.send(content);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Vulnerability 2: Command Injection (CWE-78) - FIXED
// We now use execFile to run a specific command with arguments passed as an array,
// preventing shell injection because no command shell is invoked.
router.post('/run-command', (req, res) => {
  const commandArg = req.body.command;
  if (!commandArg) {
    return res.status(400).json({ error: 'Command argument is required' });
  }
  
  // Safely execute Node.js using execFile with arguments array.
  // This treats user input purely as arguments, preventing command execution chaining.
  execFile(process.execPath, ['-e', 'console.log(process.argv[1])', commandArg], (err, stdout, stderr) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ stdout: stdout.trim(), stderr });
  });
});

// Vulnerability 3: Insecure Randomness (CWE-338) - FIXED
// We now use Node's native crypto module to generate a cryptographically secure token.
router.post('/token', (req, res) => {
  const token = crypto.randomBytes(16).toString('hex');
  res.json({ token });
});

// GET /tasks - Retrieve all tasks
router.get('/', (req, res) => {
  res.json(tasks);
});

// GET /tasks/:id - Retrieve a specific task by ID
router.get('/:id', (req, res) => {
  const taskId = parseInt(req.params.id, 10);
  const task = tasks.find(t => t.id === taskId);
  
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  
  res.json(task);
});

// POST /tasks - Create a new task
router.post('/', (req, res) => {
  const { title } = req.body;
  
  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }
  
  const newTask = {
    id: tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1,
    title,
    completed: false
  };
  
  tasks.push(newTask);
  res.status(201).json(newTask);
});

// PUT /tasks/:id - Update a task
router.put('/:id', (req, res) => {
  const taskId = parseInt(req.params.id, 10);
  const task = tasks.find(t => t.id === taskId);
  
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  
  const { title, completed } = req.body;
  
  if (title !== undefined) task.title = title;
  if (completed !== undefined) task.completed = completed;
  
  res.json(task);
});

// DELETE /tasks/:id - Delete a task
router.delete('/:id', (req, res) => {
  const taskId = parseInt(req.params.id, 10);
  const index = tasks.findIndex(t => t.id === taskId);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }
  
  const deletedTask = tasks.splice(index, 1);
  res.json(deletedTask[0]);
});

module.exports = router;
