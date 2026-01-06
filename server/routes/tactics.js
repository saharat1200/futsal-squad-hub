import express from 'express';
import supabase from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';
import { validateTactics, validateTacticsUpdate } from '../validators/tacticsValidator.js';
import { validateRequest } from '../middleware/validation.js';

const router = express.Router();

// GET all tactical plans
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('tactical_plans')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    const plans = (data || []).map(plan => ({
      ...plan,
      playerPositions: plan.player_positions || [],
      arrows: plan.arrows || []
    }));
    res.json(plans);
  } catch (error) {
    console.error('Error fetching tactical plans:', error);
    res.status(500).json({ error: 'Failed to fetch tactical plans' });
  }
});

// GET tactical plan by ID
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('tactical_plans')
      .select('*')
      .eq('id', req.params.id)
      .single();
    if (error) throw error;
    const plan = {
      ...data,
      playerPositions: data.player_positions || [],
      arrows: data.arrows || []
    };
    res.json(plan);
  } catch (error) {
    console.error('Error fetching tactical plan:', error);
    res.status(500).json({ error: 'Failed to fetch tactical plan' });
  }
});

// CREATE tactical plan
router.post('/', validateRequest(validateTactics), async (req, res) => {
  try {
    const { name, description, playerPositions, arrows } = req.body;
    const id = uuidv4();
    const { data, error } = await supabase
      .from('tactical_plans')
      .insert({
        id,
        name,
        description: description || null,
        player_positions: playerPositions || [],
        arrows: arrows || [],
      })
      .select('*')
      .single();
    if (error) throw error;
    const plan = {
      ...data,
      playerPositions: data.player_positions || [],
      arrows: data.arrows || []
    };
    res.status(201).json(plan);
  } catch (error) {
    console.error('Error creating tactical plan:', error);
    res.status(500).json({ error: 'Failed to create tactical plan' });
  }
});

// UPDATE tactical plan
router.put('/:id', validateRequest(validateTacticsUpdate), async (req, res) => {
  try {
    const { name, description, playerPositions, arrows } = req.body;
    const { data, error } = await supabase
      .from('tactical_plans')
      .update({
        name,
        description: description || null,
        player_positions: playerPositions || [],
        arrows: arrows || [],
      })
      .eq('id', req.params.id)
      .select('*')
      .single();
    if (error) throw error;
    const plan = {
      ...data,
      playerPositions: data.player_positions || [],
      arrows: data.arrows || []
    };
    res.json(plan);
  } catch (error) {
    console.error('Error updating tactical plan:', error);
    res.status(500).json({ error: 'Failed to update tactical plan' });
  }
});

// DELETE tactical plan
router.delete('/:id', async (req, res) => {
  try {
    const { error } = await supabase
      .from('tactical_plans')
      .delete()
      .eq('id', req.params.id);
    if (error) throw error;
    res.json({ message: 'Tactical plan deleted successfully' });
  } catch (error) {
    console.error('Error deleting tactical plan:', error);
    res.status(500).json({ error: 'Failed to delete tactical plan' });
  }
});

export default router;
