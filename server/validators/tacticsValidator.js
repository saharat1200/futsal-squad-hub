import { z } from 'zod';

const playerPositionSchema = z.object({
  playerId: z.string().min(1, 'Player ID ไม่สามารถว่างได้'),
  x: z.number()
    .min(0, 'ตำแหน่ง X ต้องมากกว่าหรือเท่ากับ 0')
    .max(100, 'ตำแหน่ง X ต้องไม่เกิน 100'),
  y: z.number()
    .min(0, 'ตำแหน่ง Y ต้องมากกว่าหรือเท่ากับ 0')
    .max(100, 'ตำแหน่ง Y ต้องไม่เกิน 100'),
});

const arrowSchema = z.object({
  id: z.string().min(1, 'Arrow ID ไม่สามารถว่างได้'),
  startX: z.number()
    .min(0, 'ตำแหน่งเริ่มต้น X ต้องมากกว่าหรือเท่ากับ 0')
    .max(100, 'ตำแหน่งเริ่มต้น X ต้องไม่เกิน 100'),
  startY: z.number()
    .min(0, 'ตำแหน่งเริ่มต้น Y ต้องมากกว่าหรือเท่ากับ 0')
    .max(100, 'ตำแหน่งเริ่มต้น Y ต้องไม่เกิน 100'),
  endX: z.number()
    .min(0, 'ตำแหน่งสิ้นสุด X ต้องมากกว่าหรือเท่ากับ 0')
    .max(100, 'ตำแหน่งสิ้นสุด X ต้องไม่เกิน 100'),
  endY: z.number()
    .min(0, 'ตำแหน่งสิ้นสุด Y ต้องมากกว่าหรือเท่ากับ 0')
    .max(100, 'ตำแหน่งสิ้นสุด Y ต้องไม่เกิน 100'),
  type: z.enum(['run', 'pass'], {
    errorMap: () => ({ message: 'ประเภทลูกศรต้องเป็น run หรือ pass' })
  }),
});

export const tacticsSchema = z.object({
  name: z.string()
    .min(1, 'ชื่อแผนไม่สามารถว่างได้')
    .max(255, 'ชื่อแผนยาวเกินไป (สูงสุด 255 ตัวอักษร)')
    .trim(),
  description: z.string()
    .max(5000, 'คำอธิบายยาวเกินไป (สูงสุด 5000 ตัวอักษร)')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  playerPositions: z.array(playerPositionSchema)
    .optional()
    .default([]),
  arrows: z.array(arrowSchema)
    .optional()
    .default([]),
});

export const validateTactics = (data) => {
  return tacticsSchema.safeParse(data);
};

export const validateTacticsUpdate = (data) => {
  return tacticsSchema.partial().safeParse(data);
};

