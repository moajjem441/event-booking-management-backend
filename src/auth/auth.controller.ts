import { AppError } from "../utils/appError";
import sendResponse from "../utils/sendResponse";
import { authService } from "./auth.service";

import type {Response, Request} from 'express';



const authSignupController = async(req:Request,res:Response)=>{


    const {name,email, password}=req.body;

      if (!name || !email || !password) {
      throw new AppError(400, "Name, email, and password are required");
    }

    const result = await authService.authSingupServiceIntoDB(req.body);

    sendResponse(res, {
        statusCode:201,
        success:true,
        message:"User registered successfully",
        data:result.rows[0]
    })

    return delete result.rows[0].password;

}

export const authController = {
authSignupController,
}