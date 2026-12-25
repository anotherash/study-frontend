// JSON Server отдаёт страницы и API с одного адреса.
const jsonServer = require('json-server');
const auth = require('json-server-auth');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const app = jsonServer.create();
const dbFile = process.env.RECIPES_DB || path.join(__dirname, 'db.json');
if (!fs.existsSync(dbFile)) fs.copyFileSync(path.join(__dirname, 'seed.json'), dbFile);
const router = jsonServer.router(dbFile);
app.db = router.db;
app.use(jsonServer.defaults({ static: path.join(__dirname, 'public'), noCors: true, logger: false }));
app.use(jsonServer.bodyParser);

const resources = ['recipes', 'comments', 'likes', 'saved', 'following'];
const relations = ['likes', 'saved', 'following'];
const privateLists = ['saved', 'following'];
const clean = value => typeof value === 'string' ? value.trim() : '';
const searchFields = ['title', 'type', 'level', 'ingredient', 'page', 'limit'];

// Разрешаем только маршруты приложения. Права проверяет json-server-auth.
app.use('/api', (req, res, next) => {
  const [, resource, id, extra] = req.path.split('/');
  const hasQuery = Object.keys(req.query).length > 0;
  const catalogQuery = req.method === 'GET' && resource === 'recipes' && !id;
  if (extra !== undefined || (hasQuery && (!catalogQuery || !Object.keys(req.query).every(key => searchFields.includes(key))))) {
    return res.sendStatus(404);
  }
  if (!id && ['register', 'login'].includes(resource) && req.method === 'POST') {
    const { email, password, name } = req.body;
    if (!clean(email) || typeof password !== 'string' || (resource === 'register' && !clean(name))) {
      return res.status(400).json('Проверьте поля формы.');
    }
    req.body = { email: clean(email).toLowerCase(), password };
    if (resource === 'register') req.body.name = clean(name).slice(0, 60);
    return next();
  }
  if (resource === 'profile') {
    if (id || req.method !== 'GET') return res.sendStatus(405);
    req.url = '/660/profile';
    return next();
  }
  if (!resources.includes(resource)) return res.sendStatus(404);
  const read = req.method === 'GET';
  const create = req.method === 'POST' && !id;
  const remove = req.method === 'DELETE' && id && relations.includes(resource);
  if (!(read || create || remove)) return res.sendStatus(405);
  if (id && !app.db.get(resource).getById(id).value()) return res.sendStatus(404);
  // 660: чтение личного списка после входа. 644: запись только от имени владельца.
  const personalDetail = resource === 'recipes' && id && req.headers.authorization;
  req.url = '/' + (read && (privateLists.includes(resource) || personalDetail) ? '660' : '644') + req.url;
  next();
}, auth, (req, res, next) => {
  const [, resource, id] = req.path.split('/');
  const userId = req.claims?.sub;
  const own = row => userId != null && String(row.userId) === userId;
  if (resource === 'profile') {
    if (!userId) return res.sendStatus(401);
    const recipes = app.db.get('recipes').value();
    const savedIds = new Set(app.db.get('saved').value().filter(own).map(row => row.recipeId));
    const summary = ({ id, title }) => ({ id, title });
    res.set('Cache-Control', 'private, no-store');
    return res.json({
      posts: recipes.filter(own).map(summary),
      saved: recipes.filter(recipe => savedIds.has(recipe.id)).map(summary),
      following: app.db.get('following').value().filter(own)
    });
  }
  if (req.method === 'GET' && resource === 'recipes' && id) {
    const recipe = app.db.get('recipes').getById(id).value();
    const forRecipe = row => row.recipeId === recipe.id;
    const likes = app.db.get('likes').value().filter(forRecipe);
    res.set('Cache-Control', 'private, no-store');
    return res.json({
      ...recipe,
      comments: app.db.get('comments').value().filter(forRecipe),
      likeCount: likes.length,
      relations: {
        likes: likes.find(own)?.id ?? null,
        saved: app.db.get('saved').value().find(row => own(row) && forRecipe(row))?.id ?? null,
        following: app.db.get('following').value().find(row => own(row) && row.authorId === recipe.userId)?.id ?? null
      }
    });
  }
  if (req.method === 'GET' && resource === 'recipes' && !id && Object.keys(req.query).length) {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 2);
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 50 ||
        ['title', 'type', 'level', 'ingredient'].some(key => req.query[key] !== undefined && typeof req.query[key] !== 'string')) {
      return res.sendStatus(400);
    }
    const title = clean(req.query.title).toLocaleLowerCase('ru');
    const ingredient = clean(req.query.ingredient).toLocaleLowerCase('ru');
    const found = app.db.get('recipes').value().filter(recipe =>
      recipe.title.toLocaleLowerCase('ru').includes(title) &&
      (!req.query.type || recipe.type === req.query.type) &&
      (!req.query.level || recipe.level === req.query.level) &&
      recipe.ingredients.some(item => item.toLocaleLowerCase('ru').includes(ingredient))
    );
    res.set('X-Total-Count', String(found.length));
    return res.json(found.slice((page - 1) * limit, page * limit));
  }
  if (req.method === 'GET' && privateLists.includes(resource)) {
    const rows = app.db.get(resource).value().filter(own);
    if (!id) return res.json(rows);
    const row = rows.find(item => String(item.id) === id);
    return row ? res.json(row) : res.sendStatus(404);
  }
  // У социального действия нет дочерних записей. Удаляем только проверенную связь.
  if (req.method === 'DELETE' && relations.includes(resource)) {
    app.db.get(resource).removeById(id).write();
    return res.json({});
  }
  if (req.method !== 'POST') return next();
  const user = app.db.get('users').getById(userId).value();
  if (!user) return res.sendStatus(401);
  const input = req.body;
  const row = { id: randomUUID(), userId: user.id };
  if (resource === 'recipes') {
    for (const key of ['title', 'description', 'type', 'level']) row[key] = clean(input[key]);
    row.minutes = Number(input.minutes);
    for (const key of ['ingredients', 'steps']) row[key] = Array.isArray(input[key]) ? input[key].map(clean).filter(Boolean) : [];
    if (!row.title || !row.description || !['Основное блюдо','Салат','Завтрак'].includes(row.type) ||
        !['Легко','Средне'].includes(row.level) || !Number.isInteger(row.minutes) || row.minutes < 1 ||
        row.minutes > 1440 || !row.ingredients.length || !row.steps.length) return res.sendStatus(400);
    row.author = user.name;
  } else {
    const recipe = app.db.get('recipes').getById(input.recipeId).value();
    if (!recipe) return res.status(400).json('Рецепт не найден.');
    if (resource === 'following') {
      if (recipe.userId === user.id) return res.sendStatus(400);
      row.authorId = recipe.userId;
      row.author = recipe.author;
    } else row.recipeId = recipe.id;
    if (resource === 'comments') {
      row.text = clean(input.text);
      if (!row.text || row.text.length > 1000) return res.sendStatus(400);
      row.name = user.name;
    } else {
      const field = resource === 'following' ? 'authorId' : 'recipeId';
      const existing = app.db.get(resource).find({ userId: user.id, [field]: row[field] }).value();
      if (existing) return res.json(existing);
    }
  }
  req.body = row;
  next();
}, router);
const port = Number(process.env.PORT || 3186);
app.listen(port, '127.0.0.1', () => console.log('Кулинарная тетрадь: http://127.0.0.1:' + port));
