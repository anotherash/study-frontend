async function loadDetail() {
  const id = new URLSearchParams(location.search).get('id');
  if (!id) throw new Error('Рецепт не найден.');
  const recipe = await api('recipes/' + encodeURIComponent(id));
  const [reviews, likes, saved, following] = await Promise.all([
    api('comments'), api('likes'), currentUser ? api('saved') : [], currentUser ? api('following') : []
  ]);
  const listItems = items => items.map(item => '<li>' + esc(item) + '</li>').join('');
  function showComments() {
    const comments = reviews.filter(comment => comment.recipeId === recipe.id);
    byId('comments').innerHTML = comments.length ? comments.map(comment =>
      `<li><strong>${esc(comment.name)}</strong><p>${esc(comment.text)}</p></li>`
    ).join('') : '<li>Пока нет комментариев.</li>';
  }
  function showActions() {
    byId('likes').textContent = 'Отметок «Нравится»: ' + likes.filter(row => row.recipeId === recipe.id).length;
    if (!currentUser) return;
    const actions = [
      ['saved', saved, 'bookmark', 'В избранном'],
      ['likes', likes, 'heart', 'Нравится'],
      ['following', following, 'follow', 'Подписка на автора']
    ];
    for (const [resource, rows, iconId, label] of actions) {
      if (resource === 'following' && recipe.userId === currentUser.id) continue;
      const existing = rows.find(row => row.userId === currentUser.id &&
        (resource === 'following' ? row.authorId === recipe.userId : row.recipeId === recipe.id));
      const id = resource === 'likes' ? 'liked' : resource;
      let button = byId(id);
      if (!button) {
        button = document.createElement('button');
        button.id = id;
        button.className = 'btn btn-outline-success';
        button.innerHTML = icon(iconId) + ' ' + label;
        byId('actions').append(button);
      }
      button.setAttribute('aria-pressed', String(Boolean(existing)));
      button.onclick = async () => {
        if (button.getAttribute('aria-disabled') === 'true') return;
        button.setAttribute('aria-disabled', 'true');
        try {
          if (existing) {
            await api(resource + '/' + existing.id, 'DELETE');
            rows.splice(rows.indexOf(existing), 1);
          } else {
            rows.push(await api(resource, 'POST', { userId: currentUser.id, recipeId: recipe.id }));
          }
          showActions();
        } catch (error) { showError(error); }
        finally { button.removeAttribute('aria-disabled'); }
      };
    }
  }
  document.title = recipe.title + ' | Кулинарная тетрадь';
  byId('detail').innerHTML = `
    <h1>${esc(recipe.title)}</h1>
    <p class="meta">${esc(recipe.author)} · ${esc(recipe.type)} · ${esc(recipe.level)} · ${icon('clock')} ${esc(recipe.minutes)} мин</p>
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
    <h2 class="h3">${icon('comment')} Комментарии</h2><ul class="list-unstyled" id="comments" aria-live="polite"></ul>
    ${currentUser ? `<form id="review"><label for="message" class="form-label">Ваш комментарий</label>
      <textarea class="form-control mb-2" id="message" required maxlength="1000"></textarea>
      <button class="btn btn-success">Добавить комментарий</button></form>`
      : '<p><a href="login.html">Войдите</a>, чтобы сохранить рецепт, поставить лайк, подписаться или написать комментарий.</p>'}`;
  showActions();
  showComments();
  byId('review')?.addEventListener('submit', async event => {
    event.preventDefault();
    const text = byId('message').value.trim();
    if (!text) {
      byId('message').setCustomValidity('Введите текст комментария.');
      byId('message').reportValidity();
      byId('message').oninput = () => byId('message').setCustomValidity('');
      return;
    }
    const form = event.target;
    const button = form.querySelector('button');
    button.disabled = true;
    try {
      reviews.push(await api('comments', 'POST', { userId: currentUser.id, recipeId: recipe.id, text }));
      form.reset();
      showComments();
    } catch (error) { showError(error); }
    finally { button.disabled = false; }
  });
}
loadDetail().catch(showError);
