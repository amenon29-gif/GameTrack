const list = document.querySelector('#favorites-list');
const status = document.querySelector('#favorites-status');

async function loadFavorites() {
  const response = await fetch('/favorites');
  if (!response.ok) throw new Error('Could not load favorites.');

  const favorites = await response.json();
  list.replaceChildren();

  for (const favorite of favorites) {
    const item = document.createElement('li');
  
    const savedDate = dayjs(favorite.created_at).format('MMMM D, YYYY');
  
    item.textContent =
      `${favorite.team_name} (${favorite.league}) | Saved: ${savedDate}`;
  
    const removeButton = document.createElement('button');
    removeButton.textContent = 'Remove';
    removeButton.className = 'remove-favorite';
  
    removeButton.onclick = function() {
      removeFavorite(favorite);
    };
  
    item.append(removeButton);
    list.append(item);
  }

  status.textContent = favorites.length ? '' : 'No favorites yet.';
}

// Remove a saved team
async function removeFavorite(favorite) {
  try {
    const response = await fetch('/favorite', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        league: favorite.league,
        teamId: favorite.team_id
      })
    });

    if (!response.ok) {
      const data = await response.json();
      console.log(response.status, data);
      throw new Error(data.error || 'Could not remove favorite.');
    }

    await loadFavorites();
    status.textContent = 'Favorite removed.';

  } catch (error) {
    status.textContent = error.message;
  }
}

loadFavorites()
  .catch((error) => { status.textContent = error.message; });