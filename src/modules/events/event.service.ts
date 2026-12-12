import { pool } from "../../db";
import { AppError } from "../../utils/appError";
import type { ICreateEvent, IUpdateEventPayload } from "./event.interface";

const eventCreateService = async (payload: ICreateEvent) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
    organizer_id,
  } = payload;

  const result = await pool.query(
    `
    
    INSERT INTO events(title,description,category,date,location,total_seats,available_seats,price, organizer_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING*

    `,
    [
      title,
      description,
      category,
      date,
      location,
      Number(total_seats),
      available_seats,
      price,
      organizer_id,
    ],
  );

  return result.rows[0];
};

const eventGetAllIntoDB = async (search?: string) => {
  if (search && search.trim() !== "") {
    const searchTerm = `%${search.trim()}%`;

    const result = await pool.query(
      `
        SELECT * FROM events  WHERE title ILIKE $1 OR description ILIKE $1 ORDER BY created_at DESC
        `,
      [searchTerm],
    );

    return result.rows;
  }

  const result = await pool.query(`
        SELECT * FROM events ORDER BY created_at DESC
        `);

  return result.rows;
};

const getSingleEventService = async (id: number) => {
  // const result = await pool.query(`
  //     SELECT e.*, json_build_object(
  //     'id',u.id,
  //     'name',u.name,
  //     'email',u.email
  //     )as organizer FROM events e INNER JOIN users u ON e.organizer_id = u.id WHERE e.id=$1
  //     `,[id])

  const result = await pool.query(
    `
    SELECT 
      e.id,
      e.title,
      e.description,
      e.category,
      e.date,
      e.location,
      e.total_seats,
      e.available_seats,
      e.price,
      e.organizer_id,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer,
      e.created_at,
      e.updated_at
    FROM events e
    INNER JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1
    `,
    [id],
  );

  return result.rows[0];
};




const updateEventIntoDB = async (
  eventId: number,
  organizerId: number,
  payload: IUpdateEventPayload,
) => {
  const existingEventResult = await pool.query(
    `
    
    SELECT * FROM events WHERE id = $1
    `,
    [eventId],
  );

  if (existingEventResult.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  const existingEvent = existingEventResult.rows[0];

  if (Number(existingEvent.organizer_id) !== Number(organizerId)) {
    throw new AppError(403, "You are not authorized to update this event");
  }

  const allowFields: (keyof IUpdateEventPayload)[] = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  const setClauses: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  for (const field of allowFields) {
    if (payload[field] !== undefined) {
      setClauses.push(`${field} = $${paramIndex}`);
      values.push(payload[field]);
      paramIndex++;
    }
  }

  if (payload.total_seats !== undefined) {
    const soldResult = await pool.query(
      `
          
          SELECT COALESCE(SUM(tickets_booked),0) AS sold FROM bookings 
          WHERE event_id=$1 AND  status = 'confirmed
          `,
      [eventId],
    );

    // }

    const soldTickets = Number(soldResult.rows[0].sold);
    const newAvailableSeats = payload.total_seats - soldTickets;

    if (newAvailableSeats < 0) {
      throw new AppError(
        400,
        `total_seats cannot be less than confirmed tickets already sold (${soldTickets})`,
      );
    }

    setClauses.push(`available_seats = $${paramIndex}`);
    values.push(newAvailableSeats);
    paramIndex++;

    setClauses.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(eventId);

    const query = `
    UPDATE events
    SET ${setClauses.join(", ")}
    WHERE id = $${paramIndex}
    RETURNING *
  `;

    const updatedResult = await pool.query(query, values);
    return updatedResult.rows[0];
  }
};


const deleteEventFromDB = async(eventId:number, organizerId:number)=>{

  const existingEventResult = await pool.query(`
    
    SELECT id, organizer_id FROM events WHERE id=$1
    `,[eventId]);

    if(existingEventResult.rows.length===0){
      throw new AppError(404, "Event not found")
    }

    const existingEvent = existingEventResult.rows[0];

    if(Number(existingEvent.organizer_id)!== Number(organizerId)){
      throw new AppError(403,"You are not authorized to delete this event")
    }


    const confirmedBookingResult = await pool.query(`
      
      SELECT id FROM bookings WHERE event_id=$1 AND status='confirmed' LIMIT 1
      `,[eventId]);


      if(confirmedBookingResult.rows.length > 0){
        throw new AppError(400,"Cannot delete event with confirmed bookings");
      }

      await pool.query(`DELETE FROM events WHERE id=$1`,[eventId]);

      return null;


}



export const eventService = {
  eventCreateService,
  eventGetAllIntoDB,
  getSingleEventService,
  updateEventIntoDB,
  deleteEventFromDB,
};
