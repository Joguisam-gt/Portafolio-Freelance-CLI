import { ObjectId } from 'mongodb';
import Database from '../config/db.js';

export default class DeliverableRepository {
    async updateStatus(deliverableId, newStatus) {
        try {
            const db = Database.getDb();
            const id = new ObjectId(deliverableId);

            const current = await db.collection('deliverables').findOne({ _id: id });
            if (!current) return false;

            const previousState = current.status || 'pendiente';
            if (previousState === newStatus) return true; 

            const transition = {
                previousState,
                newState: newStatus,
                date: new Date()
            };

            const result = await db.collection('deliverables').updateOne(
                { _id: id },
                {
                    $set: { status: newStatus, updatedAt: new Date() },
                    $push: { statusHistory: transition }
                }
            );

            return result.modifiedCount > 0;
        } catch (error) {
            console.log("Error al actualizar estado del entregable:", error.message);
            return false;
        }
    }

    async findByProjectId(projectId) {
        try {
            const db = Database.getDb();
            return await db.collection('deliverables')
                .find({ projectId: new ObjectId(projectId) })
                .toArray();
        } catch (error) {
            console.log("Error al obtener entregables:", error.message);
            return [];
        }
    }
}