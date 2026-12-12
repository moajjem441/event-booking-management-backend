import type { Response, Request } from "express";
import { eventService } from "./event.service";
import { AppError } from "../../utils/appError";
import sendResponse from "../../utils/sendResponse";
import type { IUpdateEventPayload } from "./event.interface";

const eventCreateController = async (req: Request, res: Response) => {
  const { title, description, category, date, location, total_seats, price } =
    req.body;

  const organizer_id = req.user!.id;
  const available_seats = Number(total_seats);

  if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    total_seats === undefined ||
    price === undefined
  ) {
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
    title,
    description,
    category,
    date,
    location,
    total_seats: Number(total_seats),
    available_seats,
    price: Number(price),
    organizer_id,
  });

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Event created successfully",
    data: result,
  });
};

const eventGetAllController = async (req: Request, res: Response) => {
  const search =
    typeof req.query.search === "string" ? req.query.search : undefined;

  const allEvents = await eventService.eventGetAllIntoDB(search);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Events retrieved successfully",
    data: allEvents,
  });
};

const getSingleEventController = async (req: Request, res: Response) => {
  const { id } = req.params;

  const eventId = Number(id);
  if (typeof id !== "string" || !/^\d+$/.test(id) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  const singleEvent = await eventService.getSingleEventService(eventId);

  if (!singleEvent) {
    throw new AppError(404, "Event not found");
  }

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event retrieved successfully",
    data: singleEvent,
  });
};



const updateEventController = async (req: Request, res: Response) => {
  const { id } = req.params;
  const eventId = Number(id);

  if (typeof id !== "string" || !/^\d+$/.test(id) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  const organizerId = Number(req.user?.id);

  if (!organizerId) {
    throw new AppError(401, "Unauthorized access");
  }

  const body = req.body || {};
  const updatePayload: IUpdateEventPayload = {};

  const stringFields = ["title", "description", "category", "location"] as const;
  for (const field of stringFields) {
    if (body[field] !== undefined) {
      if (typeof body[field] !== "string" || body[field].trim() === "") {
        throw new AppError(400, `${field} must be a non-empty string`);
      }
      updatePayload[field] = body[field].trim();
    }
  }

  if (body.date !== undefined) {
    if (typeof body.date !== "string" || Number.isNaN(Date.parse(body.date))) {
      throw new AppError(400, "Invalid date format");
    }
    updatePayload.date = body.date;
  }

  if (body.total_seats !== undefined) {
    if (
      typeof body.total_seats !== "number" ||
      !Number.isInteger(body.total_seats) ||
      body.total_seats <= 0
    ) {
      throw new AppError(400, "total_seats must be a positive integer");
    }
    updatePayload.total_seats = body.total_seats;
  }

  if (body.price !== undefined) {
    if (
      typeof body.price !== "number" ||
      Number.isNaN(body.price) ||
      body.price < 0
    ) {
      throw new AppError(400, "price must be a non-negative number");
    }
    updatePayload.price = body.price;
  }

  if (Object.keys(updatePayload).length === 0) {
    throw new AppError(400, "At least one valid field is required to update");
  }

  const updatedEvent = await eventService.updateEventIntoDB(
    eventId,
    organizerId,
    updatePayload
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event updated successfully",
    data: updatedEvent,
  });
};




const deleteEventController = async(req: Request, res: Response)=>{

  const { id } = req.params;
  const eventId = Number(id);


  if (typeof id !== "string" || !/^\d+$/.test(id) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }


  const organizerId = Number(req.user?.id);

  if (!organizerId) {
    throw new AppError(401, "Unauthorized access");
  }


  await eventService.deleteEventFromDB(eventId, organizerId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event deleted successfully",
    data: null,
  });

}


export const eventController = {
  eventCreateController,
  eventGetAllController,
  getSingleEventController,
  updateEventController,
  deleteEventController,
};
