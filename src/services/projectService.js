/**
 * Capa de servicio encargada de controlar el ciclo de vida y estado de los proyectos.
 */
export default class ProjectService {
  #projectRepo;
  #contractRepo;

  /**
   * Inyecta los repositorios necesarios para administrar proyectos y contratos.
   * @param {Object} projectRepository - Repositorio para la gestión de proyectos.
   * @param {Object} [contractRepository=null] - Repositorio opcional para la vinculación contractual.
   */
  constructor(projectRepository, contractRepository = null) {
    if (!projectRepository) {
      throw new Error("ProjectRepository es requerido para inicializar ProjectService.");
    }
    this.#projectRepo = projectRepository;
    this.#contractRepo = contractRepository;
  }

  /**
   * Traza mensajes descriptivos de la capa de servicio de proyectos.
   * @private
   * @param {string} message
   */
  #log(message) {
    console.log(`[ProjectService]: ${message}`);
  }

  /**
   * Actualiza el porcentaje de avance validando que el nuevo valor no sea regresivo.
   * @param {string|Object} projectId - ID del proyecto.
   * @param {number} newPercentage - Nuevo porcentaje de avance alcanzado.
   * @param {string} note - Anotación o entrada explicativa para la bitácora.
   * @returns {Promise<boolean>} Retorna true si la actualización fue exitosa o false si falló.
   */
  async updateProgress(projectId, newPercentage, note) {
    this.#log("Verificando el porcentaje de avance previo...");
    const proyectoViejo = await this.#projectRepo.findById(projectId);

    if (!proyectoViejo) {
      this.#log("Proyecto no encontrado.");
      return false;
    }

    // Homologación de propiedades alineadas con la definición de 'progress'
    const progresoActual = proyectoViejo.progress ?? proyectoViejo.porcentajeAvance ?? 0;

    if (newPercentage < progresoActual) {
      this.#log(`El nuevo porcentaje (${newPercentage}%) no puede ser menor al avance actual (${progresoActual}%).`);
      return false;
    }

    return await this.#projectRepo.updateProgress(projectId, newPercentage, note);
  }

  /**
   * Registra y vincula un contrato firmado a un proyecto existente.
   * @param {string|Object} projectId - ID del proyecto receptivo.
   * @param {Object} contractData - Datos del contrato a registrar.
   * @returns {Promise<boolean>} Estado de éxito de la operación.
   */
  async attachContract(projectId, contractData) {
    if (!this.#contractRepo) {
      this.#log("Repositorio de contratos no configurado.");
      return false;
    }

    this.#log("Creando el nuevo documento de contrato...");
    const contratoCreado = await this.#contractRepo.create(contractData);

    if (contratoCreado && contratoCreado._id) {
      this.#log("Contrato creado. Vinculando ID de contrato al proyecto...");
      return await this.#projectRepo.updateContractReference(projectId, contratoCreado._id);
    }
    
    return false;
  }
}