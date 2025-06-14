const pool = require('../db');

exports.getAllMatches = async () => {
  const result = await pool.query(`
    SELECT m.match_id, m.match_date, m.match_time, m.status, r.round_name, m.year
    FROM matches m
    JOIN rounds r ON m.round_id = r.round_id
    ORDER BY m.match_date, m.match_time
  `);

  return result.rows;
};

exports.getMatchById = async (matchId) => {
  const result = await pool.query(`
    SELECT 
      m.match_id, 
      m.match_date, 
      m.match_time, 
      m.status, 
      r.round_name, 
      m.year,
      ARRAY_AGG(t.team_name) AS team_names
    FROM matches m
    JOIN rounds r ON m.round_id = r.round_id
    JOIN match_teams mt ON m.match_id = mt.match_id
    JOIN teams t ON mt.team_id = t.team_id
    WHERE m.match_id = $1
    GROUP BY m.match_id, r.round_name
  `, [matchId]);

  return result.rows[0];
};

exports.getMatchesByTournament = async (year, categoryId = null) => {
  try {
    let query = `
      SELECT 
        m.match_id,
        m.match_date,
        m.match_time,
        m.status,
        m.year,
        r.round_name,
        ARRAY_AGG(t.team_name) AS teams
      FROM matches m
      JOIN rounds r ON m.round_id = r.round_id
      JOIN match_teams mt ON m.match_id = mt.match_id
      JOIN teams t ON mt.team_id = t.team_id
    `;

    let params;

    if (categoryId) {
      query += `
        WHERE m.year = $1 AND t.category_id = $2
      `;
      params = [year, categoryId];
    } else {
      query += `
        WHERE m.year = $1
      `;
      params = [year];
    }

    query += `
      GROUP BY m.match_id, m.match_date, m.match_time, m.status, m.year, r.round_name
      ORDER BY m.match_date, m.match_time
    `;

    const result = await pool.query(query, params);

    console.log("✅ Pozvana funkcija getMatchesByTournament");
    console.log("📦 Rezultat SQL-a:", result.rows);

    return result.rows;
  } catch (err) {
    console.error("❌ Greška u getMatchesByTournament:", err);
    throw err;
  }
};

exports.insertMatch = async (matchDate, matchTime, roundId, year, team1Id, team2Id, categoryId) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const matchResult = await client.query(
      `
      INSERT INTO matches (match_date, match_time, round_id, status, year, category_id)
      VALUES ($1, $2, $3, 'zakazana', $4, $5)
      RETURNING match_id
      `,
      [matchDate, matchTime, roundId, year, categoryId]
    );

    const matchId = matchResult.rows[0].match_id;

    await client.query(
      `
      INSERT INTO match_teams (match_id, team_id)
      VALUES ($1, $2), ($1, $3)
      `,
      [matchId, team1Id, team2Id]
    );

    await client.query('COMMIT');
    return { match_id: matchId };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};




exports.getAllMatchesWithTeams = async () => {
  const result = await pool.query(`
    SELECT 
      m.match_id,
      m.match_date,
      m.match_time,
      m.status,
      m.year,
      r.round_name,
      ARRAY_AGG(t.team_name ORDER BY t.team_id) AS teams
    FROM matches m
    JOIN rounds r ON m.round_id = r.round_id
    JOIN match_teams mt ON m.match_id = mt.match_id
    JOIN teams t ON mt.team_id = t.team_id
    GROUP BY m.match_id, m.match_date, m.match_time, m.status, m.year, r.round_name
    ORDER BY m.match_date, m.match_time
  `);

  return result.rows;
};

exports.finalizeMatch = async (matchId) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Dohvati sve golove i broji po team_id
    const goalsRes = await client.query(
      `
      SELECT p_t.team_id, COUNT(*) AS goal_count
      FROM goals g
      JOIN players p ON g.player_id = p.player_id
      JOIN player_teams p_t ON p.player_id = p_t.player_id
      WHERE g.match_id = $1
      GROUP BY p_t.team_id
      `,
      [matchId]
    );

    // 2. Dohvati timove koji igraju tu utakmicu
    const matchTeamsRes = await client.query(
      `SELECT team_id FROM match_teams WHERE match_id = $1`,
      [matchId]
    );

    const matchTeams = matchTeamsRes.rows.map(row => row.team_id);

    // 3. Postavi početne rezultate na 0
    const scores = {};
    matchTeams.forEach(teamId => {
      scores[teamId] = 0;
    });

    goalsRes.rows.forEach(row => {
      scores[row.team_id] = parseInt(row.goal_count);
    });

    // 4. Odredi pobjednika
    let winnerTeamId = null;
    const [team1, team2] = matchTeams;
    if (scores[team1] > scores[team2]) {
      winnerTeamId = team1;
    } else if (scores[team2] > scores[team1]) {
      winnerTeamId = team2;
    } // ako su isti, ostaje neriješeno

    // 5. Ažuriraj score i winner_yn za oba tima
    for (const teamId of matchTeams) {
      await client.query(
        `
        UPDATE match_teams
        SET score = $1, winner_yn = $2
        WHERE match_id = $3 AND team_id = $4
        `,
        [scores[teamId], teamId == winnerTeamId, matchId, teamId]
      );
    }

    // 6. Postavi status utakmice na "odigrano"
    await client.query(
      `UPDATE matches SET status = 'odigrano' WHERE match_id = $1`,
      [matchId]
    );

    await client.query('COMMIT');
    return { match_id: matchId, scores, winner_team_id: winnerTeamId };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

exports.getMatchesByDateAndStatus = async (date, status) => {
  const client = await pool.connect();
  
  try {
    let query = `
      SELECT 
        m.match_id,
        m.match_date,
        m.match_time,
        m.status,
        m.category_id,
        r.round_name,
        c.category_name AS category_name,
        ARRAY_AGG(t.team_name ORDER BY mt.team_order) as teams,
        ARRAY_AGG(
          COALESCE(goal_counts.goal_count, 0) ORDER BY mt.team_order
        ) as scores
      FROM matches m
      LEFT JOIN rounds r ON m.round_id = r.round_id
      LEFT JOIN categories c ON m.category_id = c.category_id
      LEFT JOIN match_teams mt ON m.match_id = mt.match_id
      LEFT JOIN teams t ON mt.team_id = t.team_id
      LEFT JOIN (
        SELECT 
          g.match_id,
          pt.team_id,
          COUNT(*) as goal_count
        FROM goals g
        JOIN players p ON g.player_id = p.player_id
        JOIN player_teams pt ON p.player_id = pt.player_id
        GROUP BY g.match_id, pt.team_id
      ) goal_counts ON m.match_id = goal_counts.match_id AND mt.team_id = goal_counts.team_id
    `;

    const params = [];
    const conditions = [];
    
    if (date) {
      conditions.push(`DATE(m.match_date) = $${params.length + 1}`);
      params.push(date);
    }
    
    if (status) {
      conditions.push(`m.status = $${params.length + 1}`);
      params.push(status);
    }
    
    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }
    
    query += `
      GROUP BY 
        m.match_id, 
        m.match_date, 
        m.match_time, 
        m.status, 
        m.category_id,
        r.round_name, 
        c.category_id,
        c.category_name
      ORDER BY m.match_date, m.match_time
    `;

    const result = await client.query(query, params);
    return result.rows;
  } catch (err) {
    console.error('Error in getMatchesByDateAndStatus:', err);
    throw err;
  } finally {
    client.release();
  }
};

exports.getMatchFullDetails = async (matchId) => {
  // Get basic match info with category
  const matchResult = await pool.query(`
  SELECT 
    m.match_id,
    m.match_date,
    m.match_time,
    m.status,
    c.category_id,
    c.category_name AS category_name,
    r.round_name,
    m.year,
    t1.team_name as home_team_name,
    t1.team_id as home_team_id,
    t2.team_name as away_team_name,
    t2.team_id as away_team_id
  FROM matches m
  JOIN categories c ON m.category_id = c.category_id
  JOIN rounds r ON m.round_id = r.round_id
  JOIN match_teams mt1 ON m.match_id = mt1.match_id
  JOIN match_teams mt2 ON m.match_id = mt2.match_id
  JOIN teams t1 ON mt1.team_id = t1.team_id
  JOIN teams t2 ON mt2.team_id = t2.team_id
  WHERE m.match_id = $1 AND mt1.team_id < mt2.team_id
`, [matchId]);

  if (matchResult.rows.length === 0) return null;
  const match = matchResult.rows[0];

  // Get goals with player details and minutes
  const goalsResult = await pool.query(`
  SELECT 
  g.goal_id,
  g.goal_minute AS minute,
  p.first_name || ' ' || p.last_name as player_name,
  t.team_name
FROM goals g
JOIN players p ON g.player_id = p.player_id
JOIN player_teams pt ON p.player_id = pt.player_id
JOIN teams t ON pt.team_id = t.team_id
WHERE g.match_id = $1
ORDER BY g.goal_minute
  `, [matchId]);

  // Get cards with player details and minutes  
  const cardsResult = await pool.query(`
    SELECT 
      c.card_id,
      ct.name AS card_type,
      c.minute,
      p.first_name || ' ' || p.last_name as player_name,
      t.team_name
    FROM cards c
    JOIN card_types ct ON c.card_type_id = ct.card_type_id
    JOIN players p ON c.player_id = p.player_id
    JOIN player_teams pt ON p.player_id = pt.player_id
    JOIN teams t ON pt.team_id = t.team_id
    WHERE c.match_id = $1
    ORDER BY c.minute
  `, [matchId]);

  // Get players who played
  const playersResult = await pool.query(`
    SELECT 
      p.player_id,
      p.first_name,
      p.last_name,
      pt.team_id
    FROM match_players mp
    JOIN players p ON mp.player_id = p.player_id
    JOIN player_teams pt ON p.player_id = pt.player_id
    WHERE mp.match_id = $1
    ORDER BY pt.team_id, p.first_name
  `, [matchId]);

  // Calculate scores
  const homeScore = goalsResult.rows.filter(g => g.team_name === match.home_team_name).length;
  const awayScore = goalsResult.rows.filter(g => g.team_name === match.away_team_name).length;

  return {
    ...match,
    home_score: homeScore,
    away_score: awayScore,
    goals: goalsResult.rows,
    cards: cardsResult.rows,
    players: playersResult.rows,
    category_name: match.category_name
  };
};

exports.getPlayedMatchesForTeam = async (teamId) => {
  const result = await pool.query(`
    SELECT 
      m.match_id, 
      m.match_date, 
      m.match_time, 
      r.round_name, 
      mt.score, 
      CASE
        WHEN mt.winner_yn THEN 'win'
        WHEN mt.score IS NULL THEN 'unknown'
        ELSE 'loss'
      END AS result_status
    FROM matches m
    JOIN match_teams mt ON m.match_id = mt.match_id
    JOIN rounds r ON m.round_id = r.round_id
    WHERE mt.team_id = $1 AND m.status = 'odigrano'
    ORDER BY m.match_date DESC, m.match_time DESC
  `, [teamId]);
  return result.rows;
};

// Dohvati iduću utakmicu za dati tim, ili null ako nema
exports.getNextMatchForTeam = async (teamId) => {
  const result = await pool.query(`
    SELECT 
      m.match_id, 
      m.match_date, 
      m.match_time, 
      r.round_name, 
      mt.score,
      ARRAY_AGG(t.team_name ORDER BY t.team_id) AS teams
    FROM matches m
    JOIN match_teams mt ON m.match_id = mt.match_id
    JOIN teams t ON mt.team_id = t.team_id
    JOIN rounds r ON m.round_id = r.round_id
    WHERE mt.team_id = $1 AND m.status IN ('zakazana', 'uživo') AND (m.match_date > CURRENT_DATE OR (m.match_date = CURRENT_DATE AND m.match_time >= CURRENT_TIME))
    GROUP BY m.match_id, m.match_date, m.match_time, r.round_name, mt.score
    ORDER BY m.match_date, m.match_time
    LIMIT 1
  `, [teamId]);

  return result.rows[0] || null;
};

exports.updateMatchScores = async (matchId) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Prebroji golove po timu u utakmici
    const goalsRes = await client.query(`
      SELECT pt.team_id, COUNT(*) AS goal_count
      FROM goals g
      JOIN players p ON g.player_id = p.player_id
      JOIN player_teams pt ON p.player_id = pt.player_id
      WHERE g.match_id = $1
      GROUP BY pt.team_id
    `, [matchId]);

    // Dohvati timove iz utakmice
    const matchTeamsRes = await client.query(
      'SELECT team_id FROM match_teams WHERE match_id = $1',
      [matchId]
    );

    const matchTeams = matchTeamsRes.rows.map(row => row.team_id);

    // Inicijaliziraj score na 0 za sve timove
    const scores = {};
    matchTeams.forEach(teamId => scores[teamId] = 0);

    goalsRes.rows.forEach(row => {
      scores[row.team_id] = parseInt(row.goal_count, 10);
    });

    // Updateaj score za svaki tim u match_teams
    for (const teamId of matchTeams) {
      await client.query(`
        UPDATE match_teams
        SET score = $1
        WHERE match_id = $2 AND team_id = $3
      `, [scores[teamId], matchId, teamId]);
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

exports.updateMatchStatus = async (matchId, status) => {
  const result = await pool.query(
    `UPDATE matches SET status = $2 WHERE match_id = $1 RETURNING *`,
    [matchId, status]
  );
  return result.rows[0];
};

exports.updateMatchCurrentMinute = async (matchId, currentMinute) => {
  const result = await pool.query(
    `UPDATE matches SET current_minute = $2 WHERE match_id = $1 RETURNING *`,
    [matchId, currentMinute]
  );
  return result.rows[0];
};
