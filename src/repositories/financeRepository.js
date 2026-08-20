import BaseRepository from './BaseRepository.js';
import { generateNextId } from '../utils/idGenerator.js';

/**
 * Repositorio para transacciones contables, ingresos y egresos.
 * @extends BaseRepository
 */
export default class FinanceRepository extends BaseRepository {
  constructor() {
    super('finances'); // Apunta a la colección 'finances'
  }

  /**
   * Registra un nuevo movimiento financiero.
   * @param {Object} data - Datos del movimiento contable.
   * @returns {Promise<import('mongodb').InsertOneResult>}
   * @throws {Error} Si el código de referencia ya existe.
   */
  async addMovement(data) {
    try {
      const referenceCode = data.referenceCode || data.codigoReferencia || await generateNextId(this.collection, 'SPF');

      // Validación de unicidad para el código de referencia
      const existe = await this.collection.findOne({ referenceCode });
      if (existe) {
        throw new Error(`El código de referencia '${referenceCode}' ya existe.`);
      }

      const movimiento = {
        _id: referenceCode,
        projectId: data.projectId,
        clientId: data.clientId || null,
        type: data.type || data.tipo,
        amount: parseFloat(data.amount || data.monto),
        referenceCode: referenceCode,
        description: data.description || data.concepto || '',
        createdAt: new Date()
      };

      return await this.collection.insertOne(movimiento);
    } catch (error) {
      console.error("Error al registrar movimiento:", error.message);
      throw error;
    }
  }

  /**
   * Calcula el balance neto acumulado (Ingresos - Egresos) de un cliente.
   * @param {string|import('mongodb').ObjectId} clientId - ID del cliente.
   * @returns {Promise<number>} Valor numérico del balance neto resultante.
   */
  async getBalanceByClient(clientId) {
    try {
      const pipeline = [
        { $match: { clientId: clientId } },
        {
          $group: {
            _id: "$clientId",
            totalIngresos: {
              $sum: {
                $cond: [{ $eq: ["$type", "ingreso"] }, "$amount", 0]
              }
            },
            totalEgresos: {
              $sum: {
                $cond: [{ $eq: ["$type", "egreso"] }, "$amount", 0]
              }
            }
          }
        },
        {
          $project: {
            _id: 1,
            balanceNeto: { $subtract: ["$totalIngresos", "$totalEgresos"] }
          }
        }
      ];

      const result = await this.collection.aggregate(pipeline).toArray();
      return result.length > 0 ? result[0].balanceNeto : 0;
    } catch (error) {
      console.error("Error al calcular balance del cliente:", error.message);
      return 0;
    }
  }

  /**
   * Procesa un pago utilizando una transacción atómica con ROLLBACK de MongoDB.
   * @param {Object} paymentData - Información del pago a procesar.
   * @returns {Promise<boolean>} Estado de éxito de la transacción.
   */
  async processPaymentWithTransaction(paymentData) {
    const session = this.startSession();
    let exito = false;

    try {
      await session.withTransaction(async () => {
        const referenceCode = paymentData.referenceCode || await generateNextId(this.collection, 'SPF');

        const pagoExistente = await this.collection.findOne(
          { referenceCode },
          { session }
        );

        if (pagoExistente) {
          throw new Error(`El código de referencia '${referenceCode}' ya está registrado.`);
        }

        const nuevoPago = {
          _id: referenceCode,
          projectId: paymentData.projectId,
          clientId: paymentData.clientId || null,
          type: 'ingreso',
          amount: parseFloat(paymentData.amount),
          referenceCode: referenceCode,
          description: paymentData.description || 'Pago de proyecto',
          createdAt: new Date()
        };

        await this.collection.insertOne(nuevoPago, { session });
        exito = true;
      });
    } catch (error) {
      console.error("Error en la transacción de pago:", error.message);
      exito = false;
    } finally {
      await session.endSession();
    }

    return exito;
  }
}