import mongoose, { Schema } from 'mongoose';
const schema = new Schema(
  {
    subjectCode: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    semester: { type: Number, required: true },
    credits: { type: Number, required: true },
    facultyId: { type: Schema.Types.ObjectId, ref: 'Faculty' },
    description: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);
export const Subject = mongoose.model('Subject', schema);
