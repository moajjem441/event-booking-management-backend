import type { NextFunction ,Request,Response} from "express";
import { AppError } from "../utils/appError";
import  jwt, { type JwtPayload }  from "jsonwebtoken";
import config from "../config";
import { pool } from "../db";
import type { Roles } from "../types/types";



export const  authorization =(...roles:Roles[])=>{
    return async(req:Request,res:Response,next:NextFunction)=>{

        const authHeader = req.headers.authorization;

        if(!authHeader){
            throw new AppError(401,"Unauthorized access")
        }

        const token = authHeader.startsWith("Bearer") ? authHeader.split(" ")[1] : authHeader;

        if(!token){
            throw new AppError(401,"Unauthorized access")
        }


        let decoded:JwtPayload ;
       try{
          decoded = jwt.verify(token as string, config.jwt_secret) as JwtPayload;
       }catch{
        throw new AppError(401,"Invalid or expired token");
       }


       console.log(decoded)

       const userResult = await pool.query(`

        SELECT id,name,email,role FROM users WHERE id=$1

        `,[decoded.id]);


        if(userResult.rowCount===0){
            throw new AppError(401,"User not found");
        }


        const user = userResult.rows[0];


        if(roles.length>0 && !roles.includes(user.role)){
            throw new AppError(403, "Forbidden: You do not have permission")
        }


         req.user = user;

    next();
    }
}