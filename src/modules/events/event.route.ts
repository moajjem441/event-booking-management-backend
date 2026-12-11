import { Router } from "express";
import { authorization } from "../../middleware/authorization";
import { eventController } from "./event.controller";



const router=Router();


router.post("/",authorization("organizer"),eventController.eventCreateController);



export const eventRoute=router;