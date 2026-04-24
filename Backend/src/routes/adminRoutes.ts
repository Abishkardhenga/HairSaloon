import { Router } from "express";
import { deleteBooking, getBookings, loginAdmin, updateBooking } from "../controllers/adminController";
import { protect } from "../middleware/authMiddleware";

const router = Router();

router.post("/login", loginAdmin);
router.get("/bookings", protect, getBookings);
router.patch("/bookings/:id", protect, updateBooking);
router.delete("/bookings/:id", protect, deleteBooking);

export default router;