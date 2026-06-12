import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface INoteAttachment {
  fileUrl: string;
  fileName: string;
  fileSize?: number;
}

export interface IInternalNote extends Document {
  candidate: Types.ObjectId;
  journey?: Types.ObjectId;
  author: Types.ObjectId;
  content: string;
  attachments: INoteAttachment[];
  createdAt: Date;
  updatedAt: Date;
}

const InternalNoteSchema = new Schema<IInternalNote>(
  {
    candidate: { type: Schema.Types.ObjectId, ref: "User", required: true },
    journey: { type: Schema.Types.ObjectId, ref: "Journey" },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true },
    attachments: [
      {
        fileUrl: String,
        fileName: String,
        fileSize: Number,
      },
    ],
  },
  { timestamps: true }
);

const InternalNote: Model<IInternalNote> =
  mongoose.models.InternalNote ?? mongoose.model<IInternalNote>("InternalNote", InternalNoteSchema);
export default InternalNote;
