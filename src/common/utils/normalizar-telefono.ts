/**
 * Normaliza un teléfono argentino al formato de WhatsApp: 549 + área (sin 0) + número (sin 15).
 * Acepta: "11 2345-6789", "011 15 2345-6789", "(0351) 15-123-4567", "+54 9 11 2345 6789".
 * Devuelve null si no es un número argentino válido.
 */
export function normalizarTelefono(telefono: string): string | null {
    // 1. Dejar solo los dígitos (/\D/g = todo lo que NO es un dígito)
    let digitos = telefono.replace(/\D/g, '');

    // 2. Sacar el código de país (54)
    if (digitos.startsWith('54') && digitos.length > 11) {
        digitos = digitos.slice(2);
    }

    // 3. Sacar el 9 que se agrega a los celulares cuando se marca con código de país
    if (digitos.startsWith('9') && digitos.length === 11) {
        digitos = digitos.slice(1);
    }

    // 4. Sacar el 0 del código de área
    if (digitos.startsWith('0')) {
        digitos = digitos.slice(1);
    }

    // 5. Si quedan 12 dígitos, todavía tiene el 15 de celular, que va después del código de área.
    //    El código de área de CABA y GBA (11) tiene 2 dígitos; el del resto del país, 3 o 4.
    if (digitos.length === 12) {
        let largoDelArea = 0;

        if (digitos.startsWith('11')) {
            // Área de 2 dígitos: el 15 está en las posiciones 2 y 3
            if (digitos.slice(2, 4) === '15') {
                largoDelArea = 2;
            }
        } else {
            // Área de 3 dígitos: el 15 está en las posiciones 3 y 4
            if (digitos.slice(3, 5) === '15') {
                largoDelArea = 3;
            } else {
                // Área de 4 dígitos: el 15 está en las posiciones 4 y 5
                if (digitos.slice(4, 6) === '15') {
                    largoDelArea = 4;
                }
            }
        }

        // No se encontró el 15 donde debería estar: no es un número válido
        if (largoDelArea === 0) {
            return null;
        }

        // Unir el área con el resto del número, salteando el 15
        const area = digitos.slice(0, largoDelArea);
        const numero = digitos.slice(largoDelArea + 2);
        digitos = area + numero;
    }

    // 6. Tiene que quedar: área + número = 10 dígitos, y las áreas argentinas empiezan con 1, 2 o 3
    //    (/^[123]\d{9}$/ = empieza con 1, 2 o 3, y le siguen exactamente 9 dígitos)
    const esValido = /^[123]\d{9}$/.test(digitos);
    if (!esValido) {
        return null;
    }

    return '549' + digitos;
}