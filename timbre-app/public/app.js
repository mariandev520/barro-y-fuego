// --- CONFIGURACIÓN DE BASE DE DATOS LOCAL DE AMIGOS ---
const FRIENDS = {
  "Juan": { name: "Juan", lat: -34.603722, lng: -58.381592, address: "Av. Corrientes 1000 (Obelisco)" },
  "Pedro": { name: "Pedro", lat: -34.604500, lng: -58.383000, address: "Cerrito 300 (A 150m)" },
  "Maria": { name: "María", lat: -34.602500, lng: -58.380000, address: "Av. Diagonal Norte 800 (A 180m)" },
  "Ana": { name: "Ana", lat: -34.605000, lng: -58.380000, address: "Pellegrini 400 (A 200m)" }
};

// Distancia en metros para considerar que se está "en la puerta"
const PROXIMITY_THRESHOLD = 50;

// --- ESTADOS GLOBALES DE LA APP ---
let currentUser = null;
let socket = null;
let userCoords = { lat: 0, lng: 0 };
let activeSimulation = "real"; // "real" o nombre de amigo simulado
let watchId = null;
let onlineUsers = [];

// Elementos de Mapa
let map = null;
let userMarker = null;
let friendMarkers = {};
let friendCircles = {};

// Elementos de Audio (Web Audio API)
let audioCtx = null;
let alarmGain = null;
let alarmInterval = null;

// --- ELEMENTOS DEL DOM ---
const setupScreen = document.getElementById('setup-screen');
const mainScreen = document.getElementById('main-screen');
const usernameSelect = document.getElementById('username-select');
const btnStart = document.getElementById('btn-start');
const btnLogout = document.getElementById('btn-logout');
const currentUserAvatar = document.getElementById('current-user-avatar');
const currentUserName = document.getElementById('current-user-name');
const gpsStatus = document.getElementById('gps-status');
const friendsList = document.getElementById('friends-list');
const alarmOverlay = document.getElementById('alarm-overlay');
const alarmFriendName = document.getElementById('alarm-friend-name');
const btnStopAlarm = document.getElementById('btn-stop-alarm');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');

// --- INICIALIZACIÓN ---

// Manejar ingreso a la app
btnStart.addEventListener('click', () => {
  const selectedUser = usernameSelect.value;
  if (!selectedUser) {
    showToast("Por favor, selecciona un usuario para continuar.");
    return;
  }
  
  // Inicializar audio en click del usuario (requerido por navegadores)
  initAudio();
  
  // Establecer usuario
  currentUser = selectedUser;
  currentUserAvatar.textContent = currentUser.charAt(0);
  currentUserName.textContent = currentUser;
  
  // Transición de pantallas
  setupScreen.classList.remove('active');
  mainScreen.classList.add('active');
  
  // Iniciar conexión WebSocket
  connectSocket();
  
  // Iniciar localización y mapa
  initMap();
  startTrackingLocation();
});

// Manejar cierre de sesión
btnLogout.addEventListener('click', () => {
  if (confirm("¿Estás seguro de que quieres salir?")) {
    stopTrackingLocation();
    if (socket) {
      socket.disconnect();
    }
    
    // Limpiar variables
    currentUser = null;
    socket = null;
    onlineUsers = [];
    
    // Regresar a la pantalla de setup
    mainScreen.classList.remove('active');
    setupScreen.classList.add('active');
    
    // Destruir mapa para permitir reinicialización limpia
    if (map) {
      map.remove();
      map = null;
    }
  }
});

// --- MANEJO DE WEBSOCKETS (SOCKET.IO) ---
function connectSocket() {
  socket = io();
  
  socket.on('connect', () => {
    console.log("Conectado al servidor socket");
    socket.emit('register-user', currentUser);
  });
  
  // Escuchar lista de usuarios conectados en tiempo real
  socket.on('online-users-list', (users) => {
    onlineUsers = users;
    renderFriends(); // Renderizar lista de amigos con su estado online actualizado
  });
  
  // Escuchar cuando nos tocan el timbre
  socket.on('doorbell-ring', ({ from }) => {
    triggerAlarm(from);
  });
  
  // Confirmación de timbre enviado
  socket.on('ring-sent-success', ({ to }) => {
    showToast(`🔔 ¡Hiciste sonar el timbre de ${to}!`, "success");
  });
  
  // Error al enviar timbre
  socket.on('ring-failed', ({ to, reason }) => {
    showToast(`❌ Error: ${reason}`, "error");
  });
  
  // Desconexión forzada
  socket.on('force-disconnect', (message) => {
    alert(message);
    location.reload();
  });
}

// --- LOCALIZACIÓN Y MAPA ---

// Inicializar Mapa Leaflet
function initMap() {
  if (map) return;
  
  // Posición inicial: Obelisco
  const initialLat = FRIENDS["Juan"].lat;
  const initialLng = FRIENDS["Juan"].lng;
  
  map = L.map('map', {
    zoomControl: true,
    attributionControl: false
  }).setView([initialLat, initialLng], 16);
  
  // Usar un diseño de mapa oscuro (CartoDB Dark Matter) que queda espectacular con el estilo
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    maxZoom: 19
  }).addTo(map);
  
  // Agregar marcadores para la casa de cada amigo
  Object.keys(FRIENDS).forEach(key => {
    if (key === currentUser) return; // No agregar marcador a nuestra propia casa como amigo
    
    const friend = FRIENDS[key];
    
    // Icono personalizado para las casas de amigos
    const houseIcon = L.divIcon({
      className: 'custom-house-marker',
      html: `<div class="house-marker-glow">🏠</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });
    
    // Marcador
    friendMarkers[key] = L.marker([friend.lat, friend.lng], { icon: houseIcon })
      .addTo(map)
      .bindPopup(`<b>Casa de ${friend.name}</b><br>${friend.address}`);
      
    // Círculo de área de timbre (50 metros)
    friendCircles[key] = L.circle([friend.lat, friend.lng], {
      color: '#8b5cf6',
      fillColor: '#8b5cf6',
      fillOpacity: 0.1,
      radius: PROXIMITY_THRESHOLD
    }).addTo(map);
  });
}

// Empezar a trackear geolocalización real
function startTrackingLocation() {
  gpsStatus.textContent = "Obteniendo GPS...";
  gpsStatus.className = "gps-badge offline";
  
  if (!navigator.geolocation) {
    showToast("Tu navegador no soporta geolocalización.");
    gpsStatus.textContent = "Sin soporte GPS";
    return;
  }
  
  const options = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 0
  };
  
  watchId = navigator.geolocation.watchPosition(
    (position) => {
      // Solo actualizar si la simulación está desactivada
      if (activeSimulation === "real") {
        updateUserLocation(position.coords.latitude, position.coords.longitude);
        gpsStatus.textContent = "GPS Activo";
        gpsStatus.className = "gps-badge online";
      }
    },
    (error) => {
      console.warn("Error GPS:", error);
      if (activeSimulation === "real") {
        gpsStatus.textContent = "Error GPS";
        gpsStatus.className = "gps-badge offline";
        showToast("No se pudo obtener tu ubicación GPS real. Usa el Simulador para realizar pruebas.");
      }
    },
    options
  );
}

function stopTrackingLocation() {
  if (watchId) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }
}

// Actualizar posición del usuario en el mapa y recalcular distancias
function updateUserLocation(lat, lng) {
  userCoords.lat = lat;
  userCoords.lng = lng;
  
  // Dibujar/actualizar el marcador del usuario
  if (map) {
    if (!userMarker) {
      // Icono de usuario personalizado
      const userIcon = L.divIcon({
        className: 'custom-user-marker',
        html: `<div class="user-marker-glow">📍</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });
      userMarker = L.marker([lat, lng], { icon: userIcon }).addTo(map);
    } else {
      userMarker.setLatLng([lat, lng]);
    }
    
    // Centrar mapa si es la primera actualización o se cambia de simulación
    map.panTo([lat, lng]);
  }
  
  // Recalcular distancias a cada amigo y actualizar UI
  renderFriends();
}

// --- FÓRMULA DE HAVERSINE PARA DISTANCIAS ---
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Radio de la tierra en metros
  const phi1 = lat1 * Math.PI / 180;
  const phi2 = lat2 * Math.PI / 180;
  const deltaPhi = (lat2 - lat1) * Math.PI / 180;
  const deltaLambda = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
            Math.cos(phi1) * Math.cos(phi2) *
            Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distancia en metros
}

// --- RENDERIZAR LISTA DE AMIGOS ---
function renderFriends() {
  friendsList.innerHTML = '';
  
  Object.keys(FRIENDS).forEach(key => {
    if (key === currentUser) return; // No mostrarse a sí mismo como amigo
    
    const friend = FRIENDS[key];
    const isOnline = onlineUsers.includes(key);
    
    // Calcular distancia
    let distanceText = "Calculando...";
    let isNear = false;
    
    if (userCoords.lat !== 0 && userCoords.lng !== 0) {
      const distance = calculateDistance(userCoords.lat, userCoords.lng, friend.lat, friend.lng);
      isNear = distance <= PROXIMITY_THRESHOLD;
      
      if (distance < 1000) {
        distanceText = `${Math.round(distance)} m`;
      } else {
        distanceText = `${(distance / 1000).toFixed(2)} km`;
      }
    }
    
    // Crear tarjeta de amigo
    const card = document.createElement('div');
    card.className = `friend-card ${isNear ? 'near-active' : ''}`;
    
    // Contenido
    card.innerHTML = `
      <div class="friend-info">
        <div class="friend-header-row">
          <span class="friend-online-dot ${isOnline ? 'active' : ''}" title="${isOnline ? 'Conectado' : 'Desconectado'}"></span>
          <span class="friend-name">${friend.name}</span>
        </div>
        <span class="friend-address">${friend.address}</span>
        <span class="friend-distance ${isNear ? 'near' : ''}">
          ${isNear ? '🚪 ¡Estás en la puerta!' : `📍 A ${distanceText}`}
        </span>
      </div>
      <button class="btn-ring ${isNear && isOnline ? 'enabled' : ''}" data-friend="${key}">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
        Tocar Timbre
      </button>
    `;
    
    // Configurar listener del botón de timbre
    const btnRing = card.querySelector('.btn-ring');
    btnRing.addEventListener('click', (e) => {
      if (!isNear) {
        showToast("No estás lo suficientemente cerca de la casa de tu amigo para tocar el timbre.");
        return;
      }
      if (!isOnline) {
        showToast(`${friend.name} no está conectado a la aplicación en este momento.`);
        return;
      }
      
      // Emitir toque de timbre al servidor
      socket.emit('ring-doorbell', { from: currentUser, to: key });
    });
    
    friendsList.appendChild(card);
    
    // Actualizar colores del rango del mapa en tiempo real
    if (friendCircles[key]) {
      if (isNear) {
        friendCircles[key].setStyle({ color: '#10b981', fillColor: '#10b981', fillOpacity: 0.25 });
      } else {
        friendCircles[key].setStyle({ color: '#8b5cf6', fillColor: '#8b5cf6', fillOpacity: 0.1 });
      }
    }
  });
}

// --- PANEL DE SIMULACIÓN DE MOVIMIENTO ---
const simButtons = document.querySelectorAll('.btn-sim');
simButtons.forEach(btn => {
  btn.addEventListener('click', (e) => {
    // Quitar clase activa de los otros botones del simulador
    simButtons.forEach(b => b.classList.remove('active'));
    
    // Activar botón actual
    const loc = e.target.getAttribute('data-loc');
    e.target.classList.add('active');
    
    activeSimulation = loc;
    
    if (loc === 'real') {
      // Volver a GPS real
      startTrackingLocation();
    } else {
      // Detener tracking de GPS real
      stopTrackingLocation();
      gpsStatus.textContent = "Simulación Activa";
      gpsStatus.className = "gps-badge online";
      
      // Simular coordenadas del amigo seleccionado con un pequeñísimo desfase
      // para simular que estamos exactamente parados en la entrada (a ~4 metros de distancia)
      const targetFriend = FRIENDS[loc];
      const offsetLat = (Math.random() - 0.5) * 0.00005; 
      const offsetLng = (Math.random() - 0.5) * 0.00005;
      
      updateUserLocation(targetFriend.lat + offsetLat, targetFriend.lng + offsetLng);
      showToast(`Posición simulada: En la puerta de ${targetFriend.name}`);
    }
  });
});

// --- LÓGICA DE ALARMA Y AUDIO (WEB AUDIO API) ---

function initAudio() {
  if (audioCtx) return;
  
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
    console.log("Web Audio API inicializada con éxito.");
  } catch (e) {
    console.error("Web Audio API no es compatible con este navegador.", e);
  }
}

// Hacer sonar la alarma
function triggerAlarm(from) {
  // Asegurarnos de que el contexto esté activo
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  
  // Mostrar pantalla completa de alarma
  alarmFriendName.textContent = from;
  alarmOverlay.classList.add('active');
  
  // Iniciar sonido en bucle
  startAlarmSound();
  
  // Agregar efecto de vibración móvil (si el dispositivo y permisos lo soportan)
  if ('vibrate' in navigator) {
    navigator.vibrate([500, 300, 500, 300, 500, 300, 1000]);
  }
}

// Detener la alarma
btnStopAlarm.addEventListener('click', () => {
  stopAlarmSound();
  alarmOverlay.classList.remove('active');
  if ('vibrate' in navigator) {
    navigator.vibrate(0); // Cancelar vibración
  }
  showToast("Alarma silenciada.");
});

// Sintetizar sonido tipo timbre/alarma
function startAlarmSound() {
  if (!audioCtx) return;
  
  // Detener cualquier sonido previo activo
  stopAlarmSound();
  
  // Crear nodo de ganancia (volumen)
  alarmGain = audioCtx.createGain();
  alarmGain.gain.setValueAtTime(0.4, audioCtx.currentTime);
  alarmGain.connect(audioCtx.destination);
  
  let highTone = true;
  
  // Crear bucle de sonido continuo
  alarmInterval = setInterval(() => {
    if (!audioCtx) return;
    
    try {
      const osc = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      
      osc.type = 'sine'; // Tono principal
      osc2.type = 'triangle'; // Armónico para hacerlo sonar más como timbre metálico
      
      // Alternar tono de alarma
      const freq1 = highTone ? 880 : 660;
      const freq2 = highTone ? 1760 : 1320;
      
      osc.frequency.setValueAtTime(freq1, audioCtx.currentTime);
      osc2.frequency.setValueAtTime(freq2, audioCtx.currentTime);
      
      osc.connect(alarmGain);
      osc2.connect(alarmGain);
      
      osc.start();
      osc2.start();
      
      // Detener los osciladores después de 300ms
      osc.stop(audioCtx.currentTime + 0.3);
      osc2.stop(audioCtx.currentTime + 0.3);
      
      highTone = !highTone;
    } catch (e) {
      console.error("Error al sintetizar tono de alarma:", e);
    }
  }, 500);
}

function stopAlarmSound() {
  if (alarmInterval) {
    clearInterval(alarmInterval);
    alarmInterval = null;
  }
}

// --- FUNCIÓN UTILITARIA: TOAST NOTIFICATIONS ---
function showToast(message, type = "info") {
  toastMessage.textContent = message;
  
  // Ajustar estilos basados en tipo
  toast.className = "toast-notification active";
  if (type === "success") {
    toast.style.borderColor = "rgba(16, 185, 129, 0.4)";
    toast.style.background = "rgba(16, 185, 129, 0.1)";
  } else if (type === "error") {
    toast.style.borderColor = "rgba(244, 63, 94, 0.4)";
    toast.style.background = "rgba(244, 63, 94, 0.1)";
  } else {
    toast.style.borderColor = "var(--border-color)";
    toast.style.background = "rgba(31, 41, 55, 0.95)";
  }
  
  // Ocultar después de 4 segundos
  setTimeout(() => {
    toast.classList.remove('active');
  }, 4000);
}
