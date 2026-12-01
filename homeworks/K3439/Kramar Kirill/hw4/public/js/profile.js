function recipeList(items, empty) {
  return items.length ? '<ul>' + items.map(r => '<li>' + recipeLink(r) + '</li>').join('') + '</ul>' : '<p>' + empty + '</p>';
}
async function loadProfile() {
  if (!currentUser) {
    byId('profile').innerHTML = '<p>Войдите, чтобы открыть избранное, публикации и подписки.</p><a class="btn btn-success" href="login.html">Войти</a> <a class="btn btn-outline-success" href="register.html">Регистрация</a>';
  } else {
    const [allRecipes, saved, following] = await Promise.all(['recipes', 'saved', 'following'].map(path => api(path)));
    const followedNames = following.map(row => row.author);
    byId('profile').innerHTML = `
      <p>${esc(currentUser.name)} · ${esc(currentUser.email)} <button id="logout" class="btn btn-sm btn-outline-secondary ms-2">Выйти</button></p>
      <div class="row g-3 my-3">
        <section class="col-md-4"><div class="card h-100 p-3"><h2 class="h4">Избранное</h2>${recipeList(allRecipes.filter(r => saved.some(row => row.recipeId === r.id)), 'Сохранённых рецептов пока нет.')}</div></section>
        <section class="col-md-4"><div class="card h-100 p-3"><h2 class="h4">Мои публикации</h2>${recipeList(allRecipes.filter(r => r.userId === currentUser.id), 'Вы ещё не публиковали рецепты.')}</div></section>
        <section class="col-md-4"><div class="card h-100 p-3"><h2 class="h4">Подписки</h2>${followedNames.length ? '<ul>' + followedNames.map(name => '<li>' + esc(name) + '</li>').join('') + '</ul>' : '<p>Вы пока ни на кого не подписаны.</p>'}</div></section>
      </div>
      <details><summary>Опубликовать рецепт</summary>
        <form class="card mt-3 p-3 d-grid gap-2" id="publish">
          <label for="title">Название</label><input id="title" class="form-control" required maxlength="90">
          <label for="description">Краткое описание</label><input id="description" class="form-control" required maxlength="220">
          <label for="type">Тип блюда</label><select class="form-select" id="type"><option>Основное блюдо</option><option>Салат</option><option>Завтрак</option></select>
          <label for="level">Сложность</label><select id="level" class="form-select"><option>Легко</option><option>Средне</option></select>
          <label for="minutes">Время в минутах</label><input type="number" class="form-control" id="minutes" min="1" max="1440" required>
          <label for="ingredients">Ингредиенты, каждый с новой строки</label><textarea class="form-control" id="ingredients" required></textarea>
          <label for="steps">Шаги приготовления, каждый с новой строки</label><textarea class="form-control" id="steps" required></textarea>
          <p role="alert" id="error" class="text-danger mb-0"></p><button class="btn btn-success">Опубликовать</button>
        </form></details>`;
    byId('logout').onclick = () => { sessionStorage.removeItem(sessionKey); location.href = 'index.html'; };
    byId('publish').onsubmit = async event => {
      event.preventDefault();
      const value = key => byId(key).value.trim();
      const lines = key => value(key).split('\n').map(line => line.trim()).filter(Boolean);
      const empty = ['title', 'description', 'ingredients', 'steps'].find(key => !value(key));
      if (empty) {
        const field = byId(empty);
        field.setCustomValidity('Введите текст в это поле.');
        field.reportValidity();
        field.oninput = () => field.setCustomValidity('');
        return;
      }
      const post = { userId: currentUser.id, title: value('title'), description: value('description'),
        type: value('type'), level: value('level'), minutes: Number(value('minutes')),
        ingredients: lines('ingredients'), steps: lines('steps') };
      const button = byId('publish').querySelector('button');
      button.disabled = true;
      try {
        const result = await api('recipes', 'POST', post);
        location.href = 'recipe.html?id=' + encodeURIComponent(result.id);
      } catch (error) { byId('error').textContent = error.message; }
      finally { button.disabled = false; }
    };
  }
}
loadProfile().catch(showError);
