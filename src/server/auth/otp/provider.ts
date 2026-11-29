export interface OtpProvider {
  readonly name: "console" | "msg91";
  send(phone: string, code: string): Promise<void>;
}
