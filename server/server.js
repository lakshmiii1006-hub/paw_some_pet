
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import aiRoutes from './routes/aiRoutes.js'
import petRoutes from './routes/petRoutes.js';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import rescueRoutes from './routes/rescueRoutes.js';
import providerRoutes from './routes/providerRoutes.js';
import adoptionRoutes from './routes/adoptionRoutes.js';

import { protect } from './middleware/auth.js';

dotenv.config();

const app = express();

// CORS configuration
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

app.use(express.json());

// API routes
app.use('/api/ai', aiRoutes);
app.use('/api/pets', petRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/rescue', rescueRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/adoptions', adoptionRoutes);

// Protected authentication test route
app.get('/api/auth/protected', protect, (req, res) => {
  res.json({
    message: 'Authentication successful!',
    user: req.user
  });
});

// Backend health check
app.get('/', (req, res) => {
  res.send('PawsomeAdapt Backend is running!');
});

const PORT = process.env.PORT || 5000;

// Start server after MongoDB connects
async function startServer() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is missing from environment variables.');
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log('MongoDB Connected Successfully!');

    app.listen(PORT, () => {
      console.log(`Backend running on port ${PORT}`);
    });

  } catch (error) {
    console.error('Backend Startup Error:', error.message);
    process.exit(1);
  }
}

startServer();
