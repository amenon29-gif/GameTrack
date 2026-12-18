let scoreChart;

// Search for teams
async function searchTeams() {
    const league = document.getElementById("league").value;
    const search = document.getElementById("team-name").value.trim().toLowerCase();
    const results = document.getElementById("team-results");

    results.innerHTML = "Loading teams...";

    try {
        const response = await fetch(`/api/teams/${league}`);

        if (!response.ok) {
            throw new Error("Unable to retrieve teams.");
        }

        const data = await response.json();
        const teams = data.data;

        results.innerHTML = "";

        for (const team of teams) {
            if (league === "nba" && team.id > 30) {
                continue;
            }

            if (
                team.full_name.toLowerCase().includes(search) ||
                team.abbreviation.toLowerCase().includes(search)
            ) {
                const button = document.createElement("button");

                button.innerText = team.full_name;

                button.onclick = function() {
                    showTeam(team, league);
                };

                results.appendChild(button);
            }
        }

        if (results.innerHTML === "") {
            results.innerText = "No teams found.";
        }

    } catch (error) {
        results.innerText = "Unable to load teams.";
        console.log(error);
    }
}

// Display selected team information
function showTeam(team, league) {
    document.getElementById("team-details").hidden = false;

    document.getElementById("selected-team").innerText =
        team.full_name;

    document.getElementById("team-information").innerText =
        `League: ${league.toUpperCase()} | Conference: ${team.conference} | Division: ${team.division}`;

    document.getElementById("save-favorite").onclick = function() {
        saveFavorite(team, league);
    };

    loadGames(team, league);
}


// Save selected team to favorites
async function saveFavorite(team, league) {
    try {
        const response = await fetch("/favorite", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                league: league.toUpperCase(),
                teamId: String(team.id),
                teamName: team.full_name
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error);
        }

        alert(data.message);

    } catch (error) {
        alert("Unable to save favorite.");
        console.log(error);
    }
}


// Retrieve recent and upcoming games
async function loadGames(team, league) {
    const recentGames = document.getElementById("recent-games");
    const upcomingGames = document.getElementById("upcoming-games");

    document.getElementById("game-information").hidden = false;

    recentGames.innerText = "Loading games...";
    upcomingGames.innerText = "Loading games...";

    try {
        const response = await fetch(`/api/games/${league}/${team.id}`);

        if (!response.ok) {
            throw new Error("Unable to retrieve games.");
        }

        const data = await response.json();
        const games = data.data;

        const recent = games.filter(game =>
            game.status_state === "final"
        );

        const upcoming = games.filter(game =>
            game.status_state !== "final" &&
            new Date(game.datetime || game.date) > new Date() &&
            !game.postponed
        );

        recent.sort((a, b) => new Date(b.date) - new Date(a.date));
        upcoming.sort((a, b) => new Date(a.date) - new Date(b.date));

        recentGames.innerHTML = "";
        upcomingGames.innerHTML = "";

        for (const game of recent.slice(0, 5)) {
            recentGames.innerHTML += `
                <p>
                    ${game.date.split("T")[0]} |
                    ${game.visitor_team.full_name} ${game.visitor_team_score}
                    -
                    ${game.home_team.full_name} ${game.home_team_score}
                </p>
            `;
        }

        for (const game of upcoming.slice(0, 5)) {
            upcomingGames.innerHTML += `
                <p>
                    ${game.date.split("T")[0]} |
                    ${game.visitor_team.full_name} at
                    ${game.home_team.full_name}
                </p>
            `;
        }

        if (recent.length === 0) {
            recentGames.innerText = "No recent games found.";
        }

        if (upcoming.length === 0) {
            upcomingGames.innerText = "No upcoming games found.";
        }

    displayChart(recent, team);

    } catch (error) {
        recentGames.innerText = "Unable to load games.";
        upcomingGames.innerText = "Unable to load games.";
        console.log(error);
    }
}


// Display recent scores using Chart.js
function displayChart(games, team) {
    const recentGames = games.slice(0, 5).reverse();

    const dates = [];
    const scores = [];

    for (const game of recentGames) {
        dates.push(game.date.split("T")[0]);

        if (game.home_team.id === team.id) {
            scores.push(game.home_team_score);
        } else {
            scores.push(game.visitor_team_score);
        }
    }

    if (scoreChart) {
        scoreChart.destroy();
    }

    scoreChart = new Chart(
        document.getElementById("score-chart"),
        {
            type: "line",
            data: {
                labels: dates,
                datasets: [{
                    label: team.full_name + " Points Scored",
                    data: scores,
                    borderColor: "#2563eb",
                    backgroundColor: "#93c5fd",
                    tension: 0.1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: "Points Scored"
                        }
                    }
                }
            }
        }
    );
}


// Search button event
document.getElementById("search-button").addEventListener(
    "click", searchTeams
);