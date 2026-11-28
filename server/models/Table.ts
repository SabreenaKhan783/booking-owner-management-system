import { Document, model, Schema, Types } from "mongoose";

export interface ITable extends Document {
  restaurant: Types.ObjectId;
  tableNumber: string;
  capacity: number;
  location: string;
  features?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TableSchema = new Schema<ITable>(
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
  { timestamps: true },
);

// One table number per restaurant
TableSchema.index({ restaurant: 1, tableNumber: 1 }, { unique: true });

export const Table = model<ITable>("Table", TableSchema);
