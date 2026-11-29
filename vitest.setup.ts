(process.env as Record<string, string | undefined>).NODE_ENV = "test";
process.env.DATABASE_URL ??= "postgresql://ahc:ahc@localhost:5432/amaira_test?schema=public";
process.env.APP_URL ??= "http://localhost:3000";
process.env.SESSION_SECRET ??= "test-session-secret-at-least-32-characters";
process.env.ADMIN_EMAIL ??= "owner@example.com";
process.env.ADMIN_PASSWORD ??= "test-admin-password-123";
process.env.CRON_SECRET ??= "test-cron-secret";
process.env.SMS_PROVIDER ??= "console";
