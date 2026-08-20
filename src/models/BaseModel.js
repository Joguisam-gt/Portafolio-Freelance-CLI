import { ObjectId } from 'mongodb';

/**
 * Clase base abstracta para todos los modelos del sistema.
 * Maneja la gestión de identificadores de MongoDB (_id) y timestamps de auditoría.
 */
export default class BaseModel {
    #id;
    #createdAt;
    #updatedAt;

    /**
     * Crea una instancia base.
     */
    constructor({ _id = null, createdAt = null, updatedAt = null } = {}) {
        // Si se recibe un _id, se asegura de instanciarlo como ObjectId de MongoDB
        this.#id = _id ? new ObjectId(_id) : null;
        this.#createdAt = createdAt ? new Date(createdAt) : new Date();
        this.#updatedAt = updatedAt ? new Date(updatedAt) : new Date();
    }


    _touch() {
        this.#updatedAt = new Date();
    }

    /**
     * Serializa las propiedades base hacia un objeto plano compatible con MongoDB.
     */
    toDocument() {
        const doc = {
            createdAt: this.#createdAt,
            updatedAt: this.#updatedAt
        };
        if (this.#id) doc._id = this.#id;
        return doc;
    }
}