
import config from "./config";
import express ,{Router, type Request,type Response} from "express";
import { pool } from "./db";
import {  userRoute } from "./modules/users/user.route";
import { authRoute } from "./auth/auth.route";
import globalErrorHandler from "./middleware/globalErrorHandler";


const app = express();
const port = config.port;

app.use(express.json())
app.use(express.text());
app.use(express.urlencoded());


app.get('/', (req: Request, res: Response) => {
  res.send(`Assignment 2: Event Management Backend is running on port ${port}`);
});



// app.post("/api/v1/users",async(req:Request,res:Response)=>{
//   try{

//     const {name,email,password,role}=req.body;

//     const result = await pool.query(`
//       INSERT INTO users (name,email,password,role) VALUES($1,$2,$3,$4)
//       RETURNING*`,[name,email,password,role]);

//     delete result.rows[0].password

//     res.status(201).json({
//       success:true,
//       message:"User registered successfully",
//       data:result.rows[0],
//     })

//   } catch(error:any){

//     res.status(400).json({
//       success:false,
//       message:error,
//       data:error?.error
//     })

//   }
// })

app.use("/api/v1/users",userRoute)



app.get("/api/v1/users",async(req:Request,res:Response)=>{
  try{

    const result = await pool.query(`
      SELECT * FROM users`)

      // console.log(result)

      res.status(200).json({
        success:true,
        message:"All users retrieved",
        data:result.rows
      })

  }catch(error:any){

    res.status(500).json({
        success:false,
        message:error,
        data:error?.error
      })
  }
})


app.use("/api/v1/auth",authRoute);
app.use("/app/v1/auth",authRoute);



app.use(globalErrorHandler)
export default app;