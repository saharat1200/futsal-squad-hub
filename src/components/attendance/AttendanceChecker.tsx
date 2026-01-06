import { useState, useEffect } from 'react';
import { useTeamStore } from '@/store/teamStore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { positionLabels, positionColors, AttendanceRecord, TrainingSession } from '@/types/player';
import { format, addDays, subDays, parseISO, isToday, isSameDay } from 'date-fns';
import { th } from 'date-fns/locale';
import { Check, X, User, Calendar, ChevronLeft, ChevronRight, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export const AttendanceChecker = () => {
  const { 
    players, 
    attendanceRecords, 
    trainingSessions, 
    markAttendance, 
    addTrainingSession,
    getPlayerAttendance
  } = useTeamStore();
  
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedPlayers, setSelectedPlayers] = useState<Set<string>>(new Set());
  const [positionFilter, setPositionFilter] = useState<string>('ALL');
  const [isCreatingSession, setIsCreatingSession] = useState(false);
  
  const selectedDateString = format(selectedDate, 'yyyy-MM-dd');
  const selectedDateDisplay = format(selectedDate, 'EEEE d MMMM yyyy', { locale: th });

  // Load attendance data for selected date
  useEffect(() => {
    const dateAttendance = attendanceRecords.filter(record => 
      isSameDay(parseISO(record.date), selectedDate) && record.present
    );
    
    const presentPlayerIds = new Set(dateAttendance.map(record => record.playerId));
    setSelectedPlayers(presentPlayerIds);
  }, [selectedDate, attendanceRecords]);

  const filteredPlayers = players.filter(player => {
    const matchesPosition = positionFilter === 'ALL' || player.position === positionFilter;
    return matchesPosition;
  });

  const togglePlayer = (playerId: string) => {
    setSelectedPlayers(prev => {
      const next = new Set(prev);
      if (next.has(playerId)) {
        next.delete(playerId);
      } else {
        next.add(playerId);
      }
      return next;
    });
  };

  const selectAll = () => {
    setSelectedPlayers(new Set(players.map(p => p.id)));
  };

  const clearAll = () => {
    setSelectedPlayers(new Set());
  };

  const saveAttendance = async () => {
    setIsCreatingSession(true);
    try {
      // Create a training session for selected date if it doesn't exist
      let session = trainingSessions.find(s => s.date === selectedDateString);
      
      if (!session) {
        session = await addTrainingSession({
          date: selectedDateString,
          title: `ซ้อมประจำวัน ${selectedDateDisplay}`,
          playerIds: players.map(p => p.id), // Include all players
        });
      }

      // Mark attendance for all players
      // Players in selectedPlayers set are marked as present, others as absent
      for (const player of players) {
        await markAttendance(
          session.id, 
          player.id, 
          selectedPlayers.has(player.id) // true if in set (present), false if not in set (absent)
        );
      }

      toast.success('บันทึกการเช็คชื่อเรียบร้อยแล้ว', {
        description: `มาซ้อม ${selectedPlayers.size} คน จาก ${players.length} คน`,
      });
    } catch (error) {
      console.error('Error saving attendance:', error);
      toast.error('เกิดข้อผิดพลาดในการบันทึกการเช็คชื่อ');
    } finally {
      setIsCreatingSession(false);
    }
  };

  const presentCount = selectedPlayers.size;
  const totalCount = players.length;
  const attendanceRate = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  const goToPreviousDay = () => setSelectedDate(prev => subDays(prev, 1));
  const goToNextDay = () => setSelectedDate(prev => addDays(prev, 1));
  const goToToday = () => setSelectedDate(new Date());

  const positions: ('GK' | 'FIX' | 'ALA' | 'PIVOT')[] = ['GK', 'FIX', 'ALA', 'PIVOT'];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header with date navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl header-gradient text-primary-foreground">
            <Calendar className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={goToPreviousDay}
                className="p-2 h-auto"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <h2 className="text-lg sm:text-xl font-bold text-center min-w-[200px]">
                {selectedDateDisplay}
              </h2>
              <Button
                variant="outline"
                size="sm"
                onClick={goToNextDay}
                className="p-2 h-auto"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex items-center justify-center gap-2 mt-1">
              <Button
                variant={isToday(selectedDate) ? "default" : "outline"}
                size="sm"
                onClick={goToToday}
                className="text-xs h-7"
              >
                วันนี้
              </Button>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <Select
            value={positionFilter}
            onValueChange={(value) => setPositionFilter(value)}
          >
            <SelectTrigger className="w-full sm:w-40 h-9">
              <SelectValue placeholder="ตำแหน่ง" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">ทุกตำแหน่ง</SelectItem>
              {positions.map((pos) => (
                <SelectItem key={pos} value={pos}>
                  {positionLabels[pos]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <div className="flex gap-2 sm:gap-3">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={selectAll} 
              className="flex-1 sm:flex-none"
            >
              เลือกทั้งหมด
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={clearAll} 
              className="flex-1 sm:flex-none"
            >
              ล้าง
            </Button>
            <Button 
              size="sm" 
              onClick={saveAttendance} 
              className="flex-1 sm:flex-none"
              disabled={isCreatingSession}
            >
              {isCreatingSession ? (
                <span className="flex items-center">
                  <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-1"></span>
                  กำลังบันทึก...
                </span>
              ) : (
                <>
                  <Check className="h-4 w-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">บันทึก</span>
                  <span className="sm:hidden">บันทึก</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <Card className="p-3 sm:p-4 text-center">
          <div className="text-2xl sm:text-3xl font-bold text-success">{presentCount}</div>
          <div className="text-xs sm:text-sm text-muted-foreground">มาซ้อม</div>
        </Card>
        <Card className="p-3 sm:p-4 text-center">
          <div className="text-2xl sm:text-3xl font-bold text-destructive">{totalCount - presentCount}</div>
          <div className="text-xs sm:text-sm text-muted-foreground">ไม่มา</div>
        </Card>
        <Card className="p-3 sm:p-4 text-center">
          <div className="text-2xl sm:text-3xl font-bold text-primary">{attendanceRate}%</div>
          <div className="text-xs sm:text-sm text-muted-foreground">อัตราการมา</div>
        </Card>
      </div>

      {/* Player Attendance List */}
      <div className="space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">รายชื่อนักกีฬา ({filteredPlayers.length})</h3>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {filteredPlayers.map(player => {
            const isSelected = selectedPlayers.has(player.id);
            
            return (
              <Card
                key={player.id}
                className={cn(
                  "relative overflow-hidden cursor-pointer transition-all duration-200",
                  isSelected 
                    ? "ring-2 ring-primary bg-primary/5" 
                    : "hover:border-primary/50"
                )}
                onClick={() => togglePlayer(player.id)}
              >
                <div className="p-3 sm:p-4 flex items-center gap-3 sm:gap-4">
                  <Checkbox 
                    checked={isSelected}
                    className="h-5 w-5"
                    onClick={(e) => e.stopPropagation()}
                    onCheckedChange={() => togglePlayer(player.id)}
                  />
                  
                  <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-secondary flex-shrink-0">
                    {player.photoUrl ? (
                      <img 
                        src={player.photoUrl} 
                        alt={player.name}
                        className="h-full w-full rounded-full object-cover"
                      />
                    ) : (
                      <User className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold truncate text-sm sm:text-base">
                        {player.nickname}
                      </span>
                      {player.jerseyNumber && (
                        <span className="text-xs bg-primary/20 text-primary rounded-full px-2 py-0.5">
                          #{player.jerseyNumber}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className={cn('text-xs', positionColors[player.position], 'text-white')}>
                        {positionLabels[player.position]}
                      </Badge>
                    </div>
                  </div>

                  <div className={cn(
                    "flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full transition-colors flex-shrink-0",
                    isSelected ? "bg-success text-success-foreground" : "bg-muted"
                  )}>
                    {isSelected ? (
                      <Check className="h-3 w-3 sm:h-4 sm:w-4" />
                    ) : (
                      <X className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
                    )}
                  </div>
                </div>

                {/* Attendance indicator bar */}
                <div className={cn(
                  "absolute bottom-0 left-0 right-0 h-1 transition-colors",
                  isSelected ? "bg-success" : "bg-muted"
                )} />
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};