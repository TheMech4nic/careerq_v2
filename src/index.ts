import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import connectDB from './config/db';
import { APP_CONFIG, validateConfig } from './config/constants';

// Validate configuration on startup
validateConfig();

const PORT = APP_CONFIG.PORT;
const HOST = APP_CONFIG.HOST;

const start = async (): Promise<void> => {
  await connectDB();

  app.listen(Number(PORT), HOST, () => {
    console.log(`Server running at http://${HOST}:${PORT}`);
  });
};

start();