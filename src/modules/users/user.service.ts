import { pool } from "../../db";
import sendResponse from "../../utils/sendResponse";
import type { IUser } from "./user.interface";
import bcrypt from "bcrypt"
import type { Request, Response } from "express";


const createUserIntoDB= async(payload:IUser)=>{

  
        const {name,email,password,role}= payload;
        const hashPassword = await bcrypt.hash(password,10);

        const result = await pool.query(`
            INSERT INTO users (name,email,password,role) VALUES($1, $2, $3, $4) RETURNING id,name,email,role
            `,[name,email,hashPassword,role]);

            //  const result2= delete result.rows[0].password;
            return result;

    

}



const getAllUserIntoDB = async(req: Request, res: Response)=>{
    const result = await pool.query(`
        SELECT id,name,email,role FROM users 
        `)

        // return result

        sendResponse(res,{
            statusCode:200,
            success:true,
            message:"User retrieve Successfully",
            data:result.rows

        })
}


export const userService = {
    createUserIntoDB,
    getAllUserIntoDB,
}