import { Schema, model, Document, CallbackWithoutResultAndOptionalError } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    currentRole?: string;
    experience?: number;
    preferredTechStack?: string[];
    totalInterviews: number;
    averageScore: number;
    lastInterviewAt?: Date;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema = new Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true },
        password: { type: String, required: true, trim: true },
        currentRole: { type: String },
        experience: { type: Number },
        preferredTechStack: [{ type: String }],
        totalInterviews: { type: Number, default: 0 },
        averageScore: { type: Number, default: 0 },
        lastInterviewAt: { type: Date },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);


// Hash password before saving
UserSchema.pre<IUser>('save', async function () {
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare passwords
UserSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
    return bcrypt.compare(candidatePassword, this.password);
};


export default model<IUser>('User', UserSchema);