import { z } from "zod";

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    DATABASE_URL: z.string().url(),
    DIRECT_URL: z.string().url().optional(),
    APP_URL: z.string().url().default("http://localhost:3000"),
    SESSION_SECRET: z.string().min(32),
    ADMIN_EMAIL: z.string().email(),
    ADMIN_PASSWORD: z.string().min(12),
    RAZORPAY_KEY_ID: z.string().optional(),
    RAZORPAY_KEY_SECRET: z.string().optional(),
    RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
    CLOUDINARY_CLOUD_NAME: z.string().optional(),
    CLOUDINARY_API_KEY: z.string().optional(),
    CLOUDINARY_API_SECRET: z.string().optional(),
    SMS_PROVIDER: z.enum(["console", "msg91"]).default("console"),
    OTP_PROVIDER: z.enum(["console", "msg91", "messagecentral"]).default("console"),
    DEMO_ALLOW_CONSOLE_SMS: z
      .enum(["true", "false", "1", "0", ""])
      .optional()
      .default("false")
      .transform((v) => v === "true" || v === "1"),
    MSG91_AUTH_KEY: z.string().optional(),
    MSG91_TEMPLATE_ID: z.string().optional(),
    MSG91_SENDER_ID: z.string().optional(),
    MESSAGECENTRAL_CUSTOMER_ID: z.string().optional(),
    MESSAGECENTRAL_AUTH_KEY: z.string().optional(),
    MESSAGECENTRAL_AUTH_TOKEN: z.string().optional(),
    UPSTASH_REDIS_REST_URL: z.string().url().optional(),
    UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
    MSG91_TEMPLATE_ORDER_PLACED: z.string().optional(),
    MSG91_TEMPLATE_OWNER_NEW_ORDER: z.string().optional(),
    MSG91_TEMPLATE_ORDER_STATUS: z.string().optional(),
    MSG91_TEMPLATE_REFUND_PROCESSED: z.string().optional(),
    MSG91_TEMPLATE_CUSTOM_REQUEST_QUOTED: z.string().optional(),
    CRON_SECRET: z.string().min(16),
  })
  .superRefine((values, ctx) => {
    if (values.NODE_ENV === "production") {
      const requiredForProduction = [
        "RAZORPAY_KEY_ID",
        "RAZORPAY_KEY_SECRET",
        "RAZORPAY_WEBHOOK_SECRET",
        "CLOUDINARY_CLOUD_NAME",
        "CLOUDINARY_API_KEY",
        "CLOUDINARY_API_SECRET",
      ] as const;

      for (const key of requiredForProduction) {
        if (!values[key]) {
          ctx.addIssue({
            code: "custom",
            path: [key],
            message: `${key} is required in production`,
          });
        }
      }

      if (values.SMS_PROVIDER === "console" && !values.DEMO_ALLOW_CONSOLE_SMS) {
        ctx.addIssue({
          code: "custom",
          path: ["SMS_PROVIDER"],
          message: "SMS_PROVIDER=console is not allowed in production",
        });
      }

      if (values.SMS_PROVIDER === "msg91") {
        for (const key of ["MSG91_AUTH_KEY", "MSG91_TEMPLATE_ID", "MSG91_SENDER_ID"] as const) {
          if (!values[key]) {
            ctx.addIssue({
              code: "custom",
              path: [key],
              message: `${key} is required in production when SMS_PROVIDER=msg91`,
            });
          }
        }
      }

      if (values.OTP_PROVIDER === "messagecentral") {
        for (const key of ["MESSAGECENTRAL_CUSTOMER_ID", "MESSAGECENTRAL_AUTH_TOKEN"] as const) {
          if (!values[key]) {
            ctx.addIssue({
              code: "custom",
              path: [key],
              message: `${key} is required when OTP_PROVIDER=messagecentral`,
            });
          }
        }
      }
    }
  });

export type Env = z.infer<typeof envSchema>;

let cachedEnv: Env | undefined;

export function getEnv(): Env {
  if (cachedEnv) return cachedEnv;

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid environment variables:\n${details}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

export function resetEnvCache(): void {
  cachedEnv = undefined;
}
