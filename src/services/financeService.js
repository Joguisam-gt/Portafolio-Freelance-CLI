// Capa de servicio para la gestion de movimientos financieros.
export default class FinanceService {

    // Inicializa el servicio con los repositorios de finanzas y proyectos.
    constructor(financeRepository, projectRepository) {
        this.financeRepo = financeRepository;
        this.projectRepo = projectRepository;
    }

    // Procesa un pago transaccional ACID asegurando que no existan codigos de referencia duplicados.
    async processSecurePayment(paymentData) {
        // Normaliza el campo 'amount' para cumplir con el esquema BSON
        const datosNormalizados = {
            ...paymentData,
            amount: paymentData.amount ?? paymentData.monto
        };

        const pagoExitoso = await this.financeRepo.processPaymentWithTransaction(datosNormalizados);

        if (pagoExitoso) {
            return { success: true, message: 'Pago registrado exitosamente mediante transaccion ACID.' };
        }

        return { success: false, message: 'El pago fallo o la referencia ya fue procesada anteriormente.' };
    }

    // Calcula el balance financiero acumulado de un cliente (Ingresos - Egresos).
    async getClientFinancialBalance(clientId) {
        return await this.financeRepo.getBalanceByClient(clientId);
    }
}
