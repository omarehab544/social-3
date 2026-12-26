import { randomUUID } from "node:crypto";
import mongoose, { Types } from "mongoose";
import { NotificationTypeEnum } from "../../common/enum/notification.enum.js";

export interface INotification {
  notification_id: string;
  recipient_id: Types.ObjectId;
  sender_id: Types.ObjectId;
  type: NotificationTypeEnum;
  target_id: Types.ObjectId;
  is_read: boolean;
  created_at: Date;
}

const notificationSchema = new mongoose.Schema<INotification>(
  {
    notification_id: { type: String, default: () => randomUUID(), unique: true, immutable: true, required: true },
    recipient_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", immutable: true, required: true },
    sender_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", immutable: true, required: true },
    type: { type: String, enum: Object.values(NotificationTypeEnum), immutable: true, required: true },
    target_id: { type: mongoose.Schema.Types.ObjectId, immutable: true, required: true },
    is_read: { type: Boolean, default: false, required: true },
    created_at: { type: Date, default: Date.now, immutable: true, required: true },
  },
  { collection: "notifications", versionKey: false }
);

notificationSchema.index({ recipient_id: 1, created_at: -1 });
notificationSchema.index({ recipient_id: 1, is_read: 1, created_at: -1 });
notificationSchema.index({ target_id: 1, type: 1 });

const notificationModel = mongoose.model<INotification>("Notification", notificationSchema);
export default notificationModel;
