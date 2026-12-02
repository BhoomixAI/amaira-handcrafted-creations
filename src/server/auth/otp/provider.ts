export type OtpSendResult = { providerId?: string };

export interface OtpProvider {
  readonly name: "console" | "msg91" | "messagecentral";
  send(phone: string, code: string): Promise<OtpSendResult | void>;
  verify?(input: { phone: string; code: string; providerId?: string | null }): Promise<boolean>;
}
