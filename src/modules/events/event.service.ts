import { pool } from "../../db";
import type { ICreateEvent } from "./event.interface";




const eventCreateService = async(payload:ICreateEvent)=>{

        const {title,description,category,date,location,total_seats,available_seats,price,organizer_id} = payload;


     const result = await pool.query(`
    
    INSERT INTO events(title,description,category,date,location,total_seats,available_seats,price, organizer_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING*

    `,[title,description,category,date,location,Number(total_seats),available_seats,price,organizer_id]);

 
    return result.rows[0]

}


const eventGetAllIntoDB = async(search?:string)=>{

    if(search && search.trim() !== ""){
        const searchTerm= `%${search.trim()}%`;
        
         const result = await pool.query(`
        SELECT * FROM events  WHERE title ILIKE $1 OR description ILIKE $1 ORDER BY created_at DESC
        `,[searchTerm])

        return result .rows;
    };

     const result = await pool.query(`
        SELECT * FROM events ORDER BY created_at DESC
        `);

   

        return result.rows

}


const getSingleEventService = async(id : number)=>{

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
    [id]
  );





        return result.rows[0]

}






export const eventService ={
    eventCreateService,
    eventGetAllIntoDB,
    getSingleEventService
} 