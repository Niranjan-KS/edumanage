import mongoose, { Schema } from 'mongoose';
const schema = new Schema(
  {
    name: { type: String, required: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    semester: Number,
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
    examType: {
      type: String,
      enum: ['INTERNAL', 'MIDTERM', 'SEMESTER', 'PRACTICAL', 'ASSIGNMENT'],
      required: true,
    },
    examDate: { type: Date, required: true },
    startTime: String,
    endTime: String,
    maximumMarks: { type: Number, required: true },
    minimumMarks: { type: Number, required: true },
    room: String,
  },
  { timestamps: true },
);
export const Exam = mongoose.model('Exam', schema);
