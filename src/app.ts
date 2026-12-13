
import config from "./config";
import express ,{Router, type Request,type Response} from "express";
import { pool } from "./db";
import {  userRoute } from "./modules/users/user.route";
import globalErrorHandler from "./middleware/globalErrorHandler";
import sendResponse from "./utils/sendResponse";
import { AppError } from "./utils/appError";
import { eventRoute } from "./modules/events/event.route";
import { authRoute } from "./modules/auth/auth.route";
import { bookingRoute } from "./modules/bookings/booking.route";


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

//



//users module---------------
app.use("/api/v1/users",userRoute)



// app.get("/api/v1/users",async(req:Request,res:Response)=>{
//   try{

//     const result = await pool.query(`
//       SELECT * FROM users`)

//       // console.log(result)

//       res.status(200).json({
//         success:true,
//         message:"All users retrieved",
//         data:result.rows
//       })

//   }catch(error:any){

//     res.status(500).json({
//         success:false,
//         message:error,
//         data:error?.error
//       })
//   }
// })


//authentication && authorization







app.use("/api/v1/auth",authRoute);
// app.use("/app/v1/auth",authRoute);




//events module-----------------------
// app.post("/api/v1/events",async(req:Request,res:Response)=>{

  
//     const {title,description,category,date,location,total_seats,price,} = req.body;

//     const organizer_id = req.user;
//     const available_seats=Number(total_seats)


//     if ( !title || !description ||  !category || !date ||  !location ||  total_seats === undefined ||  price === undefined    ) {
//       throw new AppError(400, "All required fields must be provided");
//     }


//     if (Number(total_seats) <= 0) {
//       throw new AppError(400, "Total seats must be greater than 0");
//     }

//      if (Number(price) < 0) {
//       throw new AppError(400, "Price must be 0 or greater");
//     }


//      if (isNaN(Date.parse(date))) {
//       throw new AppError(400, "Invalid date format");
//     }

//   const result = await pool.query(`
    
//     INSERT INTO events(title,description,category,date,location,total_seats,available_seats,price, organizer_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING*

//     `,[title,description,category,date,location,Number(total_seats),available_seats,price,organizer_id]);


//     sendResponse(res,{
//       statusCode:201,
//       success:true,
//       message:"Event created successfully",
//       data: result
//     })
  

// });
app.use("/api/v1/events",eventRoute)
// app.use("/api/v1/events",eventRoute)
// app.use("/api/v1/events/:id",eventRoute)






//booking module
app.use("/api/v1/bookings",bookingRoute)

app.use(globalErrorHandler)
export default app;