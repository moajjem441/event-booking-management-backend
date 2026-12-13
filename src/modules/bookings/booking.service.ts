import { pool } from "../../db";
import { AppError } from "../../utils/appError";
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

        if(eventResult.rows.length === 0){
            throw new AppError(404,"Event not found");
        }


        const event = eventResult.rows[0];

        if(Number(event.organizer_id)===Number(attendeeId)){
            throw new AppError(403,"Organizers cannot book their own events")
        }


         if (new Date(event.date) <= new Date()) {
      throw new AppError(400, "Cannot book tickets for a past event");
    }


    if(Number(event.available_seats)<tickets_booked){
      throw new AppError(
        400,
        `Insufficient seats available. Only ${event.available_seats} seat(s) left`
      );
    }

    const totalPrice = Number((Number(event.price)*tickets_booked).toFixed(2));

    await client.query(
        `
        UPDATE events 
        SET available_seats = available_seats - $1,
        updated_at =CURRENT_TIMESTAMP

        WHERE id=$2
        
        `,[tickets_booked,event_id]
    );

    const bookingResult = await client.query(
        `
        INSERT INTO bookings (event_id,attendee_id,tickets_booked, total_price, status)
        VALUES($1,$2,$3,$4,'confirmed') RETURNING *
        `, [event_id, attendeeId, tickets_booked, totalPrice]
    )

    await client.query("COMMIT");


    return bookingResult.rows[0];

    }catch(error){
        await client.query("ROLLBACK");
        
        throw error;
    }finally {

        client.release();
    }
}



export const bookingService = {

    createBookingIntoDB,
}