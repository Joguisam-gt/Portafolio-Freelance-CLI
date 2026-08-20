import { ObjectId } from 'mongodb';
import BaseRepository from './BaseRepository.js';

/**
 * Repositorio encargado de gestionar cotizaciones y su conversión a proyectos.
 * @extends BaseRepository
 */
export default class ProposalRepository extends BaseRepository {
    constructor() {
        super('proposals'); // La colección base es 'proposals'
    }

    /**
     * Acceso encapsulado a la colección secundaria de proyectos.
     * @private
     * @returns {import('mongodb').Collection}
     */
    get #projectsCollection() {
        return this.db.collection('projects');
    }

    /**
     * Crea una nueva propuesta formateando correctamente las llaves foráneas.
     * @param {Object} params
     * @param {string|ObjectId} params.clientId - ID del cliente.
     * @param {string} params.title - Título.
     * @param {string} params.description - Descripción.
     * @param {number|string} params.price - Importe cotizado.
     * @returns {Promise<{success: boolean, insertedId: ObjectId}>}
     */
    async createProposal({ clientId, title, description, price }) {
        try {
            // Valida si el clientId es un ObjectId BSON de 24 caracteres hex o un string personalizado
            const isBsonObjectId = typeof clientId === 'string' && ObjectId.isValid(clientId) && clientId.length === 24;
            const formattedClientId = isBsonObjectId ? new ObjectId(clientId) : String(clientId);

            const newProposal = {
                clientId: formattedClientId,
                title: String(title).trim(),
                description: String(description).trim(),
                price: Number(parseFloat(price)),
                status: 'pendiente',
                createdAt: new Date()
            };

            const result = await this.collection.insertOne(newProposal);
            return { success: true, insertedId: result.insertedId };
        } catch (error) {
            console.error("Error al crear propuesta:", error.message);
            throw error;
        }
    }

    /**
     * Transacción atómica con Rollback: Acepta una propuesta y crea automáticamente el proyecto derivado.
     * @param {string|ObjectId} proposalId - ID de la propuesta.
     * @returns {Promise<boolean>} Devuelve true si la transacción fue exitosa.
     */
    async acceptProposal(proposalId) {
        const session = this.startSession();

        try {
            let result = false;

            await session.withTransaction(async () => {
                const isBsonObjectId = typeof proposalId === 'string' && ObjectId.isValid(proposalId) && proposalId.length === 24;
                const targetId = isBsonObjectId ? new ObjectId(proposalId) : proposalId;

                const proposal = await this.collection.findOne(
                    { _id: targetId },
                    { session }
                );

                if (!proposal) {
                    throw new Error('La propuesta especificada no existe.');
                }

                if (proposal.status === 'aceptada') {
                    throw new Error('La propuesta ya fue aceptada previamente.');
                }

                const updateResult = await this.collection.updateOne(
                    { _id: targetId },
                    { $set: { status: 'aceptada' } },
                    { session }
                );

                if (updateResult.modifiedCount === 0) {
                    throw new Error('No se pudo actualizar el estado de la propuesta.');
                }

                const newProject = {
                    clientId: proposal.clientId,
                    proposalId: proposal._id,
                    name: proposal.title,
                    description: proposal.description,
                    budget: Number(parseFloat(proposal.price)),
                    progress: 0,
                    status: 'activo',
                    createdAt: new Date()
                };

                // Inserción en la colección secundaria de proyectos
                await this.#projectsCollection.insertOne(newProject, { session });
                result = true;
            });

            return result;
        } catch (error) {
            console.error(`Error en transacción (Rollback ejecutado): ${error.message}`);
            return false;
        } finally {
            await session.endSession();
        }
    }
}