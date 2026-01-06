import { TrainingSchedule } from '@/components/schedule/TrainingSchedule';

const SchedulePage = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-foreground">ตารางซ้อม</h1>
        <p className="text-muted-foreground mt-1">จัดตารางซ้อมประจำสัปดาห์</p>
      </div>

      <TrainingSchedule />
    </div>
  );
};

export default SchedulePage;
