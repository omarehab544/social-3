import mongoose, { Types } from "mongoose";

export interface IComment {
  content: string;
  postId: Types.ObjectId;
  createdBy: Types.ObjectId;
}

const commentSchema = new mongoose.Schema<IComment>(
  {
    content: { type: String, trim: true, minLength: 1, maxLength: 1000, required: true },
    postId: { type: mongoose.Schema.Types.ObjectId, ref: "Post", required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

commentSchema.index({ postId: 1, createdAt: -1 });

const commentModel = mongoose.model<IComment>("Comment", commentSchema);
export default commentModel;
