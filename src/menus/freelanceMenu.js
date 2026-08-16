import { select, text, confirm, isCancel } from '@clack/prompts';
import chalk from 'chalk';
import boxen from 'boxen';
import validator from 'validator';
import { ObjectId } from 'mongodb';

import Database from '../config/db.js';
import { UI } from '../utils/ui.js';

export class FreelanceMenu {
    get db() {
        return Database.getDb();
    }

    get clientsCollection() {
        return this.db.collection('clients');
    }

    get proposalsCollection() {
        return this.db.collection('proposals');
    }

    get projectsCollection() {
        return this.db.collection('projects');
    }

    get contractsCollection() {
        return this.db.collection('contracts');
    }

    get deliverablesCollection() {
        return this.db.collection('deliverables');
    }

    get financesCollection() {
        return this.db.collection('finances');
    }

    getBadge(category, status = '') {
        const st = status || '';

        switch (category) {
            case 'proposals':
                if (st === 'pendiente') return chalk.yellow(`${UI.symbols.warning} [ PENDIENTE ]`);
                if (st === 'aceptada') return chalk.green(`${UI.symbols.success} [ ACEPTADA ]`);
                if (st === 'rechazada') return chalk.red(`${UI.symbols.error} [ RECHAZADA ]`);
                return chalk.gray(`[ ${st || 'N/A'} ]`);

            case 'projects':
                if (st === 'activo') return chalk.green(`${UI.symbols.info} [ ACTIVO ]`);
                if (st === 'pausado') return chalk.yellow(`${UI.symbols.warning} [ PAUSADO ]`);
                if (st === 'finalizado') return chalk.blue(`${UI.symbols.success} [ FINALIZADO ]`);
                if (st === 'cancelado') return chalk.red(`${UI.symbols.error} [ CANCELADO ]`);
                return chalk.gray(`[ ${st || 'N/A'} ]`);

            case 'deliverables':
                if (st === 'pendiente') return chalk.white(`${UI.symbols.warning} [ PENDIENTE ]`);
                if (st === 'entregado') return chalk.yellow(`${UI.symbols.info} [ ENTREGADO ]`);
                if (st === 'aprobado') return chalk.green(`${UI.symbols.success} [ APROBADO ]`);
                if (st === 'rechazado') return chalk.red(`${UI.symbols.error} [ RECHAZADO ]`);
                return chalk.gray(`[ ${st || 'N/A'} ]`);

            case 'finances':
                if (st === 'ingreso') return chalk.green(`${UI.symbols.success} [ INGRESO (+) ]`);
                if (st === 'egreso') return chalk.red(`${UI.symbols.error} [ EGRESO (-) ]`);
                return chalk.gray(`[ ${st || 'N/A'} ]`);

            default:
                return chalk.gray(`[ ${st || 'N/A'} ]`);
        }
    }

    renderInlineProgressBar(percentage = 0, length = 10) {
        const validPercent = Math.min(100, Math.max(0, Number(percentage) || 0));
        const filledLength = Math.round((validPercent / 100) * length);
        const emptyLength = length - filledLength;

        const filledBar = chalk.cyan('█'.repeat(filledLength));
        const emptyBar = chalk.gray('░'.repeat(emptyLength));

        return `[${filledBar}${emptyBar}] ${chalk.bold(validPercent)}%`;
    }

    renderEmptyStateBox(entityName, actionTip) {
        const message = `${UI.symbols.warning} ${chalk.yellow(`No existen ${entityName} registrados actualmente.`)}\n${chalk.gray(actionTip)}`;
        console.log(
            boxen(message, {
                padding: 1,
                margin: { top: 1, bottom: 1 },
                borderStyle: 'round',
                borderColor: 'yellow',
                align: 'center'
            })
        );
    }

    async selectClientInteractive() {
        const clients = await this.clientsCollection.find().toArray();
        if (!clients.length) {
            this.renderEmptyStateBox('clientes', 'Registra un cliente antes de continuar.');
            return null;
        }

        const choices = clients.map(client => ({
            value: client._id.toString(),
            label: `${client.name || 'Sin nombre'} (${client.email || 'Sin email'})`
        }));

        const selectedId = await select({
            message: 'Seleccione un cliente de la lista:',
            options: choices
        });

        return isCancel(selectedId) ? null : selectedId;
    }

    async selectProjectInteractive() {
        const projects = await this.projectsCollection.find().toArray();
        if (!projects.length) {
            this.renderEmptyStateBox('proyectos', 'Crea un proyecto primero desde la opción correspondiente.');
            return null;
        }

        const choices = projects.map(project => ({
            value: project._id.toString(),
            label: `${project.name || 'Sin nombre'} - ${this.getBadge('projects', project.status)}`
        }));

        const selectedId = await select({
            message: 'Seleccione un proyecto de la lista:',
            options: choices
        });

        return isCancel(selectedId) ? null : selectedId;
    }

    async selectProyectInteractive() {
        return this.selectProjectInteractive();
    }

    async selectDeliverableInteractive() {
        const deliverables = await this.deliverablesCollection.find().toArray();
        if (!deliverables.length) {
            this.renderEmptyStateBox('entregables', 'No hay entregables disponibles para seleccionar.');
            return null;
        }

        const choices = deliverables.map(deliverable => ({
            value: deliverable._id.toString(),
            label: `${deliverable.title || deliverable.name || 'Sin título'} - Estado: ${deliverable.status || 'N/A'}`
        }));

        const selectedId = await select({
            message: 'Seleccione un entregable de la lista:',
            options: choices
        });

        return isCancel(selectedId) ? null : selectedId;
    }

    async show() {
        while (true) {
            UI.displayHeader('> Modo Freelancer > Menú Principal');

            const option = await select({
                message: 'Seleccione una opción de gestión:',
                options: [
                    { value: 'clients', label: 'Gestión de Clientes' },
                    { value: 'proposals', label: 'Gestión de Propuestas' },
                    { value: 'projects', label: 'Gestión de Proyectos' },
                    { value: 'deliverables', label: 'Gestión de Entregables' },
                    { value: 'finances', label: 'Gestión Financiera' },
                    { value: 'exit', label: 'Salir al Menú Principal' }
                ]
            });

            if (isCancel(option) || option === 'exit') break;

            switch (option) {
                case 'clients':
                    await this.clientsSubMenu();
                    break;
                case 'proposals':
                    await this.proposalsSubmenu();
                    break;
                case 'projects':
                    await this.projectsSubmenu();
                    break;
                case 'deliverables':
                    await this.deliverablesSubMenu();
                    break;
                case 'finances':
                    await this.financesSubMenu();
                    break;
            }
        }
    }

    async MainMenu() {
        await this.show();
    }

    async proposalsSubmenu() {
        while (true) {
            UI.displayHeader('> Modo Freelancer > Gestión de Propuestas');

            const action = await select({
                message: 'Operaciones de Propuestas:',
                options: [
                    { value: 'list', label: 'Listar Propuestas' },
                    { value: 'back', label: 'Volver' }
                ]
            });

            if (isCancel(action) || action === 'back') break;

            if (action === 'list') await this.listProposals();
        }
    }

    async listProposals() {
        UI.displayHeader('> Modo Freelancer > Gestión de Propuestas > Listar');
        const proposals = await this.proposalsCollection.find().toArray();

        if (!proposals.length) {
            this.renderEmptyStateBox('propuestas', 'No existen propuestas registradas.');
        } else {
            const rows = proposals.map(proposal => [
                proposal._id.toString(),
                proposal.title || 'Sin título',
                proposal.clientName || 'Cliente no indicado',
                proposal.status || 'pendiente',
                proposal.price ? `$${proposal.price}` : '$0'
            ]);

            UI.renderTable(['ID', 'Título', 'Cliente', 'Estado', 'Precio'], rows);
        }

        await text({ message: 'Presione ENTER para continuar...' });
    }

    async clientsSubMenu() {
        while (true) {
            UI.displayHeader('> Modo Freelancer > Gestión de Clientes');

            const action = await select({
                message: 'Operaciones de Clientes:',
                options: [
                    { value: 'list', label: 'Listar Clientes' },
                    { value: 'create', label: 'Crear nuevo cliente' },
                    { value: 'back', label: 'Volver' }
                ]
            });

            if (isCancel(action) || action === 'back') break;

            if (action === 'list') await this.listClients();
            if (action === 'create') await this.createClient();
        }
    }

    async listClients() {
        UI.displayHeader('> Modo Freelancer > Gestión de Clientes > Listar');
        const clients = await this.clientsCollection.find().toArray();

        if (!clients.length) {
            this.renderEmptyStateBox('clientes', 'Utiliza la opción "Crear nuevo cliente" para comenzar.');
        } else {
            const rows = clients.map(client => [
                client._id.toString(),
                client.name || 'Sin nombre',
                client.email || 'Sin email',
                client.phone || 'N/A'
            ]);
            UI.renderTable(['ID', 'Nombre', 'Email', 'Teléfono'], rows);
        }

        await text({ message: 'Presione ENTER para continuar...' });
    }

    async createClient() {
        UI.displayHeader('> Modo Freelancer > Gestión de Clientes > Crear nuevo cliente');

        const name = await text({
            message: 'Nombre del cliente:',
            validate: value => value.trim().length === 0 ? 'El nombre es requerido' : undefined
        });
        if (isCancel(name)) return;

        const email = await text({
            message: 'Correo electrónico:',
            validate: value => !validator.isEmail(value) ? 'Ingrese un email válido' : undefined
        });
        if (isCancel(email)) return;

        const phone = await text({ message: 'Teléfono (opcional):' });
        if (isCancel(phone)) return;

        const spinner = UI.createSpinner('Guardando cliente en base de datos...').start();
        await this.clientsCollection.insertOne({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            phone: phone.trim() || 'N/A',
            createdAt: new Date()
        });
        spinner.succeed(chalk.green(`${UI.symbols.success} Cliente registrado con éxito.`));

        await text({ message: 'Presione ENTER para continuar...' });
    }

    async projectsSubmenu() {
        while (true) {
            UI.displayHeader('> Modo Freelancer > Gestión de Proyectos');

            const action = await select({
                message: 'Operaciones de proyectos:',
                options: [
                    { value: 'list', label: 'Listar Proyectos' },
                    { value: 'update_progress', label: 'Actualizar avance de Proyecto' },
                    { value: 'back', label: 'Volver' }
                ]
            });

            if (isCancel(action) || action === 'back') break;

            if (action === 'list') await this.listProjects();
            if (action === 'update_progress') await this.updateProjectProgress();
        }
    }

    async listProjects() {
        UI.displayHeader('> Modo Freelancer > Gestión de Proyectos > Listar');
        const projects = await this.projectsCollection.find().toArray();

        if (!projects.length) {
            this.renderEmptyStateBox('proyectos', 'Utiliza la opción de registro de proyectos para vincular uno nuevo.');
        } else {
            const rows = projects.map(project => [
                project._id.toString(),
                project.name || 'Sin título',
                project.status || 'activo',
                this.renderInlineProgressBar(project.progress || 0)
            ]);
            UI.renderTable(['ID Proyecto', 'Nombre', 'Estado', 'Progreso'], rows);
        }

        await text({ message: 'Presione ENTER para continuar...' });
    }

    async updateProjectProgress() {
        UI.displayHeader('> Modo Freelancer > Gestión de proyectos > Actualizar Avance');

        const projectId = await this.selectProjectInteractive();
        if (!projectId) return;

        const value = await text({
            message: 'Ingrese el nuevo porcentaje de avance (0 - 100):',
            validate: input => {
                const num = Number(input);
                if (Number.isNaN(num) || num < 0 || num > 100) return 'Ingrese un número válido entre 0 y 100';
                return undefined;
            }
        });
        if (isCancel(value)) return;

        const spinner = UI.createSpinner('Actualizando avance del proyecto...').start();
        await this.projectsCollection.updateOne(
            { _id: new ObjectId(projectId) },
            { $set: { progress: Number(value), status: Number(value) >= 100 ? 'finalizado' : 'activo' } }
        );
        spinner.succeed(chalk.green(`${UI.symbols.success} Avance de proyecto actualizado correctamente.`));

        await text({ message: 'Presione ENTER para continuar...' });
    }

    async deliverablesSubMenu() {
        while (true) {
            UI.displayHeader('> Modo Freelancer > Gestión de Entregables');

            const action = await select({
                message: 'Operaciones de Entregables:',
                options: [
                    { value: 'delete_acid', label: 'Eliminar Entregable con Transacción ACID' },
                    { value: 'back', label: 'Volver' }
                ]
            });

            if (isCancel(action) || action === 'back') break;

            if (action === 'delete_acid') await this.deleteDeliverableWithTransaction();
        }
    }

    async deleteDeliverableWithTransaction() {
        UI.displayHeader('> Modo Freelancer > Gestión de Entregables > Eliminación Atómica ACID');

        const deliverableId = await this.selectDeliverableInteractive();
        if (!deliverableId) return;

        const confirmDelete = await confirm({
            message: `¿Está seguro de ejecutar la eliminación atómica del entregable ID #${deliverableId}?`
        });
        if (!confirmDelete || isCancel(confirmDelete)) return;

        const client = Database.getClient();
        const session = client.startSession();

        let statusText = '';
        let reasonText = '';
        let isSuccess = false;
        const spinner = UI.createSpinner('Ejecutando sesión de transacción atómica ACID...').start();

        try {
            session.startTransaction();

            const deleteResult = await this.deliverablesCollection.deleteOne(
                { _id: new ObjectId(deliverableId) },
                { session }
            );

            if (deleteResult.deletedCount === 1) {
                await session.commitTransaction();
                isSuccess = true;
                statusText = chalk.green('[ COMMIT / ELIMINACIÓN EXITOSA ]');
                reasonText = 'Entregable y referencias desvinculadas correctamente';
                spinner.succeed(chalk.green(`${UI.symbols.success} Transacción atómica completada.`));
            } else {
                await session.abortTransaction();
                statusText = chalk.red('[ ABORTED / ROLLBACK EJECUTADO ]');
                reasonText = 'Entregable no encontrado o ya desvinculado';
                spinner.fail(chalk.yellow(`${UI.symbols.warning} Transacción abortada. Aplicando rollback.`));
            }
        } catch (error) {
            await session.abortTransaction();
            isSuccess = false;
            statusText = chalk.red('[ ABORTED / ROLLBACK ERROR ]');
            reasonText = `Excepción en DB: ${error.message}`;
            spinner.fail(chalk.red(`${UI.symbols.error} Error crítico en transacción.`));
        } finally {
            await session.endSession();
        }

        const ticketContent = [
            chalk.bold.cyan('RESULTADO DE OPERACIÓN (TRANSACTION SESSION)'),
            '-'.repeat(58),
            `Status:        ${statusText}`,
            `Operaciones:   Eliminación de Entregable #${deliverableId.substring(0, 10)}...`,
            `Razón:         ${reasonText}`,
            `Integridad:    ${isSuccess ? chalk.green('[ BASE DE DATOS ACTUALIZADA ]') : chalk.yellow('[ BASE DE DATOS PROTEGIDA SIN CAMBIOS ]')}`
        ].join('\n');

        console.log(
            boxen(ticketContent, {
                padding: 1,
                margin: { top: 1, bottom: 1 },
                borderStyle: 'round',
                borderColor: isSuccess ? 'green' : 'red'
            })
        );

        await text({ message: 'Presione ENTER para continuar...' });
    }

    async financesSubMenu() {
        while (true) {
            UI.displayHeader('> Modo Freelancer > Gestión Financiera');

            const action = await select({
                message: 'Operaciones Financieras:',
                options: [
                    { value: 'balance', label: 'Balance Financiero por Cliente' },
                    { value: 'back', label: 'Volver' }
                ]
            });

            if (isCancel(action) || action === 'back') break;
            if (action === 'balance') await this.calculateBalanceByClient();
        }
    }

    async calculateBalanceByClient() {
        UI.displayHeader('> Modo Freelancer > Gestión Financiera > Balance Financiero');

        const clientId = await this.selectClientInteractive();
        if (!clientId) return;

        const spinner = UI.createSpinner('Calculando balance financiero del cliente...').start();

        const client = await this.clientsCollection.findOne({ _id: new ObjectId(clientId) });
        const transactions = await this.financesCollection.find({ clientId: new ObjectId(clientId) }).toArray();

        let totalIncome = 0;
        let totalExpense = 0;

        transactions.forEach(transaction => {
            const amount = Number(transaction.amount) || 0;
            if (transaction.type === 'ingreso') totalIncome += amount;
            if (transaction.type === 'egreso') totalExpense += amount;
        });

        const netBalance = totalIncome - totalExpense;
        spinner.stop();

        const formattedIncome = chalk.green(`+$${totalIncome.toFixed(2)}`);
        const formattedExpense = chalk.red(`-$${totalExpense.toFixed(2)}`);
        const formattedBalance = netBalance >= 0
            ? chalk.bold.green(`+$${netBalance.toFixed(2)}`)
            : chalk.bold.red(`-$${Math.abs(netBalance).toFixed(2)}`);

        const cardContent = [
            chalk.bold.cyan('TARJETA DE BALANCE FINANCIERO'),
            '─'.repeat(45),
            `Cliente:          ${chalk.bold(client?.name || 'Cliente N/A')}`,
            `Email:            ${client?.email || 'N/A'}`,
            '─'.repeat(45),
            `Total Ingresos:   ${formattedIncome}`,
            `Total Egresos:    ${formattedExpense}`,
            '─'.repeat(45),
            `Balance Neto:     ${formattedBalance}`
        ].join('\n');

        console.log(
            boxen(cardContent, {
                padding: 1,
                margin: { top: 1, bottom: 1 },
                borderStyle: 'double',
                borderColor: 'cyan'
            })
        );

        await text({ message: 'Presione ENTER para continuar...' });
    }
}
