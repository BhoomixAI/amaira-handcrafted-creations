import { getEnv } from "../env";
import { consoleNotificationProvider } from "./console-provider";
import { msg91NotificationProvider } from "./msg91-provider";
import type { NotificationProvider } from "./provider";

export function getNotificationProvider(): NotificationProvider {
  return getEnv().SMS_PROVIDER === "msg91"
    ? msg91NotificationProvider
    : consoleNotificationProvider;
}

export async function sendNotification(payload: {
  phone: string | null | undefined;
  templateId: string | undefined;
  variables: Record<string, string | number>;
}): Promise<void> {
  const phone = payload.phone?.replace(/\D/g, "");
  const normalized =
    phone && phone.length === 12 && phone.startsWith("91") ? phone.slice(2) : phone;
  if (!normalized || !/^[6-9]\d{9}$/.test(normalized)) return;
  if (!payload.templateId) return;

  try {
    await getNotificationProvider().send({
      phone: normalized,
      templateId: payload.templateId,
      variables: payload.variables,
    });
  } catch (error) {
    console.error("[notification] failed", {
      phone: normalized,
      templateId: payload.templateId,
      error,
    });
  }
}

export function notify(payload: Parameters<typeof sendNotification>[0]): void {
  const run = () => sendNotification(payload);
  void import("next/server")
    .then(({ after }) => after(run))
    .catch(() => run());
}
