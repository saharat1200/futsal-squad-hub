import { z } from 'zod';

export const playerSchema = z.object({
  name: z.string()
    .min(1, 'ชื่อไม่สามารถว่างได้')
    .max(255, 'ชื่อยาวเกินไป (สูงสุด 255 ตัวอักษร)')
    .trim(),
  nickname: z.string()
    .min(1, 'ชื่อเล่นไม่สามารถว่างได้')
    .max(100, 'ชื่อเล่นยาวเกินไป (สูงสุด 100 ตัวอักษร)')
    .trim()
    .optional()
    .or(z.literal('')),
  year: z.number()
    .int('ชั้นปีต้องเป็นตัวเลขเต็ม')
    .min(1, 'ชั้นปีต้องอยู่ระหว่าง 1-6')
    .max(6, 'ชั้นปีต้องอยู่ระหว่าง 1-6'),
  position: z.enum(['GK', 'FIX', 'ALA', 'PIVOT', 'UNIVERSAL'], {
    errorMap: () => ({ message: 'ตำแหน่งไม่ถูกต้อง' })
  }),
  jerseyNumber: z.number()
    .int('เบอร์เสื้อต้องเป็นตัวเลขเต็ม')
    .min(1, 'เบอร์เสื้อต้องมากกว่า 0')
    .max(99, 'เบอร์เสื้อต้องไม่เกิน 99')
    .optional()
    .nullable(),
  photoUrl: z.string()
    .url('URL รูปภาพไม่ถูกต้อง')
    .optional()
    .nullable()
    .or(z.literal('')),
});

export const validatePlayer = (data) => {
  return playerSchema.safeParse(data);
};

export const validatePlayerUpdate = (data) => {
  return playerSchema.partial().safeParse(data);
};

