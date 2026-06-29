const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Servir archivos estáticos del frontend desde la carpeta 'public'
app.use(express.static(path.join(__dirname, 'public')));

// Listado predefinido de amigos y sus ubicaciones (pueden ser modificados/añadidos en tiempo de ejecución)
// Coordenadas simuladas cerca del centro de Buenos Aires (Obelisco) para facilitar pruebas de proximidad
const FRIENDS_DATABASE = {
  "Juan": { name: "Juan", lat: -34.603722, lng: -58.381592, address: "Av. Corrientes 1000 (Obelisco)" },
  "Pedro": { name: "Pedro", lat: -34.604500, lng: -58.383000, address: "Cerrito 300 (A 150m)" },
  "Maria": { name: "María", lat: -34.602500, lng: -58.380000, address: "Av. Diagonal Norte 800 (A 180m)" },
  "Ana": { name: "Ana", lat: -34.605000, lng: -58.380000, address: "Pellegrini 400 (A 200m)" }
};

// Almacén de usuarios conectados en tiempo real: { nombreUsuario: socketId }
const activeUsers = new Map();

io.on('connection', (socket) => {
  console.log(`Nuevo cliente conectado: ${socket.id}`);

  // Registro de identidad del usuario
  socket.on('register-user', (username) => {
    if (!username) return;
    
    // Si el usuario ya estaba registrado en otro socket, lo desconectamos del anterior
    if (activeUsers.has(username)) {
      const oldSocketId = activeUsers.get(username);
      const oldSocket = io.sockets.sockets.get(oldSocketId);
      if (oldSocket) {
        oldSocket.emit('force-disconnect', 'Iniciaste sesión en otro dispositivo.');
        oldSocket.disconnect(true);
      }
    }

    activeUsers.set(username, socket.id);
    socket.username = username;
    console.log(`Usuario registrado: ${username} con socket: ${socket.id}`);
    
    // Notificar a todos sobre el estado online de los usuarios
    broadcastOnlineUsers();
  });

  // Escuchar el evento de toque de timbre
  socket.on('ring-doorbell', ({ from, to }) => {
    console.log(`Intento de timbre de ${from} para ${to}`);
    
    const targetSocketId = activeUsers.get(to);
    
    if (targetSocketId) {
      // El amigo está online, le enviamos la alerta de timbre
      io.to(targetSocketId).emit('doorbell-ring', { from });
      // Confirmamos al emisor que el timbre fue enviado con éxito
      socket.emit('ring-sent-success', { to });
    } else {
      // El amigo no está conectado
      socket.emit('ring-failed', { to, reason: 'El amigo no está conectado a la aplicación en este momento.' });
    }
  });

  // Manejar desconexiones
  socket.on('disconnect', () => {
    if (socket.username) {
      console.log(`Usuario desconectado: ${socket.username}`);
      activeUsers.delete(socket.username);
      broadcastOnlineUsers();
    }
  });
});

// Función para notificar a todos los clientes quiénes están online
function broadcastOnlineUsers() {
  const onlineList = Array.from(activeUsers.keys());
  io.emit('online-users-list', onlineList);
}

server.listen(PORT, '0.0.0.0', () => {
  console.log(`=============================================================`);
  console.log(`Servidor de Timbre Virtual corriendo en http://localhost:${PORT}`);
  console.log(`Accede desde otros dispositivos usando tu IP local.`);
  console.log(`=============================================================`);
});
