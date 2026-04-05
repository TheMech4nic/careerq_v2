import { Schema, model, Document } from 'mongoose';

export interface IJobInformation extends Document {
  userid: string;
  yoe: string,
  stack: string,
  description: string,
  role: string
  createdAt: Date;
  updatedAt: Date;
}

const JobInformationSchema = new Schema(
  {
    userid: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    yoe: String,
    stack: String,
    description: String,
    interviewAt: { type: Date },
    role: String,
  },
  { timestamps: true }
);


export default model<IJobInformation>('JobInformation', JobInformationSchema);