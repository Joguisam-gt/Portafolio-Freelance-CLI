import BaseModel from './BaseModel.js';

/**
 * Representa a un cliente dentro de la plataforma.
 * @extends BaseModel
 */
export default class Client extends BaseModel {
  #name;
  #email;
  #password;
  #phone;

  /**
   * Crea una instancia de Client.
   * @param {Object} params
   * @param {string} params.name - Nombre completo del cliente.
   * @param {string} params.email - Correo electrónico de contacto.
   * @param {string} [params.password=null] - Contraseña de acceso (mínimo 6 caracteres).
   * @param {string} [params.phone=null] - Teléfono de contacto.
   * @param {string|ObjectId} [params._id=null] - ID de base de datos.
   * @param {Date|string} [params.createdAt=null]
   * @param {Date|string} [params.updatedAt=null]
   */
  constructor({ name, email, password = null, phone = null, _id = null, createdAt = null, updatedAt = null }) {
    super({ _id, createdAt, updatedAt });
    // Se ejecutan las validaciones/limpieza iniciales a través de los setters
    this.name = name;
    this.email = email;
    this.password = password;
    this.phone = phone;
  }

  /** @returns {string} Nombre formateado del cliente */
  get name() { return this.#name; }

  /**
   * Asigna y limpia el nombre.
   * @throws {Error} Si el nombre está vacío.
   */
  set name(value) {
    if (!value || String(value).trim() === '') {
      throw new Error("El nombre es obligatorio");
    }
    this.#name = String(value).trim();
  }

  /** @returns {string} Correo electrónico en minúsculas */
  get email() { return this.#email; }

  /**
   * Valida, normaliza a minúsculas y asigna el correo electrónico.
   * @throws {Error} Si la estructura del correo no contiene '@'.
   */
  set email(value) {
    const cleanEmail = String(value || '').toLowerCase().trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error("El correo electrónico no es válido, seleccione un proveedor válido");
    }
    this.#email = cleanEmail;
  }

  /** @returns {string|null} Contraseña actual del cliente */
  get password() { return this.#password; }

  /**
   * Valida y asigna la contraseña.
   * @throws {Error} Si tiene menos de 6 caracteres cuando no es nula.
   */
  set password(value) {
    if (value !== null) {
      if (String(value).length < 6) {
        throw new Error("La contraseña debe tener mínimo 6 caracteres");
      }
    }
    this.#password = value;
  }

  /** @returns {string|null} Teléfono de contacto */
  get phone() { return this.#phone; }

  /** @param {string|null} value */
  set phone(value) {
    this.#phone = value ? String(value).trim() : null;
  }

  /**
   * Transforma la instancia de la clase a un documento plano listo para insertar en MongoDB.
   * @returns {Object} Documento BSON/JSON listo para el driver nativo.
   */
  toDocument() {
    return {
      ...super.toDocument(),
      name: this.#name,
      email: this.#email,
      password: this.#password,
      phone: this.#phone
    };
  }
}