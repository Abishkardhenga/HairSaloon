import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";
import Admin from "../models/Admin";
import Appointment from "../models/Appointment";
import { AppError } from "../middleware/errorMiddleware";
import type { AuthenticatedRequest } from "../middleware/authMiddleware";
import { adminLoginSchema, updateBookingSchema } from "../validations/adminValidation";

export async function loginAdmin(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = adminLoginSchema.parse(req.body);
    const admin = await Admin.findOne({ email: parsed.email.toLowerCase() });

    if (!admin) {
      throw new AppError(401, "Invalid email or password");
    }

    const passwordMatches = await bcrypt.compare(parsed.password, admin.password);
    if (!passwordMatches) {
      throw new AppError(401, "Invalid email or password");
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new AppError(500, "JWT_SECRET is not set");
    }

    const token = jwt.sign({ adminId: admin._id.toString(), email: admin.email }, jwtSecret, {
      expiresIn: "7d",
    });

    res.json({
      ok: true,
      message: "Logged in successfully.",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getBookings(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const status = typeof req.query.status === "string" ? req.query.status : undefined;
    const date = typeof req.query.date === "string" ? req.query.date : undefined;
    const page = Number.parseInt(typeof req.query.page === "string" ? req.query.page : "1", 10) || 1;
    const limit = Number.parseInt(typeof req.query.limit === "string" ? req.query.limit : "20", 10) || 20;
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};
    if (status) {
      filter.status = status;
    }
    if (date) {
      filter.date = date;
    }

    const [bookings, total] = await Promise.all([
      Appointment.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Appointment.countDocuments(filter),
    ]);

    res.json({
      ok: true,
      data: bookings,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateBooking(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const payload = updateBookingSchema.parse(req.body);

    const booking = await Appointment.findById(id);
    if (!booking) {
      throw new AppError(404, "Booking not found");
    }

    if (payload.status) {
      booking.status = payload.status;
    }
    if (typeof payload.adminNote !== "undefined") {
      booking.adminNote = payload.adminNote;
    }

    await booking.save();

    res.json({
      ok: true,
      message: "Booking updated successfully.",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteBooking(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const booking = await Appointment.findByIdAndDelete(id);

    if (!booking) {
      throw new AppError(404, "Booking not found");
    }

    res.json({
      ok: true,
      message: "Booking deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}