/**
 * Sistema para exclusão de desaparecidos baseado em JSON
 * Gerencia a exclusão de registros diretamente do arquivo JSON
 */

class ExcluidorDesaparecidoJSON {
    constructor() {
        this.confirmacaoExclusao = true; // Por padrão, pede confirmação
    }

    /**
     * Exclui um desaparecido do sistema JSON
     * @param {number} id - ID do desaparecido a ser excluído
     * @param {boolean} confirmar - Se deve pedir confirmação (padrão: true)
     * @returns {Promise<boolean>} True se a exclusão foi bem-sucedida
     */
    async excluirDesaparecido(id, confirmar = true) {
        try {
            // Obter dados do desaparecido antes de excluir
            const desaparecido = await window.JSONDatabase.getById('desaparecidos', id);
            
            if (!desaparecido) {
                console.error('Desaparecido não encontrado com ID:', id);
                return false;
            }

            // Pedir confirmação se necessário
            if (confirmar) {
                const confirmarExclusao = confirm(
                    `Tem certeza que deseja excluir o registro de "${desaparecido.nome}"?\n\n` +
                    `Esta ação não pode ser desfeita.`
                );
                
                if (!confirmarExclusao) {
                    console.log('Exclusão cancelada pelo usuário');
                    return false;
                }
            }

            // Excluir do sistema JSON
            const sucesso = await window.JSONDatabase.remove('desaparecidos', id);
            
            if (sucesso) {
                console.log(`Desaparecido "${desaparecido.nome}" excluído do sistema JSON`);
                
                // Persistir alterações: tentar gravar direto no arquivo; fallback para download
                try {
                    // Na primeira vez, dentro do gesto de clique, solicitar o arquivo se ainda não houver handle
                    if (!window.__jsonFileHandle && typeof window.showOpenFilePicker === 'function' && typeof window.conectarArquivoJSON === 'function') {
                        await window.conectarArquivoJSON();
                    }
                    // Tenta gravar direto se já houver handle; senão, faz fallback de download
                    await window.JSONDatabase.salvarDados();
                    console.log('Arquivo JSON atualizado com exclusão');
                } catch (error) {
                    console.error('Erro ao fazer download do JSON:', error);
                    try {
                        await window.JSONDatabase.downloadAtualizado();
                    } catch (e2) {
                        console.error('Fallback de download também falhou:', e2);
                    }
                }

                // Recarregar a página se a função estiver disponível
                if (window.recarregarAposExclusao) {
                    setTimeout(() => {
                        window.recarregarAposExclusao();
                    }, 500); // Aguardar um pouco para a exclusão ser processada
                }

                return true;
            } else {
                console.error('Falha ao excluir desaparecido do sistema JSON');
                return false;
            }

        } catch (error) {
            console.error('Erro ao excluir desaparecido:', error);
            throw error;
        }
    }

    /**
     * Exclui múltiplos desaparecidos
     * @param {Array<number>} ids - Array de IDs para excluir
     * @param {boolean} confirmar - Se deve pedir confirmação
     * @returns {Promise<Object>} Resultado da operação
     */
    async excluirMultiplos(ids, confirmar = true) {
        const resultado = {
            sucessos: 0,
            erros: 0,
            total: ids.length,
            detalhes: []
        };

        if (confirmar) {
            const confirmarExclusao = confirm(
                `Tem certeza que deseja excluir ${ids.length} registro(s)?\n\n` +
                `Esta ação não pode ser desfeita.`
            );
            
            if (!confirmarExclusao) {
                console.log('Exclusão múltipla cancelada pelo usuário');
                return resultado;
            }
        }

        for (const id of ids) {
            try {
                const sucesso = await this.excluirDesaparecido(id, false);
                if (sucesso) {
                    resultado.sucessos++;
                    resultado.detalhes.push({ id, status: 'sucesso' });
                } else {
                    resultado.erros++;
                    resultado.detalhes.push({ id, status: 'falha' });
                }
            } catch (error) {
                resultado.erros++;
                resultado.detalhes.push({ id, status: 'erro', erro: error.message });
            }
        }

        // Fazer download do JSON atualizado após todas as exclusões
        if (resultado.sucessos > 0) {
            try {
                await JSONDatabase.downloadAtualizado();
                console.log('Arquivo JSON atualizado após exclusões múltiplas');
            } catch (error) {
                console.error('Erro ao fazer download do JSON após exclusões:', error);
            }
        }

        return resultado;
    }

    /**
     * Configura se deve pedir confirmação antes de excluir
     * @param {boolean} confirmar - Se deve pedir confirmação
     */
    setConfirmacaoExclusao(confirmar) {
        this.confirmacaoExclusao = confirmar;
    }

    /**
     * Obtém se deve pedir confirmação
     * @returns {boolean} Se deve pedir confirmação
     */
    getConfirmacaoExclusao() {
        return this.confirmacaoExclusao;
    }

    /**
     * Obtém estatísticas de exclusão
     * @returns {Promise<Object>} Estatísticas de exclusão
     */
    async obterEstatisticasExclusao() {
        try {
            const todos = await window.JSONDatabase.getAll('desaparecidos');
            return {
                totalRegistros: todos.length,
                ultimaExclusao: new Date().toISOString(),
                confirmacaoAtiva: this.confirmacaoExclusao
            };
        } catch (error) {
            console.error('Erro ao obter estatísticas de exclusão:', error);
            return null;
        }
    }
}

// Criar instância global
window.ExcluidorDesaparecidoJSON = new ExcluidorDesaparecidoJSON();

// Manter compatibilidade com o sistema anterior
window.ExcluidorDesaparecido = window.ExcluidorDesaparecidoJSON;

// Funções utilitárias globais
window.excluirDesaparecido = async function(id, confirmar = true) {
    try {
        return await window.ExcluidorDesaparecidoJSON.excluirDesaparecido(id, confirmar);
    } catch (error) {
        console.error('Erro ao excluir desaparecido:', error);
        return false;
    }
};

window.excluirMultiplosDesaparecidos = async function(ids, confirmar = true) {
    try {
        return await window.ExcluidorDesaparecidoJSON.excluirMultiplos(ids, confirmar);
    } catch (error) {
        console.error('Erro ao excluir múltiplos desaparecidos:', error);
        return { sucessos: 0, erros: ids.length, total: ids.length, detalhes: [] };
    }
};

// Função para criar ícone de lixeira
window.criarIconeLixeira = function(id, tamanho = '20px') {
    return `
        <svg width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" 
             style="cursor: pointer; color: #dc3545; transition: color 0.2s;" 
             onmouseover="this.style.color='#c82333'" 
             onmouseout="this.style.color='#dc3545'"
             onclick="excluirDesaparecido(${id}); return false;" 
             title="Excluir desaparecido">
            <polyline points="3,6 5,6 21,6"></polyline>
            <path d="M19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
        </svg>
    `;
};

console.log('Sistema de Exclusão JSON carregado');
