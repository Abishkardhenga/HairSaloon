import { Schema, model } from "mongoose";

const contactInquirySchema = new Schema(
  {
    firstName: { type: String, required: true },
    phone: { type: String, required: true },
    interest: { type: String, required: true },
    message: { type: String, required: true, maxlength: 1000 },
  },
  { timestamps: true },
);

export default model("ContactInquiry", contactInquirySchema);