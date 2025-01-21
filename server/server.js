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

// Holds the nicknames of people who are typing
const typerslist = new Set();


// On client connection
io.on('connection', (socket) => {
	const nick = socket.handshake.auth.nick;
	console.log(`User ${socket.id} connected with nickname ${nick}`);
	userlist[socket.id] = nick;

	// Only sends nicknames to clients
	io.emit('userlist update', Object.values(userlist));
	io.emit('user joined', nick);

	socket.on('chat message', (msg) => {
		console.log(`message by ${nick}: ${msg}`);
		io.emit('chat message', { nick, msg });
	});

	socket.on('disconnect', () => {
		console.log(`User ${socket.id} (nicknamed ${nick}) disconnected`);
		delete userlist[socket.id];

		// Only sends nicknames to clients
		io.emit('userlist update', Object.values(userlist));
		io.emit('user left', nick);
	});

	socket.on('started typing', () => {
		typerslist.add(nick);
		io.emit('typers update', Array.from(typerslist));
	});
	socket.on('stopped typing', () => {
		typerslist.delete(nick);
		io.emit('typers update', Array.from(typerslist));
	});
});


// Listening on port 2000.
server.listen(2000, () => {
	console.log('Listening at http://localhost:2000');
});
