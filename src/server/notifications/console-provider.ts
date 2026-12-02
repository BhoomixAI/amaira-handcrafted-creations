import type { NotificationPayload, NotificationProvider } from "./provider";

export const consoleNotificationProvider: NotificationProvider = {
  name: "console",
  async send(payload: NotificationPayload) {
    console.info("[notification:console]", payload);
  },
};
