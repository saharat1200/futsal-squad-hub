import { z } from 'zod';

export const sessionSchema = z.object({
  date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'รูปแบบวันที่ไม่ถูกต้อง (ต้องเป็น YYYY-MM-DD)')
    .refine((date) => !isNaN(Date.parse(date)), 'วันที่ไม่ถูกต้อง'),
  title: z.string()
    .min(1, 'หัวข้อไม่สามารถว่างได้')
    .max(255, 'หัวข้อยาวเกินไป (สูงสุด 255 ตัวอักษร)')
    .trim(),
  description: z.string()
    .max(5000, 'คำอธิบายยาวเกินไป (สูงสุด 5000 ตัวอักษร)')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  playerIds: z.array(z.string().uuid('ID ผู้เล่นไม่ถูกต้อง'))
    .optional()
    .default([]),
});

export const validateSession = (data) => {
  return sessionSchema.safeParse(data);
};

export const validateSessionUpdate = (data) => {
  return sessionSchema.partial().safeParse(data);
};

