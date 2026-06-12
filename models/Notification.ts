import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type NotificationType =
  | "application_submitted"
  | "application_accepted"
  | "application_rejected"
  | "payment_received"
  | "deliverable_uploaded"
  | "deliverable_approved"
  | "revision_requested"
  | "assessment_complete"
  | "membership_payment_failed"
  | "membership_suspended"
  | "consultation_scheduled"
  | "general";

export interface INotification extends Document {
  recipient: Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  emailSent: boolean;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    recipient: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: String,
    isRead: { type: Boolean, default: false },
    emailSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

NotificationSchema.index({ recipient: 1, isRead: 1 });

const Notification: Model<INotification> =
  mongoose.models.Notification ?? mongoose.model<INotification>("Notification", NotificationSchema);
export default Notification;
