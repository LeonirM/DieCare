const app = require('./app');
const env = require('./config/env');
const connectDB = require('./config/db');
const initScheduler = require('./jobs/scheduler');

const startServer = async () => {
  // Connect to MongoDB Atlas
  await connectDB();

  // Initialize reminder engine cron scheduler
  initScheduler();

  const server = app.listen(env.port, () => {
    console.log(`=================================`);
    console.log(`🚀 DiaCare AI Backend Server Running`);
    console.log(`🔊 Environment: ${env.nodeEnv}`);
    console.log(`🌐 Port: ${env.port}`);
    console.log(`🔗 API Base: http://localhost:${env.port}/api`);
    console.log(`=================================`);
  });


  process.on('unhandledRejection', (err) => {
    console.error(`[Unhandled Rejection] ${err.message}`);
  });
};

startServer();
