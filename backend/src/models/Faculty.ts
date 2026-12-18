import mongoose, { Schema } from 'mongoose';
const schema = new Schema(
  {
    employeeId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: String,
    department: String,
    designation: String,
    qualification: String,
    joiningDate: Date,
    assignedSubjects: [{ type: Schema.Types.ObjectId, ref: 'Subject' }],
    status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' },
  },
  { timestamps: true },
);
export const Faculty = mongoose.model('Faculty', schema);
