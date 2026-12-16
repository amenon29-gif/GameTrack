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

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`GameTrack running at http://localhost:${port}`));
}

module.exports = app;