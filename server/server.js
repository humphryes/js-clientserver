import express from 'express';
import { createServer } from 'node:http';
import { fileURLToPath } from 'url'
import { join, dirname } from 'path';
import { Server } from 'socket.io';

// Initializing the app
const app = express();
const server = createServer(app);
const io = new Server(server);

// Serves index.html
app.get('/', (req, res) => {
  res.send('<h1>Hello, world</h1>');
});

// Listening on port 2000.
server.listen(2000, () => {
    console.log('listening at http://localhost:2000');
});
