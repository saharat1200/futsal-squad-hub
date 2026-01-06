import { z } from 'zod';

export const attendanceSchema = z.object({
  sessionId: z.string()
    .min(1, 'Session ID ไม่สามารถว่างได้'),
  playerId: z.string()
    .min(1, 'Player ID ไม่สามารถว่างได้'),
  date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'รูปแบบวันที่ไม่ถูกต้อง (ต้องเป็น YYYY-MM-DD)')
    .refine((date) => !isNaN(Date.parse(date)), 'วันที่ไม่ถูกต้อง'),
  present: z.boolean({
    required_error: 'สถานะการมาซ้อมไม่สามารถว่างได้',
    invalid_type_error: 'สถานะการมาซ้อมต้องเป็น boolean',
  }),
});

export const validateAttendance = (data) => {
  return attendanceSchema.safeParse(data);
};

