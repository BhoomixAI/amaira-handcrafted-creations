import { getEnv } from "../../env";
import type { OtpProvider } from "./provider";

export const msg91OtpProvider: OtpProvider = {
  name: "msg91",
  async send(phone, code) {
    const env = getEnv();
    if (!env.MSG91_AUTH_KEY || !env.MSG91_TEMPLATE_ID) {
      throw new Error("MSG91 is not configured");
    }

    const url = new URL("https://control.msg91.com/api/v5/otp");
    url.searchParams.set("authkey", env.MSG91_AUTH_KEY);
    url.searchParams.set("template_id", env.MSG91_TEMPLATE_ID);
    url.searchParams.set("mobile", `91${phone}`);
    url.searchParams.set("otp", code);
    if (env.MSG91_SENDER_ID) url.searchParams.set("sender", env.MSG91_SENDER_ID);

    const response = await fetch(url, { signal: AbortSignal.timeout(5_000) });
    if (!response.ok) throw new Error("OTP provider rejected the request");
  },
};
