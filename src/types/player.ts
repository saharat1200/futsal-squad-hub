export type Position = 'GK' | 'FIX' | 'ALA' | 'PIVOT' | 'UNIVERSAL';

export interface Player {
  id: string;
  name: string;
  nickname: string;
  year: number;
  position: Position;
  jerseyNumber?: number;
  photoUrl?: string;
  attendanceCount: number;
  totalSessions: number;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  playerId: string;
  present: boolean;
}

export interface TrainingSession {
  id: string;
  date: string;
  title: string;
  description?: string;
  playerIds: string[];
}

export interface TacticalPlan {
  id: string;
  name: string;
  description?: string;
  playerPositions: PlayerPosition[];
  arrows: Arrow[];
  createdAt: string;
}

export interface PlayerPosition {
  playerId: string;
  x: number;
  y: number;
}

export interface Arrow {
  id: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  type: 'run' | 'pass';
}

export const positionLabels: Record<Position, string> = {
  GK: 'ผู้รักษาประตู',
  FIX: 'ฟิกโซ่',
  ALA: 'อาล่า',
  PIVOT: 'ปีโวต์',
  UNIVERSAL: 'ครบทุกตำแหน่ง',
};

export const positionColors: Record<Position, string> = {
  GK: 'bg-amber-500',
  FIX: 'bg-blue-500',
  ALA: 'bg-green-500',
  PIVOT: 'bg-red-500',
  UNIVERSAL: 'bg-purple-500',
};
