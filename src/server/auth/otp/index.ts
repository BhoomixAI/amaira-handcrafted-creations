import { getEnv } from "../../env";
import { consoleOtpProvider } from "./console-provider";
import { messageCentralOtpProvider } from "./messagecentral-provider";
import { msg91OtpProvider } from "./msg91-provider";
import type { OtpProvider } from "./provider";

export function getOtpProvider(): OtpProvider {
  const provider = getEnv().OTP_PROVIDER;
  if (provider === "messagecentral") return messageCentralOtpProvider;
  if (provider === "msg91") return msg91OtpProvider;
  return consoleOtpProvider;
}
