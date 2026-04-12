// import dotenv from 'dotenv';
// dotenv.config();
import app from './app';
import connectDB from './config/db';
import { APP_CONFIG, validateConfig } from './config/constants';

validateConfig();

const PORT = APP_CONFIG.PORT;
const HOST = APP_CONFIG.HOST;

console.debug(`[config] PORT=${PORT} HOST=${HOST}`);
console.debug(`[config] ENV=${process.env.NODE_ENV ?? 'undefined'}`);

const start = async (): Promise<void> => {
  await connectDB();
  app.listen(Number(PORT), HOST, () => {
    console.debug(`[server] Bound to HOST=0.0.0.0 PORT=${PORT}`);
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
};

start();