import { Router } from "express";
import NS from "./notification.service.js";
import { Validation } from "../../common/middleware/validation.js";
import { authentication } from "../../common/middleware/authentication.js";
import { getNotificationsSchema, notificationIdSchema } from "./notification.validation.js";

const notificationRouter = Router();

notificationRouter.use(authentication);

notificationRouter.get("/", Validation(getNotificationsSchema), NS.getNotifications);
notificationRouter.get("/unread-count", NS.getUnreadCount);
notificationRouter.patch("/read-all", NS.markAllAsRead);
notificationRouter.patch("/:notificationId/read", Validation(notificationIdSchema), NS.markAsRead);
notificationRouter.delete("/:notificationId", Validation(notificationIdSchema), NS.deleteNotification);

export default notificationRouter;
