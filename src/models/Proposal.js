import { ObjectId } from 'mongodb';
import BaseModel from './BaseModel.js';

/**
 * Gestiona cotizaciones y propuestas comerciales enviadas a clientes.
 * @extends BaseModel
 */
export default class Proposal extends BaseModel {
  #clientId;
  #title;
  #description;
  #price;
  #deadline;
  #status;

  /** Estados válidos para la propuesta comercial */
  static ESTADOS_VALIDOS = ['pendiente', 'aceptada', 'rechazada'];

  /**
   * Instancia una nueva Propuesta.
   * @param {Object} params
   * @param {string|ObjectId} [params.clientId=null] - ID del cliente al que se le cotiza.
   * @param {string} params.title - Título de la propuesta.
   * @param {string} [params.description=''] - Detalle de los servicios propuestos.
   * @param {number|string} params.price - Precio total presupuestado.
   * @param {Date|string} [params.deadline=null] - Fecha límite de la oferta.
   * @param {string} [params.status='pendiente'] - Estado de la propuesta.
   * @param {string|ObjectId} [params._id=null]
   * @param {Date|string} [params.createdAt=null]
   * @param {Date|string} [params.updatedAt=null]
   */
  constructor({ clientId = null, title, description = '', price, deadline = null, status = 'pendiente', _id = null, createdAt = null, updatedAt = null }) {
    super({ _id, createdAt, updatedAt });
    this.#clientId = clientId ? new ObjectId(clientId) : null;
    this.#title = title;
    this.#description = description;
    this.price = price;
    this.status = status;
    this.#deadline = deadline ? new Date(deadline) : null;
  }

  get title() { return this.#title; }
  get description() { return this.#description; }
  get clientId() { return this.#clientId; }
  get deadline() { return this.#deadline; }

  get price() { return this.#price; }

  /**
   * Valida y asigna el precio de la propuesta.
   * @throws {Error} Si el precio es negativo.
   */
  set price(value) {
    const val = Number(value);
    if (isNaN(val) || val < 0) {
      throw new Error("El precio de la propuesta no puede ser negativo");
    }
    this.#price = val;
  }

  get status() { return this.#status; }

  /**
   * Asigna el estado validando contra los valores aprobados.
   * @throws {Error} Si el estado es inválido.
   */
  set status(val) {
    if (!Proposal.ESTADOS_VALIDOS.includes(val)) {
      throw new Error(`Estado de propuesta no válido. Permitidos: ${Proposal.ESTADOS_VALIDOS.join(', ')}`);
    }
    this.#status = val;
  }

  /**
   * Mapea y convierte una propuesta aceptada en un objeto base para inicializar un `Project`.
   * @returns {Object} Objeto plano con los datos del proyecto derivado.
   * @throws {Error} Si la propuesta no se encuentra en estado 'aceptada'.
   */
  convertirAProyecto() {
    if (this.#status !== 'aceptada') {
      throw new Error("La propuesta debe estar en estado 'aceptada' para poder convertirse en proyecto");
    }
    return {
      name: `Proyecto derivado: ${this.#title}`,
      description: this.#description,
      clientId: this.#clientId,
      status: 'activo',
      progress: 0,
      budget: this.#price
    };
  }

  /**
   * Convierte la propuesta a documento BSON compatible con MongoDB.
   * @returns {Object} Documento plano listo para guardar.
   */
  toDocument() {
    return {
      ...super.toDocument(),
      title: this.#title,
      description: this.#description,
      price: this.#price,
      status: this.#status,
      deadline: this.#deadline,
      clientId: this.#clientId
    };
  }
}