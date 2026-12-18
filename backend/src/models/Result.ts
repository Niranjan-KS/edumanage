import mongoose, { Schema } from 'mongoose';
const schema = new Schema(
  {
    examId: { type: Schema.Types.ObjectId, ref: 'Exam', required: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
    marksObtained: { type: Number, required: true, min: 0 },
    maximumMarks: { type: Number, required: true },
    grade: String,
    status: { type: String, enum: ['PASS', 'FAIL'] },
  },
  { timestamps: true },
);
schema.index({ examId: 1, studentId: 1 }, { unique: true });
export const Result = mongoose.model('Result', schema);
