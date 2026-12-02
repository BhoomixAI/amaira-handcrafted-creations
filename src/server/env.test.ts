import { afterEach, describe, expect, it } from "vitest";
import { getEnv, resetEnvCache } from "./env";

const originalSecret = process.env.SESSION_SECRET;
const originalNodeEnv = process.env.NODE_ENV;
const originalDemo = process.env.DEMO_ALLOW_CONSOLE_SMS;
const originalSms = process.env.SMS_PROVIDER;
const originalRzpId = process.env.RAZORPAY_KEY_ID;
const originalRzpSecret = process.env.RAZORPAY_KEY_SECRET;
const originalRzpWh = process.env.RAZORPAY_WEBHOOK_SECRET;
const originalCloudName = process.env.CLOUDINARY_CLOUD_NAME;
const originalCloudKey = process.env.CLOUDINARY_API_KEY;
const originalCloudSecret = process.env.CLOUDINARY_API_SECRET;

afterEach(() => {
  const restore = (k: string, v: string | undefined) => {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  };
  restore("SESSION_SECRET", originalSecret);
  restore("NODE_ENV", originalNodeEnv);
  restore("DEMO_ALLOW_CONSOLE_SMS", originalDemo);
  restore("SMS_PROVIDER", originalSms);
  restore("RAZORPAY_KEY_ID", originalRzpId);
  restore("RAZORPAY_KEY_SECRET", originalRzpSecret);
  restore("RAZORPAY_WEBHOOK_SECRET", originalRzpWh);
  restore("CLOUDINARY_CLOUD_NAME", originalCloudName);
  restore("CLOUDINARY_API_KEY", originalCloudKey);
  restore("CLOUDINARY_API_SECRET", originalCloudSecret);
  resetEnvCache();
});

describe("environment validation", () => {
  it("loads valid test environment values", () => {
    resetEnvCache();
    expect(getEnv().SMS_PROVIDER).toBe("console");
  });

  it("fails with a clear message when a required value is missing", () => {
    delete process.env.SESSION_SECRET;
    resetEnvCache();
    expect(() => getEnv()).toThrow(/SESSION_SECRET/);
  });

  it("rejects console SMS in production unless demo flag set", () => {
    (process.env as Record<string, string>).NODE_ENV = "production";
    process.env.SMS_PROVIDER = "console";
    process.env.DEMO_ALLOW_CONSOLE_SMS = "false";
    process.env.RAZORPAY_KEY_ID = "x";
    process.env.RAZORPAY_KEY_SECRET = "x";
    process.env.RAZORPAY_WEBHOOK_SECRET = "x";
    process.env.CLOUDINARY_CLOUD_NAME = "x";
    process.env.CLOUDINARY_API_KEY = "x";
    process.env.CLOUDINARY_API_SECRET = "x";
    resetEnvCache();
    expect(() => getEnv()).toThrow(/SMS_PROVIDER=console is not allowed in production/);

    process.env.DEMO_ALLOW_CONSOLE_SMS = "true";
    resetEnvCache();
    expect(getEnv().SMS_PROVIDER).toBe("console");
  });

  it("allows messagecentral OTP in production without MSG91/demo flag", () => {
    (process.env as Record<string, string>).NODE_ENV = "production";
    process.env.SMS_PROVIDER = "msg91";
    process.env.OTP_PROVIDER = "messagecentral";
    process.env.MSG91_AUTH_KEY = "x";
    process.env.MSG91_TEMPLATE_ID = "x";
    process.env.MSG91_SENDER_ID = "x";
    process.env.MESSAGECENTRAL_CUSTOMER_ID = "c";
    process.env.MESSAGECENTRAL_AUTH_TOKEN = "t";
    process.env.RAZORPAY_KEY_ID = "x";
    process.env.RAZORPAY_KEY_SECRET = "x";
    process.env.RAZORPAY_WEBHOOK_SECRET = "x";
    process.env.CLOUDINARY_CLOUD_NAME = "x";
    process.env.CLOUDINARY_API_KEY = "x";
    process.env.CLOUDINARY_API_SECRET = "x";
    process.env.DEMO_ALLOW_CONSOLE_SMS = "false";
    resetEnvCache();
    expect(getEnv().OTP_PROVIDER).toBe("messagecentral");
  });
});
