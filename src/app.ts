
import config from "./config";
import express ,{type Request,type Response} from "express";


const app = express();
const port = config.port;

app.use(express.json())


app.get('/', (req: Request, res: Response) => {
  res.send(`Assignment 2: Event Management Backend is running on port ${port}`);
});


export default app;