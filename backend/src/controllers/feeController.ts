import type { Request, Response } from 'express';
import { Fee } from '../models/Fee.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
export const prepareFee = (body: any) => {
  const total = Number(body.totalAmount),
    paid = Number(body.paidAmount || 0),
    balance = Math.max(total - paid, 0);
  return {
    ...body,
    totalAmount: total,
    paidAmount: paid,
    balanceAmount: balance,
    status:
      balance === 0
        ? 'PAID'
        : paid > 0
          ? 'PARTIALLY_PAID'
          : new Date(body.dueDate) < new Date()
            ? 'OVERDUE'
            : 'PENDING',
  };
};
export const payFee = asyncHandler(async (req: Request, res: Response) => {
  const fee = await Fee.findById(req.params.id);
  if (!fee) throw new ApiError(404, 'Fee record not found');
  if (req.user?.role === 'STUDENT' && String(req.user.student) !== String(fee.studentId))
    throw new ApiError(403, 'Students can only pay their own fees');
  const amount = Number(req.body.amount),
    balance = Number(fee.balanceAmount || 0);
  if (!amount || amount <= 0 || amount > balance)
    throw new ApiError(422, 'Payment amount must be positive and no more than the balance');
  const method = req.body.paymentMethod;
  if (!['CREDIT_CARD', 'DEBIT_CARD', 'UPI', 'NET_BANKING'].includes(method))
    throw new ApiError(422, 'Invalid payment method');
  const transactionId = `ERP-TXN-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString().slice(2, 6)}`;
  fee.paidAmount = Number(fee.paidAmount || 0) + amount;
  fee.balanceAmount = Math.max(fee.totalAmount - fee.paidAmount, 0);
  fee.status = fee.balanceAmount === 0 ? 'PAID' : 'PARTIALLY_PAID';
  fee.payments.push({
    paymentMethod: method,
    paymentStatus: 'SUCCESS',
    transactionId,
    amount,
    paidAt: new Date(),
  } as any);
  await fee.save();
  res.json({
    success: true,
    message: 'Demo payment completed successfully',
    data: { fee, transactionId },
  });
});
