import { Router } from "express";
import { authorization } from "../../middleware/authorization";
import { bookingController } from "./booking.controller";


const router = Router()

router.post("/",authorization("attendee","organizer"),
    bookingController.createBookingController
);


router.get("/",authorization("attendee","organizer"),
    bookingController.getUserBookingsController
);



export const bookingRoute = router;