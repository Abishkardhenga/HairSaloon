import { Schema, model } from "mongoose";

const appointmentSchema = new Schema(
  {
    service: { type: String, required: true },
    classicHaircutVariant: { type: String },
    priceNpr: { type: Number, min: 0 },
    serviceCategory: { type: String, enum: ["BARBERSHOP", "ACADEMY"], required: true },
    notes: { type: String, maxlength: 500 },
    date: { type: String, required: true },
    timeSlot: { type: String, required: true },
    customerName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String },
    status: {
      type: String,
      enum: ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"],
      default: "PENDING",
    },
    adminNote: { type: String },
  },
  { timestamps: true },
);

appointmentSchema.index({ date: 1, timeSlot: 1 }, { unique: true });

export default model("Appointment", appointmentSchema);