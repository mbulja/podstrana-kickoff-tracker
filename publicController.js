
const { Pool } = require('pg');
const Players = require('../models/playersModel');

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

exports.getMatches = async (req, res) => {
  try {
    const { date, status } = req.query;
    let query = 'SELECT * FROM matches';
    const values = [];

    if (date || status) {
      query += ' WHERE';
      const conditions = [];
      if (date) {
        conditions.push('match_date = $' + (values.length + 1));
        values.push(date);
      }
      if (status) {
        conditions.push('status = $' + (values.length + 1));
        values.push(status);
      }
      query += ' ' + conditions.join(' AND');
    }

    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve matches' });
  }
};

exports.getMatchDetails = async (req, res) => {
  const { id } = req.params;
  try {
    const query = 'SELECT * FROM matches WHERE match_id = $1';
    const result = await pool.query(query, [id]);
    if (result.rows.length > 0) {
      res.json(result.rows[0]);
    } else {
      res.status(404).json({ error: 'Match not found' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve match details' });
  }
};

exports.getMatchesByTournament = async (req, res) => {
  const { year } = req.query;
  const { categoryId } = req.query;
  try {
    let query = 'SELECT * FROM matches WHERE EXTRACT(YEAR FROM match_date) = $1';
    const values = [year];

    if (categoryId) {
      query += ' AND category_id = $2';
      values.push(categoryId);
    }

    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve matches by tournament' });
  }
};

exports.getPlayersByTeam = async (req, res) => {
    const { team_id } = req.params;
    try {
      const players = await Players.getPlayersByTeamPublic(team_id);
      res.json(players);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to retrieve players by team' });
    }
};

exports.getMatchFullDetails = async (req, res) => {
  const { id } = req.params;
  try {
    // Fetch match details
    const matchQuery = 'SELECT * FROM matches WHERE match_id = $1';
    const matchResult = await pool.query(matchQuery, [id]);
    if (matchResult.rows.length === 0) {
      return res.status(404).json({ error: 'Match not found' });
    }
    const matchDetails = matchResult.rows[0];

    // Fetch goals for the match
    const goalsQuery = 'SELECT * FROM goals WHERE match_id = $1';
    const goalsResult = await pool.query(goalsQuery, [id]);
    const goals = goalsResult.rows;

    // Fetch cards for the match
    const cardsQuery = 'SELECT * FROM cards WHERE match_id = $1';
    const cardsResult = await pool.query(cardsQuery, [id]);
    const cards = cardsResult.rows;

     // Fetch players for the match
     const playersQuery = `
     SELECT
         mp.match_player_id,
         p.player_id,
         p.team_id,
         p.player_name,
         p.player_number,
         t.team_name
     FROM
         match_players mp
     JOIN
         players p ON mp.player_id = p.player_id
     JOIN
         teams t ON p.team_id = t.team_id
     WHERE
         mp.match_id = $1;
 `;
     const playersResult = await pool.query(playersQuery, [id]);
     const players = playersResult.rows;

    // Combine all data into a single response
    const fullDetails = {
      match: matchDetails,
      goals: goals,
      cards: cards,
      players: players,
    };

    res.json(fullDetails);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve match full details' });
  }
};

exports.getTopScorersByCategory = async (req, res) => {
  const { category_id } = req.params;
  try {
    const query = `
      SELECT
          p.player_id,
          p.player_name,
          p.player_number,
          t.team_name,
          (
              SELECT COUNT(*)
              FROM goals
              JOIN matches m ON goals.match_id = m.match_id
              WHERE goals.player_id = p.player_id AND m.category_id = $1
          ) AS goals
      FROM
          players p
      JOIN
          teams t ON p.team_id = t.team_id
      WHERE
          p.player_id IN (
              SELECT player_id
              FROM goals
              JOIN matches m ON goals.match_id = m.match_id
              WHERE m.category_id = $1
          )
      ORDER BY
          goals DESC
      LIMIT 10;
    `;
    const result = await pool.query(query, [category_id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve top scorers by category' });
  }
};

exports.getPlayedMatchesForTeam = async (req, res) => {
  const { team_id } = req.params;
  try {
    const query = 'SELECT * FROM matches WHERE (home_team_id = $1 OR away_team_id = $1) AND status = \'finished\'';
    const result = await pool.query(query, [team_id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve played matches for team' });
  }
};

exports.getNextMatchForTeam = async (req, res) => {
  const { team_id } = req.params;
  try {
    const query = 'SELECT * FROM matches WHERE (home_team_id = $1 OR away_team_id = $1) AND status = \'scheduled\' ORDER BY match_date ASC LIMIT 1';
    const result = await pool.query(query, [team_id]);
    if (result.rows.length > 0) {
      res.json(result.rows[0]);
    } else {
      res.status(404).json({ message: 'No upcoming matches found for this team' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve next match for team' });
  }
};

exports.getTeamStatistics = async (req, res) => {
  const { team_id } = req.params;
  try {
    // Total matches played
    const playedQuery = 'SELECT COUNT(*) FROM matches WHERE home_team_id = $1 OR away_team_id = $1';
    const playedResult = await pool.query(playedQuery, [team_id]);
    const totalMatchesPlayed = parseInt(playedResult.rows[0].count);

    // Total wins
    const winsQuery = 'SELECT COUNT(*) FROM matches WHERE (home_team_id = $1 AND home_score > away_score) OR (away_team_id = $1 AND away_score > home_score)';
    const winsResult = await pool.query(winsQuery, [team_id]);
    const totalWins = parseInt(winsResult.rows[0].count);

    // Total losses
    const lossesQuery = 'SELECT COUNT(*) FROM matches WHERE (home_team_id = $1 AND home_score < away_score) OR (away_team_id = $1 AND away_score < home_score)';
    const lossesResult = await pool.query(lossesQuery, [team_id]);
    const totalLosses = parseInt(lossesResult.rows[0].count);

    // Total draws
    const drawsQuery = 'SELECT COUNT(*) FROM matches WHERE (home_team_id = $1 OR away_team_id = $1) AND home_score = away_score';
    const drawsResult = await pool.query(drawsQuery, [team_id]);
    const totalDraws = parseInt(drawsResult.rows[0].count);

    // Total goals scored
    const goalsScoredQuery = 'SELECT SUM(CASE WHEN home_team_id = $1 THEN home_score ELSE away_score END) FROM matches WHERE home_team_id = $1 OR away_team_id = $1';
    const goalsScoredResult = await pool.query(goalsScoredQuery, [team_id]);
    const totalGoalsScored = goalsScoredResult.rows[0].sum ? parseInt(goalsScoredResult.rows[0].sum) : 0;

    // Total goals conceded
    const goalsConcededQuery = 'SELECT SUM(CASE WHEN home_team_id = $1 THEN away_score ELSE home_score END) FROM matches WHERE home_team_id = $1 OR away_team_id = $1';
    const goalsConcededResult = await pool.query(goalsConcededQuery, [team_id]);
    const totalGoalsConceded = goalsConcededResult.rows[0].sum ? parseInt(goalsConcededResult.rows[0].sum) : 0;

    const statistics = {
      matches_played: totalMatchesPlayed,
      wins: totalWins,
      losses: totalLosses,
      draws: totalDraws,
      goals_scored: totalGoalsScored,
      goals_conceded: totalGoalsConceded,
    };

    res.json(statistics);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve team statistics' });
  }
};

exports.getTeams = async (req, res) => {
  try {
    const { category_id } = req.query;
    let query = 'SELECT * FROM teams';
    let values = [];

    if (category_id) {
      query += ' WHERE category_id = $1';
      values.push(category_id);
    }

    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve teams' });
  }
};

exports.searchPlayers = async (req, res) => {
    const { team_id, query } = req.query;
    try {
      const dbQuery = 'SELECT * FROM players WHERE team_id = $1 AND player_name LIKE $2';
      const result = await pool.query(dbQuery, [team_id, `%${query}%`]);
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to search players' });
    }
  };

exports.getGoalsByMatch = async (req, res) => {
  const { match_id } = req.query;

  if (!match_id) {
    return res.status(400).json({ error: 'match_id je obavezan parametar.' });
  }

  try {
    const query = `
      SELECT 
        g.goal_id,
        g.goal_minute as minute,
        g.is_own_goal,
        CASE 
          WHEN g.is_own_goal = true THEN 'Autogol'
          ELSE p.first_name || ' ' || p.last_name
        END as player_name,
        CASE 
          WHEN g.is_own_goal = true THEN 
            (SELECT team_name FROM teams WHERE team_id = g.team_id)
          ELSE 
            (SELECT team_name FROM teams t 
             JOIN player_teams pt ON t.team_id = pt.team_id 
             WHERE pt.player_id = g.player_id)
        END as team_name
      FROM goals g
      LEFT JOIN players p ON g.player_id = p.player_id
      WHERE g.match_id = $1
      ORDER BY g.goal_minute
    `;
    const result = await pool.query(query, [match_id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve goals by match' });
  }
};

exports.getTopScorers = async (req, res) => {
  try {
    const query = `
    SELECT
        p.player_id,
        p.player_name,
        p.player_number,
        t.team_name,
        (
            SELECT COUNT(*)
            FROM goals
            WHERE goals.player_id = p.player_id
        ) AS goals
    FROM
        players p
    JOIN
        teams t ON p.team_id = t.team_id
    WHERE
        p.player_id IN (
            SELECT player_id
            FROM goals
        )
    ORDER BY
        goals DESC
    LIMIT 10;
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve top scorers' });
  }
};

exports.getCardsByMatch = async (req, res) => {
  const { match_id } = req.query;
  try {
    const query = 'SELECT * FROM cards WHERE match_id = $1';
    const result = await pool.query(query, [match_id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve cards by match' });
  }
};

exports.getSponsors = async (req, res) => {
  try {
    const query = 'SELECT * FROM sponsors';
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve sponsors' });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const query = 'SELECT * FROM categories';
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve categories' });
  }
};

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

exports.getMatchesByCategory = async (req, res) => {
  const categoryId = req.params.category_id;

  if (!categoryId) {
    return res.status(400).json({ error: 'category_id je obavezan parametar.' });
  }

  try {
    const query = `
      SELECT 
        m.*,
        r.round_name,
        c.category_name
      FROM matches m
      JOIN rounds r ON m.round_id = r.round_id
      JOIN categories c ON m.category_id = c.category_id
      WHERE m.category_id = $1
      ORDER BY r.round_order, m.match_date
    `;
    const result = await pool.query(query, [categoryId]);
    
    // Group matches by round
    const groupedMatches = result.rows.reduce((acc, match) => {
      const roundName = match.round_name;
      if (!acc[roundName]) {
        acc[roundName] = [];
      }
      acc[roundName].push(match);
      return acc;
    }, {});

    res.json({
      category_id: categoryId,
      category_name: result.rows[0]?.category_name || 'Unknown',
      rounds: groupedMatches
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Greška pri dohvaćanju utakmica po kategoriji.' });
  }
};

// Add this function at the end of the file
exports.getServerTime = async (req, res) => {
  try {
    const serverTime = new Date();
    const croatianTime = new Date().toLocaleString('hr-HR', { 
      timeZone: 'Europe/Zagreb',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    
    res.json({
      server_utc: serverTime.toISOString(),
      server_local: serverTime.toString(),
      croatian_time: croatianTime,
      server_timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      current_date_utc: serverTime.toISOString().split('T')[0],
      current_date_croatian: new Date().toLocaleDateString('hr-HR', { 
        timeZone: 'Europe/Zagreb',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }).split('.').reverse().join('-') // Convert DD.MM.YYYY to YYYY-MM-DD
    });
  } catch (err) {
    console.error('Error getting server time:', err);
    res.status(500).json({ error: 'Failed to get server time' });
  }
};
