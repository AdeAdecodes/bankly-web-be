import express from 'express';
import path from 'path';
import payload from 'payload';

require('dotenv').config();
const app = express();

// Redirect root to Admin panel
app.get('/', (_, res) => {
  res.redirect('/admin');
});

// Static brand assets (admin favicon etc.). `src/assets` in dev, `dist/assets`
// after `yarn build` (copied by the copyfiles script).
app.use(
  '/assets',
  express.static(path.resolve(__dirname, 'assets'), { maxAge: '7d' })
);

const start = async () => {
  const missing = ['PAYLOAD_SECRET', 'MONGODB_URI'].filter(
    (key) => !process.env[key]
  );

  if (missing.length) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(
        ', '
      )}. See .env.example`
    );
  }

  // Initialize Payload
  await payload.init({
    secret: process.env.PAYLOAD_SECRET,
    mongoURL: process.env.MONGODB_URI,
    express: app,
    onInit: async () => {
      payload.logger.info(`Payload Admin URL: ${payload.getAdminURL()}`);
    },
  });

  // Add your own express routes here

  app.listen(process.env.PORT || 3000);
};

start();
