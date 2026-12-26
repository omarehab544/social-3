"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const notification_service_js_1 = __importDefault(require("./notification.service.js"));
const validation_js_1 = require("../../common/middleware/validation.js");
const authentication_js_1 = require("../../common/middleware/authentication.js");
const notification_validation_js_1 = require("./notification.validation.js");
const notificationRouter = (0, express_1.Router)();
notificationRouter.use(authentication_js_1.authentication);
notificationRouter.get("/", (0, validation_js_1.Validation)(notification_validation_js_1.getNotificationsSchema), notification_service_js_1.default.getNotifications);
notificationRouter.get("/unread-count", notification_service_js_1.default.getUnreadCount);
notificationRouter.patch("/read-all", notification_service_js_1.default.markAllAsRead);
notificationRouter.patch("/:notificationId/read", (0, validation_js_1.Validation)(notification_validation_js_1.notificationIdSchema), notification_service_js_1.default.markAsRead);
notificationRouter.delete("/:notificationId", (0, validation_js_1.Validation)(notification_validation_js_1.notificationIdSchema), notification_service_js_1.default.deleteNotification);
exports.default = notificationRouter;
