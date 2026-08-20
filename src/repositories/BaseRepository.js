import Database from '../config/db.js';

/**
 * Clase base abstracta para el patrón Repository.
 * Encapsula la conexión a la base de datos y provee acceso común a las colecciones.
 */
export default class BaseRepository {
    #collectionName;

    /**
     * Inicializa el repositorio con el nombre de su colección principal.
     * @param {string} collectionName - Nombre de la colección en MongoDB.
     */
    constructor(collectionName) {
        if (!collectionName) {
            throw new Error("El nombre de la colección es obligatorio para inicializar el repositorio.");
        }
        this.#collectionName = collectionName;
    }

    /**
     * Obtiene la instancia activa de la base de datos.
     * @protected
     * @returns {import('mongodb').Db}
     */
    get db() {
        return Database.getDb();
    }

    /**
     * Obtiene la colección nativa asignada al repositorio.
     * @protected
     * @returns {import('mongodb').Collection}
     */
    get collection() {
        return this.db.collection(this.#collectionName);
    }

    /**
     * Inicia una sesión para transacciones atómicas.
     * @protected
     * @returns {import('mongodb').ClientSession}
     */
    startSession() {
        return Database.startSession();
    }
}