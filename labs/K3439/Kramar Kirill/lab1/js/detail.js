const recipe = allRecipes.find(r => r.id === new URLSearchParams(location.search).get('id'));
const listItems = items => items.map(item => '<li>' + esc(item) + '</li>').join('');
function showComments() {
  const comments = reviews.filter(comment => comment.recipeId === recipe.id);
  byId('comments').innerHTML = comments.length ? comments.map(comment =>
    `<li><strong>${esc(comment.name)}</strong><p>${esc(comment.text)}</p></li>`
  ).join('') : '<li>Пока нет комментариев.</li>';
}
function showActions() {
  const authorKey = recipe.owner || recipe.author;
  const likes = users.filter(user => user.liked.includes(recipe.id)).length;
  byId('likes').textContent = 'Отметок «Нравится»: ' + likes;
  if (!currentUser) return;
  const actions = [
    ['saved', recipe.id, 'В избранное', 'Убрать из избранного'],
    ['liked', recipe.id, 'Нравится', 'Убрать лайк']
  ];
  if (recipe.owner !== currentUser.email) actions.push(['following', authorKey, 'Подписаться на автора', 'Отписаться']);
  for (const [key, value, off, on] of actions) {
    let button = byId(key);
    if (!button) {
      button = document.createElement('button');
      button.id = key;
      button.className = 'btn btn-outline-success';
      byId('actions').append(button);
      button.addEventListener('click', () => {
        currentUser[key] = currentUser[key].includes(value)
          ? currentUser[key].filter(item => item !== value) : [...currentUser[key], value];
        saveUsers();
        showActions();
      });
    }
    const selected = currentUser[key].includes(value);
    button.textContent = selected ? on : off;
    button.setAttribute('aria-pressed', String(selected));
  }
}
if (!recipe) {
  byId('detail').innerHTML = '<h1>Рецепт не найден</h1><p>Выберите блюдо в каталоге.</p>';
} else {
  document.title = recipe.title + ' | Кулинарная тетрадь';
  byId('detail').innerHTML = `
    <h1>${esc(recipe.title)}</h1>
    <p class="meta">${esc(recipe.author)} · ${esc(recipe.type)} · ${esc(recipe.level)} · ${esc(recipe.minutes)} мин</p>
    <p class="lead">${esc(recipe.description)}</p>
    ${recipe.image ? `<img class="detail-image rounded" src="${esc(recipe.image)}" alt="${esc(recipe.title)}">` : ''}
    <div class="row g-4 my-2">
      <section class="col-md-4"><h2 class="h3">Ингредиенты</h2><ul>${listItems(recipe.ingredients)}</ul></section>
      <section class="col-md-8"><h2 class="h3">Приготовление</h2><ol>${listItems(recipe.steps)}</ol></section>
    </div>
    ${recipe.video ? `<details class="mb-4"><summary>Видео приготовления</summary>
      <div class="ratio ratio-16x9 mt-2"><iframe loading="lazy" title="Видео: ${esc(recipe.title)}" src="https://www.youtube-nocookie.com/embed/${recipe.video}" allowfullscreen></iframe></div>
      <a href="https://www.youtube.com/watch?v=${recipe.video}">Посмотреть на YouTube</a></details>` : ''}
    <p id="likes" role="status"></p><div id="actions" class="d-flex flex-wrap gap-2 mb-4"></div>
    <h2 class="h3">Комментарии</h2><ul class="list-unstyled" id="comments" aria-live="polite"></ul>
    ${currentUser ? `<form id="review"><label for="message" class="form-label">Ваш комментарий</label>
      <textarea class="form-control mb-2" id="message" required maxlength="1000"></textarea>
      <button class="btn btn-success">Добавить комментарий</button></form>`
      : '<p><a href="login.html">Войдите</a>, чтобы сохранить рецепт, поставить лайк, подписаться или написать комментарий.</p>'}`;
  showActions();
  showComments();
  byId('review')?.addEventListener('submit', event => {
    event.preventDefault();
    const text = byId('message').value.trim();
    if (!text) return;
    reviews.push({ recipeId: recipe.id, name: currentUser.name, text });
    localStorage.setItem('kitchen.comments', JSON.stringify(reviews));
    event.target.reset();
    showComments();
  });
}
