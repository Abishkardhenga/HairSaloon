import type { NextFunction, Request, Response } from "express";
import Appointment from "../models/Appointment";
import { AppError } from "../middleware/errorMiddleware";
import { getAvailabilityForDate, isValidSlot } from "../utils/generateSlots";
import { appointmentSubmissionSchema, normalizeAppointmentInput } from "../validations/bookingValidation";

export async function createBooking(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = appointmentSubmissionSchema.parse(req.body);
    const payload = normalizeAppointmentInput(parsed);

    if (!isValidSlot(payload.timeSlot)) {
      throw new AppError(400, "Selected time slot is not available");
    }

    if (payload.date < new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date())) {
      throw new AppError(400, "Date cannot be in the past");
    }

    const duplicate = await Appointment.findOne({ date: payload.date, timeSlot: payload.timeSlot });
    if (duplicate) {
      throw new AppError(409, "That time slot is already booked");
    }

    const booking = await Appointment.create(payload);

    res.status(201).json({
      ok: true,
      message: "Booking created successfully.",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAvailability(req: Request, res: Response, next: NextFunction) {
  try {
    const date = typeof req.query.date === "string" ? req.query.date : "";

    if (!date) {
      throw new AppError(400, "date query parameter is required");
    }

    const availability = await getAvailabilityForDate(date);

    res.json({
      ok: true,
      ...availability,
    });
  } catch (error) {
    next(error);
  }
}