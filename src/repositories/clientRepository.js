import Database from '../config/db.js';
import { generateNextId } from '../utils/idGenerator.js';

// Repositorio de acceso a datos para la coleccion de clientes.
export default class ClientRepository {

    // Busca un cliente por su correo electronico y contrasena para autenticacion.
    async findByCredentials(email, password) {
        try {
            const db = Database.getDb();
            return await db.collection('clients').findOne({ email, password });
        } catch (error) {
            throw new Error(`Error al buscar cliente por credenciales: ${error.message}`);
        }
    }

    // Busca un cliente por su correo electronico. Retorna null si no existe.
    async findByEmail(email) {
        try {
            const db = Database.getDb();
            return await db.collection('clients').findOne({ email });
        } catch (error) {
            throw new Error(`Error al buscar cliente por email: ${error.message}`);
        }
    }

    // Busca un cliente por su ID personalizado (ej: "C-001").
    async findById(clientId) {
        try {
            const db = Database.getDb();
            return await db.collection('clients').findOne({ _id: clientId });
        } catch (error) {
            throw new Error(`Error al buscar cliente por ID: ${error.message}`);
        }
    }

    // Inserta un nuevo cliente en la base de datos con ID secuencial.
    async create(clientData) {
        try {
            const db = Database.getDb();
            const col = db.collection('clients');
            const doc = clientData.toDocument ? clientData.toDocument() : { ...clientData };

            // Genera el ID secuencial si no viene asignado
            if (!doc._id) {
                doc._id = await generateNextId(col, 'C');
            }

            return await col.insertOne(doc);
        } catch (error) {
            throw new Error(`Error al crear cliente: ${error.message}`);
        }
    }

    // Actualiza el numero de telefono de un cliente por su ID.
    async updatePhone(clientId, phone) {
        try {
            const db = Database.getDb();
            return await db.collection('clients').updateOne(
                { _id: clientId },
                { $set: { phone, updatedAt: new Date() } }
            );
        } catch (error) {
            throw new Error(`Error al actualizar telefono: ${error.message}`);
        }
    }

    // Retorna la lista completa de clientes registrados.
    async findAll() {
        try {
            const db = Database.getDb();
            return await db.collection('clients').find().toArray();
        } catch (error) {
            throw new Error(`Error al obtener lista de clientes: ${error.message}`);
        }
    }

    // Elimina un cliente de la base de datos por su ID.
    async deleteById(clientId) {
        try {
            const db = Database.getDb();
            return await db.collection('clients').deleteOne({ _id: clientId });
        } catch (error) {
            throw new Error(`Error al eliminar cliente: ${error.message}`);
        }
    }
}
