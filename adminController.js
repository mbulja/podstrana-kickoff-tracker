const Categories = require('../models/categoriesModel');
const Teams = require('../models/teamsModel');
const Players = require('../models/playersModel');
const Matches = require('../models/matchesModel');
const Goals = require('../models/goalsModel');
const Cards = require('../models/cardsModel');
const MatchPlayers = require('../models/matchPlayersModel');
const Sponsors = require('../models/sponsorsModel');
const Tournaments = require('../models/tournamentsModel');
const Admin = require('../models/adminModel');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const generateToken = (adminId) => {
    return jwt.sign({ id: adminId }, process.env.JWT_SECRET, { expiresIn: '1h' });
};

exports.loginAdmin = async (req, res) => {
    const { username, password } = req.body;

    try {
        const admin = await Admin.findAdminByUsername(username);
        if (!admin) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const passwordMatch = await bcrypt.compare(password, admin.password);
        if (!passwordMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = generateToken(admin.admin_id);
        res.json({ message: 'Login successful', token: token });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Login failed' });
    }
};

exports.getAllTeams = async (req, res) => {
    try {
        const teams = await Teams.getAllTeams();
        res.json(teams);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to get teams' });
    }
};

exports.getTeamsByCategory = async (req, res) => {
    const { category_id } = req.query;
    try {
        const teams = await Teams.getTeamsByCategory(category_id);
        res.json(teams);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to get teams by category' });
    }
};

exports.addTeam = async (req, res) => {
    const team = req.body;
    try {
        const newTeam = await Teams.insertTeam(team);
        res.status(201).json(newTeam);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add team' });
    }
};

exports.updateTeam = async (req, res) => {
    const { id } = req.params;
    const team = req.body;
    try {
        const updatedTeam = await Teams.updateTeam(id, team);
        if (updatedTeam) {
            res.json(updatedTeam);
        } else {
            res.status(404).json({ error: 'Team not found' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update team' });
    }
};

exports.deleteTeam = async (req, res) => {
    const { id } = req.params;
    try {
        await Teams.deleteTeam(id);
        res.json({ message: 'Team deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete team' });
    }
};

exports.getAllPlayers = async (req, res) => {
    try {
        const players = await Players.getAllPlayers();
        res.json(players);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to get players' });
    }
};

exports.addPlayer = async (req, res) => {
    const player = req.body;
    try {
        const newPlayer = await Players.insertPlayer(player);
        res.status(201).json(newPlayer);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add player' });
    }
};

exports.updatePlayer = async (req, res) => {
    const { id } = req.params;
    const player = req.body;
    try {
        const updatedPlayer = await Players.updatePlayer(id, player);
        if (updatedPlayer) {
            res.json(updatedPlayer);
        } else {
            res.status(404).json({ error: 'Player not found' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update player' });
    }
};

exports.deletePlayer = async (req, res) => {
    const { id } = req.params;
    try {
        await Players.deletePlayer(id);
        res.json({ message: 'Player deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete player' });
    }
};

exports.getAllMatches = async (req, res) => {
    try {
        const matches = await Matches.getAllMatches();
        res.json(matches);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to get matches' });
    }
};

exports.addMatch = async (req, res) => {
    const match = req.body;
    try {
        const newMatch = await Matches.insertMatch(match);
        res.status(201).json(newMatch);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add match' });
    }
};

exports.updateMatchStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
        const updatedMatch = await Matches.updateMatchStatus(id, status);
        if (updatedMatch) {
            res.json(updatedMatch);
        } else {
            res.status(404).json({ error: 'Match not found' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update match status' });
    }
};

exports.updateCurrentMinute = async (req, res) => {
    const { id } = req.params;
    const { current_minute } = req.body;
    try {
        const updatedMatch = await Matches.updateCurrentMinute(id, current_minute);
        if (updatedMatch) {
            res.json(updatedMatch);
        } else {
            res.status(404).json({ error: 'Match not found' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update current minute' });
    }
};

exports.endMatch = async (req, res) => {
    const { id } = req.params;
    try {
        const updatedMatch = await Matches.endMatch(id);
        if (updatedMatch) {
            res.json(updatedMatch);
        } else {
            res.status(404).json({ error: 'Match not found' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to end match' });
    }
};

exports.getGoalsByMatch = async (req, res) => {
    const { match_id } = req.query;
    try {
        const goals = await Goals.getGoalsByMatch(match_id);
        res.json(goals);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to get goals by match' });
    }
};

exports.addGoal = async (req, res) => {
    const goal = req.body;
    try {
        const newGoal = await Goals.insertGoal(goal);
        res.status(201).json(newGoal);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add goal' });
    }
};

exports.updateGoal = async (req, res) => {
    const { id } = req.params;
    const goal = req.body;
    try {
        const updatedGoal = await Goals.updateGoal(id, goal);
        if (updatedGoal) {
            res.json(updatedGoal);
        } else {
            res.status(404).json({ error: 'Goal not found' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update goal' });
    }
};

exports.deleteGoal = async (req, res) => {
    const { id } = req.params;
    try {
        await Goals.deleteGoal(id);
        res.json({ message: 'Goal deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete goal' });
    }
};

exports.getCardsByMatch = async (req, res) => {
    const { match_id } = req.query;
    try {
        const cards = await Cards.getCardsByMatch(match_id);
        res.json(cards);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to get cards by match' });
    }
};

exports.addCard = async (req, res) => {
    const card = req.body;
    try {
        const newCard = await Cards.insertCard(card);
        res.status(201).json(newCard);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add card' });
    }
};

exports.updateCard = async (req, res) => {
    const { id } = req.params;
    const card = req.body;
    try {
        const updatedCard = await Cards.updateCard(id, card);
        if (updatedCard) {
            res.json(updatedCard);
        } else {
            res.status(404).json({ error: 'Card not found' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update card' });
    }
};

exports.deleteCard = async (req, res) => {
    const { id } = req.params;
    try {
        await Cards.deleteCard(id);
        res.json({ message: 'Card deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete card' });
    }
};

exports.addPlayerToMatch = async (req, res) => {
    const matchPlayer = req.body;
    try {
        const newMatchPlayer = await MatchPlayers.insertMatchPlayer(matchPlayer);
        res.status(201).json(newMatchPlayer);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add player to match' });
    }
};

exports.removePlayerFromMatch = async (req, res) => {
    const { id } = req.params;
    try {
        await MatchPlayers.deleteMatchPlayer(id);
        res.json({ message: 'Player removed from match successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to remove player from match' });
    }
};

exports.getPlayersByMatch = async (req, res) => {
    const { matchId } = req.params;
    try {
        const players = await MatchPlayers.getPlayersByMatch(matchId);
        res.json(players);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to get players by match' });
    }
};

exports.addSponsor = async (req, res) => {
    const sponsor = req.body;
    try {
        const newSponsor = await Sponsors.insertSponsor(sponsor);
        res.status(201).json(newSponsor);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add sponsor' });
    }
};

exports.updateSponsor = async (req, res) => {
    const { id } = req.params;
    const sponsor = req.body;
    try {
        const updatedSponsor = await Sponsors.updateSponsor(id, sponsor);
        if (updatedSponsor) {
            res.json(updatedSponsor);
        } else {
            res.status(404).json({ error: 'Sponsor not found' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update sponsor' });
    }
};

exports.deleteSponsor = async (req, res) => {
    const { id } = req.params;
    try {
        await Sponsors.deleteSponsor(id);
        res.json({ message: 'Sponsor deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete sponsor' });
    }
};

exports.getSponsors = async (req, res) => {
    try {
        const sponsors = await Sponsors.getAllSponsors();
        res.json(sponsors);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to get sponsors' });
    }
};

exports.addTournament = async (req, res) => {
    const tournament = req.body;
    try {
        const newTournament = await Tournaments.insertTournament(tournament);
        res.status(201).json(newTournament);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add tournament' });
    }
};

exports.updateTournament = async (req, res) => {
    const { id } = req.params;
    const tournament = req.body;
    try {
        const updatedTournament = await Tournaments.updateTournament(id, tournament);
        if (updatedTournament) {
            res.json(updatedTournament);
        } else {
            res.status(404).json({ error: 'Tournament not found' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update tournament' });
    }
};

exports.deleteTournament = async (req, res) => {
    const { id } = req.params;
    try {
        await Tournaments.deleteTournament(id);
        res.json({ message: 'Tournament deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete tournament' });
    }
};

exports.getTournaments = async (req, res) => {
    try {
        const tournaments = await Tournaments.getAllTournaments();
        res.json(tournaments);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to get tournaments' });
    }
};

exports.getCategories = async (req, res) => {
  try {
    const categories = await Categories.getAllCategories();
    res.json(categories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Greška pri dohvaćanju kategorija.' });
  }
};

exports.addCategory = async (req, res) => {
  const { name, category_name } = req.body;
  const categoryName = name || category_name;

  if (!categoryName) {
    return res.status(400).json({ error: 'Naziv kategorije je obavezan.' });
  }

  try {
    const newCategory = await Categories.insertCategory(categoryName);
    res.status(201).json({ message: 'Kategorija uspješno dodana.', category: newCategory });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Greška pri dodavanju kategorije.' });
  }
};

exports.updateCategory = async (req, res) => {
  const categoryId = req.params.id;
  const { name, category_name } = req.body;
  const categoryName = name || category_name;

  if (!categoryName) {
    return res.status(400).json({ error: 'Naziv kategorije je obavezan.' });
  }

  try {
    const updatedCategory = await Categories.updateCategory(categoryId, categoryName);
    if (!updatedCategory) {
      return res.status(404).json({ error: 'Kategorija nije pronađena.' });
    }
    res.json({ message: 'Kategorija ažurirana.', category: updatedCategory });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Greška pri ažuriranju kategorije.' });
  }
};

exports.deleteCategory = async (req, res) => {
  const categoryId = req.params.id;

  try {
    const deletedCategory = await Categories.deleteCategory(categoryId);
    if (!deletedCategory) {
      return res.status(404).json({ error: 'Kategorija nije pronađena.' });
    }
    res.json({ message: 'Kategorija obrisana.', category: deletedCategory });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Greška pri brisanju kategorije.' });
  }
};
