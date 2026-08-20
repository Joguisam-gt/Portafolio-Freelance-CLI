import { ObjectId } from 'mongodb';
import BaseModel from './BaseModel.js';

/**
 * Entidad principal que gestiona un Proyecto activo, su progreso y bitácoras de avance.
 * @extends BaseModel
 */
export default class Project extends BaseModel {
  #clientId;
  #contractId;
  #name;
  #description;
  #budget;
  #status;
  #progress;
  #logs;

  /** Estados permitidos dentro del flujo del proyecto */
  static ESTADOS_PERMITIDOS = ['activo', 'pausado', 'finalizado', 'cancelado'];

  /**
   * Crea una instancia de Proyecto.
   * @param {Object} params
   * @param {string|ObjectId} params.clientId - Referencia al cliente asignado.
   * @param {string} params.name - Nombre del proyecto.
   * @param {number|string} params.budget - Presupuesto asignado.
   * @param {string} [params.description=''] - Resumen o descripción del proyecto.
   * @param {string|ObjectId} [params.contractId=null] - Contrato vinculado.
   * @param {string} [params.status='activo'] - Estado inicial.
   * @param {number} [params.progress=0] - Porcentaje de avance inicial (0-100).
   * @param {Array<Object>} [params.logs=[]] - Historial inicial de bitácoras.
   * @param {string|ObjectId} [params._id=null]
   * @param {Date|string} [params.createdAt=null]
   * @param {Date|string} [params.updatedAt=null]
   */
  constructor({ clientId, name, budget, description = '', contractId = null, status = 'activo', progress = 0, logs = [], _id = null, createdAt = null, updatedAt = null }) {
    super({ _id, createdAt, updatedAt });
    this.#clientId = clientId ? new ObjectId(clientId) : null;
    this.#contractId = contractId ? new ObjectId(contractId) : null;
    this.#name = name;
    this.#description = description;
    this.#budget = Number(budget) || 0;
    
    this.cambiarEstado(status);
    this.progress = progress;
    this.#logs = Array.isArray(logs) ? logs : [];
  }

  get name() { return this.#name; }
  get description() { return this.#description; }
  get budget() { return this.#budget; }
  get clientId() { return this.#clientId; }
  get contractId() { return this.#contractId; }
  get status() { return this.#status; }
  get progress() { return this.#progress; }

  /** Devuelve una copia inmutable del historial de bitácoras para evitar mutaciones externas */
  get logs() { return [...this.#logs]; }

  /**
   * Evalúa y asigna que el porcentaje esté dentro del rango [0 - 100].
   * @throws {Error} Si el porcentaje no es válido.
   */
  set progress(value) {
    const val = Number(value);
    if (isNaN(val) || val < 0 || val > 100) {
      throw new Error("El porcentaje de avance debe estar entre 0 y 100");
    }
    this.#progress = val;
  }

  /**
   * Cambia el estado del proyecto actualizando automáticamente la fecha de modificación (`updatedAt`).
   * @param {string} nuevoEstado - Debe ser uno de: 'activo', 'pausado', 'finalizado', 'cancelado'.
   * @throws {Error} Si el estado no es permitido.
   */
  cambiarEstado(nuevoEstado) {
    if (!Project.ESTADOS_PERMITIDOS.includes(nuevoEstado)) {
      throw new Error(`Estado no válido. Opciones permitidas: ${Project.ESTADOS_PERMITIDOS.join(', ')}`);
    }
    this.#status = nuevoEstado;
    this._touch(); // Actualiza fecha de modificación de BaseModel
  }

  /**
   * Registra una nueva entrada de avance en la bitácora (`logs`) y actualiza el porcentaje.
   * @param {string} note - Explicación/detalle del avance.
   * @param {number} percentage - Nuevo porcentaje alcanzado.
   */
  registrarAvance(note, percentage) {
    this.progress = percentage; // Lanza excepción si el porcentaje es inválido
    
    // Adición de la entrada al historial interno de logs
    this.#logs.push({
      note,
      percentage: this.#progress,
      date: new Date()
    });
    this._touch();
  }

  /**
   * Exporta el documento para persistencia en la base de datos de MongoDB.
   * @returns {Object} Documento compatible con MongoDB.
   */
  toDocument() {
    return {
      ...super.toDocument(),
      name: this.#name,
      description: this.#description,
      clientId: this.#clientId,
      contractId: this.#contractId,
      status: this.#status,
      progress: this.#progress,
      budget: this.#budget,
      logs: this.#logs
    };
  }
}