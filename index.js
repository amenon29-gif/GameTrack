require('dotenv').config();

const express = require('express');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const cookieParser = require('cookie-parser');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const visitorCookie = 'gametrack_visitor';
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

app.use(['/favorites', '/favorite'], cookieParser(), (req, res, next) => {
  res.set('Cache-Control', 'private, no-store');

  const existingId = req.cookies[visitorCookie];
  if (typeof existingId === 'string' && uuidPattern.test(existingId)) {
    req.visitorId = existingId;
  } else {
    req.visitorId = randomUUID();
    res.cookie(visitorCookie, req.visitorId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 365 * 24 * 60 * 60 * 1000
    });
  }

  next();
});

app.get('/favorites', async (req, res) => {
  const { data, error } = await supabase
    .from('favorite_teams')
    .select('league, team_id, team_name, created_at')
    .eq('visitor_id', req.visitorId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Favorites read failed:', error.message);
    return res.status(500).json({ error: 'Could not load favorites.' });
  }

  return res.json(data);
});

app.post('/favorite', async (req, res) => {
  const { league, teamId, teamName } = req.body ?? {};
  const name = typeof teamName === 'string' ? teamName.trim() : '';

  if (!['NBA', 'NFL'].includes(league) ||
      typeof teamId !== 'string' ||
      !/^[a-zA-Z0-9-]{1,64}$/.test(teamId) ||
      !name || name.length > 120) {
    return res.status(400).json({ error: 'Enter a valid league, team ID, and team name.' });
  }

  const { error } = await supabase.from('favorite_teams').insert({
    visitor_id: req.visitorId,
    league,
    team_id: teamId,
    team_name: name
  });

  if (error?.code === '23505') {
    return res.status(200).json({ message: 'Team already saved.' });
  }

  if (error) {
    console.error('Favorite save failed:', error.message);
    return res.status(500).json({ error: 'Could not save favorite.' });
  }

  return res.status(201).json({ message: 'Favorite saved.' });
});


// Remove a favorite team
app.delete('/favorite', async (req, res) => {
  const { league, teamId } = req.body;

  if (!['NBA', 'NFL'].includes(league) ||
      typeof teamId !== 'string' ||
      !/^[a-zA-Z0-9-]{1,64}$/.test(teamId)) {
    return res.status(400).json({
      error: 'Invalid league or team ID.'
    });
  }

  const { error } = await supabase
    .from('favorite_teams')
    .delete()
    .eq('visitor_id', req.visitorId)
    .eq('league', league)
    .eq('team_id', teamId);

    if (error) {
      console.error('Favorite removal failed:', error.message);
    
      return res.status(500).json({
        error: 'Could not remove favorite.'
      });
    }

  return res.json({
    message: 'Favorite removed.'
  });
});


// Get NBA teams
app.get('/api/teams/nba', async (req, res) => {
  try {
      const response = await fetch(
          'https://api.balldontlie.io/v1/teams',
          {
              headers: {
                  Authorization: process.env.BALLDONTLIE_API_KEY
              }
          }
      );

      if (!response.ok) {
          return res.status(response.status).json({
              error: 'Could not retrieve NBA teams.'
          });
      }

      const data = await response.json();
      res.json(data);
  } catch (error) {
      res.status(500).json({
          error: 'Unable to connect to sports API.'
      });
  }
});

// Get NFL teams
app.get('/api/teams/nfl', async (req, res) => {
  try {
      const response = await fetch(
          'https://api.balldontlie.io/nfl/v1/teams',
          {
              headers: {
                  Authorization: process.env.BALLDONTLIE_API_KEY
              }
          }
      );

      if (!response.ok) {
          return res.status(response.status).json({
              error: 'Could not retrieve NFL teams.'
          });
      }

      const data = await response.json();
      res.json(data);
  } catch (error) {
      res.status(500).json({
          error: 'Unable to connect to sports API.'
      });
  }
});


// Get NBA games for a selected team
app.get('/api/games/nba/:teamId', async (req, res) => {
  try {
      const teamId = req.params.teamId;

      const response = await fetch(
          `https://api.balldontlie.io/v1/games?team_ids[]=${teamId}&seasons[]=2026&per_page=100`,
          {
              headers: {
                  Authorization: process.env.BALLDONTLIE_API_KEY
              }
          }
      );

      if (!response.ok) {
          return res.status(response.status).json({
              error: 'Could not retrieve NBA games.'
          });
      }

      const data = await response.json();
      res.json(data);
  } catch (error) {
      res.status(500).json({
          error: 'Unable to connect to sports API.'
      });
  }
});


// Get NFL games for a selected team
app.get('/api/games/nfl/:teamId', async (req, res) => {
  try {
      const teamId = req.params.teamId;

      const response = await fetch(
          `https://api.balldontlie.io/nfl/v1/games?team_ids[]=${teamId}&seasons[]=2026&per_page=100`,
          {
              headers: {
                  Authorization: process.env.BALLDONTLIE_API_KEY
              }
          }
      );

      if (!response.ok) {
          return res.status(response.status).json({
              error: 'Could not retrieve NFL games.'
          });
      }

      const data = await response.json();
      res.json(data);
  } catch (error) {
      res.status(500).json({
          error: 'Unable to connect to sports API.'
      });
  }
});




if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`GameTrack running at http://localhost:${port}`));
}

module.exports = app;