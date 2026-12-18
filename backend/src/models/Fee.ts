import mongoose, { Schema } from 'mongoose';
const paymentSchema = new Schema(
  {
    paymentMethod: { type: String, enum: ['CREDIT_CARD', 'DEBIT_CARD', 'UPI', 'NET_BANKING'] },
    paymentStatus: { type: String, enum: ['SUCCESS', 'FAILED'] },
    transactionId: String,
    amount: Number,
    paidAt: Date,
  },
  { _id: false },
);
const schema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    academicYear: String,
    semester: Number,
    feeType: {
      type: String,
      enum: ['TUITION', 'EXAM', 'LIBRARY', 'HOSTEL', 'TRANSPORT', 'OTHER'],
      required: true,
    },
    totalAmount: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    balanceAmount: { type: Number, min: 0 },
    dueDate: Date,
    status: {
      type: String,
      enum: ['PAID', 'PARTIALLY_PAID', 'PENDING', 'OVERDUE'],
      default: 'PENDING',
    },
    payments: [paymentSchema],
  },
  { timestamps: true },
);
export const Fee = mongoose.model('Fee', schema);
