const list = document.querySelector('#favorites-list');
const status = document.querySelector('#favorites-status');
const saveButton = document.querySelector('[data-favorite]');

async function loadFavorites() {
  const response = await fetch('/favorites');
  if (!response.ok) throw new Error('Could not load favorites.');

  const favorites = await response.json();
  list.replaceChildren();

  for (const favorite of favorites) {
    const item = document.createElement('li');
    item.textContent = `${favorite.team_name} (${favorite.league})`;
    list.append(item);
  }

  status.textContent = favorites.length ? '' : 'No favorites yet.';
}

saveButton.addEventListener('click', async () => {
  saveButton.disabled = true;

  try {
    const response = await fetch('/favorite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        league: saveButton.dataset.league,
        teamId: saveButton.dataset.teamId,
        teamName: saveButton.dataset.teamName
      })
    });

    if (!response.ok) throw new Error('Could not save this team.');

    await loadFavorites();
    status.textContent = 'Favorite saved.';
  } catch (error) {
    status.textContent = error.message;
  } finally {
    saveButton.disabled = false;
  }
});

loadFavorites()
  .then(() => { saveButton.disabled = false; })
  .catch((error) => { status.textContent = error.message; });