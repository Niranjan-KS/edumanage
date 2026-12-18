import mongoose, { Schema } from 'mongoose';
const schema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    message: String,
    type: { type: String, default: 'INFO' },
    read: { type: Boolean, default: false },
    link: String,
  },
  { timestamps: true },
);
export const Notification = mongoose.model('Notification', schema);
