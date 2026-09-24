import { Document, model, Schema, Types} from "mongoose";
import crypto from "crypto";
export interface IBooking extends Document {
user : Types.ObjectId;
restaurant : Types.ObjectId;
  date: Date;
time: string;
  guests: number;
  occasion?: string;
   specialRequests?: string;
  tableNumber?: string;
  tableLocation?: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  bookingId : string;  
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    user: { type: Schema.Types.ObjectId,ref :"User", required: true },
  restaurant :{ type: Schema.Types.ObjectId,ref :"Restaurant", required: true},
  date : {type: Date, required : true},
    time : {type: String, required : true},
    guests : {type: Number, required : true, min:1},
       occasion: {type:String, trim : true},
          specialRequests: {type:String, trim : true},
      tableNumber: { type: String, trim: true },
      tableLocation: { type: String, trim: true },
    status: { type: String, enum: ["pending", "confirmed" ,"cancelled" , "completed"], default: "pending" },
    bookingId:{type: String , unique : true},
  },
  { timestamps: true },
);

BookingSchema.pre("save", function() {
  if(!this.bookingId){
    this.bookingId =`GR-${crypto.randomBytes(4).toString("hex").toUpperCase()}`
  }
});

// Prevent two bookings from reserving the same table at the same restaurant/date/time.
// Partial index: only applies to active bookings (pending/confirmed) that specify a table.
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

export const Booking = model<IBooking>("Booking", BookingSchema);
