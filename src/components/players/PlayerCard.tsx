import { Player, positionLabels, positionColors } from '@/types/player';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit2, Trash2, User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PlayerCardProps {
  player: Player;
  onEdit: (player: Player) => void;
  onDelete: (id: string) => void;
  disabled?: boolean;
}

export const PlayerCard = ({ player, onEdit, onDelete, disabled = false }: PlayerCardProps) => {
  const attendancePercent = player.totalSessions > 0 
    ? Math.round((player.attendanceCount / player.totalSessions) * 100) 
    : 0;

  return (
    <Card className="group relative overflow-hidden transition-all duration-300 hover:shadow-card-hover animate-scale-in">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      
      <div className="relative p-5">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="relative">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-secondary">
              {player.photoUrl ? (
                <img 
                  src={player.photoUrl} 
                  alt={player.name}
                  className="h-full w-full rounded-xl object-cover"
                />
              ) : (
                <User className="h-7 w-7 text-muted-foreground" />
              )}
            </div>
            {player.jerseyNumber && (
              <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {player.jerseyNumber}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground truncate">{player.name}</h3>
            <p className="text-sm text-muted-foreground">"{player.nickname}"</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className={cn('text-xs', positionColors[player.position], 'text-white')}>
                {positionLabels[player.position]}
              </Badge>
              <Badge variant="outline" className="text-xs">
                ปี {player.year}
              </Badge>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8"
              onClick={() => onEdit(player)}
              disabled={disabled}
            >
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={() => onDelete(player.id)}
              disabled={disabled}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Attendance Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">อัตราการมาซ้อม</span>
            <span className="font-semibold text-primary">{attendancePercent}%</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
            <div 
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${attendancePercent}%` }}
            />
          </div>
        </div>
      </div>
    </Card>
  );
};
