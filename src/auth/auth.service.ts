import jwt from "jsonwebtoken";
import { pool } from "../db";
import globalErrorHandler from "../middleware/globalErrorHandler";
import { AppError } from "../utils/appError";
import type { ISigninUser, ISignupUser } from "./auth.interface";
import bcrypt from "bcrypt";


const authSingupServiceIntoDB= async(payload:ISignupUser)=>{

    const {name,email,password,role}=payload;

    const existUser = await pool.query(`
        SELECT * FROM users WHERE email=$1`,[email]);

    if(existUser.rows.length > 0){
       throw new AppError(409, "Email already registered");
    }


         const userRole = role || "attendee"
        const hashPassword = await bcrypt.hash(password,10);

        const result = await pool.query(`
            INSERT INTO users (name,email,password,role) VALUES($1, $2, $3, $4) RETURNING*
            `,[name,email,hashPassword,userRole]);

            delete result.rows[0].password;
            return result;
}



const authLonginServiceIntoDB = async(payload:ISigninUser)=>{

    const {email,password}= payload;

    const user = await pool.query(`
        SELECT * FROM users WHERE email=$1
        `,[email]);

        if(user.rowCount ===0){
            throw new AppError(400,"User not exist")
        }


        const isPasswordMatch = await bcrypt.compare(password, user.rows[0].password);


        if(!isPasswordMatch){
            throw new AppError(400,"Invalid Email or password")
        }

        

        const jwtPayload ={
            id:user.rows[0].id,
            role:user.rows[0].role
        }


        const accessToken = jwt.sign()

}





export const authService={
    authSingupServiceIntoDB,
}