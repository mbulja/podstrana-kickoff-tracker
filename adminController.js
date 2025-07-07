const News = require('../models/newsModel');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db'); // Assuming you have a database connection
const pool = require('../db'); // Assuming you have a database connection
const Goal = require('../models/goalsModel'); // Add this missing import

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads2');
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

// Upload endpoint with enhanced debugging
exports.uploadImage = async (req, res) => {
  try {
    console.log('=== UPLOAD DEBUG START ===');
    console.log('Request body:', req.body);
    console.log('Request file:', req.file);
    
    const folder = req.body.folder || 'general';
    const originalPath = req.file.path;
    const filename = req.file.filename;
    
    console.log('Folder:', folder);
    console.log('Original path:', originalPath);
    console.log('Filename:', filename);
    console.log('__dirname:', __dirname);
    
    // Create the target folder in uploads2 instead of public
    const targetDir = path.join(__dirname, '../uploads2', folder);
    console.log('Target directory:', targetDir);
    
    if (!fs.existsSync(targetDir)) {
      console.log('Creating target directory...');
      fs.mkdirSync(targetDir, { recursive: true });
      console.log('Target directory created');
    } else {
      console.log('Target directory already exists');
    }
    
    // Move file to correct folder
    const targetPath = path.join(targetDir, filename);
    console.log('Target path:', targetPath);
    
    // Check if original file exists before moving
    if (!fs.existsSync(originalPath)) {
      console.error('Original file does not exist:', originalPath);
      return res.status(500).json({ error: 'Original file not found' });
    }
    
    console.log('Moving file from', originalPath, 'to', targetPath);
    fs.renameSync(originalPath, targetPath);
    
    // Verify the file was moved successfully
    if (fs.existsSync(targetPath)) {
      console.log('File moved successfully');
    } else {
      console.error('File was not moved successfully');
      return res.status(500).json({ error: 'File move failed' });
    }
    
    const imagePath = `/${folder}/${filename}`;
    console.log('Final image path:', imagePath);
    
    // List files in target directory for debugging
    const filesInDir = fs.readdirSync(targetDir);
    console.log('Files in target directory:', filesInDir);
    
    console.log('=== UPLOAD DEBUG END ===');
    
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
    const Category = require('../models/categoriesModel');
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
    const Category = require('../models/categoriesModel');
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
    const Category = require('../models/categoriesModel');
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
    const Category = require('../models/categoriesModel');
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
    const Round = require('../models/roundsModel');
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
    const Round = require('../models/roundsModel');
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
    const Round = require('../models/roundsModel');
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
    const Round = require('../models/roundsModel');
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

const Sponsor = require('../models/sponsorsModel');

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
        const { name, logo_url, tier } = req.body;
        console.log('Adding sponsor with data:', { name, logo_url, tier });
        
        if (!name) {
            return res.status(400).json({ error: 'Ime sponzora je obavezno.' });
        }

        const newSponsor = await Sponsor.insertSponsor(name, logo_url || null, tier || 'bronze');
        res.status(201).json({ message: 'Sponzor uspješno dodan.', sponsor: newSponsor });
    } catch (err) {
        console.error('Error adding sponsor:', err);
        res.status(500).json({ error: 'Greška pri dodavanju sponzora.' });
    }
};

// Update an existing sponsor
exports.updateSponsor = async (req, res) => {
    const sponsorId = req.params.id;
    try {
        const { name, logo_url, tier } = req.body;
        console.log('Updating sponsor with data:', { sponsorId, name, logo_url, tier });
        const updatedSponsor = await Sponsor.updateSponsor(sponsorId, name, logo_url || null, tier || 'bronze');
        if (!updatedSponsor) {
            return res.status(404).json({ error: 'Sponzor nije pronađen.' });
        }
        res.json({ message: 'Sponzor uspješno ažuriran.', sponsor: updatedSponsor });
    } catch (err) {
        console.error('Error updating sponsor:', err);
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
    console.log('req.body:', req.body);
    const { match_date, match_time, round_id, year, team1_id, team2_id, category_id, duration } = req.body;

    if (!match_date || !match_time || !round_id || !year || !team1_id || !team2_id || !category_id) {
        return res.status(400).json({ error: 'Sva polja su obavezna.' });
    }

    console.log('Duration extracted from req.body:', duration, 'type:', typeof duration);

    try {
        const newMatch = await Match.addMatch(team1_id, team2_id, category_id, year, round_id, match_date, match_time, duration);
        res.status(201).json({ message: 'Utakmica uspješno dodana.', match: newMatch });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Greška pri dodavanju utakmice.' });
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

const Team = require('../models/teamModel');

// Add a new team
exports.addTeam = async (req, res) => {
    try {
        const { team_name, category_id, year, team_photo } = req.body;
        
        console.log('=== ADMIN CONTROLLER - ADD TEAM DATA ===');
        console.log('Team name:', team_name);
        console.log('Category ID:', category_id);
        console.log('Year:', year);
        console.log('Team photo:', team_photo);
        console.log('=== END ADD TEAM DATA ===');
        
        if (!team_name || !category_id) {
            return res.status(400).json({ error: 'Ime tima i kategorija su obavezni.' });
        }

        const Team = require('../models/teamModel');
        const newTeam = await Team.insertTeam(team_name, category_id, year || new Date().getFullYear(), team_photo || null);
        
        console.log('=== TEAM CREATED ===');
        console.log('New team:', newTeam);
        console.log('=== END TEAM CREATED ===');
        
        res.status(201).json({ message: 'Tim uspješno dodan.', team: newTeam });
    } catch (err) {
        console.error('Error in addTeam:', err);
        res.status(500).json({ error: 'Greška pri dodavanju tima.' });
    }
};

// Update an existing team
exports.updateTeam = async (req, res) => {
    const teamId = req.params.id;
    try {
        const { team_name, category_id, year, team_photo } = req.body;
        
        console.log('=== ADMIN CONTROLLER - UPDATE TEAM DATA ===');
        console.log('Team ID:', teamId);
        console.log('Team name:', team_name);
        console.log('Category ID:', category_id);
        console.log('Year:', year);
        console.log('Team photo:', team_photo);
        console.log('=== END UPDATE TEAM DATA ===');
        
        if (!team_name || !category_id) {
            return res.status(400).json({ error: 'Ime tima i kategorija su obavezni.' });
        }

        const Team = require('../models/teamModel');
        const updatedTeam = await Team.updateTeam(teamId, team_name, category_id, year || new Date().getFullYear(), team_photo || null);
        if (!updatedTeam) {
            return res.status(404).json({ error: 'Tim nije pronađen.' });
        }
        res.json({ message: 'Tim uspješno ažuriran.', team: updatedTeam });
    } catch (err) {
        console.error('Error updating team:', err);
        res.status(500).json({ error: 'Greška pri ažuriranju tima.' });
    }
};

// Delete a team
exports.deleteTeam = async (req, res) => {
    const teamId = req.params.id;
    try {
        const Team = require('../models/teamModel');
        const deletedTeam = await Team.deleteTeam(teamId);
        if (!deletedTeam) {
            return res.status(404).json({ error: 'Tim nije pronađen.' });
        }
        res.json({ message: 'Tim uspješno obrisan.', team: deletedTeam });
    } catch (err) {
        console.error('Error deleting team:', err);
        res.status(500).json({ error: 'Greška pri brisanju tima.' });
    }
};

exports.getTeamsByCategory = async (req, res) => {
    const categoryId = req.query.category_id;
    try {
        const Team = require('../models/teamModel');
        const teams = await Team.getTeamsByCategory(categoryId);
        res.json(teams);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch teams by category' });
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
    const { match_id, player_id, minute, is_own_goal, team_id } = req.body;
    
    console.log('Adding goal with data:', { match_id, player_id, minute, is_own_goal, team_id });
    
    if (!match_id || minute === undefined) {
      return res.status(400).json({ error: 'match_id i minute su obavezni.' });
    }

    // For regular goals, player_id is required
    if (!is_own_goal && !player_id) {
      return res.status(400).json({ error: 'player_id je obavezan za regularne golove.' });
    }

    // For own goals, team_id is required
    if (is_own_goal && !team_id) {
      return res.status(400).json({ error: 'team_id je obavezan za autogolove.' });
    }

    // Call insertGoal with proper parameters for own goals
    const newGoal = await Goal.insertGoal(
      match_id, 
      is_own_goal ? null : player_id,  // player_id should be null for own goals
      minute,  // Changed from goal_minute to minute
      is_own_goal || false, 
      is_own_goal ? team_id : null     // team_id should be set for own goals
    );
    
    console.log('Goal inserted successfully:', newGoal);
    
    // Always update match scores after adding a goal
    const Matches = require('../models/matchesModel');
    await Matches.updateMatchScores(match_id);
    
    res.status(201).json({ message: 'Gol uspješno dodan.', goal: newGoal });
  } catch (err) {
    console.error('Error in addGoal:', err);
    res.status(500).json({ error: 'Failed to add goal' });
  }
};

exports.updateGoal = async (req, res) => {
  const goalId = req.params.goal_id;
  try {
    const { minute, is_own_goal, player_id, team_id } = req.body;
    const updatedGoal = await Goal.updateGoal(goalId, minute, is_own_goal || false, player_id, team_id);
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

exports.getCards = async (req, res) => {
    try {
        const cards = await Card.getAllCards();
        res.json(cards);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch cards' });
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

// Save entire bracket
exports.saveBracket = async (req, res) => {
  try {
    const { category_id, bracket_name, bracket_data } = req.body;
    
    // Check if bracket exists
    const existingQuery = 'SELECT bracket_id FROM simple_brackets WHERE category_id = $1';
    const existing = await pool.query(existingQuery, [category_id]);
    
    if (existing.rows.length > 0) {
      // Update existing bracket
      const updateQuery = 'UPDATE simple_brackets SET bracket_name = $1, bracket_data = $2 WHERE category_id = $3';
      await pool.query(updateQuery, [bracket_name, JSON.stringify(bracket_data), category_id]);
    } else {
      // Create new bracket
      const insertQuery = 'INSERT INTO simple_brackets (category_id, bracket_name, bracket_data) VALUES ($1, $2, $3)';
      await pool.query(insertQuery, [category_id, bracket_name, JSON.stringify(bracket_data)]);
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
    const result = await pool.query(getQuery, [category_id]);
    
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
    const updateQuery = 'UPDATE simple_brackets SET bracket_data = $1 WHERE category_id = $2';
    await pool.query(updateQuery, [JSON.stringify(bracketData), category_id]);
    
    res.json({ message: 'Match updated successfully' });
  } catch (err) {
    console.error('Error updating bracket match:', err);
    res.status(500).json({ error: 'Failed to update match' });
  }
};

// Add this function before the existing exports
exports.verifyToken = async (req, res) => {
  try {
    // If we reach here, the authenticateAdmin middleware has already verified the token
    // We can get admin info from the decoded token in req.admin (if the middleware sets it)
    
    // For now, return a simple valid response
    // You may want to fetch actual admin details from database using req.admin.id
    res.json({ 
      valid: true, 
      admin: { 
        admin_id: req.admin?.id || 1, 
        username: req.admin?.username || 'admin' 
      } 
    });
  } catch (err) {
    console.error('Token verification error:', err);
    res.status(401).json({ valid: false, error: 'Invalid token' });
  }
};

// Add penalty scores to match
exports.addPenaltyScores = async (req, res) => {
  const matchId = req.params.id;
  const { penalty_home, penalty_away } = req.body;

  // Validate that penalty scores are provided and are numbers
  if (penalty_home === undefined || penalty_away === undefined) {
    return res.status(400).json({ error: 'penalty_home and penalty_away are required' });
  }

  if (isNaN(penalty_home) || isNaN(penalty_away)) {
    return res.status(400).json({ error: 'Penalty scores must be numbers' });
  }

  try {
    const Matches = require('../models/matchesModel');
    const updatedMatch = await Matches.updatePenaltyScores(matchId, penalty_home, penalty_away);
    
    if (!updatedMatch) {
      return res.status(404).json({ error: 'Match not found' });
    }
    
    res.json({ 
      message: 'Penalty scores updated successfully', 
      match: updatedMatch 
    });
  } catch (err) {
    console.error('Error updating penalty scores:', err);
    res.status(500).json({ error: 'Failed to update penalty scores' });
  }
};

// Clear penalty scores from match
exports.clearPenaltyScores = async (req, res) => {
  const matchId = req.params.id;

  try {
    const Matches = require('../models/matchesModel');
    const updatedMatch = await Matches.clearPenaltyScores(matchId);
    
    if (!updatedMatch) {
      return res.status(404).json({ error: 'Match not found' });
    }
    
    res.json({ 
      message: 'Penalty scores cleared successfully', 
      match: updatedMatch 
    });
  } catch (err) {
    console.error('Error clearing penalty scores:', err);
    res.status(500).json({ error: 'Failed to clear penalty scores' });
  }
};

// Get players by team for admin (includes dummy players for autogols)
exports.getPlayersByTeamAdmin = async (req, res) => {
  const { teamId } = req.params;

  try {
    const Players = require('../models/playersModel');
    const players = await Players.getPlayersByTeamAdmin(teamId);
    res.json(players);
  } catch (err) {
    console.error('Error fetching players by team admin:', err);
    res.status(500).json({ error: 'Failed to retrieve players by team' });
  }
};
