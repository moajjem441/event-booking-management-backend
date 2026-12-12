import type {Response,Request} from "express"
import { eventService } from "./event.service";
import { AppError } from "../../utils/appError";
import sendResponse from "../../utils/sendResponse";





const eventCreateController = async(req:Request,res:Response)=>{
     const {title,description,category,date,location,total_seats,price} = req.body;

    const organizer_id = req.user!.id;
    const available_seats=Number(total_seats)


    if ( !title || !description ||  !category || !date ||  !location ||  total_seats === undefined ||  price === undefined    ) {
      throw new AppError(400, "All required fields must be provided");
    }


    if (Number(total_seats) <= 0) {
      throw new AppError(400, "Total seats must be greater than 0");
    }

     if (Number(price) < 0) {
      throw new AppError(400, "Price must be 0 or greater");
    }


     if (isNaN(Date.parse(date))) {
      throw new AppError(400, "Invalid date format");
    }



    const result = await eventService.eventCreateService({
        title,description,category,date,location,total_seats:Number(total_seats),available_seats,price:Number(price),organizer_id
    })


sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Event created successfully",
    data: result,
  });
}



const eventGetAllController = async(req:Request,res:Response)=>{

  const search = typeof req.query.search === "string" ? req.query.search : undefined

    const allEvents = await eventService.eventGetAllIntoDB(search as string);

    sendResponse(res,{
        statusCode:200,
        success:true,
        message:"Events retrieved successfully",
        data:allEvents
    })
    
    }


    const getSingleEventController = async(req:Request,res:Response)=>{
    const {id} = req.params


    const eventId = Number(id);
 if (typeof id !== "string" || !/^\d+$/.test(id) || eventId <= 0) {
  throw new AppError(400, "Invalid event ID");
}

    const singleEvent = await eventService.getSingleEventService(eventId)

    if (!singleEvent) {
    throw new AppError(404, "Event not found");
  }

    sendResponse(res,{
        statusCode:200,
        success:true,
        message:"Event retrieved successfully",
        data:singleEvent
    })
    
    }





export  const  eventController = {
    eventCreateController,
    eventGetAllController,
    getSingleEventController
}