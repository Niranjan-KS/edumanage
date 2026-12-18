import mongoose, { Schema } from 'mongoose';
const schema = new Schema(
  {
    courseCode: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    department: { type: String, required: true },
    duration: { type: Number, required: true },
    totalSemesters: { type: Number, required: true },
    description: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);
export const Course = mongoose.model('Course', schema);
