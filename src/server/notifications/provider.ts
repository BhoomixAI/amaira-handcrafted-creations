export type NotificationPayload = {
  phone: string;
  templateId: string;
  variables: Record<string, string | number>;
};

export interface NotificationProvider {
  name: string;
  send(payload: NotificationPayload): Promise<void>;
}
