
const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const DB_PATH = path.join(__dirname, 'db.json');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// --- API Endpoints ---

// Get all records
app.get('/api/records', async (req, res) => {
  try {
    const data = await fs.readFile(DB_PATH, 'utf8');
    const db = JSON.parse(data);
    // Return records sorted by date, newest first
    const sortedRecords = db.records.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(sortedRecords);
  } catch (error) {
    console.error('Error reading database:', error);
    res.status(500).json({ message: 'Error reading database' });
  }
});

// Add a new record
app.post('/api/records', async (req, res) => {
  try {
    const { systolic, diastolic, pulse } = req.body;

    if (!systolic || !diastolic || !pulse) {
      return res.status(400).json({ message: 'Systolic, diastolic, and pulse are required.' });
    }

    const newRecord = {
      id: Date.now(),
      systolic: parseInt(systolic, 10),
      diastolic: parseInt(diastolic, 10),
      pulse: parseInt(pulse, 10),
      createdAt: new Date().toISOString(),
    };

    const data = await fs.readFile(DB_PATH, 'utf8');
    const db = JSON.parse(data);
    
    db.records.push(newRecord);
    
    await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
    
    res.status(201).json(newRecord);
  } catch (error) {
    console.error('Error saving new record:', error);
    res.status(500).json({ message: 'Error saving new record' });
  }
});

// Delete a record
app.delete('/api/records/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const data = await fs.readFile(DB_PATH, 'utf8');
    const db = JSON.parse(data);

    const recordIndex = db.records.findIndex(record => record.id == id);

    if (recordIndex === -1) {
      return res.status(404).json({ message: 'Record not found' });
    }

    db.records.splice(recordIndex, 1);

    await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));

    res.status(200).json({ message: 'Record deleted successfully' });
  } catch (error) {
    console.error('Error deleting record:', error);
    res.status(500).json({ message: 'Error deleting record' });
  }
});

// Update a record
app.put('/api/records/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { systolic, diastolic, pulse } = req.body;

    if (!systolic || !diastolic || !pulse) {
      return res.status(400).json({ message: 'Systolic, diastolic, and pulse are required.' });
    }

    const data = await fs.readFile(DB_PATH, 'utf8');
    const db = JSON.parse(data);

    const recordIndex = db.records.findIndex(record => record.id == id);

    if (recordIndex === -1) {
      return res.status(404).json({ message: 'Record not found' });
    }

    const updatedRecord = {
      ...db.records[recordIndex],
      systolic: parseInt(systolic, 10),
      diastolic: parseInt(diastolic, 10),
      pulse: parseInt(pulse, 10),
      updatedAt: new Date().toISOString(),
    };

    db.records[recordIndex] = updatedRecord;

    await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));

    res.status(200).json(updatedRecord);
  } catch (error) {
    console.error('Error updating record:', error);
    res.status(500).json({ message: 'Error updating record' });
  }
});

// --- Server Start ---

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
