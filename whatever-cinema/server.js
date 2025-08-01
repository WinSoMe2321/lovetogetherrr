const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PASSWORD = 'lovetogether2321';

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

app.post('/room', (req, res) => {
  const { password } = req.body;
  if (password === PASSWORD) {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  } else {
    res.send('<h1>Incorrect password</h1><a href="/">Go back</a>');
  }
});

io.on('connection', (socket) => {
  socket.on('video-control', (data) => {
    socket.broadcast.emit('video-control', data);
  });

  socket.on('chat-message', (msg) => {
    socket.broadcast.emit('chat-message', msg);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
