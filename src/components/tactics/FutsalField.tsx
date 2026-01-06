import { useState, useRef, useEffect } from 'react';
import { useTeamStore } from '@/store/teamStore';
import { Player } from '@/types/player';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Trash2, Save, MousePointer, Pencil, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

interface DraggablePlayer {
  id: string;
  player: Player;
  x: number;
  y: number;
}

interface Arrow {
  id: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  type: 'run' | 'pass';
}

export const FutsalField = () => {
  const { players } = useTeamStore();
  const fieldRef = useRef<HTMLDivElement>(null);
  const [placedPlayers, setPlacedPlayers] = useState<DraggablePlayer[]>([]);
  const [arrows, setArrows] = useState<Arrow[]>([]);
  const [draggedPlayer, setDraggedPlayer] = useState<string | null>(null);
  const [mode, setMode] = useState<'select' | 'draw'>('select');
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentArrow, setCurrentArrow] = useState<Arrow | null>(null);
  const [showPlayerList, setShowPlayerList] = useState(false);

  const handleDragStart = (e: React.DragEvent, player: Player) => {
    e.dataTransfer.setData('playerId', player.id);
    setDraggedPlayer(player.id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const playerId = e.dataTransfer.getData('playerId');
    const player = players.find(p => p.id === playerId);
    
    if (!player || !fieldRef.current) return;

    const rect = fieldRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const existingIndex = placedPlayers.findIndex(p => p.id === playerId);
    if (existingIndex >= 0) {
      setPlacedPlayers(prev => prev.map((p, i) => 
        i === existingIndex ? { ...p, x, y } : p
      ));
    } else {
      setPlacedPlayers(prev => [...prev, { id: playerId, player, x, y }]);
    }
    setDraggedPlayer(null);
    setShowPlayerList(false);
  };

  const handleFieldMouseDown = (e: React.MouseEvent) => {
    if (mode !== 'draw' || !fieldRef.current) return;
    
    const rect = fieldRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setIsDrawing(true);
    setCurrentArrow({
      id: Math.random().toString(36).substr(2, 9),
      startX: x,
      startY: y,
      endX: x,
      endY: y,
      type: 'run',
    });
  };

  const handleFieldMouseMove = (e: React.MouseEvent) => {
    if (!isDrawing || !currentArrow || !fieldRef.current) return;

    const rect = fieldRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setCurrentArrow(prev => prev ? { ...prev, endX: x, endY: y } : null);
  };

  const handleFieldMouseUp = () => {
    if (isDrawing && currentArrow) {
      const distance = Math.sqrt(
        Math.pow(currentArrow.endX - currentArrow.startX, 2) + 
        Math.pow(currentArrow.endY - currentArrow.startY, 2)
      );
      if (distance > 3) {
        setArrows(prev => [...prev, currentArrow]);
      }
    }
    setIsDrawing(false);
    setCurrentArrow(null);
  };

  // Touch handlers for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (mode !== 'draw' || !fieldRef.current) return;
    
    const touch = e.touches[0];
    const rect = fieldRef.current.getBoundingClientRect();
    const x = ((touch.clientX - rect.left) / rect.width) * 100;
    const y = ((touch.clientY - rect.top) / rect.height) * 100;

    setIsDrawing(true);
    setCurrentArrow({
      id: Math.random().toString(36).substr(2, 9),
      startX: x,
      startY: y,
      endX: x,
      endY: y,
      type: 'run',
    });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDrawing || !currentArrow || !fieldRef.current) return;

    const touch = e.touches[0];
    const rect = fieldRef.current.getBoundingClientRect();
    const x = ((touch.clientX - rect.left) / rect.width) * 100;
    const y = ((touch.clientY - rect.top) / rect.height) * 100;

    setCurrentArrow(prev => prev ? { ...prev, endX: x, endY: y } : null);
  };

  const handleTouchEnd = () => {
    handleFieldMouseUp();
  };

  const removePlayer = (playerId: string) => {
    setPlacedPlayers(prev => prev.filter(p => p.id !== playerId));
  };

  const clearField = () => {
    setPlacedPlayers([]);
    setArrows([]);
  };

  const renderArrow = (arrow: Arrow, isTemp = false) => {
    const angle = Math.atan2(arrow.endY - arrow.startY, arrow.endX - arrow.startX) * 180 / Math.PI;
    const length = Math.sqrt(
      Math.pow(arrow.endX - arrow.startX, 2) + 
      Math.pow(arrow.endY - arrow.startY, 2)
    );

    return (
      <div
        key={arrow.id}
        className={cn(
          "absolute pointer-events-none",
          isTemp && "opacity-70"
        )}
        style={{
          left: `${arrow.startX}%`,
          top: `${arrow.startY}%`,
          width: `${length}%`,
          height: '3px',
          background: 'hsl(var(--arrow-color))',
          transformOrigin: 'left center',
          transform: `rotate(${angle}deg)`,
        }}
      >
        {/* Arrow head */}
        <div 
          className="absolute right-0 top-1/2 -translate-y-1/2"
          style={{
            width: 0,
            height: 0,
            borderLeft: '10px solid hsl(var(--arrow-color))',
            borderTop: '6px solid transparent',
            borderBottom: '6px solid transparent',
          }}
        />
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <div className="flex rounded-lg border border-border bg-card p-1">
          <Button
            variant={mode === 'select' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setMode('select')}
            className="text-xs sm:text-sm"
          >
            <MousePointer className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">เลือก/ย้าย</span>
          </Button>
          <Button
            variant={mode === 'draw' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setMode('draw')}
            className="text-xs sm:text-sm"
          >
            <Pencil className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">วาดลูกศร</span>
          </Button>
        </div>

        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => setShowPlayerList(!showPlayerList)}
          className="lg:hidden"
        >
          <Users className="h-4 w-4 mr-1" />
          ผู้เล่น
        </Button>

        <div className="flex-1" />

        <Button variant="outline" size="sm" onClick={clearField}>
          <Trash2 className="h-4 w-4 sm:mr-2" />
          <span className="hidden sm:inline">ล้างสนาม</span>
        </Button>
        <Button size="sm">
          <Save className="h-4 w-4 sm:mr-2" />
          <span className="hidden sm:inline">บันทึกแผน</span>
        </Button>
      </div>

      {/* Mobile Player List */}
      {showPlayerList && (
        <Card className="p-4 lg:hidden">
          <h3 className="font-semibold text-sm text-muted-foreground mb-3">ลากผู้เล่นลงสนาม</h3>
          <ScrollArea className="w-full">
            <div className="flex gap-2 pb-2">
              {players.map(player => {
                const isPlaced = placedPlayers.some(p => p.id === player.id);
                return (
                  <div
                    key={player.id}
                    draggable={!isPlaced}
                    onDragStart={(e) => handleDragStart(e, player)}
                    className={cn(
                      "flex flex-col items-center gap-1 p-2 rounded-xl cursor-grab active:cursor-grabbing transition-all min-w-[60px]",
                      isPlaced 
                        ? "bg-muted opacity-50" 
                        : "bg-card border border-border",
                      draggedPlayer === player.id && "opacity-50"
                    )}
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-player-home text-white text-sm font-bold">
                      {player.jerseyNumber || player.nickname.charAt(0)}
                    </div>
                    <p className="text-xs font-medium truncate max-w-[50px]">{player.nickname}</p>
                  </div>
                );
              })}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </Card>
      )}

      <div className="flex gap-4 lg:gap-6">
        {/* Desktop Player List */}
        <div className="hidden lg:block w-48 space-y-3">
          <h3 className="font-semibold text-sm text-muted-foreground">ลากผู้เล่นลงสนาม</h3>
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
            {players.map(player => {
              const isPlaced = placedPlayers.some(p => p.id === player.id);
              return (
                <div
                  key={player.id}
                  draggable={!isPlaced}
                  onDragStart={(e) => handleDragStart(e, player)}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-xl cursor-grab active:cursor-grabbing transition-all",
                    isPlaced 
                      ? "bg-muted opacity-50" 
                      : "bg-card border border-border hover:border-primary hover:shadow-md",
                    draggedPlayer === player.id && "opacity-50"
                  )}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-player-home text-white text-sm font-bold">
                    {player.jerseyNumber || player.nickname.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{player.nickname}</p>
                    <p className="text-xs text-muted-foreground">{player.position}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Field */}
        <div 
          ref={fieldRef}
          className="flex-1 aspect-[1.5/1] field-container relative select-none touch-none"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onMouseDown={handleFieldMouseDown}
          onMouseMove={handleFieldMouseMove}
          onMouseUp={handleFieldMouseUp}
          onMouseLeave={handleFieldMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Field Lines */}
          <svg 
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {/* Outer boundary */}
            <rect x="2" y="2" width="96" height="96" fill="none" stroke="white" strokeWidth="0.5" opacity="0.8" />
            
            {/* Center line */}
            <line x1="50" y1="2" x2="50" y2="98" stroke="white" strokeWidth="0.5" opacity="0.8" />
            
            {/* Center circle */}
            <circle cx="50" cy="50" r="15" fill="none" stroke="white" strokeWidth="0.5" opacity="0.8" />
            <circle cx="50" cy="50" r="0.8" fill="white" opacity="0.8" />
            
            {/* Left goal area */}
            <rect x="2" y="30" width="12" height="40" fill="none" stroke="white" strokeWidth="0.5" opacity="0.8" />
            <rect x="2" y="40" width="4" height="20" fill="none" stroke="white" strokeWidth="0.5" opacity="0.8" />
            
            {/* Right goal area */}
            <rect x="86" y="30" width="12" height="40" fill="none" stroke="white" strokeWidth="0.5" opacity="0.8" />
            <rect x="94" y="40" width="4" height="20" fill="none" stroke="white" strokeWidth="0.5" opacity="0.8" />

            {/* Penalty spots */}
            <circle cx="14" cy="50" r="0.8" fill="white" opacity="0.8" />
            <circle cx="86" cy="50" r="0.8" fill="white" opacity="0.8" />
          </svg>

          {/* Arrows */}
          {arrows.map(arrow => renderArrow(arrow))}
          {currentArrow && renderArrow(currentArrow, true)}

          {/* Players on field */}
          {placedPlayers.map(({ id, player, x, y }) => (
            <div
              key={id}
              draggable={mode === 'select'}
              onDragStart={(e) => handleDragStart(e, player)}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing group"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <div className="relative">
                <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-player-home text-white font-bold shadow-lg border-2 border-white transition-transform hover:scale-110 text-sm sm:text-base">
                  {player.jerseyNumber || player.nickname.charAt(0)}
                </div>
                <button
                  onClick={() => removePlayer(id)}
                  className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-full bg-destructive text-white opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                >
                  ×
                </button>
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 px-2 py-0.5 bg-black/70 rounded text-white text-xs whitespace-nowrap">
                  {player.nickname}
                </div>
              </div>
            </div>
          ))}

          {/* Drop hint */}
          {placedPlayers.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center text-white/60 px-4">
                <p className="text-sm sm:text-lg font-medium">ลากผู้เล่นมาวางที่นี่</p>
                <p className="text-xs sm:text-sm">หรือวาดลูกศรเพื่อกำหนดทิศทาง</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
