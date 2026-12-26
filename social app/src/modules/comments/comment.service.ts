import type { Request, Response } from "express";
import { AppError } from "../../common/utils/globalErrorHandling.js";
import { CommentRepository } from "../../DB/repositories/comment.repository.js";
import { PostRepository } from "../../DB/repositories/post.repository.js";
import { AUTHOR_POPULATE, getVisiblePost } from "../posts/post.helper.js";
import { paginationQuery } from "../posts/post.validation.js";
import { notify } from "../notifications/notification.helper.js";
import { NotificationTypeEnum } from "../../common/enum/notification.enum.js";
import { commentBody, type CommentParamsDto, type PostParamsDto } from "./comment.validation.js";

class CommentService {
  private readonly _commentRepo = new CommentRepository();
  private readonly _postRepo = new PostRepository();

  //===============================createComment==========================================

  createComment = async (req: Request, res: Response) => {
    const { postId } = req.params as PostParamsDto;
    const { content } = commentBody.parse(req.body);

    const post = await getVisiblePost(postId, req.user!._id);

    const comment = await this._commentRepo.create({
      content,
      postId: post._id,
      createdBy: req.user!._id,
    });

    await notify({
      recipient_id: post.createdBy,
      sender_id: req.user!._id,
      type: NotificationTypeEnum.comment,
      target_id: post._id,
    });

    res.status(201).json({ message: "comment created", comment });
  };

  //===============================getPostComments==========================================

  getPostComments = async (req: Request, res: Response) => {
    const { postId } = req.params as PostParamsDto;
    const { page, limit } = paginationQuery.parse(req.query);

    const post = await getVisiblePost(postId, req.user!._id);
    const filter = { postId: post._id };

    const [comments, total] = await Promise.all([
      this._commentRepo.find({
        filter,
        options: { sort: { createdAt: -1 }, skip: (page - 1) * limit, limit, populate: AUTHOR_POPULATE },
      }),
      this._commentRepo.countDocuments({ filter }),
    ]);

    res.status(200).json({
      message: "done",
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      comments,
    });
  };

  //===============================getComment==========================================

  getComment = async (req: Request, res: Response) => {
    const { postId, commentId } = req.params as CommentParamsDto;

    const post = await getVisiblePost(postId, req.user!._id);

    const comment = await this._commentRepo.findOne({
      filter: { _id: commentId, postId: post._id },
      options: { populate: AUTHOR_POPULATE },
    });
    if (!comment) throw new AppError("comment not found", 404);

    res.status(200).json({ message: "done", comment });
  };

  //===============================updateComment==========================================

  updateComment = async (req: Request, res: Response) => {
    const { postId, commentId } = req.params as CommentParamsDto;
    const { content } = commentBody.parse(req.body);

    const comment = await this._commentRepo.findOne({ filter: { _id: commentId, postId } });
    if (!comment) throw new AppError("comment not found", 404);

    if (!comment.createdBy.equals(req.user!._id)) {
      throw new AppError("only the comment owner can update this comment", 403);
    }

    comment.content = content;
    await comment.save();

    res.status(200).json({ message: "comment updated", comment });
  };

  //===============================deleteComment==========================================

  deleteComment = async (req: Request, res: Response) => {
    const { postId, commentId } = req.params as CommentParamsDto;
    const me = req.user!._id;

    const post = await this._postRepo.findById({ id: postId });
    if (!post) throw new AppError("post not found", 404);

    const comment = await this._commentRepo.findOne({ filter: { _id: commentId, postId: post._id } });
    if (!comment) throw new AppError("comment not found", 404);

    if (!comment.createdBy.equals(me) && !post.createdBy.equals(me)) {
      throw new AppError("only the comment owner or the post owner can delete this comment", 403);
    }

    await comment.deleteOne();

    res.status(200).json({ message: "comment deleted" });
  };
}

export default new CommentService();
