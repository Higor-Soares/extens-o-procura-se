/**
 * Sistema de Banco de Dados baseado em arquivo JSON
 * 
 * Este sistema trabalha diretamente com o arquivo dados-desaparecidos.json
 * sem usar IndexedDB ou localStorage. Todas as operações são feitas diretamente
 * no arquivo JSON que serve como banco de dados principal.
 */

class JSONDatabase {
    constructor() {
        this.jsonFile = 'dados-desaparecidos.json';
        this.dados = null;
        this.cacheValido = false;
    }

    /**
     * Carrega os dados do arquivo JSON
     * @returns {Promise<Object>} Dados carregados do JSON
     */
    async carregarDados() {
        try {
            const response = await fetch(this.jsonFile);
            if (!response.ok) {
                throw new Error(`Erro ao carregar arquivo JSON: ${response.status}`);
            }
            this.dados = await response.json();
            this.cacheValido = true;
            console.log('Dados carregados do JSON:', this.dados.desaparecidos?.length || 0, 'registros');
            return this.dados;
        } catch (error) {
            console.error('Erro ao carregar dados do JSON:', error);
            throw error;
        }
    }

    /**
     * Salva os dados de volta no arquivo JSON
     * @param {Object} dados - Dados para salvar
     * @returns {Promise<boolean>} True se salvou com sucesso
     */
    async salvarDados(dados = null) {
        try {
            const dadosParaSalvar = dados || this.dados;
            if (!dadosParaSalvar) {
                throw new Error('Nenhum dado para salvar');
            }

            const jsonString = JSON.stringify(dadosParaSalvar, null, 2);

            // Tentativa 1: File System Access API (salvar diretamente no arquivo selecionado)
            if (window.__jsonFileHandle && window.__jsonFileHandle.createWritable) {
                try {
                    const writable = await window.__jsonFileHandle.createWritable();
                    await writable.write(jsonString);
                    await writable.close();
                    console.log('Dados gravados diretamente no arquivo selecionado');
                    return true;
                } catch (e) {
                    console.warn('Falha ao escrever via File System Access API, fazendo fallback para download:', e);
                }
            }

            // Tentativa 2: download automático como fallback
            const blob = new Blob([jsonString], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = this.jsonFile;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            console.log('Dados salvos via download do arquivo JSON');
            return true;
        } catch (error) {
            console.error('Erro ao salvar dados no JSON:', error);
            return false;
        }
    }

    /**
     * Inicializa o sistema (carrega dados)
     * @returns {Promise} Promise que resolve quando inicializado
     */
    async init() {
        try {
            await this.carregarDados();
            console.log('JSON Database inicializado com sucesso');
            return true;
        } catch (error) {
            console.error('Erro ao inicializar JSON Database:', error);
            throw error;
        }
    }

    /**
     * Adiciona um novo desaparecido
     * @param {string} storeName - Nome da store (sempre 'desaparecidos')
     * @param {Object} item - Item a ser adicionado
     * @returns {Promise<number>} ID do item adicionado
     */
    async add(storeName, item) {
        try {
            if (!this.dados) {
                await this.carregarDados();
            }

            if (!this.dados.desaparecidos) {
                this.dados.desaparecidos = [];
            }

            // Gerar ID único se não fornecido
            if (!item.id) {
                item.id = Date.now();
            }

            // Adicionar data de cadastro se não fornecida
            if (!item.dataCadastro) {
                item.dataCadastro = new Date().toISOString();
            }

            this.dados.desaparecidos.push(item);
            this.cacheValido = false;

            console.log('Desaparecido adicionado:', item.nome, 'ID:', item.id);
            return item.id;
        } catch (error) {
            console.error('Erro ao adicionar desaparecido:', error);
            throw error;
        }
    }

    /**
     * Obtém um desaparecido pelo ID
     * @param {string} storeName - Nome da store (sempre 'desaparecidos')
     * @param {number} id - ID do desaparecido
     * @returns {Promise<Object|null>} Desaparecido encontrado ou null
     */
    async getById(storeName, id) {
        try {
            if (!this.dados) {
                await this.carregarDados();
            }

            if (!this.dados.desaparecidos) {
                return null;
            }

            const desaparecido = this.dados.desaparecidos.find(item => item.id == id);
            return desaparecido || null;
        } catch (error) {
            console.error('Erro ao buscar desaparecido por ID:', error);
            throw error;
        }
    }

    /**
     * Obtém todos os desaparecidos
     * @param {string} storeName - Nome da store (sempre 'desaparecidos')
     * @returns {Promise<Array>} Array com todos os desaparecidos
     */
    async getAll(storeName) {
        try {
            if (!this.dados) {
                await this.carregarDados();
            }

            return this.dados.desaparecidos || [];
        } catch (error) {
            console.error('Erro ao obter todos os desaparecidos:', error);
            throw error;
        }
    }

    /**
     * Atualiza um desaparecido existente
     * @param {string} storeName - Nome da store (sempre 'desaparecidos')
     * @param {Object} item - Item atualizado
     * @returns {Promise<boolean>} True se atualizou com sucesso
     */
    async update(storeName, item) {
        try {
            if (!this.dados) {
                await this.carregarDados();
            }

            if (!this.dados.desaparecidos) {
                return false;
            }

            const index = this.dados.desaparecidos.findIndex(existingItem => existingItem.id == item.id);
            if (index === -1) {
                console.error('Desaparecido não encontrado para atualização:', item.id);
                return false;
            }

            this.dados.desaparecidos[index] = item;
            this.cacheValido = false;

            console.log('Desaparecido atualizado:', item.nome, 'ID:', item.id);
            return true;
        } catch (error) {
            console.error('Erro ao atualizar desaparecido:', error);
            throw error;
        }
    }

    /**
     * Remove um desaparecido pelo ID
     * @param {string} storeName - Nome da store (sempre 'desaparecidos')
     * @param {number} id - ID do desaparecido
     * @returns {Promise<boolean>} True se removeu com sucesso
     */
    async remove(storeName, id) {
        try {
            if (!this.dados) {
                await this.carregarDados();
            }

            if (!this.dados.desaparecidos) {
                return false;
            }

            const index = this.dados.desaparecidos.findIndex(item => item.id == id);
            if (index === -1) {
                console.error('Desaparecido não encontrado para remoção:', id);
                return false;
            }

            const removido = this.dados.desaparecidos.splice(index, 1)[0];
            this.cacheValido = false;

            console.log('Desaparecido removido:', removido.nome, 'ID:', id);
            return true;
        } catch (error) {
            console.error('Erro ao remover desaparecido:', error);
            throw error;
        }
    }

    /**
     * Remove todos os desaparecidos
     * @param {string} storeName - Nome da store (sempre 'desaparecidos')
     * @returns {Promise<boolean>} True se limpou com sucesso
     */
    async clear(storeName) {
        try {
            if (!this.dados) {
                await this.carregarDados();
            }

            this.dados.desaparecidos = [];
            this.cacheValido = false;

            console.log('Todos os desaparecidos foram removidos');
            return true;
        } catch (error) {
            console.error('Erro ao limpar desaparecidos:', error);
            throw error;
        }
    }

    /**
     * Filtra desaparecidos com base em uma função
     * @param {string} storeName - Nome da store (sempre 'desaparecidos')
     * @param {Function} filterFn - Função de filtro
     * @returns {Promise<Array>} Array com desaparecidos filtrados
     */
    async filter(storeName, filterFn) {
        try {
            const todos = await this.getAll(storeName);
            return todos.filter(filterFn);
        } catch (error) {
            console.error('Erro ao filtrar desaparecidos:', error);
            throw error;
        }
    }

    /**
     * Força o download do arquivo JSON atualizado
     * @returns {Promise<boolean>} True se download foi bem-sucedido
     */
    async downloadAtualizado() {
        try {
            return await this.salvarDados();
        } catch (error) {
            console.error('Erro ao fazer download do JSON:', error);
            return false;
        }
    }

    /**
     * Obtém estatísticas dos dados
     * @returns {Promise<Object>} Estatísticas dos dados
     */
    async getStats() {
        try {
            const todos = await this.getAll('desaparecidos');
            return {
                total: todos.length,
                ultimaAtualizacao: new Date().toISOString(),
                cidades: [...new Set(todos.map(item => item.cidade))].length,
                idades: {
                    min: Math.min(...todos.map(item => item.idade || 0)),
                    max: Math.max(...todos.map(item => item.idade || 0)),
                    media: todos.reduce((sum, item) => sum + (item.idade || 0), 0) / todos.length
                }
            };
        } catch (error) {
            console.error('Erro ao obter estatísticas:', error);
            return null;
        }
    }
}

// Implementação baseada em backend (quando disponível)
class BackendDatabase {
    constructor(baseUrl = 'http://localhost:3000/api') {
        this.baseUrl = baseUrl;
        this.cache = null;
    }

    async init() {
        // Verifica saúde do backend
        const ok = await this.isAvailable();
        if (!ok) throw new Error('Backend indisponível');
        await this.carregarDados();
        return true;
    }

    async isAvailable() {
        try {
            const res = await fetch(`${this.baseUrl}/health`, { cache: 'no-store' });
            return res.ok;
        } catch (e) {
            return false;
        }
    }

    async carregarDados() {
        const res = await fetch(`${this.baseUrl}/desaparecidos`, { cache: 'no-store' });
        if (!res.ok) throw new Error('Falha ao carregar do backend');
        const dados = await res.json();
        // Normaliza para mesmo formato { desaparecidos: [] }
        this.cache = { desaparecidos: dados };
        return this.cache;
    }

    async add(storeName, item) {
        const res = await fetch(`${this.baseUrl}/desaparecidos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item)
        });
        if (!res.ok) throw new Error('Falha ao adicionar no backend');
        const salvo = await res.json();
        await this.carregarDados();
        return salvo.id;
    }

    async getAll(storeName) {
        if (!this.cache) await this.carregarDados();
        return this.cache.desaparecidos || [];
    }

    async getById(storeName, id) {
        if (!this.cache) await this.carregarDados();
        return (this.cache.desaparecidos || []).find(x => x.id == id) || null;
    }

    async update(storeName, item) {
        const res = await fetch(`${this.baseUrl}/desaparecidos/${encodeURIComponent(item.id)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item)
        });
        if (!res.ok) return false;
        await this.carregarDados();
        return true;
    }

    async remove(storeName, id) {
        const res = await fetch(`${this.baseUrl}/desaparecidos/${encodeURIComponent(id)}`, { method: 'DELETE' });
        if (!res.ok) return false;
        await this.carregarDados();
        return true;
    }

    async clear(storeName) {
        const todos = await this.getAll(storeName);
        const ops = todos.map(item => this.remove(storeName, item.id));
        await Promise.all(ops);
        return true;
    }

    async downloadAtualizado() {
        // Baixa um snapshot atual do backend
        const dados = await this.getAll('desaparecidos');
        const jsonString = JSON.stringify({ desaparecidos: dados }, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'dados-desaparecidos.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return true;
    }

    async getStats() {
        const todos = await this.getAll('desaparecidos');
        return {
            total: todos.length,
            ultimaAtualizacao: new Date().toISOString(),
            cidades: [...new Set(todos.map(item => item.cidade))].length,
            idades: {
                min: Math.min(...todos.map(item => item.idade || 0)),
                max: Math.max(...todos.map(item => item.idade || 0)),
                media: todos.length ? todos.reduce((sum, i) => sum + (i.idade || 0), 0) / todos.length : 0
            }
        };
    }
}

// Roteador de fonte de dados: backend quando disponível; senão, JSON local com download
class DataRouter {
    constructor() {
        this.backend = new BackendDatabase();
        this.json = new JSONDatabase();
        this.active = this.json;
    }

    async init() {
        const backendOk = await this.backend.isAvailable();
        if (backendOk) {
            await this.backend.init();
            this.active = this.backend;
            console.log('Database ativo: Backend');
        } else {
            await this.json.init();
            this.active = this.json;
            console.log('Database ativo: JSON local');
        }
        return true;
    }

    add(storeName, item) { return this.active.add(storeName, item); }
    getById(storeName, id) { return this.active.getById(storeName, id); }
    getAll(storeName) { return this.active.getAll(storeName); }
    update(storeName, item) { return this.active.update(storeName, item); }
    remove(storeName, id) { return this.active.remove(storeName, id); }
    clear(storeName) { return this.active.clear(storeName); }
    downloadAtualizado() { return this.active.downloadAtualizado(); }
    getStats() { return this.active.getStats(); }
}

// Instâncias globais para compatibilidade
window.JSONDatabase = new JSONDatabase();
window.BackendDatabase = new BackendDatabase();
window.Database = new DataRouter();

// Funções utilitárias globais
window.downloadJSONAtualizado = async function() {
    try {
        return await window.Database.downloadAtualizado();
    } catch (error) {
        console.error('Erro ao fazer download do JSON:', error);
        return false;
    }
};

window.getStatsDesaparecidos = async function() {
    try {
        return await window.Database.getStats();
    } catch (error) {
        console.error('Erro ao obter estatísticas:', error);
        return null;
    }
};

console.log('Database carregado - Backend + fallback em arquivo JSON');

// Função global: conectar ao arquivo JSON usando File System Access API
window.conectarArquivoJSON = async function() {
    try {
        if (!window.showOpenFilePicker) {
            throw new Error('File System Access API não suportada neste navegador. Use Chrome/Edge em HTTPS/localhost.');
        }
        const [handle] = await window.showOpenFilePicker({
            multiple: false,
            types: [{
                description: 'JSON',
                accept: { 'application/json': ['.json'] }
            }]
        });

        // Verifica permissão de escrita
        const perm = await handle.requestPermission({ mode: 'readwrite' });
        if (perm !== 'granted') {
            throw new Error('Permissão negada para escrever no arquivo.');
        }
        window.__jsonFileHandle = handle;
        // Persistir handle no IndexedDB para reutilizar sem pedir novamente
        await window._fsStoreHandle(handle);
        console.log('Arquivo JSON conectado com sucesso.');
        return true;
    } catch (e) {
        console.error('Não foi possível conectar ao arquivo JSON:', e);
        alert('Não foi possível conectar ao arquivo JSON: ' + e.message);
        return false;
    }
};

// Armazenamento de FileSystemHandle em IndexedDB
window._fsOpenDB = function() {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open('procura-se-fs', 1);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains('handles')) {
                db.createObjectStore('handles');
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
};

window._fsStoreHandle = async function(handle) {
    try {
        const db = await window._fsOpenDB();
        await new Promise((resolve, reject) => {
            const tx = db.transaction('handles', 'readwrite');
            tx.objectStore('handles').put(handle, 'dados-json');
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
        db.close();
    } catch (e) {
        console.warn('Falha ao salvar handle no IndexedDB:', e);
    }
};

window._fsGetHandle = async function() {
    try {
        const db = await window._fsOpenDB();
        const handle = await new Promise((resolve, reject) => {
            const tx = db.transaction('handles', 'readonly');
            const req = tx.objectStore('handles').get('dados-json');
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => reject(req.error);
        });
        db.close();
        return handle || null;
    } catch (e) {
        console.warn('Falha ao recuperar handle do IndexedDB:', e);
        return null;
    }
};

// Restaura automaticamente o handle salvo, se a permissão já estiver concedida
window.restaurarArquivoJSONHandle = async function() {
    try {
        if (!window.showOpenFilePicker) return false;
        const saved = await window._fsGetHandle();
        if (!saved) return false;
        const status = await saved.queryPermission({ mode: 'readwrite' });
        if (status === 'granted') {
            window.__jsonFileHandle = saved;
            console.log('Handle do arquivo JSON restaurado automaticamente.');
            return true;
        }
        return false;
    } catch (e) {
        console.warn('Não foi possível restaurar o handle do arquivo JSON:', e);
        return false;
    }
};
