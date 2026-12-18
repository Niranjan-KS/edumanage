import mongoose, { Schema } from 'mongoose';
const schema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    date: { type: Date, required: true },
    semester: Number,
    status: { type: String, enum: ['PRESENT', 'ABSENT', 'LEAVE'], required: true },
    markedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);
schema.index({ studentId: 1, subjectId: 1, date: 1 }, { unique: true });
export const Attendance = mongoose.model('Attendance', schema);
