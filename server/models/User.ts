import { Document, model, Schema } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: "user" | "admin" | "owner";
  isBlocked: boolean;
  avatar?: string;
  avatarPublicId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: { type: String, required: true, minlength: 6 },
    phone: { type: String, minlength: 6 },
    role: { type: String, enum: ["user", "admin", "owner"], default: "user" },
    isBlocked: { type: Boolean, default: false },
    avatar: { type: String, trim: true },
    avatarPublicId: { type: String, trim: true },
  },
  { timestamps: true },
);

UserSchema.set("toJSON", {
  transform: (doc, ret: Record<string, any>) => {
    delete ret.password;
    return ret;
  },
});

export const User = model<IUser>("User", UserSchema);
