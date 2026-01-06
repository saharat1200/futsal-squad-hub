import express from 'express';
import supabase from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';
import { validateSession, validateSessionUpdate } from '../validators/sessionValidator.js';
import { validateRequest } from '../middleware/validation.js';

const router = express.Router();

// GET all training sessions
router.get('/', async (req, res) => {
  try {
    const { data: rows, error } = await supabase
      .from('training_sessions')
      .select('*')
      .order('date', { ascending: false });
    if (error) throw error;
    const sessionsWithPlayers = await Promise.all(
      (rows || []).map(async (session) => {
        const { data: attendance } = await supabase
          .from('attendance_records')
          .select('player_id', { distinct: true })
          .eq('session_id', session.id);
        return {
          ...session,
          playerIds: (attendance || []).map(a => a.player_id)
        };
      })
    );
    res.json(sessionsWithPlayers);
  } catch (error) {
    console.error('Error fetching training sessions:', error);
    res.status(500).json({ error: 'Failed to fetch training sessions' });
  }
});

// GET session by ID
router.get('/:id', async (req, res) => {
  try {
    const { data: row, error } = await supabase
      .from('training_sessions')
      .select('*')
      .eq('id', req.params.id)
      .single();
    if (error) throw error;
    const { data: attendance } = await supabase
      .from('attendance_records')
      .select('player_id', { distinct: true })
      .eq('session_id', req.params.id);
    res.json({
      ...row,
      playerIds: (attendance || []).map(a => a.player_id)
    });
  } catch (error) {
    console.error('Error fetching session:', error);
    res.status(500).json({ error: 'Failed to fetch session' });
  }
});

// CREATE training session
router.post('/', validateRequest(validateSession), async (req, res) => {
  try {
    const { date, title, description, playerIds } = req.body;
    const id = uuidv4();
    const { data, error } = await supabase
      .from('training_sessions')
      .insert({ id, date, title, description: description || null })
      .select('*')
      .single();
    if (error) throw error;
    res.status(201).json({
      ...data,
      playerIds: playerIds || []
    });
  } catch (error) {
    console.error('Error creating training session:', error);
    res.status(500).json({ error: 'Failed to create training session' });
  }
});

// UPDATE training session
router.put('/:id', validateRequest(validateSessionUpdate), async (req, res) => {
  try {
    const { date, title, description, playerIds } = req.body;
    const { data, error } = await supabase
      .from('training_sessions')
      .update({ date, title, description: description || null })
      .eq('id', req.params.id)
      .select('*')
      .single();
    if (error) throw error;
    res.json({
      ...data,
      playerIds: playerIds || []
    });
  } catch (error) {
    console.error('Error updating training session:', error);
    res.status(500).json({ error: 'Failed to update training session' });
  }
});

// DELETE training session
router.delete('/:id', async (req, res) => {
  try {
    const { error } = await supabase
      .from('training_sessions')
      .delete()
      .eq('id', req.params.id);
    if (error) throw error;
    res.json({ message: 'Training session deleted successfully' });
  } catch (error) {
    console.error('Error deleting training session:', error);
    res.status(500).json({ error: 'Failed to delete training session' });
  }
});

export default router;