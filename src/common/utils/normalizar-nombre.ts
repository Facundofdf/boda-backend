/**
 * Versión del nombre para comparar duplicados:
 * minúsculas, sin tildes, sin espacios de más.
 * "  María  José " → "maria jose"
 */
export function normalizarNombre(nombre: string): string {
    return nombre
        .normalize('NFD') // separa la letra de la tilde: "á" → "a" + "´"
        .replace(/[\u0300-\u036f]/g, '') // borra las tildes sueltas
        .toLowerCase()
        .trim()
        .replace(/\s+/g, ' '); // varios espacios → uno
}