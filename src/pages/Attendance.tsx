import { MainLayout } from '@/components/layout/MainLayout';
import { AttendanceChecker } from '@/components/attendance/AttendanceChecker';

const AttendancePage = () => {
  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        <AttendanceChecker />
      </div>
    </MainLayout>
  );
};

export default AttendancePage;
