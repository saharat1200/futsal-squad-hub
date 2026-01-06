import { create } from 'zustand';
import { Player, AttendanceRecord, TrainingSession, TacticalPlan } from '@/types/player';
import { playersAPI, attendanceAPI, sessionsAPI, tacticsAPI } from '@/lib/api';

interface TeamState {
  players: Player[];
  attendanceRecords: AttendanceRecord[];
  trainingSessions: TrainingSession[];
  tacticalPlans: TacticalPlan[];
  loading: boolean;
  error: string | null;
  
  // Load data from API
  loadPlayers: () => Promise<void>;
  loadAttendance: () => Promise<void>;
  loadSessions: () => Promise<void>;
  loadTactics: () => Promise<void>;
  loadAll: () => Promise<void>;
  
  // Player actions
  addPlayer: (player: Omit<Player, 'id' | 'attendanceCount' | 'totalSessions'>) => Promise<void>;
  updatePlayer: (id: string, updates: Partial<Player>) => Promise<void>;
  deletePlayer: (id: string) => Promise<void>;
  
  // Attendance actions
  markAttendance: (sessionId: string, playerId: string, present: boolean) => Promise<void>;
  getPlayerAttendance: (playerId: string) => number;
  
  // Training session actions
  addTrainingSession: (session: Omit<TrainingSession, 'id'>) => Promise<TrainingSession>;
  updateTrainingSession: (id: string, updates: Partial<TrainingSession>) => Promise<void>;
  deleteTrainingSession: (id: string) => Promise<void>;
  
  // Tactical plan actions
  addTacticalPlan: (plan: Omit<TacticalPlan, 'id' | 'createdAt'>) => Promise<void>;
  updateTacticalPlan: (id: string, updates: Partial<TacticalPlan>) => Promise<void>;
  deleteTacticalPlan: (id: string) => Promise<void>;
}

// Helper to transform database field names to frontend format
const transformPlayer = (dbPlayer: any): Player => ({
  id: dbPlayer.id,
  name: dbPlayer.name,
  nickname: dbPlayer.nickname,
  year: dbPlayer.year,
  position: dbPlayer.position,
  jerseyNumber: dbPlayer.jersey_number,
  photoUrl: dbPlayer.photo_url,
  attendanceCount: dbPlayer.attendance_count || 0,
  totalSessions: dbPlayer.total_sessions || 0,
});

const transformSession = (dbSession: any): TrainingSession => ({
  id: dbSession.id,
  date: dbSession.date,
  title: dbSession.title,
  description: dbSession.description,
  playerIds: dbSession.playerIds || [],
});

const transformAttendance = (dbAttendance: any): AttendanceRecord => ({
  id: dbAttendance.id,
  date: dbAttendance.date,
  playerId: dbAttendance.player_id,
  sessionId: dbAttendance.session_id,
  present: dbAttendance.present === 1 || dbAttendance.present === true,
});

const transformTactics = (dbTactics: any): TacticalPlan => ({
  id: dbTactics.id,
  name: dbTactics.name,
  description: dbTactics.description,
  playerPositions: dbTactics.playerPositions || [],
  arrows: dbTactics.arrows || [],
  createdAt: dbTactics.created_at,
});

export const useTeamStore = create<TeamState>((set, get) => ({
  players: [],
  attendanceRecords: [],
  trainingSessions: [],
  tacticalPlans: [],
  loading: false,
  error: null,

  loadPlayers: async () => {
    try {
      set({ loading: true, error: null });
      const data = await playersAPI.getAll();
      set({ players: data.map(transformPlayer), loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      console.error('Error loading players:', error);
    }
  },

  loadAttendance: async () => {
    try {
      set({ loading: true, error: null });
      const data = await attendanceAPI.getAll();
      set({ attendanceRecords: data.map(transformAttendance), loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      console.error('Error loading attendance:', error);
    }
  },

  loadSessions: async () => {
    try {
      set({ loading: true, error: null });
      const data = await sessionsAPI.getAll();
      set({ trainingSessions: data.map(transformSession), loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      console.error('Error loading sessions:', error);
    }
  },

  loadTactics: async () => {
    try {
      set({ loading: true, error: null });
      const data = await tacticsAPI.getAll();
      set({ tacticalPlans: data.map(transformTactics), loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      console.error('Error loading tactics:', error);
    }
  },

  loadAll: async () => {
    await Promise.all([
      get().loadPlayers(),
      get().loadAttendance(),
      get().loadSessions(),
      get().loadTactics(),
    ]);
  },

  addPlayer: async (playerData) => {
    try {
      set({ error: null });
      const newPlayer = await playersAPI.create({
        name: playerData.name,
        nickname: playerData.nickname,
        year: playerData.year,
        position: playerData.position,
        jerseyNumber: playerData.jerseyNumber,
        photoUrl: playerData.photoUrl,
      });
      set((state) => ({ players: [...state.players, transformPlayer(newPlayer)] }));
    } catch (error: any) {
      set({ error: error.message });
      console.error('Error adding player:', error);
      throw error;
    }
  },

  updatePlayer: async (id, updates) => {
    try {
      set({ error: null });
      const updated = await playersAPI.update(id, {
        name: updates.name,
        nickname: updates.nickname,
        year: updates.year,
        position: updates.position,
        jerseyNumber: updates.jerseyNumber,
        photoUrl: updates.photoUrl,
      });
      set((state) => ({
        players: state.players.map((p) =>
          p.id === id ? transformPlayer(updated) : p
        ),
      }));
    } catch (error: any) {
      set({ error: error.message });
      console.error('Error updating player:', error);
      throw error;
    }
  },

  deletePlayer: async (id) => {
    try {
      set({ error: null });
      await playersAPI.delete(id);
      set((state) => ({
        players: state.players.filter((p) => p.id !== id),
        attendanceRecords: state.attendanceRecords.filter((r) => r.playerId !== id),
      }));
    } catch (error: any) {
      set({ error: error.message });
      console.error('Error deleting player:', error);
      throw error;
    }
  },

  markAttendance: async (sessionId, playerId, present) => {
    try {
      set({ error: null });
      const session = get().trainingSessions.find((s) => s.id === sessionId);
      const date = session?.date || new Date().toISOString().split('T')[0];
      
      const record = await attendanceAPI.mark({
        sessionId,
        playerId,
        date,
        present,
      });
      
      const existingIndex = get().attendanceRecords.findIndex(
        (r) => r.sessionId === sessionId && r.playerId === playerId
      );
      
      const transformedRecord = transformAttendance(record);
      
      if (existingIndex >= 0) {
        set((state) => ({
          attendanceRecords: state.attendanceRecords.map((r, idx) =>
            idx === existingIndex ? transformedRecord : r
          ),
        }));
      } else {
        set((state) => ({
          attendanceRecords: [...state.attendanceRecords, transformedRecord],
        }));
      }
      
      // Reload players to update attendance counts
      await get().loadPlayers();
    } catch (error: any) {
      set({ error: error.message });
      console.error('Error marking attendance:', error);
      throw error;
    }
  },

  getPlayerAttendance: (playerId) => {
    const player = get().players.find((p) => p.id === playerId);
    if (!player || player.totalSessions === 0) return 0;
    return Math.round((player.attendanceCount / player.totalSessions) * 100);
  },

  addTrainingSession: async (sessionData) => {
    try {
      set({ error: null });
      const newSession = await sessionsAPI.create({
        date: sessionData.date,
        title: sessionData.title,
        description: sessionData.description,
        playerIds: sessionData.playerIds,
      });
      const transformedSession = transformSession(newSession);
      set((state) => ({
        trainingSessions: [...state.trainingSessions, transformedSession],
      }));
      return transformedSession;
    } catch (error: any) {
      set({ error: error.message });
      console.error('Error adding training session:', error);
      throw error;
    }
  },

  updateTrainingSession: async (id, updates) => {
    try {
      set({ error: null });
      const updated = await sessionsAPI.update(id, {
        date: updates.date,
        title: updates.title,
        description: updates.description,
        playerIds: updates.playerIds,
      });
      set((state) => ({
        trainingSessions: state.trainingSessions.map((s) =>
          s.id === id ? transformSession(updated) : s
        ),
      }));
    } catch (error: any) {
      set({ error: error.message });
      console.error('Error updating training session:', error);
      throw error;
    }
  },

  deleteTrainingSession: async (id) => {
    try {
      set({ error: null });
      await sessionsAPI.delete(id);
      set((state) => ({
        trainingSessions: state.trainingSessions.filter((s) => s.id !== id),
        attendanceRecords: state.attendanceRecords.filter(
          (r) => !r.id.startsWith(id)
        ),
      }));
    } catch (error: any) {
      set({ error: error.message });
      console.error('Error deleting training session:', error);
      throw error;
    }
  },

  addTacticalPlan: async (planData) => {
    try {
      set({ error: null });
      const newPlan = await tacticsAPI.create({
        name: planData.name,
        description: planData.description,
        playerPositions: planData.playerPositions,
        arrows: planData.arrows,
      });
      set((state) => ({
        tacticalPlans: [...state.tacticalPlans, transformTactics(newPlan)],
      }));
    } catch (error: any) {
      set({ error: error.message });
      console.error('Error adding tactical plan:', error);
      throw error;
    }
  },

  updateTacticalPlan: async (id, updates) => {
    try {
      set({ error: null });
      const updated = await tacticsAPI.update(id, {
        name: updates.name,
        description: updates.description,
        playerPositions: updates.playerPositions,
        arrows: updates.arrows,
      });
      set((state) => ({
        tacticalPlans: state.tacticalPlans.map((p) =>
          p.id === id ? transformTactics(updated) : p
        ),
      }));
    } catch (error: any) {
      set({ error: error.message });
      console.error('Error updating tactical plan:', error);
      throw error;
    }
  },

  deleteTacticalPlan: async (id) => {
    try {
      set({ error: null });
      await tacticsAPI.delete(id);
      set((state) => ({
        tacticalPlans: state.tacticalPlans.filter((p) => p.id !== id),
      }));
    } catch (error: any) {
      set({ error: error.message });
      console.error('Error deleting tactical plan:', error);
      throw error;
    }
  },
}));