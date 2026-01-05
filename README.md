# API de Gerenciamento de Tarefas

Uma API RESTful desenvolvida em Node.js puro (sem frameworks) para gerenciamento completo de tarefas (CRUD), com funcionalidade de importação em massa via CSV.

## 🚀 Funcionalidades

- ✅ Criar, listar, atualizar e deletar tarefas
- 🔍 Filtrar tarefas por título e descrição
- ✔️ Marcar tarefas como concluídas
- 📁 Importação em massa via arquivo CSV
- 💾 Armazenamento local em arquivo de texto (db.txt)
- 🔧 Implementação em Node.js puro (sem frameworks)

## 📁 Estrutura do Projeto

```
task-api/
├── server.js          # Servidor HTTP e roteamento
├── taskService.js     # Lógica de negócio das tarefas
├── database.js        # Camada de acesso aos dados
├── db.txt            # Armazenamento local (JSON)
├── package.json      # Dependências e scripts
└── README.md         # Documentação
```

## 🛠️ Instalação e Execução

### Pré-requisitos
- Node.js (versão 14 ou superior)

### Instalação
```bash
# Clone o repositório ou navegue até a pasta
cd task-api

# Instale as dependências
npm install

# Execute o servidor
npm start

# Ou execute em modo de desenvolvimento (com --watch)
npm run dev
```

O servidor estará disponível em: `http://localhost:3000`

## 📋 Endpoints da API

### 1. **Criar Tarefa**
**POST** `/tasks`

**Body:**
```json
{
  "title": "Minha nova tarefa",
  "description": "Descrição opcional da tarefa"
}
```

**Resposta (201):**
```json
{
  "id": 1,
  "title": "Minha nova tarefa",
  "description": "Descrição opcional da tarefa",
  "completed": false,
  "created_at": "2026-01-05T12:00:00.000Z",
  "updated_at": "2026-01-05T12:00:00.000Z"
}
```

### 2. **Listar Tarefas**
**GET** `/tasks`

**Query Parameters (opcionais):**
- `search`: Filtra tarefas por título e descrição

**Exemplos:**
```
GET /tasks                           # Lista todas as tarefas
GET /tasks?search=nodejs            # Filtra tarefas que contenham "nodejs"
```

**Resposta (200):**
```json
[
  {
    "id": 1,
    "title": "Minha nova tarefa",
    "description": "Descrição opcional da tarefa",
    "completed": false,
    "created_at": "2026-01-05T12:00:00.000Z",
    "updated_at": "2026-01-05T12:00:00.000Z"
  }
]
```

### 3. **Buscar Tarefa por ID**
**GET** `/task/:id`

**Exemplo:**
```
GET /task/1
```

**Resposta (200):**
```json
{
  "id": 1,
  "title": "Minha nova tarefa",
  "description": "Descrição opcional da tarefa",
  "completed": false,
  "created_at": "2026-01-05T12:00:00.000Z",
  "updated_at": "2026-01-05T12:00:00.000Z"
}
```

**Resposta (404):**
```json
{
  "error": "Tarefa não encontrada"
}
```

### 4. **Atualizar Tarefa**
**PUT** `/task/:id`

**Body:**
```json
{
  "title": "Tarefa atualizada",
  "description": "Nova descrição",
  "completed": true
}
```

**Resposta (200):**
```json
{
  "id": 1,
  "title": "Tarefa atualizada",
  "description": "Nova descrição",
  "completed": true,
  "created_at": "2026-01-05T12:00:00.000Z",
  "updated_at": "2026-01-05T12:05:00.000Z"
}
```

### 5. **Deletar Tarefa**
**DELETE** `/task/:id`

**Resposta (204):** Sem conteúdo

**Resposta (404):**
```json
{
  "error": "Tarefa não encontrada"
}
```

### 6. **Marcar Tarefa como Concluída**
**PATCH** `/task/:id/complete`

**Resposta (200):**
```json
{
  "id": 1,
  "title": "Minha tarefa",
  "description": "Descrição da tarefa",
  "completed": true,
  "created_at": "2026-01-05T12:00:00.000Z",
  "updated_at": "2026-01-05T12:10:00.000Z"
}
```

### 7. **Importar Tarefas via CSV**
**POST** `/tasks/import`

**Body:**
```json
{
  "csv_content": "title,description\nTarefa 1,Descrição da tarefa 1\nTarefa 2,Descrição da tarefa 2"
}
```

**Formato CSV esperado:**
```csv
title,description
Estudar Node.js,Aprender os conceitos básicos
Fazer exercícios,Praticar com exemplos reais
Criar projeto,Desenvolver uma API completa
```

**Resposta (201):**
```json
{
  "imported": 3,
  "tasks": [
    {
      "id": 1,
      "title": "Estudar Node.js",
      "description": "Aprender os conceitos básicos",
      "completed": false,
      "created_at": "2026-01-05T12:15:00.000Z",
      "updated_at": "2026-01-05T12:15:00.000Z"
    }
  ]
}
```

## 📊 Códigos de Status

| Código | Significado |
|--------|-------------|
| 200    | Operação realizada com sucesso |
| 201    | Recurso criado com sucesso |
| 204    | Operação realizada sem conteúdo de retorno |
| 400    | Erro na requisição (dados inválidos) |
| 404    | Recurso não encontrado |
| 500    | Erro interno do servidor |

## 🔧 Estrutura dos Dados

### Tarefa (Task)
```typescript
{
  id: number,           // ID único gerado automaticamente
  title: string,        // Título da tarefa (obrigatório)
  description: string,  // Descrição da tarefa (opcional)
  completed: boolean,   // Status de conclusão (padrão: false)
  created_at: string,   // Data de criação (ISO 8601)
  updated_at: string    // Data da última atualização (ISO 8601)
}
```

## 💾 Armazenamento

Os dados são armazenados localmente no arquivo `db.txt` em formato JSON. O arquivo é criado automaticamente quando a primeira tarefa é adicionada.

**Exemplo do conteúdo do db.txt:**
```json
[
  {
    "id": 1,
    "title": "Minha primeira tarefa",
    "description": "Descrição da tarefa",
    "completed": false,
    "created_at": "2026-01-05T12:00:00.000Z",
    "updated_at": "2026-01-05T12:00:00.000Z"
  }
]
```

## 🧪 Testando a API

### Com curl

**Criar uma tarefa:**
```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Minha tarefa", "description": "Descrição da tarefa"}'
```

**Listar tarefas:**
```bash
curl http://localhost:3000/tasks
```

**Buscar tarefa por ID:**
```bash
curl http://localhost:3000/task/1
```

**Atualizar tarefa:**
```bash
curl -X PUT http://localhost:3000/task/1 \
  -H "Content-Type: application/json" \
  -d '{"title": "Tarefa atualizada", "completed": true}'
```

**Marcar como concluída:**
```bash
curl -X PATCH http://localhost:3000/task/1/complete
```

**Deletar tarefa:**
```bash
curl -X DELETE http://localhost:3000/task/1
```

**Importar CSV:**
```bash
curl -X POST http://localhost:3000/tasks/import \
  -H "Content-Type: application/json" \
  -d '{"csv_content": "title,description\nTarefa 1,Descrição 1\nTarefa 2,Descrição 2"}'
```

## ⚡ Recursos Técnicos

- **Roteamento personalizado**: Sistema de rotas implementado manualmente para identificar parâmetros como `/task/:id`
- **Parsing de parâmetros**: Extração automática de IDs inteiros das URLs
- **Filtros de busca**: Busca por texto em título e descrição
- **Validação de dados**: Validação de entrada com mensagens de erro claras
- **CORS habilitado**: Headers para permitir requisições cross-origin
- **Tratamento de erros**: Respostas padronizadas para diferentes tipos de erro
- **Importação CSV**: Processamento de arquivos CSV com a biblioteca csv-parse

## 🏗️ Arquitetura

O projeto segue uma arquitetura simples em camadas:

1. **server.js**: Servidor HTTP, roteamento e handlers de requisições
2. **taskService.js**: Lógica de negócio e validações
3. **database.js**: Abstração para operações de arquivo (CRUD no db.txt)

## 🚀 Tecnologias Utilizadas

- **Node.js**: Runtime JavaScript
- **Módulos nativos**: `http`, `fs`, `url`, `path`, `querystring`
- **csv-parse**: Biblioteca para processamento de arquivos CSV


