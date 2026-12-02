import { getEnv } from "../../env";
import type { OtpProvider } from "./provider";

async function getAuthToken(): Promise<string> {
  const env = getEnv();
  if (!env.MESSAGECENTRAL_CUSTOMER_ID || !env.MESSAGECENTRAL_AUTH_KEY) {
    throw new Error("Message Central is not configured");
  }
  const url = new URL("https://cpaas.messagecentral.com/auth/v1/authentication/token");
  url.searchParams.set("customerId", env.MESSAGECENTRAL_CUSTOMER_ID);
  url.searchParams.set("key", env.MESSAGECENTRAL_AUTH_KEY);
  url.searchParams.set("scope", "NEW");
  url.searchParams.set("country", "91");
  const res = await fetch(url, { headers: { accept: "*/*" }, signal: AbortSignal.timeout(5_000) });
  if (!res.ok) throw new Error("Message Central auth failed");
  const body = (await res.json()) as { token?: string };
  if (!body.token) throw new Error("Message Central auth failed");
  return body.token;
}

export const messageCentralOtpProvider: OtpProvider = {
  name: "messagecentral",
  async send(phone) {
    const env = getEnv();
    const authToken = await getAuthToken();
    const url = new URL("https://cpaas.messagecentral.com/verification/v3/send");
    url.searchParams.set("countryCode", "91");
    url.searchParams.set("flowType", "SMS");
    url.searchParams.set("mobileNumber", phone);
    url.searchParams.set("otpLength", "6");
    url.searchParams.set("customerId", env.MESSAGECENTRAL_CUSTOMER_ID!);
    const res = await fetch(url, {
      method: "POST",
      headers: { authToken },
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) throw new Error("OTP provider rejected the request");
    const body = (await res.json()) as { data?: { verificationId?: string | number } };
    const verificationId = body.data?.verificationId;
    if (verificationId === undefined || verificationId === null) {
      throw new Error("OTP provider rejected the request");
    }
    return { providerId: String(verificationId) };
  },
  async verify({ code, providerId }) {
    if (!providerId) return false;
    const authToken = await getAuthToken();
    const url = new URL("https://cpaas.messagecentral.com/verification/v3/validateOtp");
    url.searchParams.set("verificationId", providerId);
    url.searchParams.set("code", code);
    url.searchParams.set("flowType", "SMS");
    const res = await fetch(url, { headers: { authToken }, signal: AbortSignal.timeout(8_000) });
    if (!res.ok) return false;
    const body = (await res.json()) as {
      data?: { verificationStatus?: string };
      responseCode?: number;
    };
    return body.responseCode === 200 && body.data?.verificationStatus === "VERIFICATION_COMPLETED";
  },
};
