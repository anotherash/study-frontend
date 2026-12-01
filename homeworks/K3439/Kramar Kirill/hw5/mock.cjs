const fs = require('node:fs')
const jsonServer = require('json-server')

if (!fs.existsSync('db.json')) fs.copyFileSync('seed.json', 'db.json')
const app = jsonServer.create()
app.use('/api', jsonServer.router('db.json'))
app.listen(3185, '127.0.0.1', () => console.log('API: http://127.0.0.1:3185/api/recipes'))
