import { ObjectId } from 'mongodb';
import BaseModel from './BaseModel.js';

/**
 * Representa un entregable o hito específico dentro de un proyecto.
 * @extends BaseModel
 */
export default class Deliverable extends BaseModel {
    #title;
    #projectId;
    #dueDate;
    #deadline;
    #status;

    /**
     * Crea un hito de entrega.
     * @param {Object} params
     * @param {string} params.title - Título del entregable.
     * @param {string|ObjectId} params.projectId - ID del proyecto al que pertenece.
     * @param {Date|string} [params.dueDate=null] - Fecha límite de entrega.
     * @param {Date|string} [params.deadline=null] - Campo alternativo para la fecha límite.
     * @param {string} [params.status='pendiente'] - Estado del entregable.
     * @param {string|ObjectId} [params._id=null]
     * @param {Date|string} [params.createdAt=null]
     * @param {Date|string} [params.updatedAt=null]
     */
    constructor({ title, projectId, dueDate = null, deadline = null, status = 'pendiente', _id = null, createdAt = null, updatedAt = null }) {
        super({ _id, createdAt, updatedAt });
        this.title = title;

        if (!projectId) throw new Error("El ID del proyecto es obligatorio para el entregable");
        this.#projectId = new ObjectId(projectId);

        // Homologación de fechas: si viene en blanco o nulo, se asigna la fecha del día actual
        const parsedDate = this.#resolveDate(dueDate || deadline);
        this.#dueDate = parsedDate;
        this.#deadline = parsedDate;
        this.#status = status;
    }

    /**
     * Método privado para parsear y asegurar fechas válidas.
     * @private
     */
    #resolveDate(inputDate) {
        if (!inputDate) return new Date();
        const d = new Date(inputDate);
        return isNaN(d.getTime()) ? new Date() : d;
    }

    get title() { return this.#title; }
    set title(val) { this.#title = String(val || '').trim(); }

    get projectId() { return this.#projectId; }
    get dueDate() { return this.#dueDate; }
    get deadline() { return this.#deadline; }
    get status() { return this.#status; }

    /**
     * Mapea la entidad hacia el documento ejecutable por el driver de MongoDB.
     * @returns {Object} Documento plano listo para BSON.
     */
    toDocument() {
        return {
            ...super.toDocument(),
            title: this.#title,
            projectId: this.#projectId,
            dueDate: this.#dueDate,
            deadline: this.#deadline,
            status: this.#status
        };
    }
}