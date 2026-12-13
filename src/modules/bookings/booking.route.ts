import { Router } from "express";
import { authorization } from "../../middleware/authorization";
import { bookingController } from "./booking.controller";


const router = Router()

router.post("/",authorization("attendee","organizer"),
    bookingController.createBookingController
);

export const bookingRoute = router;