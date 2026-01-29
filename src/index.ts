import express, { Express } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import mongoose from 'mongoose';
// import bodyParser from 'body-parser';
import routes from './routes/index.routes';
import { config } from './config';
import ctrls from './controllers';

dotenv.config();

const app: Express = express();
const port = process.env.PORT;
const MONGODB_URI = config.mongoUri;

if (!MONGODB_URI) {
  throw new Error('No mongo connection string. Set MONGODB_URI environment variable.');
}

const initMongo = async () => {
  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(MONGODB_URI, {
      useFindAndModify: false,
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to DB');
  } catch (error) {
    console.log(`Could not connect to DB: ${error}`);
  }
};

const initServer = async () => {
  try {
    await initMongo();
    app.use(express.json({ limit: '1mb' }));
    app.use(cors());
    // app.use(
    //   cors({
    //     origin: '*',
    //     exposedHeaders: 'location',
    //   })
    // );
    // app.use(bodyParser.json({ limit: '50mb' }));
    // app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
    app.use((err: any, req: any, res: any, next: any) => {
      if (err instanceof SyntaxError && 'body' in err) {
        // Handle invalid JSON error
        res.status(400).json({ error: 'Invalid JSON' });
      } else {
        // Pass other errors to the next middleware
        next(err);
      }
    });

    app.use(function (req, res, next) {
      res.header('Access-Control-Allow-Origin', '*');
      res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
      next();
    });

    app.use(routes);
    ctrls.backup.scheduleMongoBackup();
    app.listen(port, () => {
      console.log(`⚡️[server]: Server is running at http://localhost:${port}`);
    });
  } catch (error) {
    console.log(`Could not start server: ${error}`);
  }
};

initServer();
