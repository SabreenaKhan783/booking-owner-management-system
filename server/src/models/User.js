import { Document, model, Schema } from "mongoose";

const UserSchema = new Schema(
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
    avatar: { type: String },
    avatarPublicId: { type: String },
    isBlocked: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

UserSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  },
});

export const User = model("User", UserSchema);
