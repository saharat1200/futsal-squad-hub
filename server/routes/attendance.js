import express from 'express';
import supabase from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';
import { validateAttendance } from '../validators/attendanceValidator.js';
import { validateRequest } from '../middleware/validation.js';

const router = express.Router();

// GET all attendance records
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('attendance_records')
      .select('id, session_id, player_id, date, present')
      .order('date', { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    console.error('Error fetching attendance records:', error);
    res.status(500).json({ error: 'Failed to fetch attendance records' });
  }
});

// GET attendance by session ID
router.get('/session/:sessionId', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('attendance_records')
      .select('id, session_id, player_id, date, present')
      .eq('session_id', req.params.sessionId);
    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.status(500).json({ error: 'Failed to fetch attendance' });
  }
});

// GET attendance by player ID
router.get('/player/:playerId', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('attendance_records')
      .select('id, session_id, player_id, date, present')
      .eq('player_id', req.params.playerId)
      .order('date', { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    console.error('Error fetching player attendance:', error);
    res.status(500).json({ error: 'Failed to fetch player attendance' });
  }
});

// CREATE or UPDATE attendance
router.post('/', validateRequest(validateAttendance), async (req, res) => {
  try {
    const { sessionId, playerId, date, present } = req.body;
    const { data: existing, error: existError } = await supabase
      .from('attendance_records')
      .select('id')
      .eq('session_id', sessionId)
      .eq('player_id', playerId);
    if (existError) throw existError;
    if (existing && existing.length > 0) {
      const { data, error } = await supabase
        .from('attendance_records')
        .update({ present, date })
        .eq('id', existing[0].id)
        .select('id, session_id, player_id, date, present')
        .single();
      if (error) throw error;
      res.json(data);
    } else {
      const id = uuidv4();
      const { data, error } = await supabase
        .from('attendance_records')
        .insert({ id, session_id: sessionId, player_id: playerId, date, present })
        .select('id, session_id, player_id, date, present')
        .single();
      if (error) throw error;
      res.status(201).json(data);
    }
    await updatePlayerAttendanceCount(playerId);
  } catch (error) {
    console.error('Error saving attendance:', error);
    res.status(500).json({ error: 'Failed to save attendance' });
  }
});

// Helper function to update player attendance count
async function updatePlayerAttendanceCount(playerId) {
  try {
    const { data, error } = await supabase
      .from('attendance_records')
      .select('present')
      .eq('player_id', playerId);
    if (error) throw error;
    const totalSessions = (data || []).length;
    const attendanceCount = (data || []).filter(r => r.present).length;
    await supabase
      .from('players')
      .update({ attendance_count: attendanceCount, total_sessions: totalSessions })
      .eq('id', playerId);
  } catch (error) {
    console.error('Error updating player attendance count:', error.message);
  }
}

export default router;
