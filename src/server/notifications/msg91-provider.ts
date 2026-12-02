import { getEnv } from "../env";
import type { NotificationPayload, NotificationProvider } from "./provider";

export const msg91NotificationProvider: NotificationProvider = {
  name: "msg91",
  async send(payload: NotificationPayload) {
    const env = getEnv();
    if (!env.MSG91_AUTH_KEY) throw new Error("MSG91 is not configured");
    if (!payload.templateId) throw new Error("Missing MSG91 template ID");

    const response = await fetch("https://control.msg91.com/api/v5/flow/", {
      method: "POST",
      headers: {
        authkey: env.MSG91_AUTH_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        template_id: payload.templateId,
        short_url: "0",
        recipients: [{ mobiles: `91${payload.phone}`, ...payload.variables }],
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error("Notification provider rejected the request");
  },
};
