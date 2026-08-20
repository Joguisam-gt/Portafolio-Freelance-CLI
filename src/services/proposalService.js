/**
 * Capa de servicio encargada de las propuestas comerciales y su conversión en proyectos activos.
 */
export default class ProposalService {
  #proposalRepo;
  #projectRepo;
  #clientRepo;

  /**
   * Crea una instancia del servicio de propuestas comerciales inyectando sus dependencias.
   * @param {Object} proposalRepository - Repositorio de propuestas.
   * @param {Object} projectRepository - Repositorio de proyectos.
   * @param {Object} clientRepository - Repositorio de clientes.
   */
  constructor(proposalRepository, projectRepository, clientRepository) {
    if (!proposalRepository || !clientRepository) {
      throw new Error("ProposalRepository y ClientRepository son obligatorios para ProposalService.");
    }
    this.#proposalRepo = proposalRepository;
    this.#projectRepo = projectRepository;
    this.#clientRepo = clientRepository;
  }

  /**
   * Registra logs formateados para la clase.
   * @private
   * @param {string} message
   */
  #log(message) {
    console.log(`[ProposalService]: ${message}`);
  }

  /**
   * Crea una propuesta comercial verificando previa existencia del cliente asignado.
   * @param {Object} data - Datos de la cotización.
   * @param {string|Object} data.clientId - ID del cliente evaluado.
   * @returns {Promise<Object|boolean>} Propuesta registrada o false en caso de fallo.
   */
  async createProposal(data) {
    this.#log("Verificando existencia del cliente...");
    const clientes = await this.#clientRepo.findAll();
    
    const clienteExiste = clientes.some(
      c => c._id.toString() === data.clientId.toString()
    );

    if (!clienteExiste) {
      this.#log("Error: El cliente especificado no existe en la base de datos.");
      return false;
    }

    return await this.#proposalRepo.create(data);
  }

  /**
   * Acepta una propuesta comercial convirtiéndola automáticamente en un proyecto activo.
   * @param {string|Object} proposalId - ID de la propuesta aceptada.
   * @returns {Promise<boolean>} Estado de éxito de la transacción ACID.
   */
  async acceptProposal(proposalId) {
    this.#log("Aceptando propuesta y convirtiéndola en proyecto activo vía transacción ACID...");
    const exito = await this.#proposalRepo.acceptProposal(proposalId);

    if (exito) {
      this.#log("Propuesta aceptada y proyecto creado automáticamente con éxito.");
      return true;
    } else {
      this.#log("Fallo al aceptar la propuesta.");
      return false;
    }
  }
}