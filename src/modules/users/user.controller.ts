import type {Response,Request} from "express";
import { userService } from "./user.service";
import sendResponse from "../../utils/sendResponse";
import { AppError } from "../../utils/appError";



const createUser = async(req:Request, res:Response)=>{
    try{

        const result = await userService.createUserIntoDB(req.body);

        sendResponse(res,{
            statusCode:201,
            success:true,
            message:"User created Successfully",
            data:result
        })

    }catch(error:any){

        sendResponse(res,{
            statusCode:500,
            success:false,
            message:"Internal Server error",
             data:null
        })

    }
}



const  getAllUserController = async(req:Request, res:Response)=>{

    const result = await userService.getAllUserIntoDB()

    if (result.rowCount === 0){
        throw new AppError(400,"")
    }

     sendResponse(res,{
            statusCode:200,
            success:true,
            message:"User retrieve Successfully",
            data:result.rows

        })
}



export const userController={
    createUser,
    getAllUserController
}