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
  // ১. URL থেকে id নিয়ে বৈধ পূর্ণসংখ্যা কি না চেক (400)
  const { id } = req.params;
  const eventId = Number(id);

  if (typeof id !== "string" || !/^\d+$/.test(id) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  // ২. লগইন করা ইউজারের ID নেওয়া (তোমার মিডলওয়্যারে userId হলে req.user?.userId দেবে)
  const organizerId = Number(req.user?.id);

  if (!organizerId) {
    throw new AppError(401, "Unauthorized access");
  }

  // ৩. শুধু পাঠানো ফিল্ডগুলোই ভ্যালিডেট করে updatePayload-এ রাখা
  const body = req.body || {};
  const updatePayload: IUpdateEventPayload = {};

  // ৩.১ টেক্সট ফিল্ড চেক
  const stringFields = ["title", "description", "category", "location"] as const;
  for (const field of stringFields) {
    if (body[field] !== undefined) {
      if (typeof body[field] !== "string" || body[field].trim() === "") {
        throw new AppError(400, `${field} must be a non-empty string`);
      }
      updatePayload[field] = body[field].trim();
    }
  }

  // ৩.২ date চেক
  if (body.date !== undefined) {
    if (typeof body.date !== "string" || Number.isNaN(Date.parse(body.date))) {
      throw new AppError(400, "Invalid date format");
    }
    updatePayload.date = body.date;
  }

  // ৩.৩ total_seats চেক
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

  // ৩.৪ price চেক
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

  // ৩.৫ কোনো বৈধ ফিল্ডই না পাঠালে 400 (Empty body / unknown fields only)
  if (Object.keys(updatePayload).length === 0) {
    throw new AppError(400, "At least one valid field is required to update");
  }

  // ৪. সার্ভিস কল করে 200 রেসপন্স পাঠানো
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





export const eventController = {
  eventCreateController,
  eventGetAllController,
  getSingleEventController,
  updateEventController
};
