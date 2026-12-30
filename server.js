// Маленький веб-сервер без зависимостей
const http = require('node:http');

const port = process.env.PORT || 3000;
const version = '2';
const greeting = process.env.GREETING || 'Привет из Coolify!';
const greeting …:

const server = http.createServer((req, res) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);

  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<h1>${greeting}</h1><p>Версия ${version}</p>`);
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
