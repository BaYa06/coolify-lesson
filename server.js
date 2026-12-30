// Маленький веб-сервер без зависимостей
const http = require('node:http');
const { Pool } = require('pg');

const port = process.env.PORT || 3000;
const version = '3';
const greeting = process.env.GREETING || 'Привет из Coolify!';

// Адрес базы берём из переменной окружения, пароля в коде нет
const db = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 3000 })
  : null;
// Без этого обрыв соединения (например, перезапуск базы) уронит приложение
db?.on('error', (err) => console.error('Ошибка базы:', err.message));

// Чтобы текст из базы не выполнялся в браузере как HTML
const escapeHtml = (text) =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function showWords(res) {
  const send = (status, body) => {
    res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(body);
  };

  if (!db) return send(500, 'Не задана переменная DATABASE_URL');

  try {
    const { rows } = await db.query('SELECT word, translation FROM words ORDER BY id');
    const items = rows.map((r) => `<li>${escapeHtml(r.word)} : ${escapeHtml(r.translation)}</li>`);
    send(200, `<h1>Слова из базы</h1><ul>${items.join('')}</ul>`);
  } catch (err) {
    // Подробности только в лог, посетителю их не показываем
    console.error('Ошибка базы:', err.message);
    send(500, 'Не получилось прочитать базу, смотрите логи');
  }
}

const server = http.createServer((req, res) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);

  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<h1>${greeting}</h1><p>Версия ${version}</p>`);
    return;
  }

  if (req.url === '/words') {
    showWords(res);
    return;
  }

  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Страница не найдена');
});

// 0.0.0.0, чтобы прокси мог достучаться до приложения внутри контейнера
server.listen(port, '0.0.0.0', () => console.log(`Сервер слушает порт ${port}`));
