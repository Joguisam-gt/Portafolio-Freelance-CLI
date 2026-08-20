import { ObjectId } from 'mongodb';
import BaseModel from './BaseModel.js';

/**
 * Representa un contrato legal o comercial firmado para un proyecto.
 * @extends BaseModel
 */
export default class Contract extends BaseModel {
    #code;
    #title;
    #conditions;
    #totalValue;
    #startDate;
    #endDate;
    #projectId;
    #status;

    /**
     * Construye una nueva instancia de Contrato.
     * @param {Object} params
     * @param {string} params.code - Código de referencia legal/interno.
     * @param {string} params.title - Título del contrato.
     * @param {string} [params.conditions=''] - Cláusulas o términos estipulados.
     * @param {number|string} params.totalValue - Monto económico total del contrato.
     * @param {Date|string} [params.startDate=null] - Fecha inicial del contrato.
     * @param {Date|string} params.endDate - Fecha límite de finalización del contrato.
     * @param {string|ObjectId} [params.projectId=null] - Referencia al ID del proyecto.
     * @param {string} [params.status='activo'] - Estado actual del contrato.
     * @param {string|ObjectId} [params._id=null]
     * @param {Date|string} [params.createdAt=null]
     * @param {Date|string} [params.updatedAt=null]
     */
    constructor({ code, title, conditions = '', totalValue, startDate = null, endDate, projectId = null, status = 'activo', _id = null, createdAt = null, updatedAt = null }) {
        super({ _id, createdAt, updatedAt });
        this.#code = code;
        this.#title = title;
        this.#conditions = conditions;
        this.totalValue = totalValue;
        this.#startDate = startDate ? new Date(startDate) : new Date();
        this.#endDate = new Date(endDate);
        this.#projectId = projectId ? new ObjectId(projectId) : null;
        this.#status = status;
    }

    get code() { return this.#code; }
    get title() { return this.#title; }
    get conditions() { return this.#conditions; }

    get totalValue() { return this.#totalValue; }

    /**
     * Asigna y valida que el valor sea numérico y positivo.
     * @throws {Error} Si el valor ingresado no es válido.
     */
    set totalValue(val) {
        const parsed = Number(val);
        if (isNaN(parsed) || parsed < 0) {
            throw new Error("El valor total del contrato debe ser un número positivo");
        }
        this.#totalValue = parsed;
    }

    get startDate() { return this.#startDate; }
    get endDate() { return this.#endDate; }
    get projectId() { return this.#projectId; }
    get status() { return this.#status; }

    /**
     * Prepara el contrato para inserción o actualización en MongoDB.
     * @returns {Object} Documento plano listo para persistencia.
     */
    toDocument() {
        return {
            ...super.toDocument(),
            code: this.#code,
            title: this.#title,
            conditions: this.#conditions,
            totalValue: this.#totalValue,
            startDate: this.#startDate,
            endDate: this.#endDate,
            projectId: this.#projectId,
            status: this.#status
        };
    }
}