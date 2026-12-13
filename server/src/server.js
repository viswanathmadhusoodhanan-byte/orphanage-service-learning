import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRouter from './routes/api.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: '*',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads if any
app.use('/uploads', express.static('uploads'));

// API Routes
app.use('/api', apiRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', system: 'Orphanage Central HR Management System', timestamp: new Date() });
});

app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(` Orphanage HR Backend running on http://localhost:${PORT}`);
  console.log(` REST API Base URL: http://localhost:${PORT}/api`);
  console.log(`===================================================`);
});
