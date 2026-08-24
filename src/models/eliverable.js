import { ObjectId } from 'mongodb';

export default class Deliverable {
    constructor({ title, projectId, dueDate = null, deadline = null, status = 'pendiente', statusHistory = [], _id = null }) {
        this._id = _id ? new ObjectId(_id) : null;
        this.title = title;
        this.projectId = new ObjectId(projectId);
        this.dueDate = dueDate ? new Date(dueDate) : (deadline ? new Date(deadline) : new Date());
        this.deadline = deadline ? new Date(deadline) : this.dueDate;
        this.status = status;
        this.statusHistory = statusHistory || []; // Subcolección embebida para el historial
        this.createdAt = new Date();
        this.updatedAt = new Date();
    }

    toDocument() {
        const doc = {
            title: this.title,
            projectId: this.projectId,
            dueDate: this.dueDate,
            deadline: this.deadline,
            status: this.status,
            statusHistory: this.statusHistory,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
        if (this._id) doc._id = this._id;
        return doc;
    }
}