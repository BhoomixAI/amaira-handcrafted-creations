import { getEnv } from "../../env";
import type { OtpProvider } from "./provider";

type McTokenBody = {
  token?: string;
  authToken?: string;
  status?: number;
  responseCode?: number;
  message?: string;
  data?: { authToken?: string };
};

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

let cachedToken: { value: string; expiresAt: number } | undefined;

function safeMcDetail(res: Response, body: McResponse | McTokenBody | undefined): string {
  const code = (body as McResponse | undefined)?.responseCode ?? (body as McResponse | undefined)?.data?.responseCode;
  const msg =
    (body as McResponse | undefined)?.message ??
    (body as McResponse | undefined)?.errorMessage ??
    (body as McResponse | undefined)?.data?.errorMessage;
  return `status=${res.status} responseCode=${code ?? "unknown"} message=${msg ?? "unknown"}`;
}

async function readJson<T>(res: Response): Promise<T | undefined> {
  try {
    return (await res.json()) as T;
  } catch {
    return undefined;
  }
}

export function resetMessageCentralTokenCache(): void {
  cachedToken = undefined;
}

async function getAuthToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) return cachedToken.value;

  const env = getEnv();
  if (!env.MESSAGECENTRAL_CUSTOMER_ID || !env.MESSAGECENTRAL_AUTH_KEY) {
    throw new Error("Message Central is not configured");
  }
  const url = new URL("https://cpaas.messagecentral.com/auth/v1/authentication/token");
  url.searchParams.set("customerId", env.MESSAGECENTRAL_CUSTOMER_ID);
  url.searchParams.set("key", env.MESSAGECENTRAL_AUTH_KEY);
  url.searchParams.set("scope", "NEW");
  url.searchParams.set("country", "91");
  const res = await fetch(url, { headers: { accept: "*/*" }, signal: AbortSignal.timeout(8_000) });
  const body = await readJson<McTokenBody>(res);
  if (!res.ok) {
    throw new Error(`Message Central auth failed (${safeMcDetail(res, body)})`);
  }
  const token = body?.token ?? body?.authToken ?? body?.data?.authToken;
  if (!token) {
    throw new Error(`Message Central auth failed (status=${res.status} responseCode=unknown message=missing_token)`);
  }
  // Tokens are short-lived; cache conservatively for 23h unless refreshed on 401.
  cachedToken = { value: token, expiresAt: Date.now() + 23 * 60 * 60 * 1000 };
  return token;
}

async function mcFetch(url: URL, init: RequestInit): Promise<Response> {
  const doFetch = async (authToken: string) =>
    fetch(url, { ...init, headers: { ...(init.headers as Record<string, string>), authToken }, signal: init.signal });
  let res = await doFetch(await getAuthToken());
  if (res.status === 401 || res.status === 403) {
    resetMessageCentralTokenCache();
    res = await doFetch(await getAuthToken());
  }
  return res;
}

export const messageCentralOtpProvider: OtpProvider = {
  name: "messagecentral",
  async send(phone) {
    const env = getEnv();
    const url = new URL("https://cpaas.messagecentral.com/verification/v3/send");
    url.searchParams.set("countryCode", "91");
    url.searchParams.set("flowType", "SMS");
    url.searchParams.set("mobileNumber", phone);
    url.searchParams.set("otpLength", "6");
    url.searchParams.set("customerId", env.MESSAGECENTRAL_CUSTOMER_ID!);
    const res = await mcFetch(url, { method: "POST" });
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
    const url = new URL("https://cpaas.messagecentral.com/verification/v3/validateOtp");
    url.searchParams.set("verificationId", providerId);
    url.searchParams.set("code", code);
    url.searchParams.set("flowType", "SMS");
    const res = await mcFetch(url, { method: "GET" });
    const body = await readJson<McResponse>(res);
    if (!res.ok) return false;
    return body?.responseCode === 200 && body?.data?.verificationStatus === "VERIFICATION_COMPLETED";
  },
};
