import express from 'express';
import { createServer } from 'node:http';
import { fileURLToPath } from 'url'
import { join, dirname } from 'path';
import { Server } from 'socket.io';

// Initializing the app
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const app = express();
const server = createServer(app);
const io = new Server(server);

app.use(express.static(join(__dirname, '../public/')));

// On client connection
io.on('connection', (socket) => {
	console.log(`User ${socket.id} connected`);
	io.emit('user joined', socket.id);

	socket.on('chat message', (msg) => {
		console.log('message: ' + msg);
		io.emit('chat message', msg);
	});

	socket.on('disconnect', () => {
		console.log(`User ${socket.id} disconnected`);
		io.emit('user left', socket.id);
	});
});

// Listening on port 2000.
server.listen(2000, () => {
	console.log('Listening at http://localhost:2000');
});
