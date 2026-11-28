import { model, Schema } from "mongoose";

// Per-table-per-day mutex used to make booking creation race-safe.
// See bookingControllers.createBookings for how it is used.
const SlotLockSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

export const SlotLock = model("SlotLock", SlotLockSchema);
