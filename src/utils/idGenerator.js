// Genera el siguiente ID secuencial y unico para cualquier coleccion.
// Busca el mayor numero existente para el prefijo dado y retorna el siguiente valor formateado.
// Ejemplo: si existen C-001 y C-002, retorna C-003.
export async function generateNextId(collection, prefix, padLength = 3) {
    // Expresion regular que filtra solo los IDs que corresponden al prefijo indicado
    const regex = new RegExp(`^${prefix}-\\d+$`, 'i');

    // Proyeccion para traer solo el campo _id y reducir el payload de red
    const items = await collection
        .find({ _id: regex }, { projection: { _id: 1 } })
        .toArray();

    let maxNum = 0;

    for (const item of items) {
        if (typeof item._id === 'string') {
            const num = parseInt(item._id.split('-')[1], 10);
            if (!isNaN(num) && num > maxNum) {
                maxNum = num;
            }
        }
    }

    // Formatea el numero con ceros a la izquierda segun padLength
    const nextNum = String(maxNum + 1).padStart(padLength, '0');
    return `${prefix.toUpperCase()}-${nextNum}`;
}
