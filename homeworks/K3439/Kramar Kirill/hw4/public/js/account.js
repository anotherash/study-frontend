if (location.search === '?expired=1') byId('error').textContent = 'Сессия истекла. Войдите снова.';
byId('account').addEventListener('submit', async event => {
  event.preventDefault();
  const button = event.target.querySelector('button');
  const body = { email: byId('email').value.trim(), password: byId('password').value };
  if (byId('name')) body.name = byId('name').value.trim();
  button.disabled = true;
  try {
    const result = await api(byId('name') ? 'register' : 'login', 'POST', body);
    sessionStorage.setItem(sessionKey, JSON.stringify(result));
    location.href = 'profile.html';
  } catch (error) { byId('error').textContent = error.message; }
  finally { button.disabled = false; }
});
