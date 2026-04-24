import type { NextFunction, Request, Response } from "express";
import ContactInquiry from "../models/ContactInquiry";
import { contactSubmissionSchema } from "../validations/contactValidation";

export async function createContactMessage(req: Request, res: Response, next: NextFunction) {
  try {
    const payload = contactSubmissionSchema.parse(req.body);

    const message = await ContactInquiry.create(payload);

    res.status(201).json({
      ok: true,
      message: "Contact message received.",
      data: message,
    });
  } catch (error) {
    next(error);
  }
}