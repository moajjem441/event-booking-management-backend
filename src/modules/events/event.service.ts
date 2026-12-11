import { pool } from "../../db";
import type { ICreateEvent } from "./event.interface";




const eventCreateService = async(payload:ICreateEvent)=>{

        const {title,description,category,date,location,total_seats,available_seats,price,organizer_id} = payload;


     const result = await pool.query(`
    
    INSERT INTO events(title,description,category,date,location,total_seats,available_seats,price, organizer_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING*

    `,[title,description,category,date,location,Number(total_seats),available_seats,price,organizer_id]);

 
    return result.rows[0]

}


const eventGetAllIntoDB = async(payload:ICreateEvent)=>{

    const result = await pool.query(`
        SELECT * FROM events 
        `)

        return result.rows[0]

}





export const eventService ={
    eventCreateService,
    eventGetAllIntoDB
} 