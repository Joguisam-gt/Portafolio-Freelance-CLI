import BaseRepository from './BaseRepository.js';
import { generateNextId } from '../utils/idGenerator.js';

/**
 * Repositorio para la gestión de datos y persistencia de Clientes
 * @extends BaseRepository
 */
export default class ClientRepository extends BaseRepository {
    constructor() {
        super('clients'); // Asigna la colección 'clients' en la clase base
    }

    /**
     * Busca un cliente en la base de datos por sus credenciales de acceso
     * @param {string} email - Correo electrónico.
     * @param {string} password - Contraseña cifrada o en texto.
     * @returns {Promise<Object|null>} El cliente encontrado o null si falló
     */
    async findByCredentials(email, password) {
        try {
            return await this.collection.findOne({ email, password });
        } catch (error) {
            console.error("Error al buscar cliente por credenciales:", error.message);
            return null;
        }
    }

    /**
     * Persiste un nuevo cliente generando un ID personalizado si no se especifica
     * @param {Object} clientData - Instancia o POJO con datos del cliente
     * @returns {Promise<import('mongodb').InsertOneResult>} Resultado de la inserción
     */
    async create(clientData) {
        try {
            const doc = clientData.toDocument ? clientData.toDocument() : { ...clientData };

            if (!doc._id) {
                doc._id = await generateNextId(this.collection, 'C');
            }

            return await this.collection.insertOne(doc);
        } catch (error) {
            console.error("Error al crear cliente:", error.message);
            throw error;
        }
    }

    /**
     * Actualiza el teléfono de un cliente específico
     * @param {string|import('mongodb').ObjectId} clientId - ID del cliente
     * @param {string} phone - Nuevo número telefónico
     * @returns {Promise<import('mongodb').UpdateResult|null>}
     */
    async updatePhone(clientId, phone) {
        try {
            return await this.collection.updateOne(
                { _id: clientId }, 
        { $set: { phone } }
            );
        } catch (error) {
            console.error("Error al actualizar teléfono:", error.message);
            return null;
        }
    }

    /**
     * Obtiene el listado completo de clientes
     * @returns {Promise<Array<Object>>} Lista de documentos de clientes
     */
    async findAll() {
        try {
            return await this.collection.find().toArray();
        } catch (error) {
            console.error("Error al obtener lista de clientes:", error.message);
            return [];
        }
    }

    /**
     * Elimina un cliente según su ID
     * @param {string|import('mongodb').ObjectId} clientId - ID a eliminar
     * @returns {Promise<import('mongodb').DeleteResult|null>}
     */
    async deleteById(clientId) {
        try {
            return await this.collection.deleteOne({ _id: clientId });
        } catch (error) {
            console.error("Error al eliminar cliente:", error.message);
            return null;
        }
    }
}