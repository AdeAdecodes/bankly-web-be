import express from 'express';
import payload from 'payload';

require('dotenv').config();
const app = express();

// Redirect root to Admin panel
app.get('/', (_, res) => {
  res.redirect('/admin');
});

const start = async () => {
  // Initialize Payload
  await payload.init({
    secret: process.env.PAYLOAD_SECRET,
    mongoURL: process.env.MONGODB_URI,
    express: app,
    onInit: async () => {
      payload.logger.info(`Payload Admin URL: ${payload.getAdminURL()}`)
    },
  })
  // await payload.init({
  //   secret: 'REDACTED_FOR_LAPTOP_BACKUP',
  //   mongoURL: "mongodb+srv://bankly:vI17t40L3ud9M6o8@db-mongodb-lon1-dev-436355b9.mongo.ondigitalocean.com/bankly?tls=true&authSource=admin&replicaSet=db-mongodb-lon1-dev",
  //   express: app,
  //   onInit: async () => {
  //     payload.logger.info(`Payload Admin URL: ${payload.getAdminURL()}`)
  //   },
  // })

  // Add your own express routes here

  app.listen(process.env.PORT);
  // app.listen(4000);
}

start();
