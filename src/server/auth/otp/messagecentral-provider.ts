import { getEnv } from "../../env";
import type { OtpProvider } from "./provider";

type McResponse = {
  responseCode?: number;
  message?: string;
  errorMessage?: string | null;
  data?: {
    verificationId?: string | number;
    verificationStatus?: string;
    errorMessage?: string | null;
    responseCode?: string | number;
  };
};

function safeMcDetail(res: Response, body: McResponse | undefined): string {
  const code = body?.responseCode ?? body?.data?.responseCode;
  const msg = body?.message ?? body?.errorMessage ?? body?.data?.errorMessage;
  return `status=${res.status} responseCode=${code ?? "unknown"} message=${msg ?? "unknown"}`;
}

async function readJson<T>(res: Response): Promise<T | undefined> {
  try {
    return (await res.json()) as T;
  } catch {
    return undefined;
  }
}

function getConfig() {
  const env = getEnv();
  const authToken = process.env.MESSAGECENTRAL_AUTH_TOKEN;
  const customerId = env.MESSAGECENTRAL_CUSTOMER_ID ?? process.env.MESSAGECENTRAL_CUSTOMER_ID;
  if (!customerId || !authToken) {
    throw new Error("Message Central is not configured");
  }
  return { authToken, customerId };
}

export const messageCentralOtpProvider: OtpProvider = {
  name: "messagecentral",
  async send(phone) {
    const { authToken, customerId } = getConfig();
    const url = new URL("https://cpaas.messagecentral.com/verification/v3/send");
    url.searchParams.set("countryCode", "91");
    url.searchParams.set("flowType", "SMS");
    url.searchParams.set("mobileNumber", phone);
    url.searchParams.set("otpLength", "6");
    url.searchParams.set("customerId", customerId);
    const res = await fetch(url, {
      method: "POST",
      headers: { authToken },
      signal: AbortSignal.timeout(8_000),
    });
    const body = await readJson<McResponse>(res);
    if (!res.ok) {
      throw new Error(`Message Central send failed (${safeMcDetail(res, body)})`);
    }
    const verificationId = body?.data?.verificationId;
    if (verificationId === undefined || verificationId === null) {
      throw new Error(`Message Central send failed (${safeMcDetail(res, body)})`);
    }
    return { providerId: String(verificationId) };
  },
  async verify({ code, providerId }) {
    if (!providerId) return false;
    const { authToken } = getConfig();
    const url = new URL("https://cpaas.messagecentral.com/verification/v3/validateOtp");
    url.searchParams.set("verificationId", providerId);
    url.searchParams.set("code", code);
    url.searchParams.set("flowType", "SMS");
    const res = await fetch(url, {
      method: "GET",
      headers: { authToken },
      signal: AbortSignal.timeout(8_000),
    });
    const body = await readJson<McResponse>(res);
    if (!res.ok) return false;
    return body?.responseCode === 200 && body?.data?.verificationStatus === "VERIFICATION_COMPLETED";
  },
};
