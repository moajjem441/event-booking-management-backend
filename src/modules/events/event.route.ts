import { Router } from "express";
import { authorization } from '../../middleware/authorization';
import { eventController } from "./event.controller";



const router=Router();


router.post("/",authorization("organizer"),eventController.eventCreateController);

router.get("/",eventController.eventGetAllController)

router.get("/:id",eventController.getSingleEventController)


router.patch("/:id",authorization("organizer"),eventController.updateEventController)

router.delete("/:id",authorization("organizer"),eventController.deleteEventController)

export const eventRoute=router;