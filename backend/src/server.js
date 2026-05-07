import { createServer } from 'http';
import { app } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';

const start = async () => {
  await connectDatabase();
  const server = createServer(app);

  server.listen(env.PORT, () => {
    console.log(`API server running on port ${env.PORT}`);
  });
};

start().catch((error) => {
  console.error('Failed to start server', error);
  process.exit(1);
});
