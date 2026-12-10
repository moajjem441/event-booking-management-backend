import config from "./config/index";
import app from "./app"
import { initDB } from "./db";

const port = config.port;

const main = async() => {
  try {

   await initDB();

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