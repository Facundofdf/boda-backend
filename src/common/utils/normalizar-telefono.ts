/**
 * Normaliza un teléfono argentino al formato de WhatsApp: 549 + área (sin 0) + número (sin 15).
 * Acepta: "11 2345-6789", "011 15 2345-6789", "(0351) 15-123-4567", "+54 9 11 2345 6789".
 * Devuelve null si no es un número argentino válido.
 */
export function normalizarTelefono(telefono: string): string | null {
    // 1. Solo dígitos
    let digitos = telefono.replace(/\D/g, '');

    // 2. Sacar el código de país (54) y el 9 de celular
    if (digitos.startsWith('54') && digitos.length > 11) digitos = digitos.slice(2);
    if (digitos.startsWith('9') && digitos.length === 11) digitos = digitos.slice(1);

    // 3. Sacar el 0 del código de área
    if (digitos.startsWith('0')) digitos = digitos.slice(1);

    // 4. Sacar el 15 de celular (va después del código de área, que tiene 2, 3 o 4 dígitos)
    if (digitos.length === 12) {
        // CABA y GBA (11) tiene 2 dígitos; el resto del país, 3 o 4
        const largosDeArea = digitos.startsWith('11') ? [2] : [3, 4];
        const largo = largosDeArea.find((n) => digitos.slice(n, n + 2) === '15');
        if (largo === undefined) return null;
        digitos = digitos.slice(0, largo) + digitos.slice(largo + 2);
    }

    // 5. Tiene que quedar: área + número = 10 dígitos, y las áreas argentinas empiezan con 1, 2 o 3
    if (!/^[123]\d{9}$/.test(digitos)) return null;

    return `549${digitos}`;
}