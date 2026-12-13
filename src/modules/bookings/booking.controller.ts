import type { Request, Response } from "express";
import { AppError } from "../../utils/appError";
import { bookingService } from "./booking.service";
import sendResponse from "../../utils/sendResponse";




const createBookingController = async(req: Request, res: Response)=>{

    const attendeeId = Number(req.user?.id);

    if (!attendeeId) {
    throw new AppError(401, "Unauthorized access");
  }

   const { event_id, tickets_booked } = req.body || {};


    if (
    typeof event_id !== "number" ||
    !Number.isInteger(event_id) ||
    event_id <= 0
  ) {
    throw new AppError(400, "event_id must be a positive integer");
  }




   const booking = await bookingService.createBookingIntoDB(attendeeId, {
    event_id,
    tickets_booked,
  });


    sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Tickets booked successfully",
    data: booking,
  });

};




const getUserBookingsController = async (req: Request, res: Response) => {
  const attendeeId = Number(req.user?.id);

  if (!attendeeId) {
    throw new AppError(401, "Unauthorized access");
  }

  const bookings = await bookingService.getUserBookingsFromDB(attendeeId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Bookings retrieved successfully",
    data: bookings,
  });
};




export const bookingController = {
  createBookingController,
  getUserBookingsController
};