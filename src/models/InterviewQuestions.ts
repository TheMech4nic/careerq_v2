import { Schema, model, Document } from 'mongoose';

export interface IInterviewQuestion extends Document {
  jobid: string;
  userid: string;
  score: string;
  questions: string;
  createdAt: Date;
  updatedAt: Date;
}

const InterviewQuestionSchema = new Schema(
  {
    userid: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    jobid: {
      type: Schema.Types.ObjectId,
      ref: "JobInformation",
      required: true,
    },
    questions: String,
    lastInterviewAt: { type: Date },
    score: { type: Number, default: 0 },
  },
  { timestamps: true }
);


export default model<IInterviewQuestion>('InterviewQuestion', InterviewQuestionSchema);