/**
 * Versión del nombre para comparar duplicados:
 * minúsculas, sin tildes, sin espacios de más.
 * Ejemplo: "  María  José " → "maria jose"
 */
export function normalizarNombre(nombre: string): string {
    // 1. Separar cada letra de su tilde: "á" pasa a ser "a" + "´"
    let resultado = nombre.normalize('NFD');

    // 2. Borrar las tildes que quedaron sueltas
    //    (/[\u0300-\u036f]/g = todos los caracteres que son tildes y acentos)
    resultado = resultado.replace(/[\u0300-\u036f]/g, '');

    // 3. Pasar todo a minúsculas
    resultado = resultado.toLowerCase();

    // 4. Sacar los espacios del principio y del final
    resultado = resultado.trim();

    // 5. Si hay varios espacios seguidos en el medio, dejar uno solo
    //    (/\s+/g = uno o más espacios seguidos)
    resultado = resultado.replace(/\s+/g, ' ');

    return resultado;
}