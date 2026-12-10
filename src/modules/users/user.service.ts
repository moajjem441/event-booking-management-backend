import { pool } from "../../db";
import type { IUser } from "./user.interface";
import bcrypt from "bcrypt"



const createUserIntoDB= async(payload:IUser)=>{

    try{
        const {name,email,password,role}= payload;
        const hashPassword = await bcrypt.hash(password,10);

        const result = await pool.query(`
            INSERT INTO users (email,password,password,role) VALUES(1$,2$,3$,4$)
            `,[name,email,hashPassword,role]);

            delete result.rows[0].password;
            return result;

    }catch(error:any){

    }

}


export const userService = {
    createUserIntoDB,
}