
const express = require('express');
const router = express.Router();
const publicController = require('../controllers/publicController');

// Teams
router.get('/public/teams', publicController.getTeams);
router.get('/public/teams/:team_id/statistics', publicController.getTeamStatistics);
router.get('/public/teams/:team_id/matches', publicController.getPlayedMatchesForTeam);
router.get('/public/teams/:team_id/next-match', publicController.getNextMatchForTeam);

// Players
router.get('/public/players/:team_id', publicController.getPlayersByTeam);
router.get('/public/searchPlayers', publicController.searchPlayers);

// Matches
router.get('/public/matches', publicController.getMatches);
router.get('/public/match/:id', publicController.getMatchDetails);
router.get('/public/match/:id/details', publicController.getMatchDetailsWithStats);
router.get('/public/matches/tournament', publicController.getMatchesByTournament);

// Goals
router.get('/public/goals', publicController.getGoalsByMatch);
router.get('/public/top-scorers', publicController.getTopScorers);
router.get('/public/top-scorers/:category_id', publicController.getTopScorersByCategory);

// Cards
router.get('/public/cards', publicController.getCardsByMatch);

module.exports = router;
