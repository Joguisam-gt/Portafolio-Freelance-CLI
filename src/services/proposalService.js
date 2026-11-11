// Capa de servicio para la gestion de propuestas comerciales y su conversion en proyectos.
export default class ProposalService {

    // Inicializa el servicio con los repositorios de propuestas, proyectos y clientes.
    constructor(proposalRepository, projectRepository, clientRepository) {
        this.proposalRepo = proposalRepository;
        this.projectRepo = projectRepository;
        this.clientRepo = clientRepository;
    }

    // Crea una propuesta verificando que el cliente asignado exista por consulta directa.
    async createProposal(data) {
        // Verifica la existencia del cliente por ID directo (evita cargar toda la coleccion)
        const clienteExistente = await this.clientRepo.findById(data.clientId.toString());

        if (!clienteExistente) {
            return { success: false, message: 'El cliente especificado no existe en la base de datos.' };
        }

        const resultado = await this.proposalRepo.createProposal(data);
        return { success: true, data: resultado };
    }

    // Acepta una propuesta y la convierte automaticamente en proyecto activo via transaccion ACID.
    async acceptProposal(proposalId) {
        const exito = await this.proposalRepo.acceptProposal(proposalId);

        if (exito) {
            return { success: true, message: 'Propuesta aceptada y proyecto creado automaticamente.' };
        }

        return { success: false, message: 'Fallo al aceptar la propuesta.' };
    }
}
