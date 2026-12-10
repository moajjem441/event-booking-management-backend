import express, { type Request, type Response } from "express";
import config from "./config";

const app = express();
const port = config.port;

// JSON ডাটা রিসিভ করার জন্য middleware
app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.send(`Assignment 2: Event Management Backend is running on port ${port}`);
});

export default app;
