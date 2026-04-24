import { Router } from "express";
import { createBooking, getAvailability } from "../controllers/bookingController";

const router = Router();

router.post("/", createBooking);
router.get("/availability", getAvailability);

export default router;