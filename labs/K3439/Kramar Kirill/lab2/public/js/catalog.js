const filters = byId('filters');
const pageSize = 2;
let page = 1;
let total = 0;
let requestNumber = 0;
let inputTimer;

function renderCatalog(recipes) {
  byId('cards').innerHTML = recipes.map(r => `
    <div class="col-12 col-md-6 col-lg-4"><article class="card h-100">
      ${r.image ? `<img class="card-img-top" src="${esc(r.image)}" alt="${esc(r.title)}">` : ''}
      <div class="card-body d-flex flex-column">
        <p class="meta mb-2">${esc(r.type)} · ${esc(r.level)}</p>
        <h2 class="h4 card-title">${recipeLink(r)}</h2>
        <p>${esc(r.description)}</p>
        <p class="meta mt-auto mb-0">${esc(r.author)} · ${esc(r.minutes)} мин</p>
      </div></article></div>`).join('');
  byId('count').textContent = total ? 'Найдено рецептов: ' + total : 'Ничего не найдено. Измените или сбросьте фильтры.';
  byId('page-status').textContent = total ? `Страница ${page} из ${Math.ceil(total / pageSize)}` : '';
  byId('previous').disabled = page <= 1;
  byId('next').disabled = page * pageSize >= total;
}

async function loadCatalog() {
  const ownRequest = ++requestNumber;
  const params = new URLSearchParams({ page: String(page), limit: String(pageSize) });
  for (const [field, input] of [['title', 'query'], ['type', 'type'], ['level', 'level'], ['ingredient', 'ingredient']]) {
    const value = byId(input).value.trim();
    if (value) params.set(field, value);
  }
  byId('count').textContent = 'Загрузка рецептов…';
  try {
    const result = await api('recipes?' + params, 'GET', undefined, true);
    if (ownRequest !== requestNumber) return;
    total = result.total;
    renderCatalog(result.data);
  } catch (error) {
    if (ownRequest !== requestNumber) return;
    byId('count').textContent = '';
    showError(error);
  }
}

filters.addEventListener('input', () => {
  page = 1;
  clearTimeout(inputTimer);
  inputTimer = setTimeout(loadCatalog, 200);
});
filters.addEventListener('reset', () => {
  page = 1;
  clearTimeout(inputTimer);
  requestAnimationFrame(loadCatalog);
});
filters.addEventListener('submit', event => event.preventDefault());
byId('previous').addEventListener('click', () => { if (page > 1) { page--; loadCatalog(); } });
byId('next').addEventListener('click', () => { if (page * pageSize < total) { page++; loadCatalog(); } });
loadCatalog();
