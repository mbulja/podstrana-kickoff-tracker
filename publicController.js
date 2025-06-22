const express = require('express');
const router = express.Router();
const publicController = require('../controllers/publicController');
const newsController = require('../controllers/newsController');

router.get('/matches', publicController.getMatches);
router.get('/matches/:id', publicController.getMatchDetails);
router.get('/matches-by-tournament', publicController.getMatchesByTournament);
router.get('/players/:team_id', publicController.getPlayersByTeam);
router.get('/matches/:id/full-details', publicController.getMatchFullDetails);
router.get('/top-scorers/category/:category_id', publicController.getTopScorersByCategory);
router.get('/teams/:team_id/played-matches', publicController.getPlayedMatchesForTeam);
router.get('/teams/:team_id/next-match', publicController.getNextMatchForTeam);
router.get('/teams/:team_id/statistics', publicController.getTeamStatistics);
router.get('/teams', publicController.getTeams);
router.get('/players/search', publicController.searchPlayers);
router.get('/goals', publicController.getGoalsByMatch);
router.get('/top-scorers', publicController.getTopScorers);
router.get('/cards', publicController.getCardsByMatch);
router.get('/sponsors', publicController.getSponsors);
router.get('/news', newsController.getAllNews);
router.get('/categories', publicController.getCategories);
router.get('/bracket/:categoryId', publicController.getBracket);
router.get('/matches/category/:category_id', publicController.getMatchesByCategory);

// Add missing route that frontend expects
router.get('/match/:id', publicController.getMatchDetails);

// Add this getBracket function at the end of the file
exports.getBracket = async (req, res) => {
  const categoryId = req.params.categoryId;
  try {
    const query = 'SELECT * FROM simple_brackets WHERE category_id = $1 LIMIT 1';
    const result = await pool.query(query, [categoryId]);
    
    if (result.rows.length === 0) {
      return res.json({ bracket_data: [] });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching bracket:', err);
    res.status(500).json({ error: 'Failed to fetch bracket' });
  }
};

module.exports = router;
