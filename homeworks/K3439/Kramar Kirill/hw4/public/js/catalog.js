let allRecipes = [];
const filters = byId('filters');
function renderCatalog() {
  const query = byId('query').value.trim().toLowerCase();
  const ingredient = byId('ingredient').value.trim().toLowerCase();
  const found = allRecipes.filter(r =>
    r.title.toLowerCase().includes(query) &&
    r.ingredients.some(item => item.toLowerCase().includes(ingredient)) &&
    (!byId('type').value || r.type === byId('type').value) &&
    (!byId('level').value || r.level === byId('level').value)
  );
  byId('count').textContent = found.length ? 'Найдено рецептов: ' + found.length : 'Ничего не найдено. Измените или сбросьте фильтры.';
  byId('cards').innerHTML = found.map(r => `
    <div class="col-12 col-md-6 col-lg-4"><article class="card h-100">
      ${r.image ? `<img class="card-img-top" src="${esc(r.image)}" alt="${esc(r.title)}">` : ''}
      <div class="card-body d-flex flex-column">
        <p class="meta mb-2">${esc(r.type)} · ${esc(r.level)}</p>
        <h2 class="h4 card-title">${recipeLink(r)}</h2>
        <p>${esc(r.description)}</p>
        <p class="meta mt-auto mb-0">${esc(r.author)} · ${icon('clock')} ${esc(r.minutes)} мин</p>
      </div></article></div>`).join('');
}
filters.addEventListener('input', renderCatalog);
filters.addEventListener('reset', () => requestAnimationFrame(renderCatalog));
filters.addEventListener('submit', event => event.preventDefault());
byId('count').textContent = 'Загрузка рецептов…';
api('recipes').then(result => { allRecipes = result; renderCatalog(); }).catch(error => {
  byId('count').textContent = '';
  showError(error);
});
