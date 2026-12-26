// Contenido genérico con el que arranca toda boda nueva.
// Lo propio de cada pareja (nombres, fecha, salón, CBU, fotos...) NO va acá: lo cargan ellos.

export const TIPS_POR_DEFECTO = [
    { titulo: 'Puntualidad', texto: 'La ceremonia empieza puntual: te recomendamos llegar 20 minutos antes.' },
    { titulo: 'Clima', texto: 'Revisá el pronóstico y traé un abrigo liviano por si refresca a la noche.' },
    { titulo: 'Calzado', texto: 'Vas a bailar mucho: traé un calzado cómodo para cambiarte durante la fiesta.' },
    { titulo: 'Transporte', texto: 'Si vas a tomar, no manejes: coordiná un remis o compartí el viaje.' },
    { titulo: 'Fotos', texto: 'Durante la ceremonia, disfrutá sin el celular; después nos sacamos fotos.' },
];

/** Colores sugeridos del dress code (los del video) */
export const PALETA_POR_DEFECTO = ['#d8c8a8', '#a89277', '#7d8a6e', '#4a3b30', '#2b2622'];

/** Colores del sitio (los del video) */
export const COLORES_POR_DEFECTO = {
    fondo: '#f5efe4',
    texto: '#2b2622',
    acento: '#a8864f',
    suave: '#d9ccb6',
};

/** Marcas: {nombre} {novios} {fecha} {hora} {salon} {direccion} */
export const MENSAJE_RECORDATORIO_POR_DEFECTO =
    '¡Hola {nombre}! Falta una semana para el casamiento de {novios}. ' +
    'Te esperamos el {fecha} a las {hora} h en {salon} ({direccion}). ¡Nos vemos!';