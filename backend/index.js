// Steakzz Backend API
console.log('Steakzz Backend is running...');

const http = require('http');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    message: 'Steakzz Backend API',
    status: 'running'
  }));
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Steakzz Backend listening on port ${PORT}`);
});
