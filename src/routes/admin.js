
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Matches
router.get('/admin/matches', adminController.getAllMatchesAdmin);
router.post('/admin/matches', adminController.addMatch);
router.put('/admin/matches/:id/status', adminController.changeMatchStatus);
router.put('/admin/matches/:id/end', adminController.endMatch);

// Teams
router.post('/admin/teams', adminController.addTeam);

// Players
router.post('/admin/players', adminController.addPlayer);

// Goals
router.post('/admin/goals', adminController.addGoal);
router.put('/admin/goals/:goal_id', adminController.updateGoal);
router.delete('/admin/goals/:goal_id', adminController.deleteGoal);

// Cards
router.post('/admin/cards', adminController.addCard);
router.put('/admin/cards/:card_id', adminController.updateCard);
router.delete('/admin/cards/:card_id', adminController.deleteCard);

// Match Players
router.get('/admin/match-players/:match_id', adminController.getPlayersByMatch);
router.post('/admin/match-players', adminController.addPlayerToMatch);
router.delete('/admin/match-players/:match_player_id', adminController.removePlayerFromMatch);

module.exports = router;
