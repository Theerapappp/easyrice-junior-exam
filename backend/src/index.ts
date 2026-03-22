import express, { Request, Response } from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { calculateResult, Standard, GrainResult } from './utils';

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

const DB_FILE = path.join(__dirname, '../db.json');
const STANDARDS_FILE = path.join(__dirname, '../standards.json');

// Helpers for read/write DB
function getDb() {
  const data = fs.readFileSync(DB_FILE, 'utf-8');
  return JSON.parse(data);
}

function saveDb(data: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

function getStandards(): { standards: Standard[] } {
  const data = fs.readFileSync(STANDARDS_FILE, 'utf-8');
  return JSON.parse(data);
}

// Routes
app.get('/standard', (req: Request, res: Response) => {
  try {
    const standards = getStandards();
    res.json(standards.standards);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read standards' });
  }
});

app.post('/history', (req: Request, res: Response): any => {
  try {
    const { name, standardId, note, price, samplingPoint, samplingDateTime, rawData } = req.body;

    if (!name || !standardId) {
      return res.status(400).json({ error: 'name and standardId are required' });
    }

    if (!rawData || !Array.isArray(rawData)) {
      return res.status(400).json({ error: 'rawData is required and must be an array' });
    }

    const { standards } = getStandards();
    const standard = standards.find((s) => s.id === standardId);

    if (!standard) {
      return res.status(404).json({ error: 'Standard not found' });
    }

    const { composition, defect } = calculateResult(rawData, standard);
    
    const now = new Date().toISOString();

    const newRecord = {
      id: uuidv4(),
      name,
      standardId,
      standardName: standard.name,
      note,
      price,
      samplingPoint,
      samplingDateTime,
      totalSample: rawData.length,
      composition,
      defect,
      createdAt: now,
      updatedAt: now
    };

    const db = getDb();
    db.history.unshift(newRecord); // Add to beginning
    saveDb(db);

    res.status(201).json(newRecord);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/history', (req: Request, res: Response) => {
  try {
    const { page, limit } = req.query;
    const db = getDb();
    let history = db.history;

    // Default pagination, no strictly required but helpful
    if (page && limit) {
      const p = parseInt(page as string);
      const l = parseInt(limit as string);
      const start = (p - 1) * l;
      // return full length to frontend for total pages
      res.json({
        data: history.slice(start, start + l),
        total: history.length,
        page: p,
        limit: l
      });
      return;
    }

    res.json(history);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get history' });
  }
});

app.get('/history/:id', (req: Request, res: Response): any => {
  try {
    const { id } = req.params;
    const db = getDb();
    const record = db.history.find((h: any) => h.id === id);

    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }

    res.json(record);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get record' });
  }
});

app.put('/history/:id', (req: Request, res: Response): any => {
  try {
    const { id } = req.params;
    const { note, price, samplingPoint, samplingDateTime } = req.body;
    
    const db = getDb();
    const recordIndex = db.history.findIndex((h: any) => h.id === id);

    if (recordIndex === -1) {
      return res.status(404).json({ error: 'Record not found' });
    }

    const updatedRecord = {
      ...db.history[recordIndex],
      note: note !== undefined ? note : db.history[recordIndex].note,
      price: price !== undefined ? price : db.history[recordIndex].price,
      samplingPoint: samplingPoint !== undefined ? samplingPoint : db.history[recordIndex].samplingPoint,
      samplingDateTime: samplingDateTime !== undefined ? samplingDateTime : db.history[recordIndex].samplingDateTime,
      updatedAt: new Date().toISOString()
    };

    db.history[recordIndex] = updatedRecord;
    saveDb(db);

    res.json(updatedRecord);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update record' });
  }
});

app.post('/history/batch-delete', (req: Request, res: Response): any => {
  try {
    const { ids } = req.body;
    console.log('Batch deleting IDs:', ids);
    
    if (!ids || !Array.isArray(ids)) {
      return res.status(400).json({ error: 'ids must be an array of strings' });
    }

    const db = getDb();
    const initialCount = db.history.length;
    db.history = db.history.filter((h: any) => !ids.includes(h.id));
    const deletedCount = initialCount - db.history.length;
    saveDb(db);

    console.log(`Deleted ${deletedCount} records.`);
    res.json({ message: `Deleted ${deletedCount} records successfully` });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to delete records' });
  }
});

// Keep the old delete route for single ID if needed, or keep as is
app.delete('/history', (req: Request, res: Response): any => {
  try {
    const { ids } = req.body;
    console.log('Deleting via DELETE IDs:', ids);
    
    if (!ids || !Array.isArray(ids)) {
      return res.status(400).json({ error: 'ids must be an array of strings' });
    }

    const db = getDb();
    db.history = db.history.filter((h: any) => !ids.includes(h.id));
    saveDb(db);

    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete records' });
  }
});

const PORT = process.env.PORT || 3001;
const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
}).on('error', (err: any) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Please kill the process using this port and try again.`);
    process.exit(1);
  } else {
    console.error('Server error:', err);
  }
});
