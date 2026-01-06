import { AttendanceChecker } from '@/components/attendance/AttendanceChecker';

const AttendancePage = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">เช็คชื่อ</h1>
          <p className="text-muted-foreground mt-1">จัดการการเช็คชื่อการมาซ้อมของนักกีฬา</p>
        </div>
      </div>
      <AttendanceChecker />
    </div>
  );
};

export default AttendancePage;