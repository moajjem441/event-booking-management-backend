import { Router } from "express";
import { authorization } from "../../middleware/authorization";
import { eventController } from "./event.controller";



const router=Router();


router.post("/",authorization("organizer"),eventController.eventCreateController);

router.get("/",eventController.eventGetAllController)



export const eventRoute=router;