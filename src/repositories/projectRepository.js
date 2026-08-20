import BaseRepository from './BaseRepository.js';
import { generateNextId } from '../utils/idGenerator.js';

/**
 * Repositorio encagado de gestionar los proyectos en la base de datos.
 * @extends BaseRepository
 */
export default class ProjectRepository extends BaseRepository {
  constructor() {
    super('projects'); // Apunta a la colección 'projects'
  }

  /**
   * Crea un proyecto asignándole un código ID autogenerado.
   * @param {Object} projectData - Instancia o documento de proyecto.
   * @returns {Promise<import('mongodb').InsertOneResult>}
   */
  async create(projectData) {
    try {
      const doc = projectData.toDocument ? projectData.toDocument() : { ...projectData };

      if (!doc._id) {
        doc._id = await generateNextId(this.collection, 'A');
      }

      return await this.collection.insertOne(doc);
    } catch (error) {
      console.error("Error al crear proyecto:", error.message);
      throw error;
    }
  }

  /**
   * Actualiza el porcentaje de avance y registra una nota en la bitácora (`logs`).
   * @param {string|import('mongodb').ObjectId} projectId - ID del proyecto.
   * @param {number} percentage - Porcentaje de avance [0-100].
   * @param {string} logNote - Nota descriptiva de la bitácora.
   * @returns {Promise<import('mongodb').UpdateResult|boolean|null>}
   */
  async updateProgress(projectId, percentage, logNote) {
    try {
      if (percentage < 0 || percentage > 100) {
        console.warn("El porcentaje ingresado no está en el rango permitido (0-100)");
        return false;
      }

      const nuevoRegistro = {
        note: logNote,
        percentage: percentage,
        date: new Date()
      };

      return await this.collection.updateOne(
        { _id: projectId },
        {
          $set: { progress: percentage, updatedAt: new Date() },
          $push: { logs: nuevoRegistro }
        }
      );
    } catch (error) {
      console.error("Error al actualizar avance:", error.message);
      return null;
    }
  }

  /**
   * Actualiza el estado de un proyecto en función del flujo permitido.
   * @param {string|import('mongodb').ObjectId} projectId - ID del proyecto.
   * @param {string} status - Nuevo estado.
   * @returns {Promise<import('mongodb').UpdateResult|boolean|null>}
   */
  async updateStatus(projectId, status) {
    try {
      const estadosValidos = ['activo', 'pausado', 'finalizado', 'cancelado'];

      if (!estadosValidos.includes(status)) {
        console.warn("El estado propuesto no es permitido");
        return false;
      }

      return await this.collection.updateOne(
        { _id: projectId },
        { $set: { status: status, updatedAt: new Date() } }
      );
    } catch (error) {
      console.error("Error al cambiar estado:", error.message);
      return null;
    }
  }

  /**
   * Busca un proyecto por su identificador único.
   * @param {string|import('mongodb').ObjectId} projectId
   * @returns {Promise<Object|null>}
   */
  async findById(projectId) {
    try {
      return await this.collection.findOne({ _id: projectId });
    } catch (error) {
      console.error("Error al buscar proyecto:", error.message);
      return null;
    }
  }

  /**
   * Devuelve la lista completa de proyectos registrados.
   * @returns {Promise<Array<Object>>}
   */
  async findAll() {
    try {
      return await this.collection.find().toArray();
    } catch (error) {
      console.error("Error al obtener lista de proyectos:", error.message);
      return [];
    }
  }
}