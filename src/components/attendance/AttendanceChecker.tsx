import { useState } from 'react';
import { useTeamStore } from '@/store/teamStore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { positionLabels, positionColors } from '@/types/player';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';
import { Check, X, User, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export const AttendanceChecker = () => {
  const { players, markAttendance, trainingSessions, addTrainingSession } = useTeamStore();
  const [selectedPlayers, setSelectedPlayers] = useState<Set<string>>(new Set());
  const today = format(new Date(), 'yyyy-MM-dd');
  const todayDisplay = format(new Date(), 'EEEE d MMMM yyyy', { locale: th });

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

  const saveAttendance = () => {
    // Create a training session for today if it doesn't exist
    let sessionId = trainingSessions.find(s => s.date === today)?.id;
    
    if (!sessionId) {
      sessionId = Math.random().toString(36).substr(2, 9);
      addTrainingSession({
        date: today,
        title: `ซ้อมประจำวัน ${todayDisplay}`,
        playerIds: Array.from(selectedPlayers),
      });
    }

    // Mark attendance for all players
    players.forEach(player => {
      markAttendance(sessionId!, player.id, selectedPlayers.has(player.id));
    });

    toast.success('บันทึกการเช็คชื่อเรียบร้อยแล้ว', {
      description: `มาซ้อม ${selectedPlayers.size} คน จาก ${players.length} คน`,
    });
  };

  const presentCount = selectedPlayers.size;
  const totalCount = players.length;
  const attendanceRate = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl header-gradient text-primary-foreground">
            <Calendar className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold">{todayDisplay}</h2>
            <p className="text-sm text-muted-foreground">เช็คชื่อการมาซ้อม</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Button variant="outline" size="sm" onClick={selectAll} className="flex-1 sm:flex-none">
            เลือกทั้งหมด
          </Button>
          <Button variant="outline" size="sm" onClick={clearAll} className="flex-1 sm:flex-none">
            ล้าง
          </Button>
          <Button size="sm" onClick={saveAttendance} className="flex-1 sm:flex-none">
            <Check className="h-4 w-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">บันทึก</span>
            <span className="sm:hidden">บันทึก</span>
          </Button>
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

      {/* Player List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {players.map(player => {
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
                    <span className="font-semibold truncate text-sm sm:text-base">{player.nickname}</span>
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
  );
};
