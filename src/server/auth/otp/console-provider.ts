import type { OtpProvider } from "./provider";

export const consoleOtpProvider: OtpProvider = {
  name: "console",
  async send(phone, code) {
    console.log(`[dev OTP] phone=${phone} code=${code}`);
  },
};
