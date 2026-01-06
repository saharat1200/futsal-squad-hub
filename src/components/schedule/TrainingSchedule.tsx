import { useState } from 'react';
import { useTeamStore } from '@/store/teamStore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { format, addDays, startOfWeek, isSameDay } from 'date-fns';
import { th } from 'date-fns/locale';
import { Plus, Users, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

export const TrainingSchedule = () => {
  const { trainingSessions, addTrainingSession, deleteTrainingSession } = useTeamStore();
  const [currentWeekStart, setCurrentWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newSession, setNewSession] = useState({ title: '', description: '', date: '' });

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i));

  const handleAddSession = () => {
    if (!newSession.title || !newSession.date) {
      toast.error('กรุณากรอกข้อมูลให้ครบ');
      return;
    }

    addTrainingSession({
      title: newSession.title,
      description: newSession.description,
      date: newSession.date,
      playerIds: [],
    });

    setNewSession({ title: '', description: '', date: '' });
    setIsDialogOpen(false);
    toast.success('เพิ่มตารางซ้อมเรียบร้อยแล้ว');
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentWeekStart(prev => addDays(prev, direction === 'next' ? 7 : -7));
  };

  const getSessionsForDay = (date: Date) => {
    const dateString = format(date, 'yyyy-MM-dd');
    return trainingSessions.filter(s => s.date === dateString);
  };

  const isToday = (date: Date) => isSameDay(date, new Date());

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 sm:gap-4">
          <Button variant="outline" size="icon" onClick={() => navigateWeek('prev')} className="h-9 w-9">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-base sm:text-xl font-bold text-center flex-1 sm:flex-none">
            {format(currentWeekStart, 'd MMM', { locale: th })} - {format(addDays(currentWeekStart, 6), 'd MMM yyyy', { locale: th })}
          </h2>
          <Button variant="outline" size="icon" onClick={() => navigateWeek('next')} className="h-9 w-9">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              เพิ่มตารางซ้อม
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>เพิ่มตารางซ้อมใหม่</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>วันที่</Label>
                <Input
                  type="date"
                  value={newSession.date}
                  onChange={(e) => setNewSession(prev => ({ ...prev, date: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>หัวข้อการซ้อม</Label>
                <Input
                  placeholder="เช่น ซ้อมเซ็ตเพลย์, ซ้อมฟิตเนส"
                  value={newSession.title}
                  onChange={(e) => setNewSession(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>รายละเอียด (ไม่จำเป็น)</Label>
                <Textarea
                  placeholder="รายละเอียดเพิ่มเติม..."
                  value={newSession.description}
                  onChange={(e) => setNewSession(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1" onClick={() => setIsDialogOpen(false)}>
                  ยกเลิก
                </Button>
                <Button className="flex-1" onClick={handleAddSession}>
                  เพิ่ม
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Calendar Grid - Scrollable on mobile */}
      <ScrollArea className="w-full">
        <div className="grid grid-cols-7 gap-2 sm:gap-4 min-w-[700px] lg:min-w-0">
          {weekDays.map((day) => {
            const sessions = getSessionsForDay(day);
            const dayIsToday = isToday(day);

            return (
              <div key={day.toISOString()} className="space-y-2">
                {/* Day Header */}
                <div className={cn(
                  "text-center p-2 sm:p-3 rounded-xl transition-colors",
                  dayIsToday 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-card border border-border"
                )}>
                  <div className="text-xs uppercase tracking-wide opacity-80">
                    {format(day, 'EEE', { locale: th })}
                  </div>
                  <div className="text-xl sm:text-2xl font-bold">
                    {format(day, 'd')}
                  </div>
                </div>

                {/* Sessions */}
                <div className="space-y-2 min-h-[100px] sm:min-h-[120px]">
                  {sessions.length === 0 ? (
                    <div className="text-center py-4 text-muted-foreground text-xs sm:text-sm">
                      ไม่มีตารางซ้อม
                    </div>
                  ) : (
                    sessions.map(session => (
                      <Card key={session.id} className="p-2 sm:p-3 group relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
                        <div className="pl-2">
                          <h4 className="font-medium text-xs sm:text-sm line-clamp-2">{session.title}</h4>
                          {session.description && (
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-1 hidden sm:block">
                              {session.description}
                            </p>
                          )}
                          <div className="flex items-center gap-1 sm:gap-2 mt-1 sm:mt-2">
                            <Users className="h-3 w-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">
                              {session.playerIds.length} คน
                            </span>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
                          onClick={() => {
                            deleteTrainingSession(session.id);
                            toast.success('ลบตารางซ้อมเรียบร้อย');
                          }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
};
