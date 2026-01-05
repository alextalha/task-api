const fs = require('fs').promises;
const path = require('path');

const DB_PATH = path.join(__dirname, 'db.txt');

class Database {
    async readTasks() {
        try {
            const data = await fs.readFile(DB_PATH, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            return [];
        }
    }

    async writeTasks(tasks) {
        try {
            await fs.writeFile(DB_PATH, JSON.stringify(tasks, null, 2));
            return true;
        } catch (error) {
            console.error('Erro ao escrever no banco:', error);
            return false;
        }
    }

    async getNextId() {
        const tasks = await this.readTasks();
        if (tasks.length === 0) return 1;
        return Math.max(...tasks.map(task => task.id)) + 1;
    }
}

module.exports = new Database();