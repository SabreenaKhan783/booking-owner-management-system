import { model, Schema } from "mongoose";

const TableSchema = new Schema(
  {
    restaurant: {
      type: Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
    },
    tableNumber: {
      type: String,
      required: true,
      trim: true,
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
    },
    location: {
      type: String,
      trim: true,
      default: "Main Dining",
    },
    features: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// A table number must be unique within a restaurant.
TableSchema.index({ restaurant: 1, tableNumber: 1 }, { unique: true });
TableSchema.index({ restaurant: 1, isActive: 1 });

export const Table = model("Table", TableSchema);
