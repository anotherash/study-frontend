// Это локальная имитация входа для ЛР1, все данные доступны владельцу браузера.
async function digest(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('');
}
byId('account').addEventListener('submit', async event => {
  event.preventDefault();
  const email = byId('email').value.trim().toLowerCase();
  const password = await digest(byId('password').value);
  const existing = users.find(user => user.email === email);
  if (byId('name')) {
    const name = byId('name').value.trim();
    if (!name || existing) {
      byId('error').textContent = existing ? 'Профиль с такой почтой уже есть.' : 'Введите имя.';
      return;
    }
    users.push({ email, password, name, saved: [], liked: [], following: [] });
    saveUsers();
  } else if (!existing || existing.password !== password) {
    byId('error').textContent = 'Проверьте почту и пароль.';
    return;
  }
  sessionStorage.setItem('kitchen.session', email);
  location.href = 'profile.html';
});
