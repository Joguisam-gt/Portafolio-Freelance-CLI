/**
 * Capa de servicio encargada de las transacciones financieras y balances contables.
 */
export default class FinanceService {
  #financeRepo;
  #projectRepo;

  /**
   * Construye la capa de servicio financiero inyectando sus repositorios.
   * @param {Object} financeRepository - Repositorio de la entidad contable/financiera.
   * @param {Object} [projectRepository=null] - Repositorio opcional de proyectos.
   */
  constructor(financeRepository, projectRepository = null) {
    if (!financeRepository) {
      throw new Error("FinanceRepository es requerido para inicializar FinanceService.");
    }
    this.#financeRepo = financeRepository;
    this.#projectRepo = projectRepository;
  }

  /**
   * Traza mensajes internos del servicio.
   * @private
   * @param {string} message 
   */
  #log(message) {
    console.log(`[FinanceService]: ${message}`);
  }

  /**
   * Procesa un pago transaccional ACID asegurando la unicidad del código de referencia.
   * @param {Object} paymentData - Datos de pago a procesar.
   * @param {number} [paymentData.amount] - Monto.
   * @param {number} [paymentData.monto] - Monto alternativo.
   * @returns {Promise<boolean>} Estado final del procesamiento.
   */
  async processSecurePayment(paymentData) {
    this.#log("Iniciando transacción financiera segura...");
    
    // Normalización del campo 'amount' en lugar de 'monto' para cumplir con BSON
    const datosNormalizados = {
      ...paymentData,
      amount: paymentData.amount || paymentData.monto
    };

    const pagoExitoso = await this.#financeRepo.processPaymentWithTransaction(datosNormalizados);

    if (pagoExitoso) {
      this.#log("Pago registrado exitosamente mediante transacción ACID.");
      return true;
    } else {
      this.#log("El pago falló o la referencia ya fue procesada anteriormente.");
      return false;
    }
  }

  /**
   * Obtiene el balance contable acumulado (Ingresos - Egresos) de un cliente.
   * @param {string|Object} clientId - Identificador del cliente a consultar.
   * @returns {Promise<number>} Balance neto acumulado.
   */
  async getClientFinancialBalance(clientId) {
    this.#log("Calculando el balance general del cliente...");
    return await this.#financeRepo.getBalanceByClient(clientId);
  }
}