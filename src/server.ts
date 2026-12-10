import { type Express, type Request, type Response } from "express";
import config from "./config/index";
// const app: Express = express();

import app from "./app"

const port = config.port;

// app.get('/', (req: Request, res: Response) => {
//   res.send(`Assignment 2: Event Management Backend is running on port ${port}`);
// });

const main = () => {
  try {
    app.listen(config.port, () => {
      console.log(
        `Assignment 2: Event Management Backend is running on port ${port}`,
      );
    });
  } catch (error: any) {

    throw new Error("Server cant connected");
  }
};


main();