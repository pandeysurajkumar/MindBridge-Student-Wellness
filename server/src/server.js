const app = require('./app');
const { env, validateEnv } = require('./config/env');
const connectDB = require('./config/db');

const startServer = async () => {
  try {
    validateEnv();
    await connectDB();

    const server = app.listen(env.PORT, () => {
      console.log(
        `MindBridge server running in ${env.NODE_ENV} mode on http://localhost:${env.PORT}`
      );
    });

    const shutdown = (signal) => {
      console.log(`${signal} received. Shutting down MindBridge server gracefully...`);
      server.close(() => {
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Failed to start MindBridge server:', error.message);
    process.exit(1);
  }
};

startServer();
