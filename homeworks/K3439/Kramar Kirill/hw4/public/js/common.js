const sessionKey = 'kitchen.hw4.session';
const session = JSON.parse(sessionStorage.getItem(sessionKey) || 'null');
const currentUser = session?.user;
const byId = id => document.getElementById(id);

async function api(path, method = 'GET', body) {
  const headers = {};
  if (session) headers.Authorization = 'Bearer ' + session.accessToken;
  if (body) headers['Content-Type'] = 'application/json';
  let response;
  try {
    response = await fetch('/api/' + path, { method, headers, body: JSON.stringify(body) });
  } catch {
    throw new Error('Нет связи с сервером. Проверьте подключение и повторите попытку.');
  }
  if (response.status === 401 && session) {
    sessionStorage.removeItem(sessionKey);
    location.replace('login.html?expired=1');
    throw new Error('Сессия истекла.');
  }
  if (!response.ok) {
    const message = path === 'login' ? 'Проверьте почту и пароль.'
      : path === 'register' ? 'Не удалось создать профиль. Проверьте имя и почту, возможно, она уже занята.'
      : response.status === 404 ? 'Рецепт не найден.' : 'Сервер отклонил запрос. Попробуйте ещё раз.';
    throw new Error(message);
  }
  return response.json();
}
function showError(error) {
  let box = byId('page-error');
  if (!box) {
    box = document.createElement('p');
    box.id = 'page-error';
    box.className = 'alert alert-danger';
    box.setAttribute('role', 'alert');
    byId('main').prepend(box);
  }
  box.textContent = error.message;
}
// Пользовательский текст вставляем в HTML только после экранирования.
function esc(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}
function recipeLink(r) {
  return '<a href="recipe.html?id=' + encodeURIComponent(r.id) + '">' + esc(r.title) + '</a>';
}
if (currentUser) {
  const login = document.querySelector('nav a[href="login.html"]');
  login.remove();
}

// У каждой декоративной иконки рядом есть видимая текстовая подпись.
function icon(id) {
  return `<svg class="icon" aria-hidden="true" focusable="false"><use href="assets/icons.svg#${id}"></use></svg>`;
}
