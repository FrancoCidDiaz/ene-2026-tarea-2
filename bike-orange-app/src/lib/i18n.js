// Textos de interfaz en español e inglés (RF-01 idioma preferido, RF-04 multiidioma).
const T = {
  es: {
    routes: 'Rutas', reserve: 'Reservar', achievements: 'Logros', profile: 'Perfil', discover: 'Descubre',
    hello: 'Hola', suggested: 'Rutas sugeridas para ti', time: 'Tiempo disponible', start: 'Punto de partida',
    km: 'km', min: 'min', difficulty: 'Dificultad', places: 'lugares', viewRoute: 'Ver ruta',
    startNav: 'Iniciar navegación', advance: 'Avanzar', finish: 'Finalizar ruta', checkin: 'Hacer check-in',
    audioguide: 'Escuchar audioguía', stopAudio: 'Detener audioguía', history: 'Dato histórico', language: 'Idioma',
    discoverTitle: 'Descubre tu ciudad', discoverSub: 'Lugares que aún no conoces, lejos de tu rutina.',
    rate: 'Calificar', reviews: 'Opiniones', sos: 'SOS', logout: 'Cerrar sesión',
  },
  en: {
    routes: 'Routes', reserve: 'Book', achievements: 'Badges', profile: 'Profile', discover: 'Discover',
    hello: 'Hi', suggested: 'Routes suggested for you', time: 'Available time', start: 'Starting point',
    km: 'km', min: 'min', difficulty: 'Difficulty', places: 'places', viewRoute: 'View route',
    startNav: 'Start navigation', advance: 'Advance', finish: 'Finish route', checkin: 'Check in',
    audioguide: 'Play audio guide', stopAudio: 'Stop audio guide', history: 'Historical fact', language: 'Language',
    discoverTitle: 'Discover your city', discoverSub: 'Places you have not visited yet.',
    rate: 'Rate', reviews: 'Reviews', sos: 'SOS', logout: 'Log out',
  },
};

export function t(lang, key) {
  return (T[lang] && T[lang][key]) || T.es[key] || key;
}
