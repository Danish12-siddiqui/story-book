import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

import { SERVER_CONFIG } from './config/server.js';
import { databaseMiddleware } from './middleware/database.js';
import imageRoutes from './routes/imageRoutes.js';
import storyRoutes from './routes/storyRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use('/story-images', express.static(join(__dirname, SERVER_CONFIG.STATIC_FILES_PATH)));
app.use(databaseMiddleware);

// Routes
app.use('/api/images', imageRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api', paymentRoutes);

// Start server
const server = app.listen(SERVER_CONFIG.PORT, () => {
  console.log(`Server running on http://localhost:${SERVER_CONFIG.PORT}`);
});

// Keep the server running
server.on('error', (err) => {
  console.error('Server error:', err);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});