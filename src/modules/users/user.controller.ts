import type {Response,Request} from "express";
import { userService } from "./user.service";
import sendResponse from "../../utils/sendResponse";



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



const 



export const userController={
    createUser,
}