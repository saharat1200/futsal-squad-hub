import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Player, Position, positionLabels } from '@/types/player';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { LoadingSpinner } from '@/components/ui/loading';

const playerSchema = z.object({
  name: z.string().min(1, 'กรุณากรอกชื่อ'),
  nickname: z.string().min(1, 'กรุณากรอกชื่อเล่น'),
  year: z.number().min(1).max(6),
  position: z.enum(['GK', 'FIX', 'ALA', 'PIVOT']),
  jerseyNumber: z.number().optional(),
});

type PlayerFormData = z.infer<typeof playerSchema>;

interface PlayerFormProps {
  player?: Player | null;
  open: boolean;
  onClose: () => void;
  onSubmit: (data: PlayerFormData) => void;
  isLoading?: boolean;
}

export const PlayerForm = ({ player, open, onClose, onSubmit, isLoading = false }: PlayerFormProps) => {
  const { register, handleSubmit, setValue, watch, formState: { errors }, reset } = useForm<PlayerFormData>({
    resolver: zodResolver(playerSchema),
    defaultValues: player ? {
      name: player.name,
      nickname: player.nickname,
      year: player.year,
      position: player.position,
      jerseyNumber: player.jerseyNumber,
    } : {
      year: 1,
      position: 'ALA',
    },
  });

  const handleFormSubmit = (data: PlayerFormData) => {
    onSubmit(data);
    if (!isLoading) {
      reset();
      onClose();
    }
  };

  const positions: Position[] = ['GK', 'FIX', 'ALA', 'PIVOT'];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            {player ? 'แก้ไขข้อมูลนักกีฬา' : 'เพิ่มนักกีฬาใหม่'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="name">ชื่อ-นามสกุล</Label>
            <Input
              id="name"
              placeholder="กรอกชื่อ-นามสกุล"
              {...register('name')}
              className="h-11"
              disabled={isLoading}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nickname">ชื่อเล่น</Label>
              <Input
                id="nickname"
                placeholder="ชื่อเล่น"
                {...register('nickname')}
                className="h-11"
                disabled={isLoading}
              />
              {errors.nickname && (
                <p className="text-sm text-destructive">{errors.nickname.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="jerseyNumber">เบอร์เสื้อ</Label>
              <Input
                id="jerseyNumber"
                type="number"
                placeholder="เบอร์"
                {...register('jerseyNumber', { valueAsNumber: true })}
                className="h-11"
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="year">ชั้นปี</Label>
              <Select
                value={watch('year')?.toString()}
                onValueChange={(value) => setValue('year', parseInt(value))}
                disabled={isLoading}
              >
                <SelectTrigger className="h-11" disabled={isLoading}>
                  <SelectValue placeholder="เลือกชั้นปี" />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6].map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      ปี {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="position">ตำแหน่ง</Label>
              <Select
                value={watch('position')}
                onValueChange={(value) => setValue('position', value as Position)}
                disabled={isLoading}
              >
                <SelectTrigger className="h-11" disabled={isLoading}>
                  <SelectValue placeholder="เลือกตำแหน่ง" />
                </SelectTrigger>
                <SelectContent>
                  {positions.map((pos) => (
                    <SelectItem key={pos} value={pos}>
                      {positionLabels[pos]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose} disabled={isLoading}>
              ยกเลิก
            </Button>
            <Button type="submit" className="flex-1" disabled={isLoading}>
              {isLoading ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  {player ? 'กำลังบันทึก...' : 'กำลังเพิ่ม...'}
                </>
              ) : (
                player ? 'บันทึก' : 'เพิ่มนักกีฬา'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
