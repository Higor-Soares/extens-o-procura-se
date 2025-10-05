/**
 * Sistema Global de Inicialização baseado em JSON
 * Este arquivo garante que os dados sejam carregados automaticamente em todas as páginas
 * trabalhando diretamente com o arquivo dados-desaparecidos.json
 */

// Flag para controlar se os dados já foram carregados
let dadosInicializados = false;

/**
 * Inicializa o sistema global automaticamente
 */
async function inicializarSistemaGlobal() {
    try {
        // Verificar se já foi inicializado
        if (dadosInicializados) {
            console.log('Sistema já foi inicializado');
            return;
        }

        // Inicializar o roteador de banco (Backend se disponível, senão JSON)
        if (window.Database && typeof window.Database.init === 'function') {
            await window.Database.init();
        } else {
            await window.JSONDatabase.init();
        }
        
        // Marcar como inicializado
        dadosInicializados = true;
        
        console.log('Sistema global inicializado com sucesso');
        
    } catch (error) {
        console.error('Erro ao inicializar sistema global:', error);
    }
}

/**
 * Sistema Global de Gerenciamento
 */
class SistemaGlobal {
    constructor() {
        this.inicializado = false;
        this.dadosCarregados = false;
    }

    /**
     * Inicializa o sistema global
     * @returns {Promise<boolean>} True se inicializou com sucesso
     */
    async inicializar() {
        try {
            if (this.inicializado) {
                return true;
            }

            await inicializarSistemaGlobal();
            this.inicializado = true;
            this.dadosCarregados = true;
            
            console.log('Sistema Global inicializado');
            return true;
        } catch (error) {
            console.error('Erro ao inicializar Sistema Global:', error);
            return false;
        }
    }

    /**
     * Verifica se o sistema está inicializado
     * @returns {boolean} True se está inicializado
     */
    isInicializado() {
        return this.inicializado && dadosInicializados;
    }

    /**
     * Verifica se os dados estão carregados
     * @returns {boolean} True se os dados estão carregados
     */
    isDadosCarregados() {
        return this.dadosCarregados;
    }

    /**
     * Recarrega os dados do JSON
     * @returns {Promise<boolean>} True se recarregou com sucesso
     */
    async recarregarDados() {
        try {
            if (window.Database && typeof window.Database.getAll === 'function') {
                await window.Database.getAll('desaparecidos');
            } else {
                await window.JSONDatabase.carregarDados();
            }
            console.log('Dados recarregados');
            return true;
        } catch (error) {
            console.error('Erro ao recarregar dados:', error);
            return false;
        }
    }

    /**
     * Força o download do arquivo JSON atualizado
     * @returns {Promise<boolean>} True se download foi bem-sucedido
     */
    async downloadJSONAtualizado() {
        try {
            if (window.Database && typeof window.Database.downloadAtualizado === 'function') {
                return await window.Database.downloadAtualizado();
            }
            return await window.JSONDatabase.downloadAtualizado();
        } catch (error) {
            console.error('Erro ao fazer download do JSON:', error);
            return false;
        }
    }

    /**
     * Obtém estatísticas do sistema
     * @returns {Promise<Object>} Estatísticas do sistema
     */
    async obterEstatisticas() {
        try {
            return await window.JSONDatabase.getStats();
        } catch (error) {
            console.error('Erro ao obter estatísticas:', error);
            return null;
        }
    }
}

// Criar instância global
window.SistemaGlobal = new SistemaGlobal();

// Inicializar automaticamente quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', function() {
    // Aguardar um pouco para garantir que todos os scripts estejam carregados
    setTimeout(async () => {
        try {
            await window.SistemaGlobal.inicializar();
            // Restaurar handle do arquivo JSON (se já concedido)
            if (typeof window.restaurarArquivoJSONHandle === 'function') {
                await window.restaurarArquivoJSONHandle();
            }
            console.log('Sistema Global inicializado automaticamente');
        } catch (error) {
            console.error('Erro na inicialização automática:', error);
        }
    }, 100);
});

// Funções utilitárias globais
window.aguardarSistemaInicializado = async function() {
    // Aguardar até que o sistema global esteja inicializado
    while (!window.SistemaGlobal || !window.SistemaGlobal.isInicializado()) {
        await new Promise(resolve => setTimeout(resolve, 100));
    }
};

window.recarregarDadosSistema = async function() {
    try {
        return await window.SistemaGlobal.recarregarDados();
    } catch (error) {
        console.error('Erro ao recarregar dados do sistema:', error);
        return false;
    }
};

window.downloadJSONSistema = async function() {
    try {
        return await window.SistemaGlobal.downloadJSONAtualizado();
    } catch (error) {
        console.error('Erro ao fazer download do JSON do sistema:', error);
        return false;
    }
};

console.log('Sistema Global carregado - Baseado em arquivo JSON');
