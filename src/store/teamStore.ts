import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Player, AttendanceRecord, TrainingSession, TacticalPlan } from '@/types/player';

interface TeamState {
  players: Player[];
  attendanceRecords: AttendanceRecord[];
  trainingSessions: TrainingSession[];
  tacticalPlans: TacticalPlan[];
  
  // Player actions
  addPlayer: (player: Omit<Player, 'id' | 'attendanceCount' | 'totalSessions'>) => void;
  updatePlayer: (id: string, updates: Partial<Player>) => void;
  deletePlayer: (id: string) => void;
  
  // Attendance actions
  markAttendance: (sessionId: string, playerId: string, present: boolean) => void;
  getPlayerAttendance: (playerId: string) => number;
  
  // Training session actions
  addTrainingSession: (session: Omit<TrainingSession, 'id'>) => void;
  updateTrainingSession: (id: string, updates: Partial<TrainingSession>) => void;
  deleteTrainingSession: (id: string) => void;
  
  // Tactical plan actions
  addTacticalPlan: (plan: Omit<TacticalPlan, 'id' | 'createdAt'>) => void;
  updateTacticalPlan: (id: string, updates: Partial<TacticalPlan>) => void;
  deleteTacticalPlan: (id: string) => void;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

// Sample initial data
const initialPlayers: Player[] = [
  { id: '1', name: 'สมชาย ใจดี', nickname: 'ชาย', year: 3, position: 'GK', jerseyNumber: 1, attendanceCount: 18, totalSessions: 20 },
  { id: '2', name: 'วิชัย รักกีฬา', nickname: 'ชัย', year: 2, position: 'FIX', jerseyNumber: 4, attendanceCount: 20, totalSessions: 20 },
  { id: '3', name: 'ธนพล เร็วมาก', nickname: 'พล', year: 1, position: 'ALA', jerseyNumber: 7, attendanceCount: 15, totalSessions: 20 },
  { id: '4', name: 'กิตติ ยิงแม่น', nickname: 'กิต', year: 3, position: 'PIVOT', jerseyNumber: 9, attendanceCount: 19, totalSessions: 20 },
  { id: '5', name: 'อนุชา ทำได้หมด', nickname: 'อนุ', year: 2, position: 'UNIVERSAL', jerseyNumber: 10, attendanceCount: 17, totalSessions: 20 },
  { id: '6', name: 'ภูมิ สายลม', nickname: 'ภู', year: 1, position: 'ALA', jerseyNumber: 11, attendanceCount: 14, totalSessions: 20 },
];

export const useTeamStore = create<TeamState>()(
  persist(
    (set, get) => ({
      players: initialPlayers,
      attendanceRecords: [],
      trainingSessions: [],
      tacticalPlans: [],

      addPlayer: (playerData) => {
        const newPlayer: Player = {
          ...playerData,
          id: generateId(),
          attendanceCount: 0,
          totalSessions: 0,
        };
        set((state) => ({ players: [...state.players, newPlayer] }));
      },

      updatePlayer: (id, updates) => {
        set((state) => ({
          players: state.players.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        }));
      },

      deletePlayer: (id) => {
        set((state) => ({
          players: state.players.filter((p) => p.id !== id),
          attendanceRecords: state.attendanceRecords.filter((r) => r.playerId !== id),
        }));
      },

      markAttendance: (sessionId, playerId, present) => {
        const existingRecord = get().attendanceRecords.find(
          (r) => r.id === `${sessionId}-${playerId}`
        );

        if (existingRecord) {
          set((state) => ({
            attendanceRecords: state.attendanceRecords.map((r) =>
              r.id === `${sessionId}-${playerId}` ? { ...r, present } : r
            ),
          }));
        } else {
          const session = get().trainingSessions.find((s) => s.id === sessionId);
          set((state) => ({
            attendanceRecords: [
              ...state.attendanceRecords,
              {
                id: `${sessionId}-${playerId}`,
                date: session?.date || new Date().toISOString(),
                playerId,
                present,
              },
            ],
          }));
        }

        // Update player attendance count
        const allRecords = get().attendanceRecords;
        const playerRecords = allRecords.filter((r) => r.playerId === playerId);
        const presentCount = playerRecords.filter((r) => r.present).length;
        
        set((state) => ({
          players: state.players.map((p) =>
            p.id === playerId
              ? { ...p, attendanceCount: presentCount, totalSessions: playerRecords.length }
              : p
          ),
        }));
      },

      getPlayerAttendance: (playerId) => {
        const player = get().players.find((p) => p.id === playerId);
        if (!player || player.totalSessions === 0) return 0;
        return Math.round((player.attendanceCount / player.totalSessions) * 100);
      },

      addTrainingSession: (sessionData) => {
        const newSession: TrainingSession = {
          ...sessionData,
          id: generateId(),
        };
        set((state) => ({ trainingSessions: [...state.trainingSessions, newSession] }));
      },

      updateTrainingSession: (id, updates) => {
        set((state) => ({
          trainingSessions: state.trainingSessions.map((s) =>
            s.id === id ? { ...s, ...updates } : s
          ),
        }));
      },

      deleteTrainingSession: (id) => {
        set((state) => ({
          trainingSessions: state.trainingSessions.filter((s) => s.id !== id),
          attendanceRecords: state.attendanceRecords.filter(
            (r) => !r.id.startsWith(id)
          ),
        }));
      },

      addTacticalPlan: (planData) => {
        const newPlan: TacticalPlan = {
          ...planData,
          id: generateId(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ tacticalPlans: [...state.tacticalPlans, newPlan] }));
      },

      updateTacticalPlan: (id, updates) => {
        set((state) => ({
          tacticalPlans: state.tacticalPlans.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        }));
      },

      deleteTacticalPlan: (id) => {
        set((state) => ({
          tacticalPlans: state.tacticalPlans.filter((p) => p.id !== id),
        }));
      },
    }),
    {
      name: 'team-storage',
    }
  )
);
