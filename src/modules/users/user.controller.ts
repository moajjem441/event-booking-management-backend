import type {Response,Request} from "express";
import { userService } from "./user.service";
import sendResponse from "../../utils/sendResponse";



const createUser = async(req:Request, res:Response)=>{
    try{

        const result = await userService.createUserIntoDB(req.body);

        sendResponse(res,{
            statusCode:200,
            success:true,
            message:"User created Successfully",
            data:result?.rows[0]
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



export const userController={
    createUser,
}