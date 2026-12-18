import mongoose, { Document, Schema } from 'mongoose';
export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: 'ADMIN' | 'FACULTY' | 'STUDENT';
  student?: mongoose.Types.ObjectId;
  faculty?: mongoose.Types.ObjectId;
  comparePassword(value: string): Promise<boolean>;
}
const schema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['ADMIN', 'FACULTY', 'STUDENT'], required: true },
    student: { type: Schema.Types.ObjectId, ref: 'Student' },
    faculty: { type: Schema.Types.ObjectId, ref: 'Faculty' },
  },
  { timestamps: true },
);
schema.methods.comparePassword = async function (value: string) {
  const bcrypt = (await import('bcryptjs')).default;
  return bcrypt.compare(value, this.password);
};
schema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const bcrypt = (await import('bcryptjs')).default;
  this.password = await bcrypt.hash(this.password, 12);
  next();
});
schema.set('toJSON', {
  transform: (_d, ret: any) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});
export const User = mongoose.model<IUser>('User', schema);
