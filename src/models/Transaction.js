import { ObjectId } from 'mongodb';
import BaseModel from './BaseModel.js';

/**
 * Gestiona los movimientos financieros (Ingresos/Egresos) asociados a clientes o proyectos.
 * @extends BaseModel
 */
export default class Transaction extends BaseModel {
  #projectId;
  #clientId;
  #type;
  #amount;
  #referenceCode;
  #description;

  /** Tipos contables permitidos */
  static TIPOS_VALIDOS = ['ingreso', 'egreso'];

  /**
   * Inicializa un movimiento financiero.
   * @param {Object} params
   * @param {string|ObjectId} [params.projectId=null] - Proyecto asociado.
   * @param {string|ObjectId} [params.clientId=null] - Cliente asociado.
   * @param {string} params.type - Tipo de transacción ('ingreso' o 'egreso').
   * @param {number|string} params.amount - Monto del movimiento.
   * @param {string} [params.referenceCode=null] - Comprobante de pago o código bancario.
   * @param {string} [params.reference=null] - Campo homologado/alternativo de referencia.
   * @param {string} [params.description=''] - Detalle de la transacción.
   * @param {string} [params.concept=''] - Campo homologado/alternativo de descripción.
   * @param {Date|string} [params.date=null] - Fecha contable.
   * @param {string|ObjectId} [params._id=null]
   * @param {Date|string} [params.createdAt=null]
   * @param {Date|string} [params.updatedAt=null]
   */
  constructor({ projectId = null, clientId = null, type, amount, referenceCode = null, reference = null, description = '', concept = '', date = null, _id = null, createdAt = null, updatedAt = null }) {
    super({ _id, createdAt: date || createdAt, updatedAt });
    this.#projectId = projectId ? new ObjectId(projectId) : null;
    this.#clientId = clientId ? new ObjectId(clientId) : null;
    
    this.type = type;
    this.amount = amount;
    
    // Homologación de referencias obligatorias
    const ref = referenceCode || reference;
    if (!ref || String(ref).trim() === '') {
      throw new Error("El código de referencia es obligatorio para registrar la transacción");
    }
    this.#referenceCode = String(ref).trim();
    this.#description = description || concept;
  }

  get projectId() { return this.#projectId; }
  get clientId() { return this.#clientId; }
  get referenceCode() { return this.#referenceCode; }
  get reference() { return this.#referenceCode; } // Getter alias para compatibilidad con el frontend/menu
  get description() { return this.#description; }
  get concept() { return this.#description; } // Getter alias para compatibilidad

  get type() { return this.#type; }

  /**
   * Asigna y verifica que el tipo de movimiento sea contablemente válido.
   * @throws {Error} Si el tipo no es 'ingreso' ni 'egreso'.
   */
  set type(val) {
    if (!Transaction.TIPOS_VALIDOS.includes(val)) {
      throw new Error("El tipo solo puede ser 'ingreso' o 'egreso'");
    }
    this.#type = val;
  }

  get amount() { return this.#amount; }

  /**
   * Valida que el monto ingresado sea numérico y positivo.
   * @throws {Error} Si el valor no cumple las reglas contables.
   */
  set amount(val) {
    const parsed = Number(val);
    if (isNaN(parsed) || parsed <= 0) {
      throw new Error("El monto de la transacción debe ser un número mayor a cero");
    }
    this.#amount = parsed;
  }

  /**
   * Calcula el total de la transacción incluyendo una tasa impositiva.
   * @param {number} porcentajeImpuesto - Porcentaje de impuesto a aplicar (ej. 12 para 12%).
   * @returns {number} Monto final con impuesto calculado.
   */
  calcularConImpuesto(porcentajeImpuesto) {
    const impuesto = this.#amount * (porcentajeImpuesto / 100);
    return this.#amount + impuesto;
  }

  /**
   * Genera el documento serializable conteniendo ambas propiedades de referencia para no violar esquemas.
   * @returns {Object} Documento BSON listo para persistencia.
   */
  toDocument() {
    return {
      ...super.toDocument(),
      projectId: this.#projectId,
      clientId: this.#clientId,
      type: this.#type,
      amount: this.#amount,
      referenceCode: this.#referenceCode,
      reference: this.#referenceCode,
      description: this.#description,
      concept: this.#description
    };
  }
}