import Database from '../config/db.js';
import { generateNextId } from '../utils/idGenerator.js';

// Estados permitidos para un proyecto en el sistema.
const ALLOWED_STATUSES = ['activo', 'pausado', 'finalizado', 'cancelado'];

// Repositorio de acceso a datos para la coleccion de proyectos.
export default class ProjectRepository {

    // Crea un nuevo proyecto en la base de datos con ID secuencial.
    async create(projectData) {
        try {
            const db = Database.getDb();
            const col = db.collection('projects');
            const doc = projectData.toDocument ? projectData.toDocument() : { ...projectData };

            // Genera el ID secuencial si no viene asignado
            if (!doc._id) {
                doc._id = await generateNextId(col, 'A');
            }

            return await col.insertOne(doc);
        } catch (error) {
            throw new Error(`Error al crear proyecto: ${error.message}`);
        }
    }

    // Actualiza el porcentaje de avance y agrega una entrada a la bitacora del proyecto.
    async updateProgress(projectId, percentage, logNote) {
        try {
            const db = Database.getDb();

            // Verificacion de rango antes de persistir
            if (percentage < 0 || percentage > 100) {
                throw new Error('El porcentaje debe estar entre 0 y 100.');
            }

            const nuevoRegistro = {
                note: logNote,
                percentage,
                date: new Date()
            };

            return await db.collection('projects').updateOne(
                { _id: projectId },
                {
                    $set: { progress: percentage, updatedAt: new Date() },
                    $push: { logs: nuevoRegistro }
                }
            );
        } catch (error) {
            throw new Error(`Error al actualizar avance: ${error.message}`);
        }
    }

    // Cambia el estado de un proyecto validando que sea un estado permitido.
    async updateStatus(projectId, status) {
        try {
            const db = Database.getDb();

            if (!ALLOWED_STATUSES.includes(status)) {
                throw new Error(`Estado no permitido. Valores validos: ${ALLOWED_STATUSES.join(', ')}.`);
            }

            return await db.collection('projects').updateOne(
                { _id: projectId },
                { $set: { status, updatedAt: new Date() } }
            );
        } catch (error) {
            throw new Error(`Error al cambiar estado: ${error.message}`);
        }
    }

    // Vincula un contrato existente a un proyecto por su ID.
    async updateContractReference(projectId, contractId) {
        try {
            const db = Database.getDb();
            return await db.collection('projects').updateOne(
                { _id: projectId },
                { $set: { contractId, updatedAt: new Date() } }
            );
        } catch (error) {
            throw new Error(`Error al vincular contrato: ${error.message}`);
        }
    }

    // Busca un proyecto por su ID.
    async findById(projectId) {
        try {
            const db = Database.getDb();
            return await db.collection('projects').findOne({ _id: projectId });
        } catch (error) {
            throw new Error(`Error al buscar proyecto: ${error.message}`);
        }
    }

    // Retorna la lista completa de proyectos.
    async findAll() {
        try {
            const db = Database.getDb();
            return await db.collection('projects').find().toArray();
        } catch (error) {
            throw new Error(`Error al obtener lista de proyectos: ${error.message}`);
        }
    }
}
