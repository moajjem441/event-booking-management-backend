import { Router } from "express";
import { authController } from "./auth.controller";





const router = Router()


router.post("/signup",authController.authSignupController)

router.post("/signin",authController.authSignController)



export const authRoute = router;