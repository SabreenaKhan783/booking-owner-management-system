import { model, Schema } from "mongoose";
import crypto from "crypto";

const BookingSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    restaurant: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
    tableId: { type: Schema.Types.ObjectId, ref: "Table" },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    startTime: { type: String, trim: true },
    endTime: { type: String, trim: true },
    guests: { type: Number, required: true, min: 1 },
    occasion: { type: String, trim: true },
    specialRequests: { type: String, trim: true },
    tableNumber: { type: String, trim: true },
    tableLocation: { type: String, trim: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "rejected", "cancelled", "completed"],
      default: "pending",
    },
    bookingId: { type: String, unique: true },
  },
  { timestamps: true },
);

BookingSchema.pre("save", function () {
  if (!this.bookingId) {
    this.bookingId = `GR-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
  }
});

// Prevent the same table from being reserved twice for the same slot.
// Partial index: only applies to active bookings (pending/confirmed).
BookingSchema.index(
  { restaurant: 1, date: 1, time: 1, tableNumber: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ["pending", "confirmed"] },
      tableNumber: { $exists: true },
    },
  }
);

// Lookup index for per-table overlap checks.
BookingSchema.index({ tableId: 1, date: 1, status: 1 });

export const Booking = model("Booking", BookingSchema);
