// Add these imports at the top of your adminController.js file
const News = require('../models/newsModel');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db'); // Assuming you have a database connection
const Category = require('../models/categoryModel');
const Round = require('../models/roundModel');
const Sponsor = require('../models/sponsorModel');
const Tournament = require('../models/tournamentModel');
const Admin = require('../models/adminModel');
const Match = require('../models/matchModel');
const Team = require('../models/teamModel');
const Player = require('../models/playerModel');
const Goal = require('../models/goalModel');
const Card = require('../models/cardModel');
const MatchPlayer = require('../models/matchPlayerModel');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only images are allowed!'), false);
    }
  }
});

// Get all news for admin
exports.getNews = async (req, res) => {
  try {
    const news = await News.getAllNews();
    res.json(news);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Greška pri dohvaćanju vijesti.' });
  }
};

// Add news - Fixed to pass parameters correctly
exports.addNews = async (req, res) => {
  try {
    const { title, content, description, author, image } = req.body;
    
    console.log('=== ADMIN CONTROLLER - RECEIVED DATA ===');
    console.log('Title:', title);
    console.log('Content:', content);
    console.log('Description:', description);
    console.log('Author:', author);
    console.log('Image:', image);
    console.log('=== END RECEIVED DATA ===');
    
    if (!title || !content || !author) {
      return res.status(400).json({ error: 'Naslov, sadržaj i autor su obavezni.' });
    }

    // Pass parameters individually to match the model function
    const newNews = await News.addNews(title, content, description || '', image || '', author);
    
    console.log('=== NEWS CREATED ===');
    console.log('New news:', newNews);
    console.log('=== END NEWS CREATED ===');
    
    res.status(201).json({ message: 'Vijest uspješno dodana.', news: newNews });
  } catch (err) {
    console.error('Error in addNews:', err);
    res.status(500).json({ error: 'Greška pri dodavanju vijesti.' });
  }
};

// Delete news
exports.deleteNews = async (req, res) => {
  const newsId = req.params.id;

  try {
    const deletedNews = await News.deleteNews(newsId);
    if (!deletedNews) {
      return res.status(404).json({ error: 'Vijest nije pronađena.' });
    }
    res.json({ message: 'Vijest obrisana.', news: deletedNews });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Greška pri brisanju vijesti.' });
  }
};

// Upload endpoint
exports.uploadImage = async (req, res) => {
  try {
    const folder = req.body.folder || 'general';
    const originalPath = req.file.path;
    const filename = req.file.filename;
    
    // Create the target folder
    const targetDir = path.join(__dirname, '../public', folder);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    
    // Move file to correct folder
    const targetPath = path.join(targetDir, filename);
    fs.renameSync(originalPath, targetPath);
    
    const imagePath = `/public/${folder}/${filename}`;
    
    res.json({ 
      message: 'Image uploaded successfully',
      imagePath: imagePath 
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
};

// Export the upload middleware
exports.uploadMiddleware = upload.single('image');

// Get all categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.getAllCategories();
    res.json(categories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Greška pri dohvaćanju kategorija.' });
  }
};

// Add a new category
exports.addCategory = async (req, res) => {
  try {
    const { name } = req.body;
    const newCategory = await Category.addCategory(name);
    res.status(201).json({ message: 'Kategorija uspješno dodana.', category: newCategory });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Greška pri dodavanju kategorije.' });
  }
};

// Update an existing category
exports.updateCategory = async (req, res) => {
  const categoryId = req.params.id;
  try {
    const { name } = req.body;
    const updatedCategory = await Category.updateCategory(categoryId, name);
    if (!updatedCategory) {
      return res.status(404).json({ error: 'Kategorija nije pronađena.' });
    }
    res.json({ message: 'Kategorija uspješno ažurirana.', category: updatedCategory });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Greška pri ažuriranju kategorije.' });
  }
};

// Delete a category
exports.deleteCategory = async (req, res) => {
  const categoryId = req.params.id;
  try {
    const deletedCategory = await Category.deleteCategory(categoryId);
    if (!deletedCategory) {
      return res.status(404).json({ error: 'Kategorija nije pronađena.' });
    }
    res.json({ message: 'Kategorija obrisana.', category: deletedCategory });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Greška pri brisanju kategorije.' });
  }
};

// Get all rounds
exports.getRounds = async (req, res) => {
  try {
    const rounds = await Round.getAllRounds();
    res.json(rounds);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Greška pri dohvaćanju kola.' });
  }
};

// Add a new round
exports.addRound = async (req, res) => {
  try {
    const { name } = req.body;
    const newRound = await Round.addRound(name);
    res.status(201).json({ message: 'Kolo uspješno dodano.', round: newRound });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Greška pri dodavanju kola.' });
  }
};

// Update an existing round
exports.updateRound = async (req, res) => {
  const roundId = req.params.id;
  try {
    const { name } = req.body;
    const updatedRound = await Round.updateRound(roundId, name);
    if (!updatedRound) {
      return res.status(404).json({ error: 'Kolo nije pronađeno.' });
    }
    res.json({ message: 'Kolo uspješno ažurirano.', round: updatedRound });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Greška pri ažuriranju kola.' });
  }
};

// Delete a round
exports.deleteRound = async (req, res) => {
  const roundId = req.params.id;
  try {
    const deletedRound = await Round.deleteRound(roundId);
    if (!deletedRound) {
      return res.status(404).json({ error: 'Kolo nije pronađeno.' });
    }
    res.json({ message: 'Kolo obrisano.', round: deletedRound });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Greška pri brisanju kola.' });
  }
};

const Sponsor = require('../models/sponsorModel');

// Get all sponsors
exports.getSponsors = async (req, res) => {
    try {
        const sponsors = await Sponsor.getAllSponsors();
        res.json(sponsors);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Greška pri dohvaćanju sponzora.' });
    }
};

// Add a new sponsor
exports.addSponsor = async (req, res) => {
    try {
        const { name, image } = req.body;
        const newSponsor = await Sponsor.addSponsor(name, image);
        res.status(201).json({ message: 'Sponzor uspješno dodan.', sponsor: newSponsor });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Greška pri dodavanju sponzora.' });
    }
};

// Update an existing sponsor
exports.updateSponsor = async (req, res) => {
    const sponsorId = req.params.id;
    try {
        const { name, image } = req.body;
        const updatedSponsor = await Sponsor.updateSponsor(sponsorId, name, image);
        if (!updatedSponsor) {
            return res.status(404).json({ error: 'Sponzor nije pronađen.' });
        }
        res.json({ message: 'Sponzor uspješno ažuriran.', sponsor: updatedSponsor });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Greška pri ažuriranju sponzora.' });
    }
};

// Delete a sponsor
exports.deleteSponsor = async (req, res) => {
    const sponsorId = req.params.id;
    try {
        const deletedSponsor = await Sponsor.deleteSponsor(sponsorId);
        if (!deletedSponsor) {
            return res.status(404).json({ error: 'Sponzor nije pronađen.' });
        }
        res.json({ message: 'Sponzor obrisan.', sponsor: deletedSponsor });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Greška pri brisanju sponzora.' });
    }
};

const Tournament = require('../models/tournamentModel');

// Get all tournaments
exports.getTournaments = async (req, res) => {
    try {
        const tournaments = await Tournament.getAllTournaments();
        res.json(tournaments);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Greška pri dohvaćanju turnira.' });
    }
};

// Add a new tournament
exports.addTournament = async (req, res) => {
    try {
        const { name, year, category_id } = req.body;
        const newTournament = await Tournament.addTournament(name, year, category_id);
        res.status(201).json({ message: 'Turnir uspješno dodan.', tournament: newTournament });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Greška pri dodavanju turnira.' });
    }
};

// Update an existing tournament
exports.updateTournament = async (req, res) => {
    const tournamentId = req.params.id;
    try {
        const { name, year, category_id } = req.body;
        const updatedTournament = await Tournament.updateTournament(tournamentId, name, year, category_id);
        if (!updatedTournament) {
            return res.status(404).json({ error: 'Turnir nije pronađen.' });
        }
        res.json({ message: 'Turnir uspješno ažuriran.', tournament: updatedTournament });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Greška pri ažuriranju turnira.' });
    }
};

// Delete a tournament
exports.deleteTournament = async (req, res) => {
    const tournamentId = req.params.id;
    try {
        const deletedTournament = await Tournament.deleteTournament(tournamentId);
        if (!deletedTournament) {
            return res.status(404).json({ error: 'Turnir nije pronađen.' });
        }
        res.json({ message: 'Turnir obrisan.', tournament: deletedTournament });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Greška pri brisanju turnira.' });
    }
};

const Admin = require('../models/adminModel');

exports.adminLogin = async (req, res) => {
    try {
        const { username, password } = req.body;
        const admin = await Admin.findByUsername(username);

        if (!admin) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isPasswordValid = await Admin.validatePassword(password, admin.password);

        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = Admin.generateAuthToken(admin.id);

        res.json({ token });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Login failed' });
    }
};

const Match = require('../models/matchModel');

exports.getAllMatchesAdmin = async (req, res) => {
    try {
        const matches = await Match.getAllMatchesAdmin();
        res.json(matches);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch matches' });
    }
};

exports.addMatch = async (req, res) => {
    try {
        const { team1_id, team2_id, category_id, tournament_year, round_id, match_date, match_time } = req.body;
        const newMatch = await Match.addMatch(team1_id, team2_id, category_id, tournament_year, round_id, match_date, match_time);
        res.status(201).json({ message: 'Match added successfully', match: newMatch });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add match' });
    }
};

exports.changeMatchStatus = async (req, res) => {
    const matchId = req.params.id;
    const { status } = req.body;

    try {
        const updatedMatch = await Match.updateMatchStatus(matchId, status);
        if (!updatedMatch) {
            return res.status(404).json({ error: 'Match not found' });
        }
        res.json({ message: 'Match status updated successfully', match: updatedMatch });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update match status' });
    }
};

exports.updateMatchCurrentMinute = async (req, res) => {
    const matchId = req.params.id;
    const { current_minute } = req.body;

    try {
        const updatedMatch = await Match.updateMatchCurrentMinute(matchId, current_minute);
        if (!updatedMatch) {
            return res.status(404).json({ error: 'Match not found' });
        }
        res.json({ message: 'Match current minute updated successfully', match: updatedMatch });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update match current minute' });
    }
};

exports.endMatch = async (req, res) => {
    const matchId = req.params.id;

    try {
        const updatedMatch = await Match.endMatch(matchId);
        if (!updatedMatch) {
            return res.status(404).json({ error: 'Match not found' });
        }
        res.json({ message: 'Match ended successfully', match: updatedMatch });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to end match' });
    }
};

// Replace the existing deleteTeam function with this updated version
exports.deleteTeam = async (req, res) => {
  const teamId = req.params.id;

  try {
    // Start a transaction to ensure all deletions happen together
    await db.query('BEGIN');

    // Delete related data in the correct order to avoid foreign key constraints
    
    // 1. Delete goals by players from this team
    await db.query(`
      DELETE FROM goals 
      WHERE player_id IN (
        SELECT p.player_id 
        FROM players p 
        JOIN player_teams pt ON p.player_id = pt.player_id 
        WHERE pt.team_id = $1
      )
    `, [teamId]);

    // 2. Delete cards for players from this team
    await db.query(`
      DELETE FROM cards 
      WHERE player_id IN (
        SELECT p.player_id 
        FROM players p 
        JOIN player_teams pt ON p.player_id = pt.player_id 
        WHERE pt.team_id = $1
      )
    `, [teamId]);

    // 3. Delete match_players entries for this team's players
    await db.query(`
      DELETE FROM match_players 
      WHERE player_id IN (
        SELECT p.player_id 
        FROM players p 
        JOIN player_teams pt ON p.player_id = pt.player_id 
        WHERE pt.team_id = $1
      )
    `, [teamId]);

    // 4. Delete player_teams relationships
    await db.query('DELETE FROM player_teams WHERE team_id = $1', [teamId]);

    // 5. Delete players that belonged to this team
    await db.query(`
      DELETE FROM players 
      WHERE player_id IN (
        SELECT player_id FROM player_teams WHERE team_id = $1
      )
    `, [teamId]);

    // 6. Delete match_teams relationships
    await db.query('DELETE FROM match_teams WHERE team_id = $1', [teamId]);

    // 7. Delete matches where this team was involved
    await db.query(`
      DELETE FROM matches 
      WHERE team1_id = $1 OR team2_id = $1
    `, [teamId]);

    // 8. Finally, delete the team itself
    const result = await db.query(
      'DELETE FROM teams WHERE team_id = $1 RETURNING *',
      [teamId]
    );

    if (result.rows.length === 0) {
      await db.query('ROLLBACK');
      return res.status(404).json({ error: 'Tim nije pronađen.' });
    }

    // Commit the transaction
    await db.query('COMMIT');

    res.json({ message: 'Tim obrisan.', team: result.rows[0] });
  } catch (err) {
    // Rollback the transaction in case of error
    await db.query('ROLLBACK');
    console.error('Error deleting team:', err);
    res.status(500).json({ error: 'Greška pri brisanju tima.' });
  }
};

exports.addTeam = async (req, res) => {
    try {
        const { name, category_id, logo } = req.body;
        const newTeam = await Team.addTeam(name, category_id, logo);
        res.status(201).json({ message: 'Team added successfully', team: newTeam });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add team' });
    }
};

exports.updateTeam = async (req, res) => {
    const teamId = req.params.id;
    try {
        const { name, category_id, logo } = req.body;
        const updatedTeam = await Team.updateTeam(teamId, name, category_id, logo);
        if (!updatedTeam) {
            return res.status(404).json({ error: 'Team not found' });
        }
        res.json({ message: 'Team updated successfully', team: updatedTeam });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update team' });
    }
};

const Player = require('../models/playerModel');

exports.addPlayer = async (req, res) => {
    try {
        const { team_id, name, position, number, image } = req.body;
        const newPlayer = await Player.addPlayer(team_id, name, position, number, image);
        res.status(201).json({ message: 'Player added successfully', player: newPlayer });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add player' });
    }
};

exports.updatePlayer = async (req, res) => {
    const playerId = req.params.id;
    try {
        const { team_id, name, position, number, image } = req.body;
        const updatedPlayer = await Player.updatePlayer(playerId, team_id, name, position, number, image);
        if (!updatedPlayer) {
            return res.status(404).json({ error: 'Player not found' });
        }
        res.json({ message: 'Player updated successfully', player: updatedPlayer });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update player' });
    }
};

exports.deletePlayer = async (req, res) => {
    const playerId = req.params.id;
    try {
        const deletedPlayer = await Player.deletePlayer(playerId);
        if (!deletedPlayer) {
            return res.status(404).json({ error: 'Player not found' });
        }
        res.json({ message: 'Player deleted successfully', player: deletedPlayer });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete player' });
    }
};

const Goal = require('../models/goalModel');

exports.getGoals = async (req, res) => {
    const matchId = req.query.match_id;
    try {
        const goals = await Goal.getGoalsByMatch(matchId);
        res.json(goals);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch goals' });
    }
};

exports.addGoal = async (req, res) => {
    try {
        const { match_id, player_id, minute } = req.body;
        const newGoal = await Goal.addGoal(match_id, player_id, minute);
        res.status(201).json({ message: 'Goal added successfully', goal: newGoal });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add goal' });
    }
};

exports.updateGoal = async (req, res) => {
    const goalId = req.params.goal_id;
    try {
        const { match_id, player_id, minute } = req.body;
        const updatedGoal = await Goal.updateGoal(goalId, match_id, player_id, minute);
        if (!updatedGoal) {
            return res.status(404).json({ error: 'Goal not found' });
        }
        res.json({ message: 'Goal updated successfully', goal: updatedGoal });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update goal' });
    }
};

exports.deleteGoal = async (req, res) => {
    const goalId = req.params.goal_id;
    try {
        const deletedGoal = await Goal.deleteGoal(goalId);
        if (!deletedGoal) {
            return res.status(404).json({ error: 'Goal not found' });
        }
        res.json({ message: 'Goal deleted successfully', goal: deletedGoal });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete goal' });
    }
};

const Card = require('../models/cardModel');

exports.addCard = async (req, res) => {
    try {
        const { match_id, player_id, type, minute } = req.body;
        const newCard = await Card.addCard(match_id, player_id, type, minute);
        res.status(201).json({ message: 'Card added successfully', card: newCard });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add card' });
    }
};

exports.updateCard = async (req, res) => {
    const cardId = req.params.card_id;
    try {
        const { match_id, player_id, type, minute } = req.body;
        const updatedCard = await Card.updateCard(cardId, match_id, player_id, type, minute);
        if (!updatedCard) {
            return res.status(404).json({ error: 'Card not found' });
        }
        res.json({ message: 'Card updated successfully', card: updatedCard });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update card' });
    }
};

exports.deleteCard = async (req, res) => {
    const cardId = req.params.card_id;
    try {
        const deletedCard = await Card.deleteCard(cardId);
        if (!deletedCard) {
            return res.status(404).json({ error: 'Card not found' });
        }
        res.json({ message: 'Card deleted successfully', card: deletedCard });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete card' });
    }
};

const MatchPlayer = require('../models/matchPlayerModel');

exports.addPlayerToMatch = async (req, res) => {
    try {
        const { match_id, player_id, is_starter } = req.body;
        const newMatchPlayer = await MatchPlayer.addPlayerToMatch(match_id, player_id, is_starter);
        res.status(201).json({ message: 'Player added to match successfully', matchPlayer: newMatchPlayer });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add player to match' });
    }
};

exports.removePlayerFromMatch = async (req, res) => {
    const matchPlayerId = req.params.match_player_id;
    try {
        const deletedMatchPlayer = await MatchPlayer.removePlayerFromMatch(matchPlayerId);
        if (!deletedMatchPlayer) {
            return res.status(404).json({ error: 'Match player not found' });
        }
        res.json({ message: 'Player removed from match successfully', matchPlayer: deletedMatchPlayer });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to remove player from match' });
    }
};

exports.getPlayersByMatch = async (req, res) => {
    const matchId = req.params.match_id;
    try {
        const players = await MatchPlayer.getPlayersByMatch(matchId);
        res.json(players);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch players by match' });
    }
};

// Get bracket for a category
exports.getBracket = async (req, res) => {
  const categoryId = req.params.categoryId;
  try {
    const query = 'SELECT * FROM simple_brackets WHERE category_id = $1 ORDER BY created_at DESC LIMIT 1';
    const result = await db.query(query, [categoryId]);
    
    if (result.rows.length === 0) {
      return res.json({ bracket_data: [] });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching bracket:', err);
    res.status(500).json({ error: 'Failed to fetch bracket' });
  }
};

// Save entire bracket
exports.saveBracket = async (req, res) => {
  try {
    const { category_id, bracket_name, bracket_data } = req.body;
    
    // Check if bracket exists
    const existingQuery = 'SELECT bracket_id FROM simple_brackets WHERE category_id = $1';
    const existing = await db.query(existingQuery, [category_id]);
    
    if (existing.rows.length > 0) {
      // Update existing bracket
      const updateQuery = 'UPDATE simple_brackets SET bracket_name = $1, bracket_data = $2, updated_at = CURRENT_TIMESTAMP WHERE category_id = $3';
      await db.query(updateQuery, [bracket_name, JSON.stringify(bracket_data), category_id]);
    } else {
      // Create new bracket
      const insertQuery = 'INSERT INTO simple_brackets (category_id, bracket_name, bracket_data) VALUES ($1, $2, $3)';
      await db.query(insertQuery, [category_id, bracket_name, JSON.stringify(bracket_data)]);
    }
    
    res.json({ message: 'Bracket saved successfully' });
  } catch (err) {
    console.error('Error saving bracket:', err);
    res.status(500).json({ error: 'Failed to save bracket' });
  }
};

// Update single match in bracket
exports.updateBracketMatch = async (req, res) => {
  try {
    const { category_id, match_data } = req.body;
    
    // Get current bracket
    const getQuery = 'SELECT bracket_data FROM simple_brackets WHERE category_id = $1';
    const result = await db.query(getQuery, [category_id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Bracket not found' });
    }
    
    let bracketData = JSON.parse(result.rows[0].bracket_data);
    
    // Find and update the specific match
    const matchIndex = bracketData.findIndex(match => 
      match.position_1 === match_data.position_1 && 
      match.position_2 === match_data.position_2 && 
      match.round === match_data.round
    );
    
    if (matchIndex !== -1) {
      bracketData[matchIndex] = match_data;
    } else {
      // If match doesn't exist, add it
      bracketData.push(match_data);
    }
    
    // Update the bracket
    const updateQuery = 'UPDATE simple_brackets SET bracket_data = $1, updated_at = CURRENT_TIMESTAMP WHERE category_id = $2';
    await db.query(updateQuery, [JSON.stringify(bracketData), category_id]);
    
    res.json({ message: 'Match updated successfully' });
  } catch (err) {
    console.error('Error updating bracket match:', err);
    res.status(500).json({ error: 'Failed to update match' });
  }
};
