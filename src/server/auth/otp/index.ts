import { getEnv } from "../../env";
import { consoleOtpProvider } from "./console-provider";
import { msg91OtpProvider } from "./msg91-provider";
import type { OtpProvider } from "./provider";

export function getOtpProvider(): OtpProvider {
  return getEnv().SMS_PROVIDER === "msg91" ? msg91OtpProvider : consoleOtpProvider;
}
