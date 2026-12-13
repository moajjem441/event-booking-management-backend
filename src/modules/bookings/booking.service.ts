import { pool } from "../../db";
import type { ICreateBookingPayload } from "./booking.interface";


const createBookingIntoDB = async(attendeeId:number, payload:ICreateBookingPayload)=>{
    const{event_id,tickets_booked}=payload;
    
    const client = await pool.connect();

    try{
        await client.query("BEGIN")

    }catch{}
}