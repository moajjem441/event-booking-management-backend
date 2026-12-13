import { pool } from "../../db";
import type { ICreateBookingPayload } from "./booking.interface";


const createBookingIntoDB = async(attendeeId:number, payload:ICreateBookingPayload)=>{
    const{event_id,tickets_booked}=payload;
    
    const client = await pool.connect();

    try{
        await client.query("BEGIN");

        const eventResult = await client.query(

            `
            SELECT id,organizer_id, date, available_seats,price 
        
            FROM events WHERE id=$1 FOR UPDATE
            `,[event_id]
        )

    }catch{}
}