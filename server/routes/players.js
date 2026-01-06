import express from 'express';
import supabase from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';
import { validatePlayer, validatePlayerUpdate } from '../validators/playerValidator.js';
import { validateRequest } from '../middleware/validation.js';

const router = express.Router();

// GET all players
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('players')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    console.error('Error fetching players:', error);
    res.status(500).json({ error: 'Failed to fetch players' });
  }
});

// GET player by ID
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('players')
      .select('*')
      .eq('id', req.params.id)
      .single();
    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error fetching player:', error);
    res.status(500).json({ error: 'Failed to fetch player' });
  }
});

// CREATE player
router.post('/', validateRequest(validatePlayer), async (req, res) => {
  try {
    const { name, nickname, year, position, jerseyNumber, photoUrl } = req.body;
    const id = uuidv4();
    const { data, error } = await supabase
      .from('players')
      .insert({
        id,
        name,
        nickname: nickname || null,
        year,
        position,
        jersey_number: jerseyNumber || null,
        photo_url: photoUrl || null,
        attendance_count: 0,
        total_sessions: 0,
      })
      .select()
      .single();
    if (error) throw error;
    res.status(201).json(data);
  } catch (error) {
    console.error('Error creating player:', error);
    res.status(500).json({ error: 'Failed to create player', details: error.message });
  }
});

// UPDATE player
router.put('/:id', validateRequest(validatePlayerUpdate), async (req, res) => {
  try {
    const { name, nickname, year, position, jerseyNumber, photoUrl } = req.body;
    const { data, error } = await supabase
      .from('players')
      .update({
        name,
        nickname: nickname || null,
        year,
        position,
        jersey_number: jerseyNumber || null,
        photo_url: photoUrl || null,
      })
      .eq('id', req.params.id)
      .select()
      .single();
    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error updating player:', error);
    res.status(500).json({ error: 'Failed to update player', details: error.message });
  }
});

// DELETE player
router.delete('/:id', async (req, res) => {
  try {
    const { error } = await supabase
      .from('players')
      .delete()
      .eq('id', req.params.id);
    if (error) throw error;
    res.json({ message: 'Player deleted successfully' });
  } catch (error) {
    console.error('Error deleting player:', error);
    res.status(500).json({ error: 'Failed to delete player' });
  }
});

export default router;
