import { useTeamStore } from '@/store/teamStore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, ClipboardCheck, Calendar, TrendingUp, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { positionLabels, positionColors } from '@/types/player';
import { cn } from '@/lib/utils';
import { LoadingSpinner, StatsCardSkeleton } from '@/components/ui/loading';

const Index = () => {
  const { players, trainingSessions, loading } = useTeamStore();

  const totalPlayers = players.length;
  const avgAttendance = players.length > 0
    ? Math.round(
        players.reduce((acc, p) => {
          if (p.totalSessions === 0) return acc;
          return acc + (p.attendanceCount / p.totalSessions) * 100;
        }, 0) / players.length
      )
    : 0;

  const topAttenders = [...players]
    .sort((a, b) => {
      const aRate = a.totalSessions > 0 ? a.attendanceCount / a.totalSessions : 0;
      const bRate = b.totalSessions > 0 ? b.attendanceCount / b.totalSessions : 0;
      return bRate - aRate;
    })
    .slice(0, 5);

  const positionStats = players.reduce((acc, p) => {
    acc[p.position] = (acc[p.position] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const quickActions = [
    { icon: Users, label: 'จัดการรายชื่อ', path: '/players', color: 'bg-blue-500' },
    { icon: ClipboardCheck, label: 'เช็คชื่อวันนี้', path: '/attendance', color: 'bg-green-500' },
    { icon: Calendar, label: 'ตารางซ้อม', path: '/schedule', color: 'bg-purple-500' },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">แดชบอร์ด</h1>
        <p className="text-muted-foreground mt-1 text-sm sm:text-base">ภาพรวมทีมฟุตซอลของคุณ</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {quickActions.map((action) => (
          <Link key={action.path} to={action.path}>
            <Card className="p-4 sm:p-5 transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1 group cursor-pointer h-full">
              <div className={cn(
                "flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl text-white mb-3 sm:mb-4",
                action.color
              )}>
                <action.icon className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <h3 className="font-semibold text-sm sm:text-base text-foreground group-hover:text-primary transition-colors">
                {action.label}
              </h3>
              <ArrowRight className="h-4 w-4 text-muted-foreground mt-2 group-hover:translate-x-1 transition-transform" />
            </Card>
          </Link>
        ))}
      </div>

      {/* Stats Cards */}
      {loading && players.length === 0 ? (
        <StatsCardSkeleton count={3} />
      ) : (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        <Card className="p-4 sm:p-6 stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm text-muted-foreground">จำนวนนักกีฬา</p>
              <p className="text-3xl sm:text-4xl font-bold text-foreground mt-1">{totalPlayers}</p>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">คน</p>
            </div>
            <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-primary/10">
              <Users className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
            </div>
          </div>
        </Card>

        <Card className="p-4 sm:p-6 stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm text-muted-foreground">อัตราการมาซ้อมเฉลี่ย</p>
              <p className="text-3xl sm:text-4xl font-bold text-foreground mt-1">{avgAttendance}%</p>
              <p className="text-xs sm:text-sm text-success mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" /> ดีมาก
              </p>
            </div>
            <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-success/10">
              <ClipboardCheck className="h-6 w-6 sm:h-7 sm:w-7 text-success" />
            </div>
          </div>
        </Card>

        <Card className="p-4 sm:p-6 stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm text-muted-foreground">ตารางซ้อม</p>
              <p className="text-3xl sm:text-4xl font-bold text-foreground mt-1">{trainingSessions.length}</p>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">รายการ</p>
            </div>
            <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-accent/30">
              <Calendar className="h-6 w-6 sm:h-7 sm:w-7 text-accent-foreground" />
            </div>
          </div>
        </Card>
      </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Top Attenders */}
        <Card className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-base sm:text-lg">🏆 นักกีฬาที่มาซ้อมสม่ำเสมอ</h3>
            <Link to="/players">
              <Button variant="ghost" size="sm">ดูทั้งหมด</Button>
            </Link>
          </div>
          <div className="space-y-2 sm:space-y-3">
            {topAttenders.map((player, index) => {
              const rate = player.totalSessions > 0 
                ? Math.round((player.attendanceCount / player.totalSessions) * 100)
                : 0;
              return (
                <div key={player.id} className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-xl bg-secondary/50">
                  <div className={cn(
                    "flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full font-bold text-xs sm:text-sm",
                    index === 0 && "bg-yellow-500 text-white",
                    index === 1 && "bg-gray-400 text-white",
                    index === 2 && "bg-amber-700 text-white",
                    index > 2 && "bg-muted text-muted-foreground"
                  )}>
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate text-sm sm:text-base">{player.nickname}</p>
                    <p className="text-xs text-muted-foreground">
                      {player.attendanceCount}/{player.totalSessions} ครั้ง
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-primary text-sm sm:text-base">{rate}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Position Distribution */}
        <Card className="p-4 sm:p-6">
          <h3 className="font-semibold text-base sm:text-lg mb-4">📊 สัดส่วนตำแหน่ง</h3>
          <div className="space-y-3">
            {Object.entries(positionStats).map(([position, count]) => {
              const percentage = Math.round((count / totalPlayers) * 100);
              return (
                <div key={position} className="space-y-1">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="flex items-center gap-2">
                      <span className={cn(
                        "h-3 w-3 rounded-full",
                        positionColors[position as keyof typeof positionColors]
                      )} />
                      {positionLabels[position as keyof typeof positionLabels]}
                    </span>
                    <span className="font-medium">{count} คน ({percentage}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary overflow-hidden">
                    <div 
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        positionColors[position as keyof typeof positionColors]
                      )}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {totalPlayers === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>ยังไม่มีข้อมูลนักกีฬา</p>
              <Link to="/players">
                <Button variant="outline" size="sm" className="mt-2">
                  เพิ่มนักกีฬา
                </Button>
              </Link>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Index;
