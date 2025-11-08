import { z } from 'zod';

const EnvSchema = z.object({
  WHATSAPP_VERIFY_TOKEN: z.string().min(1, 'Missing WHATSAPP_VERIFY_TOKEN'),
  WHATSAPP_TOKEN: z.string().min(1, 'Missing WHATSAPP_TOKEN'),
  WHATSAPP_PHONE_NUMBER_ID: z.string().min(1, 'Missing WHATSAPP_PHONE_NUMBER_ID'),
  SHEETS_SPREADSHEET_ID: z.string().min(1, 'Missing SHEETS_SPREADSHEET_ID'),
  GOOGLE_CLIENT_EMAIL: z.string().min(1, 'Missing GOOGLE_CLIENT_EMAIL'),
  GOOGLE_PRIVATE_KEY: z.string().min(1, 'Missing GOOGLE_PRIVATE_KEY'),
  ORDERS_SHEET_NAME: z.string().default('Orders'),
  INVENTORY_SHEET_NAME: z.string().default('Inventory')
});

export type Env = z.infer<typeof EnvSchema>;

let cached: Env | null = null;

export function getEnv(): Env {
  if (cached) return cached;
  const parsed = EnvSchema.safeParse({
    WHATSAPP_VERIFY_TOKEN: process.env.WHATSAPP_VERIFY_TOKEN,
    WHATSAPP_TOKEN: process.env.WHATSAPP_TOKEN,
    WHATSAPP_PHONE_NUMBER_ID: process.env.WHATSAPP_PHONE_NUMBER_ID,
    SHEETS_SPREADSHEET_ID: process.env.SHEETS_SPREADSHEET_ID,
    GOOGLE_CLIENT_EMAIL: process.env.GOOGLE_CLIENT_EMAIL,
    GOOGLE_PRIVATE_KEY: process.env.GOOGLE_PRIVATE_KEY,
    ORDERS_SHEET_NAME: process.env.ORDERS_SHEET_NAME,
    INVENTORY_SHEET_NAME: process.env.INVENTORY_SHEET_NAME
  });
  if (!parsed.success) {
    const message = parsed.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join('; ');
    throw new Error(`Invalid environment: ${message}`);
  }
  cached = parsed.data;
  return cached;
}
