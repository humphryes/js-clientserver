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

// Holds every connected client's socket.id and nickname as a key-value pair
const userlist = {}

// On client connection
io.on('connection', (socket) => {
	const nick = socket.handshake.auth.nick;
	userlist[socket.id] = nick;
	console.log(`User ${socket.id} connected with nickname ${nick}`);
	// Only sends nicknames to clients
	io.emit('userlist update', Object.values(userlist));
	io.emit('user joined', nick);

	socket.on('chat message', (msg) => {
		console.log(`message by ${nick}: ${msg}`);
		io.emit('chat message', { nick, msg });
	});

	socket.on('disconnect', () => {
		delete userlist[socket.id];
		console.log(`User ${socket.id} (nicknamed ${nick}) disconnected`);
		// Only sends nicknames to clients
		io.emit('userlist update', Object.values(userlist));
		io.emit('user left', nick);
	});
});

// Listening on port 2000.
server.listen(2000, () => {
	console.log('Listening at http://localhost:2000');
});
