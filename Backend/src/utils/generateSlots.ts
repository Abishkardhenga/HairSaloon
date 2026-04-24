import Appointment from "../models/Appointment";
import { AppError } from "../middleware/errorMiddleware";

const startHour = 10;
const endHour = 19;
const endMinute = 30;

export const allSlots = buildSlots();

function buildSlots() {
  const slots: string[] = [];
  let currentHour = startHour;
  let currentMinute = 0;

  while (currentHour < endHour || (currentHour === endHour && currentMinute <= endMinute)) {
    slots.push(formatSlot(currentHour, currentMinute));

    currentMinute += 30;
    if (currentMinute >= 60) {
      currentHour += 1;
      currentMinute = 0;
    }
  }

  return slots;
}

function formatSlot(hour: number, minute: number) {
  const suffix = hour >= 12 ? "PM" : "AM";
  const normalizedHour = ((hour + 11) % 12) + 1;
  const normalizedMinute = minute.toString().padStart(2, "0");
  return `${normalizedHour}:${normalizedMinute} ${suffix}`;
}

export function getNepalToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu",
  }).format(new Date());
}

export function isValidSlot(slot: string) {
  return allSlots.includes(slot);
}

export async function getAvailabilityForDate(date: string) {
  if (date < getNepalToday()) {
    throw new AppError(400, "Date cannot be in the past");
  }

  const bookings = await Appointment.find({ date }).select({ timeSlot: 1, _id: 0 });
  const bookedSlots = bookings
    .map((booking) => booking.timeSlot)
    .filter((slot): slot is string => typeof slot === "string" && slot.length > 0);
  const availableSlots = allSlots.filter((slot) => !bookedSlots.includes(slot));

  return {
    bookedSlots,
    allSlots,
    availableSlots,
  };
}