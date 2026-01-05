const database = require('./database');
const { parse } = require('csv-parse');
const fs = require('fs').promises;

class TaskService {


    validateTaskData(data, isUpdate = false) {
        const errors = [];

        if (!isUpdate && (!data.title || typeof data.title !== 'string' || data.title.trim() === '')) {
            errors.push('Título é obrigatório');
        }

        if (data.title && typeof data.title !== 'string') {
            errors.push('Título deve ser uma string');
        }

        if (data.description && typeof data.description !== 'string') {
            errors.push('Descrição deve ser uma string');
        }

        if (errors.length > 0) {
            throw new Error(errors.join(', '));
        }
    }


    async createTask(taskData) {
        this.validateTaskData(taskData);

        const id = await database.getNextId();
        const newTask = {
            id,
            title: taskData.title.trim(),
            description: taskData.description ? taskData.description.trim() : '',
            completed: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };

        const tasks = await database.readTasks();
        tasks.push(newTask);
        await database.writeTasks(tasks);

        return newTask;
    }


    async getAllTasks(filters = {}) {
        const tasks = await database.readTasks();

        if (!filters.search) {
            return tasks;
        }

        const searchTerm = filters.search.toLowerCase();
        return tasks.filter(task =>
            task.title.toLowerCase().includes(searchTerm) ||
            task.description.toLowerCase().includes(searchTerm)
        );
    }

    // Buscar tarefa por ID
    async getTaskById(id) {
        const tasks = await database.readTasks();
        return tasks.find(task => task.id === id);
    }

    // Atualizar tarefa
    async updateTask(id, updateData) {
        this.validateTaskData(updateData, true);

        const tasks = await database.readTasks();
        const taskIndex = tasks.findIndex(task => task.id === id);

        if (taskIndex === -1) {
            return null;
        }

        const currentTask = tasks[taskIndex];
        const updatedTask = {
            ...currentTask,
            title: updateData.title !== undefined ? updateData.title.trim() : currentTask.title,
            description: updateData.description !== undefined ? updateData.description.trim() : currentTask.description,
            completed: updateData.completed !== undefined ? updateData.completed : currentTask.completed,
            updated_at: new Date().toISOString()
        };

        tasks[taskIndex] = updatedTask;
        await database.writeTasks(tasks);

        return updatedTask;
    }

    // Deletar tarefa
    async deleteTask(id) {
        const tasks = await database.readTasks();
        const initialLength = tasks.length;
        const filteredTasks = tasks.filter(task => task.id !== id);

        if (filteredTasks.length === initialLength) {
            return false; // Tarefa não encontrada
        }

        await database.writeTasks(filteredTasks);
        return true;
    }

    // Marcar tarefa como concluída
    async completeTask(id) {
        const tasks = await database.readTasks();
        const taskIndex = tasks.findIndex(task => task.id === id);

        if (taskIndex === -1) {
            return null;
        }

        const updatedTask = {
            ...tasks[taskIndex],
            completed: true,
            updated_at: new Date().toISOString()
        };

        tasks[taskIndex] = updatedTask;
        await database.writeTasks(tasks);

        return updatedTask;
    }

    // Importar tarefas de arquivo CSV
    async importTasksFromCSV(csvContent) {
        return new Promise((resolve, reject) => {
            const tasks = [];
            const parser = parse(csvContent, {
                columns: true,
                skip_empty_lines: true,
                trim: true
            });

            parser.on('readable', function () {
                let record;
                while (record = parser.read()) {
                    // Validar se tem pelo menos o campo title
                    if (record.title && record.title.trim()) {
                        tasks.push({
                            title: record.title.trim(),
                            description: record.description ? record.description.trim() : '',
                        });
                    }
                }
            });

            parser.on('error', function (err) {
                reject(err);
            });

            parser.on('end', async () => {
                try {
                    const createdTasks = [];
                    for (const taskData of tasks) {
                        const createdTask = await this.createTask(taskData);
                        createdTasks.push(createdTask);
                    }
                    resolve({
                        imported: createdTasks.length,
                        tasks: createdTasks
                    });
                } catch (error) {
                    reject(error);
                }
            });
        });
    }
}

module.exports = new TaskService();