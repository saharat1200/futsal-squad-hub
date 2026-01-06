import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { useTeamStore } from '@/store/teamStore';
import { PlayerCard } from '@/components/players/PlayerCard';
import { PlayerForm } from '@/components/players/PlayerForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Player, Position, positionLabels } from '@/types/player';
import { Plus, Search, Users } from 'lucide-react';
import { toast } from 'sonner';

const PlayersPage = () => {
  const { players, addPlayer, updatePlayer, deletePlayer } = useTeamStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [positionFilter, setPositionFilter] = useState<Position | 'ALL'>('ALL');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [deletingPlayerId, setDeletingPlayerId] = useState<string | null>(null);

  const filteredPlayers = players.filter((player) => {
    const matchesSearch = 
      player.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      player.nickname.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPosition = positionFilter === 'ALL' || player.position === positionFilter;
    return matchesSearch && matchesPosition;
  });

  const handleAddPlayer = (data: Omit<Player, 'id' | 'attendanceCount' | 'totalSessions'>) => {
    addPlayer(data);
    toast.success('เพิ่มนักกีฬาเรียบร้อยแล้ว');
  };

  const handleEditPlayer = (data: Partial<Player>) => {
    if (editingPlayer) {
      updatePlayer(editingPlayer.id, data);
      toast.success('แก้ไขข้อมูลเรียบร้อยแล้ว');
    }
    setEditingPlayer(null);
  };

  const handleDeletePlayer = () => {
    if (deletingPlayerId) {
      deletePlayer(deletingPlayerId);
      toast.success('ลบนักกีฬาเรียบร้อยแล้ว');
    }
    setDeletingPlayerId(null);
  };

  const positions: Position[] = ['GK', 'FIX', 'ALA', 'PIVOT', 'UNIVERSAL'];

  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">รายชื่อนักกีฬา</h1>
            <p className="text-muted-foreground mt-1">จัดการข้อมูลนักกีฬาทั้งหมด {players.length} คน</p>
          </div>
          <Button onClick={() => setIsFormOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            เพิ่มนักกีฬา
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="ค้นหาชื่อหรือชื่อเล่น..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11"
            />
          </div>
          <Select
            value={positionFilter}
            onValueChange={(value) => setPositionFilter(value as Position | 'ALL')}
          >
            <SelectTrigger className="w-full sm:w-48 h-11">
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
        </div>

        {/* Player Grid */}
        {filteredPlayers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPlayers.map((player) => (
              <PlayerCard
                key={player.id}
                player={player}
                onEdit={(p) => setEditingPlayer(p)}
                onDelete={(id) => setDeletingPlayerId(id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted mx-auto mb-4">
              <Users className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg">ไม่พบนักกีฬา</h3>
            <p className="text-muted-foreground mt-1">
              {searchQuery || positionFilter !== 'ALL'
                ? 'ลองเปลี่ยนคำค้นหาหรือตัวกรอง'
                : 'เริ่มต้นด้วยการเพิ่มนักกีฬาคนแรก'}
            </p>
            {!searchQuery && positionFilter === 'ALL' && (
              <Button className="mt-4" onClick={() => setIsFormOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                เพิ่มนักกีฬา
              </Button>
            )}
          </div>
        )}

        {/* Add/Edit Form */}
        <PlayerForm
          open={isFormOpen || !!editingPlayer}
          onClose={() => {
            setIsFormOpen(false);
            setEditingPlayer(null);
          }}
          player={editingPlayer}
          onSubmit={editingPlayer ? handleEditPlayer : handleAddPlayer}
        />

        {/* Delete Confirmation */}
        <AlertDialog open={!!deletingPlayerId} onOpenChange={() => setDeletingPlayerId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>ยืนยันการลบ</AlertDialogTitle>
              <AlertDialogDescription>
                คุณต้องการลบนักกีฬาคนนี้หรือไม่? ข้อมูลทั้งหมดรวมถึงประวัติการมาซ้อมจะถูกลบไปด้วย
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeletePlayer} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                ลบ
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
};

export default PlayersPage;
