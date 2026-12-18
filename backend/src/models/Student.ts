import mongoose, { Schema } from 'mongoose';
const schema = new Schema(
  {
    studentId: { type: String, required: true, unique: true, trim: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    dateOfBirth: Date,
    gender: { type: String, enum: ['MALE', 'FEMALE', 'OTHER'] },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: String,
    address: String,
    program: String,
    course: { type: Schema.Types.ObjectId, ref: 'Course' },
    semester: { type: Number, min: 1, max: 12 },
    admissionYear: Number,
    guardianName: String,
    guardianPhone: String,
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'GRADUATED', 'SUSPENDED'],
      default: 'ACTIVE',
    },
    photo: String,
  },
  { timestamps: true },
);
schema.index({ firstName: 'text', lastName: 'text', studentId: 'text', email: 'text' });
export const Student = mongoose.model('Student', schema);
