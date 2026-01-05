const http = require('http');
const url = require('url');
const querystring = require('querystring');
const database = require('./database');
const TaskService = require('./taskService');

const PORT = process.env.PORT || 3000;

// Utility functions
function parseRouteParams(path) {
    const parts = path.split('/');
    const params = {};

    // Handle /task/:id pattern
    if (parts[1] === 'task' && parts[2] && !isNaN(parts[2])) {
        params.id = parseInt(parts[2]);
    }

    return params;
}

function parseRequestBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            try {
                resolve(body ? JSON.parse(body) : {});
            } catch (error) {
                reject(new Error('Invalid JSON'));
            }
        });
    });
}

function sendResponse(res, statusCode, data, contentType = 'application/json') {
    res.writeHead(statusCode, {
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH',
        'Access-Control-Allow-Headers': 'Content-Type'
    });

    if (contentType === 'application/json') {
        res.end(JSON.stringify(data, null, 2));
    } else {
        res.end(data);
    }
}

function sendError(res, statusCode, message) {
    sendResponse(res, statusCode, { error: message });
}

async function handleGetTasks(req, res, query) {
    try {
        const tasks = await TaskService.getAllTasks(query);
        sendResponse(res, 200, tasks);
    } catch (error) {
        sendError(res, 500, 'Erro interno do servidor');
    }
}

async function handleGetTaskById(req, res, params) {
    try {
        const task = await TaskService.getTaskById(params.id);
        if (!task) {
            return sendError(res, 404, 'Tarefa não encontrada');
        }
        sendResponse(res, 200, task);
    } catch (error) {
        sendError(res, 500, 'Erro interno do servidor');
    }
}

async function handleCreateTask(req, res) {
    try {
        const body = await parseRequestBody(req);
        const task = await TaskService.createTask(body);
        sendResponse(res, 201, task);
    } catch (error) {
        sendError(res, 400, error.message);
    }
}

async function handleUpdateTask(req, res, params) {
    try {
        const body = await parseRequestBody(req);
        const task = await TaskService.updateTask(params.id, body);
        if (!task) {
            return sendError(res, 404, 'Tarefa não encontrada');
        }
        sendResponse(res, 200, task);
    } catch (error) {
        sendError(res, 400, error.message);
    }
}

async function handleDeleteTask(req, res, params) {
    try {
        const deleted = await TaskService.deleteTask(params.id);
        if (!deleted) {
            return sendError(res, 404, 'Tarefa não encontrada');
        }
        sendResponse(res, 204, null);
    } catch (error) {
        sendError(res, 500, 'Erro interno do servidor');
    }
}

async function handleCompleteTask(req, res, params) {
    try {
        const task = await TaskService.completeTask(params.id);
        if (!task) {
            return sendError(res, 404, 'Tarefa não encontrada');
        }
        sendResponse(res, 200, task);
    } catch (error) {
        sendError(res, 500, 'Erro interno do servidor');
    }
}

async function handleImportCSV(req, res) {
    try {
        const body = await parseRequestBody(req);
        if (!body.csv_content) {
            return sendError(res, 400, 'Conteúdo CSV é obrigatório');
        }

        const result = await TaskService.importTasksFromCSV(body.csv_content);
        sendResponse(res, 201, result);
    } catch (error) {
        sendError(res, 400, error.message);
    }
}


async function requestHandler(req, res) {
    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const method = req.method;
    const query = parsedUrl.query;
    const params = parseRouteParams(path);

    // Handle CORS preflight
    if (method === 'OPTIONS') {
        return sendResponse(res, 200, '', 'text/plain');
    }

    try {
        // Routes
        if (method === 'GET' && path === '/tasks') {
            await handleGetTasks(req, res, query);
        }
        else if (method === 'GET' && path.match(/^\/task\/\d+$/)) {
            await handleGetTaskById(req, res, params);
        }
        else if (method === 'POST' && path === '/tasks') {
            await handleCreateTask(req, res);
        }
        else if (method === 'POST' && path === '/tasks/import') {
            await handleImportCSV(req, res);
        }
        else if (method === 'PUT' && path.match(/^\/task\/\d+$/)) {
            await handleUpdateTask(req, res, params);
        }
        else if (method === 'DELETE' && path.match(/^\/task\/\d+$/)) {
            await handleDeleteTask(req, res, params);
        }
        else if (method === 'PATCH' && path.match(/^\/task\/\d+\/complete$/)) {
            await handleCompleteTask(req, res, params);
        }
        else {
            sendError(res, 404, 'Rota não encontrada');
        }
    } catch (error) {
        console.error('Erro no servidor:', error);
        sendError(res, 500, 'Erro interno do servidor');
    }
}

const server = http.createServer(requestHandler);

server.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
    console.log(`📍 Acesse: http://localhost:${PORT}`);
});

module.exports = server;