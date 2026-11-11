// Capa de servicio para la gestion de proyectos y contratos vinculados.
export default class ProjectService {

    // Inicializa el servicio con los repositorios de proyectos y contratos.
    constructor(projectRepository, contractRepository = null) {
        this.projectRepo = projectRepository;
        this.contractRepo = contractRepository;
    }

    // Actualiza el porcentaje de avance validando que el valor no sea regresivo.
    async updateProgress(projectId, newPercentage, note) {
        const proyectoViejo = await this.projectRepo.findById(projectId);

        if (!proyectoViejo) {
            return { success: false, message: 'Proyecto no encontrado.' };
        }

        // Lee el campo 'progress' normalizado del documento de base de datos
        const progresoActual = proyectoViejo.progress ?? 0;

        if (newPercentage < progresoActual) {
            return {
                success: false,
                message: `El nuevo porcentaje (${newPercentage}%) no puede ser menor al avance actual (${progresoActual}%).`
            };
        }

        const resultado = await this.projectRepo.updateProgress(projectId, newPercentage, note);
        return { success: true, data: resultado };
    }

    // Adjunta un contrato firmado a un proyecto existente.
    async attachContract(projectId, contractData) {
        if (!this.contractRepo) {
            return { success: false, message: 'Repositorio de contratos no configurado.' };
        }

        // Crea el contrato y vincula su ID al proyecto
        const contratoCreado = await this.contractRepo.create(contractData);

        if (contratoCreado && contratoCreado._id) {
            const resultado = await this.projectRepo.updateContractReference(projectId, contratoCreado._id);
            return { success: true, data: resultado };
        }

        return { success: false, message: 'No se pudo crear o vincular el contrato.' };
    }
}
