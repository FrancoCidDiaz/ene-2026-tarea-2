// Datos de prueba (mock) para el prototipo Bike Orange Tour App.
// Coordenadas aproximadas de lugares reales de Santiago de Chile.

export const INTERESTS = [
  { id: 'historia', es: 'Historia', en: 'History', icon: '🏛️' },
  { id: 'gastronomia', es: 'Gastronomía', en: 'Food', icon: '🍲' },
  { id: 'arte', es: 'Arte', en: 'Art', icon: '🎨' },
  { id: 'naturaleza', es: 'Naturaleza', en: 'Nature', icon: '🌳' },
  { id: 'nocturna', es: 'Vida nocturna', en: 'Nightlife', icon: '🌙' },
];

export const LEVELS = [
  { id: 'principiante', es: 'Principiante', en: 'Beginner', speedKmh: 10 },
  { id: 'intermedio', es: 'Intermedio', en: 'Intermediate', speedKmh: 13 },
  { id: 'avanzado', es: 'Avanzado', en: 'Advanced', speedKmh: 16 },
];

export const OPERATORS = [
  { id: 'op-bo', name: 'Bike Orange Tour', color: '#E8650A', logo: '🚲', commission: 0 },
  { id: 'op-sp', name: 'Santiago Pedalea', color: '#1F7A8C', logo: '🧭', commission: 0.12 },
  { id: 'op-cv', name: 'Ciclo Vivo Tours', color: '#5B8C2A', logo: '🌿', commission: 0.12 },
];

export const STATIONS = [
  { id: 'st-armas', name: 'Estación Plaza de Armas', lat: -33.4378, lng: -70.6504, capacity: 20, available: 12 },
  { id: 'st-forestal', name: 'Estación Parque Forestal', lat: -33.4352, lng: -70.6423, capacity: 18, available: 7 },
  { id: 'st-italia', name: 'Estación Barrio Italia', lat: -33.4469, lng: -70.6212, capacity: 15, available: 4 },
  { id: 'st-yungay', name: 'Estación Barrio Yungay', lat: -33.4400, lng: -70.6700, capacity: 12, available: 0 },
  { id: 'st-baquedano', name: 'Estación Plaza Baquedano', lat: -33.4372, lng: -70.6345, capacity: 25, available: 16 },
];

const img = (emoji, from, to) => ({ emoji, from, to });

export const POIS = [
  {
    id: 'poi-armas', name: 'Plaza de Armas', lat: -33.4378, lng: -70.6505, category: 'historia', hidden: false, operatorId: 'op-bo',
    images: [img('⛪', '#F6B26B', '#E8650A'), img('🏛️', '#FFD966', '#F1C232')],
    content: {
      es: 'Corazón fundacional de Santiago, trazada por Pedro de Valdivia en 1541. La rodean la Catedral Metropolitana, el Correo Central y el Museo Histórico Nacional.',
      en: 'The founding heart of Santiago, laid out by Pedro de Valdivia in 1541. It is surrounded by the Metropolitan Cathedral, the Central Post Office and the National History Museum.',
    },
    history: { es: 'Fundada el 12 de febrero de 1541.', en: 'Founded on February 12, 1541.' },
  },
  {
    id: 'poi-moneda', name: 'Palacio de La Moneda', lat: -33.4429, lng: -70.6539, category: 'historia', hidden: false, operatorId: 'op-bo',
    images: [img('🏛️', '#CFE2F3', '#6FA8DC'), img('🇨🇱', '#F4CCCC', '#E06666')],
    content: {
      es: 'Sede de la Presidencia de la República. Diseñado por Joaquín Toesca y construido como Casa de Moneda colonial; hoy alberga el Centro Cultural La Moneda.',
      en: 'Seat of the Presidency of Chile. Designed by Joaquín Toesca as the colonial mint; today it also houses the La Moneda Cultural Centre.',
    },
    history: { es: 'Inaugurado en 1805.', en: 'Opened in 1805.' },
  },
  {
    id: 'poi-mercado', name: 'Mercado Central', lat: -33.4335, lng: -70.6510, category: 'gastronomia', hidden: false, operatorId: 'op-bo',
    images: [img('🦀', '#F9CB9C', '#E69138'), img('🐟', '#D0E0E3', '#76A5AF')],
    content: {
      es: 'Mercado de estructura de hierro forjado, famoso por sus pescados, mariscos y la tradicional paila marina.',
      en: 'A wrought-iron market famous for its fish, seafood and the traditional "paila marina" stew.',
    },
    history: { es: 'Inaugurado en 1872.', en: 'Opened in 1872.' },
  },
  {
    id: 'poi-santalucia', name: 'Cerro Santa Lucía', lat: -33.4404, lng: -70.6436, category: 'naturaleza', hidden: false, operatorId: 'op-bo',
    images: [img('⛰️', '#D9EAD3', '#93C47D'), img('🏰', '#FFF2CC', '#F1C232')],
    content: {
      es: 'Cerro donde se fundó la ciudad (Huelén). Sus terrazas, fuentes y el Castillo Hidalgo ofrecen una vista panorámica del centro.',
      en: 'The hill where the city was founded (Huelén). Its terraces, fountains and Hidalgo Castle offer a panoramic view of downtown.',
    },
    history: { es: 'Transformado en paseo por Benjamín Vicuña Mackenna en 1872.', en: 'Turned into a promenade by Benjamín Vicuña Mackenna in 1872.' },
  },
  {
    id: 'poi-lastarria', name: 'Barrio Lastarria', lat: -33.4381, lng: -70.6405, category: 'arte', hidden: false, operatorId: 'op-sp',
    images: [img('🎭', '#EAD1DC', '#C27BA0'), img('☕', '#FCE5CD', '#E69138')],
    content: {
      es: 'Barrio bohemio de calles adoquinadas, cafés, librerías y galerías. Aquí se encuentra el Museo de Artes Visuales (MAVI).',
      en: 'A bohemian quarter of cobbled streets, cafés, bookshops and galleries, home to the Museum of Visual Arts (MAVI).',
    },
    history: { es: 'Nombrado en honor a José Victorino Lastarria.', en: 'Named after José Victorino Lastarria.' },
  },
  {
    id: 'poi-bellasartes', name: 'Museo Nacional de Bellas Artes', lat: -33.4344, lng: -70.6434, category: 'arte', hidden: false, operatorId: 'op-sp',
    images: [img('🖼️', '#D9D2E9', '#8E7CC3'), img('🏛️', '#CFE2F3', '#6FA8DC')],
    content: {
      es: 'El museo de arte más antiguo de Latinoamérica, ubicado en el Parque Forestal, en un edificio de estilo neoclásico y art nouveau.',
      en: 'The oldest art museum in Latin America, in Parque Forestal, housed in a neoclassical and art nouveau building.',
    },
    history: { es: 'Fundado en 1880; edificio actual de 1910.', en: 'Founded in 1880; current building from 1910.' },
  },
  {
    id: 'poi-bellavista', name: 'Barrio Bellavista', lat: -33.4319, lng: -70.6355, category: 'nocturna', hidden: false, operatorId: 'op-sp',
    images: [img('🌙', '#B4A7D6', '#674EA7'), img('🎶', '#F4CCCC', '#CC4125')],
    content: {
      es: 'Barrio de vida nocturna, restaurantes y murales, a los pies del Cerro San Cristóbal. Aquí está La Chascona, casa de Pablo Neruda.',
      en: 'A nightlife district of restaurants and murals at the foot of San Cristóbal Hill, home to La Chascona, Pablo Neruda’s house.',
    },
    history: { es: 'La Chascona fue construida en 1953.', en: 'La Chascona was built in 1953.' },
  },
  {
    id: 'poi-sancristobal', name: 'Cerro San Cristóbal', lat: -33.4250, lng: -70.6330, category: 'naturaleza', hidden: false, operatorId: 'op-cv',
    images: [img('🚡', '#D9EAD3', '#6AA84F'), img('🗽', '#FFFFFF', '#B7B7B7')],
    content: {
      es: 'El gran pulmón verde de la ciudad, parte del Parque Metropolitano. En su cumbre está la imagen de la Virgen y se accede en funicular o teleférico.',
      en: 'The city’s great green lung, part of Metropolitan Park. Its summit holds the Virgin statue, reached by funicular or cable car.',
    },
    history: { es: 'Funicular inaugurado en 1925.', en: 'Funicular opened in 1925.' },
  },
  {
    id: 'poi-yungay', name: 'Barrio Yungay', lat: -33.4405, lng: -70.6690, category: 'historia', hidden: true, operatorId: 'op-cv',
    images: [img('🏘️', '#FCE5CD', '#F6B26B'), img('🎺', '#FFF2CC', '#FFD966')],
    content: {
      es: 'Uno de los barrios más antiguos de Santiago, con pasajes patrimoniales, cités y la Plaza Yungay. Zona Típica desde 2009.',
      en: 'One of Santiago’s oldest neighbourhoods, with heritage passages, "cités" and Plaza Yungay. A protected Typical Zone since 2009.',
    },
    history: { es: 'Fundado en 1839.', en: 'Founded in 1839.' },
  },
  {
    id: 'poi-franklin', name: 'Persa Biobío y Barrio Franklin', lat: -33.4630, lng: -70.6470, category: 'gastronomia', hidden: true, operatorId: 'op-cv',
    images: [img('🧺', '#F9CB9C', '#E69138'), img('🥟', '#FFE599', '#F1C232')],
    content: {
      es: 'El mercado persa más tradicional de la ciudad: antigüedades, curiosidades y comida popular los fines de semana.',
      en: 'The city’s most traditional flea market: antiques, curiosities and street food on weekends.',
    },
    history: { es: 'Activo desde la década de 1940.', en: 'Active since the 1940s.' },
  },
  {
    id: 'poi-sanmiguel', name: 'Museo a Cielo Abierto de San Miguel', lat: -33.4870, lng: -70.6510, category: 'arte', hidden: true, operatorId: 'op-cv',
    images: [img('🖌️', '#C9DAF8', '#3C78D8'), img('🧱', '#F4CCCC', '#E06666')],
    content: {
      es: 'Conjunto de más de 70 murales de gran formato pintados en los muros de los bloques de la Población San Miguel.',
      en: 'More than 70 large-scale murals painted on the walls of the San Miguel housing blocks.',
    },
    history: { es: 'Iniciado en 2010.', en: 'Started in 2010.' },
  },
  {
    id: 'poi-barrioitalia', name: 'Barrio Italia', lat: -33.4475, lng: -70.6215, category: 'gastronomia', hidden: true, operatorId: 'op-sp',
    images: [img('🪑', '#FFF2CC', '#F6B26B'), img('🍷', '#EAD1DC', '#A64D79')],
    content: {
      es: 'Barrio de casonas restauradas con tiendas de diseño, anticuarios, cafés y patios gastronómicos.',
      en: 'A neighbourhood of restored houses with design shops, antique dealers, cafés and food courtyards.',
    },
    history: { es: 'Origen ligado a talleres de restauración de muebles.', en: 'Grew around furniture restoration workshops.' },
  },
  {
    id: 'poi-quintanormal', name: 'Parque Quinta Normal', lat: -33.4410, lng: -70.6820, category: 'naturaleza', hidden: true, operatorId: 'op-cv',
    images: [img('🌳', '#D9EAD3', '#93C47D'), img('🦕', '#D0E0E3', '#76A5AF')],
    content: {
      es: 'Parque histórico con laguna y museos: Historia Natural, Ciencia y Tecnología y el Museo de la Memoria en su entorno.',
      en: 'A historic park with a lagoon and museums: Natural History, Science and Technology, and the Museum of Memory nearby.',
    },
    history: { es: 'Creado en 1841.', en: 'Created in 1841.' },
  },
];

// Ciclovías y calles seguras (nombre de vía por tramo, usado por la navegación).
export const BIKE_LANES = [
  'Ciclovía Mapocho 42K', 'Ciclovía Parque Forestal', 'Ciclovía Andrés Bello', 'Ciclovía Portugal',
  'Ciclovía Pocuro', 'Ciclovía Santa Isabel', 'Paseo peatonal compartido', 'Ciclovía Bustamante',
];

export const ROUTES = [
  {
    id: 'rt-clasico', name: 'Santiago Clásico', operatorId: 'op-bo', startStationId: 'st-armas',
    poiIds: ['poi-armas', 'poi-moneda', 'poi-mercado', 'poi-santalucia'],
    description: 'Lo imperdible del centro histórico en un recorrido corto y plano.', price: 15000,
  },
  {
    id: 'rt-arte', name: 'Arte y Bohemia', operatorId: 'op-sp', startStationId: 'st-forestal',
    poiIds: ['poi-bellasartes', 'poi-lastarria', 'poi-bellavista'],
    description: 'Museos, galerías y barrios bohemios a orillas del Parque Forestal.', price: 18000,
  },
  {
    id: 'rt-verde', name: 'Santiago Verde', operatorId: 'op-cv', startStationId: 'st-baquedano',
    poiIds: ['poi-santalucia', 'poi-bellavista', 'poi-sancristobal'],
    description: 'Cerros y parques para quienes buscan naturaleza en plena ciudad.', price: 20000,
  },
  {
    id: 'rt-oculto', name: 'Santiago Oculto', operatorId: 'op-cv', startStationId: 'st-armas',
    poiIds: ['poi-yungay', 'poi-quintanormal'],
    description: 'Barrios patrimoniales que pocos santiaguinos conocen.', price: 16000,
  },
  {
    id: 'rt-sabores', name: 'Sabores del Sur', operatorId: 'op-sp', startStationId: 'st-italia',
    poiIds: ['poi-barrioitalia', 'poi-franklin', 'poi-sanmiguel'],
    description: 'Comida popular, persas y murales monumentales.', price: 17000,
  },
];

export const TOURS = [
  { id: 'tour-1', routeId: 'rt-clasico', operatorId: 'op-bo', name: 'Tour guiado Santiago Clásico', schedule: ['10:00', '15:00'], price: 25000, capacity: 10 },
  { id: 'tour-2', routeId: 'rt-arte', operatorId: 'op-sp', name: 'Tour Arte y Bohemia al atardecer', schedule: ['18:00'], price: 28000, capacity: 8 },
  { id: 'tour-3', routeId: 'rt-verde', operatorId: 'op-cv', name: 'Tour Santiago Verde', schedule: ['09:00', '11:30'], price: 30000, capacity: 12 },
];

export const BIKE_HOURLY_PRICE = 3500;

export const CHALLENGES = [
  { id: 'ch-first', name: 'Primer pedaleo', description: 'Completa tu primera ruta.', icon: '🥇', points: 50 },
  { id: 'ch-3checkins', name: 'Explorador', description: 'Haz check-in en 3 lugares distintos.', icon: '📍', points: 30 },
  { id: 'ch-hidden', name: 'Descubridor', description: 'Visita 2 lugares ocultos.', icon: '🔎', points: 40 },
  { id: 'ch-nature', name: 'Pulmón verde', description: 'Visita 2 lugares de naturaleza.', icon: '🌳', points: 30 },
  { id: 'ch-20km', name: 'Fondista urbano', description: 'Recorre 20 km en total.', icon: '🚴', points: 60 },
];

export const DEMO_PASSWORD = 'demo123';

export const USERS = [
  {
    id: 'u-turista', email: 'turista@demo.cl', password: DEMO_PASSWORD, name: 'Emma Turista', role: 'usuario',
    provider: 'email',
    profile: { type: 'turista', language: 'en', interests: ['historia', 'gastronomia'], level: 'principiante', emergencyContact: '+56 9 1111 1111' },
    visited: ['poi-armas'], checkins: [{ poiId: 'poi-armas', at: '2026-11-10T11:00:00' }], km: 4.2, completedRoutes: ['rt-clasico'],
  },
  {
    id: 'u-ciudadano', email: 'ciudadano@demo.cl', password: DEMO_PASSWORD, name: 'Diego Ciudadano', role: 'usuario',
    provider: 'email',
    profile: { type: 'ciudadano', language: 'es', interests: ['arte', 'naturaleza'], level: 'intermedio', emergencyContact: '+56 9 2222 2222' },
    visited: ['poi-armas', 'poi-moneda', 'poi-santalucia'],
    checkins: [{ poiId: 'poi-armas', at: '2026-10-01T10:00:00' }, { poiId: 'poi-moneda', at: '2026-10-01T10:30:00' }],
    km: 6.5, completedRoutes: [],
  },
  { id: 'u-operador', email: 'operador@demo.cl', password: DEMO_PASSWORD, name: 'Operador Santiago Pedalea', role: 'operador', operatorId: 'op-sp' },
  { id: 'u-admin', email: 'admin@demo.cl', password: DEMO_PASSWORD, name: 'Gerencia Bike Orange', role: 'admin' },
];

// Historial de reservas para los reportes de gerencia (RF-11).
export const RESERVATIONS = [
  { id: 'R-1001', userId: 'u-turista', type: 'tour', tourId: 'tour-1', routeId: 'rt-clasico', operatorId: 'op-bo', stationId: 'st-armas', date: '2026-11-02', time: '10:00', amount: 25000, status: 'completada' },
  { id: 'R-1002', userId: 'u-ciudadano', type: 'bicicleta', operatorId: 'op-bo', stationId: 'st-forestal', date: '2026-11-03', time: '16:00', hours: 2, amount: 7000, status: 'completada' },
  { id: 'R-1003', userId: 'u-turista', type: 'tour', tourId: 'tour-2', routeId: 'rt-arte', operatorId: 'op-sp', stationId: 'st-forestal', date: '2026-11-05', time: '18:00', amount: 28000, status: 'completada' },
  { id: 'R-1004', userId: 'u-ciudadano', type: 'tour', tourId: 'tour-3', routeId: 'rt-verde', operatorId: 'op-cv', stationId: 'st-baquedano', date: '2026-11-08', time: '09:00', amount: 30000, status: 'completada' },
  { id: 'R-1005', userId: 'u-turista', type: 'tour', tourId: 'tour-1', routeId: 'rt-clasico', operatorId: 'op-bo', stationId: 'st-armas', date: '2026-11-12', time: '15:00', amount: 25000, status: 'completada' },
  { id: 'R-1006', userId: 'u-ciudadano', type: 'bicicleta', operatorId: 'op-bo', stationId: 'st-italia', date: '2026-11-15', time: '11:00', hours: 3, amount: 10500, status: 'completada' },
  { id: 'R-1007', userId: 'u-turista', type: 'tour', tourId: 'tour-2', routeId: 'rt-arte', operatorId: 'op-sp', stationId: 'st-forestal', date: '2026-11-18', time: '18:00', amount: 28000, status: 'completada' },
  { id: 'R-1008', userId: 'u-ciudadano', type: 'tour', tourId: 'tour-1', routeId: 'rt-clasico', operatorId: 'op-bo', stationId: 'st-armas', date: '2026-11-20', time: '10:00', amount: 25000, status: 'completada' },
];

export const REVIEWS = [
  { id: 'rv-1', userId: 'u-turista', userName: 'Emma Turista', targetType: 'ruta', targetId: 'rt-clasico', rating: 5, comment: 'Amazing way to see downtown!', date: '2026-11-02' },
  { id: 'rv-2', userId: 'u-ciudadano', userName: 'Diego Ciudadano', targetType: 'ruta', targetId: 'rt-verde', rating: 4, comment: 'Subida exigente, pero la vista lo vale.', date: '2026-11-08' },
  { id: 'rv-3', userId: 'u-turista', userName: 'Emma Turista', targetType: 'ruta', targetId: 'rt-arte', rating: 4, comment: 'Loved Lastarria.', date: '2026-11-05' },
  { id: 'rv-4', userId: 'u-ciudadano', userName: 'Diego Ciudadano', targetType: 'poi', targetId: 'poi-armas', rating: 3, comment: 'Mucha gente a mediodía.', date: '2026-10-01' },
  { id: 'rv-5', userId: 'u-turista', userName: 'Emma Turista', targetType: 'tour', targetId: 'tour-1', rating: 5, comment: 'Great guide.', date: '2026-11-12' },
];
