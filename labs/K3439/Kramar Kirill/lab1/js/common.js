const users = JSON.parse(localStorage.getItem('kitchen.users') || '[]');
const activeEmail = sessionStorage.getItem('kitchen.session');
const currentUser = users.find(user => user.email === activeEmail);
const posts = JSON.parse(localStorage.getItem('kitchen.posts') || '[]');
const allRecipes = [...recipes, ...posts];
const reviews = JSON.parse(localStorage.getItem('kitchen.comments') || '[]');
const byId = id => document.getElementById(id);
function saveUsers() {
  localStorage.setItem('kitchen.users', JSON.stringify(users));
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
