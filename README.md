# GameTrack

## Project Description

GameTrack is a web application that allows sports fans to
follow their favorite NBA and NFL teams in one place.

Users can search for teams, view team information, check
recent and upcoming games, visualize recent scores, and
save or remove their favorite teams.

GameTrack uses the BALLDONTLIE API to retrieve sports data
and Supabase to store favorite teams.

## Target Browsers

GameTrack is designed for modern web browsers, including:

- Google Chrome
- Mozilla Firefox
- Microsoft Edge
- Safari
- Safari on iOS
- Chrome on Android

## Documentation

[View Developer Manual](#developer-manual)

[Documentation File](docs/developer-manual.md)

## Developer Manual

### Installation

1. Clone the GitHub repository.
2. Open the GameTrack folder in VS Code.
3. Install the required dependencies:

   ```bash
   npm install
   ```

4. Create a `.env` file in the main project directory with
   the following environment variables:

   ```env
   SUPABASE_URL=your_supabase_url
   SUPABASE_SECRET_KEY=your_supabase_secret_key
   BALLDONTLIE_API_KEY=your_api_key
   ```

5. Make sure the Supabase database contains the
   `favorite_teams` table with the required permissions.

### Running the Application

Start the server using:

```bash
node index.js
```

Open http://localhost:3000 in your browser.

### Testing

The application is tested manually through the browser.

- Search for NBA and NFL teams.
- View team information and game schedules.
- Verify that the score chart displays correctly.
- Save and remove favorite teams.
- Refresh the page to verify that changes are saved.
- Use an incognito window to test separate visitor favorites.
- Verify that navigation between pages works.

### API Endpoints

| Method | Endpoint               | Description                         |
| ------ | ---------------------- | ----------------------------------- |
| GET    | /api/teams/nba         | Retrieves NBA teams                 |
| GET    | /api/teams/nfl         | Retrieves NFL teams                 |
| GET    | /api/games/nba/:teamId | Retrieves NBA team games            |
| GET    | /api/games/nfl/:teamId | Retrieves NFL team games            |
| GET    | /favorites             | Retrieves saved teams from Supabase |
| POST   | /favorite              | Saves a team to Supabase            |
| DELETE | /favorite              | Removes a saved team from Supabase  |

### Known Limitations

- Sports data depends on the availability of the BALLDONTLIE API.
- Favorites are associated with browser cookies rather than user accounts.
- Game requests are currently limited to the 2026 season.

### Future Development

- Add support for more sports leagues.
- Add user accounts.
- Allow users to view previous seasons.
- Add more team statistics and visualizations.
