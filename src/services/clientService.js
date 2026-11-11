// Capa de servicio para la gestion de clientes.
export default class ClientService {

    // Inicializa el servicio con el repositorio y el modelo de dominio.
    constructor(clientRepository, ClientModel) {
        this.clientRepo = clientRepository;
        this.ClientModel = ClientModel;
    }

    // Autentica a un cliente validando sus credenciales de acceso.
    async authenticateClient(email, password) {
        const clienteEncontrado = await this.clientRepo.findByCredentials(
            email.toLowerCase().trim(),
            password
        );

        if (!clienteEncontrado) {
            return { success: false, message: 'Credenciales invalidas o el cliente no existe.' };
        }

        return { success: true, data: clienteEncontrado };
    }

    // Registra un nuevo cliente verificando que el correo no este duplicado.
    // Usa findByEmail en lugar de cargar todos los clientes para mayor eficiencia.
    async registerClient(clientData) {
        const emailNormalizado = clientData.email.toLowerCase().trim();

        // Verificacion de duplicado por consulta directa (O(1) con indice unico)
        const clienteExistente = await this.clientRepo.findByEmail(emailNormalizado);
        if (clienteExistente) {
            return { success: false, message: 'El correo electronico ya se encuentra registrado.' };
        }

        // Instanciacion del modelo de dominio si se proporciona la clase
        const nuevoCliente = this.ClientModel
            ? new this.ClientModel({ ...clientData, email: emailNormalizado })
            : { ...clientData, email: emailNormalizado };

        const resultado = await this.clientRepo.create(nuevoCliente);
        return { success: true, data: resultado };
    }
}
