import bcrypt from "bcryptjs";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { connectDB } from "./config/db";
import { errorMiddleware } from "./middleware/errorMiddleware";
import Admin from "./models/Admin";
import adminRoutes from "./routes/adminRoutes";
import bookingRoutes from "./routes/bookingRoutes";
import contactRoutes from "./routes/contactRoutes";

dotenv.config({ override: true });

const app = express();

app.use(
  cors({
    origin: [process.env.CLIENT_ORIGIN ?? "http://localhost:3000"],
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, message: "Hair salon backend is running." });
});

app.use("/api/bookings", bookingRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/contact", contactRoutes);
app.use(errorMiddleware);

async function seedAdminAccount() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME;

  if (!email || !password || !name) {
    return;
  }

  const existingAdmin = await Admin.findOne({ email: email.toLowerCase() });
  if (existingAdmin) {
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  await Admin.create({
    email: email.toLowerCase(),
    password: hashedPassword,
    name,
  });
}

export async function startServer() {
  await connectDB();
  await seedAdminAccount();

  const port = Number(process.env.PORT ?? 5001);
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}

export default app;