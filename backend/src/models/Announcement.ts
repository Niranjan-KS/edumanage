import mongoose, { Schema } from 'mongoose';
const schema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    audience: { type: String, enum: ['ALL', 'STUDENTS', 'FACULTY', 'COURSE'], default: 'ALL' },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course' },
    priority: { type: String, enum: ['NORMAL', 'IMPORTANT', 'URGENT'], default: 'NORMAL' },
    publishedAt: { type: Date, default: Date.now },
    expiresAt: Date,
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);
export const Announcement = mongoose.model('Announcement', schema);
