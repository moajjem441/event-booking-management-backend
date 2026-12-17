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



// const getUserBookingsFromDB = async (attendeeId: number) => {
//   const result = await pool.query(
//     `
//     SELECT
//       b.id,
//       b.tickets_booked,
//       b.total_price,
//       b.status,
//       b.created_at,
//       e.id AS event_id,
//       e.title AS event_title,
//       e.date AS event_date,
//       e.location AS event_location
//     FROM bookings b
//     INNER JOIN events e ON b.event_id = e.id
//     WHERE b.attendee_id = $1
//     ORDER BY b.created_at DESC, b.id DESC
//     `,
//     [attendeeId]
//   );

//   // ফ্ল্যাট SQL রো-গুলোকে নেস্টেড event অবজেক্টে রূপান্তর করা
//   const bookings = result.rows.map((row) => ({
//     id: row.id,
//     event: {
//       id: row.event_id,
//       title: row.event_title,
//       date: row.event_date,
//       location: row.event_location,
//     },
//     tickets_booked: row.tickets_booked,
//     total_price: row.total_price,
//     status: row.status,
//     created_at: row.created_at,
//   }));

//   return bookings;
// };



const getUserBookingsFromDB = async(attendeeId:number)=>{
  const result = await pool.query(`
    
    SELECT 
     b.id,
      b.tickets_booked, b.total_price, b.status,  b.created_at, e.id AS event_id,   e.title AS event_title,
      e.date AS event_date,   e.location AS event_location
    FROM bookings b
    INNER JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC, b.id DESC

    `,
    [attendeeId]);



     const bookings = result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));

  return bookings;


}



const cancelBookingIntoDB = async (bookingId: number, userId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // ১. বুকিং খোঁজা এবং রো-লক করা (404)
    const bookingResult = await client.query(
      `
      SELECT * FROM bookings
      WHERE id = $1
      FOR UPDATE
      `,
      [bookingId]
    );

    if (bookingResult.rows.length === 0) {
      throw new AppError(404, "Booking not found");
    }

    const booking = bookingResult.rows[0];

    // ২. Ownership চেক (403) — শুধু যে ইউজার বুকিং করেছে সেই ক্যানসেল করতে পারবে
    if (Number(booking.attendee_id) !== Number(userId)) {
      throw new AppError(403, "You are not authorized to cancel this booking");
    }

    // ৩. আগেই cancelled হয়ে আছে কি না চেক (409 Conflict)
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    // ৪. সংশ্লিষ্ট ইভেন্টের তারিখ চেক ও সিট আপডেটের জন্য রো-লক (400)
    const eventResult = await client.query(
      `
      SELECT id, date FROM events
      WHERE id = $1
      FOR UPDATE
      `,
      [booking.event_id]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Associated event not found");
    }

    const event = eventResult.rows[0];

    if (new Date(event.date) <= new Date()) {
      throw new AppError(
        400,
        "Cannot cancel booking after the event has started"
      );
    }

    // ৫. বুকিংয়ের স্ট্যাটাস cancelled করা
    const updatedBookingResult = await client.query(
      `
      UPDATE bookings
      SET status = 'cancelled',
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
      `,
      [bookingId]
    );

    // ৬. tickets_booked সংখ্যাটা ইভেন্টের available_seats-এ ফেরত যোগ করা
    await client.query(
      `
      UPDATE events
      SET available_seats = available_seats + $1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      `,
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");

    return updatedBookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};





export const bookingService = {

    createBookingIntoDB,
    getUserBookingsFromDB,
    cancelBookingIntoDB

}