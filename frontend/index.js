// Steakzz Frontend Application
console.log('Steakzz Frontend is running...');

const http = require('http');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Steakzz Frontend</title>
      </head>
      <body>
        <h1>Welcome to Steakzz Frontend</h1>
        <p>This is the Steakzz Frontend application.</p>
      </body>
    </html>
  `);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Steakzz Frontend listening on port ${PORT}`);
});
