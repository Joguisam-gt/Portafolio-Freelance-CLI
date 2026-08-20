/**
 * Servidor de capa de negocio para la gestión e interacción con los clientes.
 */
export default class ClientService {
  #clientRepo;
  #ClientModel;

  /**
   * Inicializa el servicio de clientes inyectando sus dependencias.
   * @param {Object} clientRepository - Instancia del repositorio de clientes.
   * @param {Function} [ClientModel=null] - Constructor/Clase del modelo de dominio de Cliente.
   */
  constructor(clientRepository, ClientModel = null) {
    if (!clientRepository) {
      throw new Error("ClientRepository es requerido para inicializar ClientService.");
    }
    this.#clientRepo = clientRepository;
    this.#ClientModel = ClientModel;
  }

  /**
   * Imprime trazas de ejecución en la capa de servicios.
   * @private
   * @param {string} message - Mensaje informativo.
   */
  #log(message) {
    console.log(`[ClientService]: ${message}`);
  }

  /**
   * Autentica a un cliente validando sus credenciales de acceso.
   * @param {string} email - Correo electrónico del cliente.
   * @param {string} password - Contraseña enviada.
   * @returns {Promise<Object|boolean>} Documento del cliente si es exitoso o false si falla.
   */
  async authenticateClient(email, password) {
    this.#log("Buscando el cliente para iniciar sesión...");
    
    // Búsqueda directa por credenciales a través del repositorio
    const clienteEncontrado = await this.#clientRepo.findByCredentials(email, password);

    if (!clienteEncontrado) {
      this.#log("Credenciales inválidas o el cliente no existe.");
      return false;
    }

    this.#log("Sesión iniciada con éxito.");
    return clienteEncontrado;
  }

  /**
   * Registra un nuevo cliente verificando previamente la no duplicidad del correo electrónico.
   * @param {Object} clientData - Datos del cliente a registrar.
   * @param {string} clientData.name - Nombre completo del cliente.
   * @param {string} clientData.email - Correo electrónico único.
   * @param {string} [clientData.password] - Contraseña.
   * @param {string} [clientData.phone] - Teléfono.
   * @returns {Promise<Object>} Resultado de la creación persistida en la base de datos.
   * @throws {Error} Si el correo electrónico ya se encuentra registrado.
   */
  async registerClient(clientData) {
    this.#log("Validando disponibilidad del correo electrónico...");
    
    // Verificación de duplicados antes de instanciar la entidad
    const listaClientes = await this.#clientRepo.findAll();
    const existeCorreo = listaClientes.some(c => c.email === clientData.email);

    if (existeCorreo) {
      this.#log("Error: El correo electrónico ya se encuentra registrado.");
      throw new Error("El correo electrónico ya se encuentra registrado.");
    }

    // Instanciación del modelo de dominio según las reglas de negocio de la clase
    let nuevoCliente;
    if (this.#ClientModel) {
      nuevoCliente = new this.#ClientModel(clientData);
    } else {
      nuevoCliente = clientData;
    }

    return await this.#clientRepo.create(nuevoCliente);
  }
}