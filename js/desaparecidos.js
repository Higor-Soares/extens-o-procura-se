// Script para a página de todos os desaparecidos

document.addEventListener('DOMContentLoaded', function() {
    // Elementos da página
    const resultadosContainer = document.getElementById('resultados');
    const paginacaoContainer = document.getElementById('paginacao');
    const filtroCidade = document.getElementById('filtro-cidade');
    const filtroDataInicio = document.getElementById('filtro-data-inicio');
    const filtroDataFim = document.getElementById('filtro-data-fim');
    const btnFiltrar = document.getElementById('btn-filtrar');
    const btnLimpar = document.getElementById('btn-limpar');
    const btnCarregarDados = document.getElementById('btn-carregar-dados');
    const btnExportarDados = document.getElementById('btn-exportar-dados');
    const btnRecarregarDados = document.getElementById('btn-recarregar-dados');
    
    // Configurações de paginação
    const itensPorPagina = 9;
    let paginaAtual = 1;
    let totalPaginas = 1;
    let desaparecidosFiltrados = [];
    
    // Aguardar o sistema global inicializar e depois configurar a página
    aguardarSistemaEConfigurar();
    
    // Eventos dos botões de filtro
    btnFiltrar.addEventListener('click', aplicarFiltros);
    btnLimpar.addEventListener('click', limparFiltros);
    
    // Eventos dos botões de dados
    btnCarregarDados.addEventListener('click', carregarDadosDoJSON);
    btnExportarDados.addEventListener('click', exportarDados);
    btnRecarregarDados.addEventListener('click', recarregarDados);
    
    // Função para aguardar o sistema global e configurar a página
    async function aguardarSistemaEConfigurar() {
        try {
            // Aguardar o sistema global estar inicializado
            await aguardarSistemaInicializado();
            
            // Inicializar a página
            inicializarPagina();
            
        } catch (error) {
            console.error('Erro ao configurar a página:', error);
            resultadosContainer.innerHTML = '<div class="sem-resultados">Erro ao inicializar o sistema. Tente recarregar a página.</div>';
        }
    }
    
    // Função para aguardar o sistema estar inicializado
    async function aguardarSistemaInicializado() {
        // Aguardar até que o sistema global esteja inicializado
        while (!window.SistemaGlobal || !window.SistemaGlobal.isInicializado()) {
            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }
    
    // Função para inicializar a página
    function inicializarPagina() {
        // Carregar todos os desaparecidos usando o banco de dados
        Database.getAll('desaparecidos')
            .then(desaparecidos => {
                desaparecidosFiltrados = [...desaparecidos];
                
                // Preencher o dropdown de cidades
                preencherCidades(desaparecidos);
                
                // Exibir os resultados
                exibirResultados();
            })
            .catch(error => {
                console.error('Erro ao carregar desaparecidos:', error);
                resultadosContainer.innerHTML = '<div class="sem-resultados">Erro ao carregar dados. Tente novamente mais tarde.</div>';
            });
    }
    
    // Função para preencher o dropdown de cidades
    function preencherCidades(desaparecidos) {
        // Obter cidades únicas
        const cidades = [...new Set(desaparecidos.map(pessoa => pessoa.cidade))];
        cidades.sort();
        
        // Limpar opções existentes (exceto a primeira)
        while (filtroCidade.options.length > 1) {
            filtroCidade.remove(1);
        }
        
        // Adicionar opções de cidades
        cidades.forEach(cidade => {
            const option = document.createElement('option');
            option.value = cidade;
            option.textContent = cidade;
            filtroCidade.appendChild(option);
        });
    }
    
    // Função para aplicar filtros
    function aplicarFiltros() {
        const cidade = filtroCidade.value;
        const dataInicio = filtroDataInicio.value ? new Date(filtroDataInicio.value) : null;
        const dataFim = filtroDataFim.value ? new Date(filtroDataFim.value) : null;
        
        // Obter todos os desaparecidos usando o banco de dados
        Database.getAll('desaparecidos')
            .then(desaparecidos => {
                // Aplicar filtros
                desaparecidosFiltrados = desaparecidos.filter(pessoa => {
                    // Filtro de cidade
                    if (cidade && pessoa.cidade !== cidade) {
                        return false;
                    }
                    
                    // Filtro de data de início
                    if (dataInicio) {
                        const dataDesaparecimento = new Date(pessoa.dataDesaparecimento);
                        if (dataDesaparecimento < dataInicio) {
                            return false;
                        }
                    }
                    
                    // Filtro de data de fim
                    if (dataFim) {
                        const dataDesaparecimento = new Date(pessoa.dataDesaparecimento);
                        if (dataDesaparecimento > dataFim) {
                            return false;
                        }
                    }
                    
                    return true;
                });
                
                // Resetar para a primeira página
                paginaAtual = 1;
                
                // Exibir resultados filtrados
                exibirResultados();
            })
            .catch(error => {
                console.error('Erro ao aplicar filtros:', error);
                resultadosContainer.innerHTML = '<div class="sem-resultados">Erro ao aplicar filtros. Tente novamente mais tarde.</div>';
            });
    }
    
    // Função para limpar filtros
    function limparFiltros() {
        filtroCidade.value = '';
        filtroDataInicio.value = '';
        filtroDataFim.value = '';
        
        // Recarregar todos os desaparecidos usando o banco de dados
        Database.getAll('desaparecidos')
            .then(desaparecidos => {
                desaparecidosFiltrados = [...desaparecidos];
                
                // Resetar para a primeira página
                paginaAtual = 1;
                
                // Exibir resultados
                exibirResultados();
            })
            .catch(error => {
                console.error('Erro ao limpar filtros:', error);
                resultadosContainer.innerHTML = '<div class="sem-resultados">Erro ao limpar filtros. Tente novamente mais tarde.</div>';
            });
    }
    
    // Função para exibir os resultados
    function exibirResultados() {
        // Calcular total de páginas
        totalPaginas = Math.ceil(desaparecidosFiltrados.length / itensPorPagina);
        
        // Obter itens da página atual
        const inicio = (paginaAtual - 1) * itensPorPagina;
        const fim = inicio + itensPorPagina;
        const itensPagina = desaparecidosFiltrados.slice(inicio, fim);
        
        // Limpar container de resultados
        resultadosContainer.innerHTML = '';
        
        // Verificar se há resultados
        if (itensPagina.length === 0) {
            resultadosContainer.innerHTML = '<div class="sem-resultados">Nenhum desaparecido encontrado com os filtros selecionados.</div>';
            paginacaoContainer.innerHTML = '';
            return;
        }
        
        // Exibir os itens
        itensPagina.forEach(pessoa => {
            // Formatar data
            const dataDesaparecimento = new Date(pessoa.dataDesaparecimento);
            const dataFormatada = dataDesaparecimento.toLocaleDateString('pt-BR');
            const dataCadastro = pessoa.dataCadastro ? new Date(pessoa.dataCadastro).toLocaleDateString('pt-BR') : '';
            
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <div class="card-header">
                    <img src="${pessoa.foto}" alt="${pessoa.nome}" onerror="this.onerror=null; this.src='image/lego-1.jpg'">
                    <div class="card-actions">
                        ${window.criarIconeLixeira ? window.criarIconeLixeira(pessoa.id) : ''}
                    </div>
                </div>
                <div class="info">
                    <strong>${pessoa.nome}</strong>
                    <div>${pessoa.cidade}</div>
                    <div>${dataFormatada}</div>
                    <div class="links">
                        <a href="#" onclick="compartilhar(${pessoa.id}); return false;">Compartilhar</a>
                        <button type="button" id="link-detalhes-${pessoa.id}" onclick="toggleDetalhes(${pessoa.id});" style="background:none;border:none;padding:0;margin:0;color:#1a73e8;cursor:pointer;text-decoration:underline;">Ver detalhes</button>
                    </div>
                    <div id="detalhes-${pessoa.id}" class="detalhes" style="display:none; margin-top: 8px;">
                        <div><strong>Idade:</strong> ${pessoa.idade ?? ''}</div>
                        <div><strong>Descrição:</strong> ${pessoa.descricao ?? ''}</div>
                        <div><strong>Contato:</strong> ${pessoa.contato ?? ''}</div>
                        <div><strong>Telefone:</strong> ${pessoa.telefone ?? ''}</div>
                        <div><strong>Data de cadastro:</strong> ${dataCadastro}</div>
                        <div style="margin-top:6px;"><strong>Características</strong></div>
                        <ul style="padding-left: 18px; margin-top:4px;">
                            <li><strong>Altura:</strong> ${pessoa?.caracteristicas?.altura ?? ''}</li>
                            <li><strong>Peso:</strong> ${pessoa?.caracteristicas?.peso ?? ''}</li>
                            <li><strong>Cor do cabelo:</strong> ${pessoa?.caracteristicas?.corCabelo ?? ''}</li>
                            <li><strong>Cor dos olhos:</strong> ${pessoa?.caracteristicas?.corOlhos ?? ''}</li>
                            <li><strong>Vestimenta:</strong> ${pessoa?.caracteristicas?.vestimenta ?? ''}</li>
                        </ul>
                    </div>
                </div>
            `;
            
            resultadosContainer.appendChild(card);
        });
        
        // Atualizar paginação
        atualizarPaginacao();
    }
    
    // Função para atualizar a paginação
    function atualizarPaginacao() {
        paginacaoContainer.innerHTML = '';
        
        // Não exibir paginação se houver apenas uma página
        if (totalPaginas <= 1) {
            return;
        }
        
        // Botão anterior
        const btnAnterior = document.createElement('button');
        btnAnterior.textContent = '«';
        btnAnterior.disabled = paginaAtual === 1;
        btnAnterior.addEventListener('click', () => {
            if (paginaAtual > 1) {
                paginaAtual--;
                exibirResultados();
            }
        });
        paginacaoContainer.appendChild(btnAnterior);
        
        // Botões de páginas
        const maxBotoes = 5;
        let inicio = Math.max(1, paginaAtual - Math.floor(maxBotoes / 2));
        let fim = Math.min(totalPaginas, inicio + maxBotoes - 1);
        
        // Ajustar início se necessário
        if (fim - inicio + 1 < maxBotoes) {
            inicio = Math.max(1, fim - maxBotoes + 1);
        }
        
        for (let i = inicio; i <= fim; i++) {
            const btnPagina = document.createElement('button');
            btnPagina.textContent = i;
            btnPagina.classList.toggle('ativo', i === paginaAtual);
            btnPagina.addEventListener('click', () => {
                paginaAtual = i;
                exibirResultados();
            });
            paginacaoContainer.appendChild(btnPagina);
        }
        
        // Botão próximo
        const btnProximo = document.createElement('button');
        btnProximo.textContent = '»';
        btnProximo.disabled = paginaAtual === totalPaginas;
        btnProximo.addEventListener('click', () => {
            if (paginaAtual < totalPaginas) {
                paginaAtual++;
                exibirResultados();
            }
        });
        paginacaoContainer.appendChild(btnProximo);
    }
    
    // Função para carregar dados do JSON
    async function carregarDadosDoJSON() {
        try {
            btnCarregarDados.disabled = true;
            btnCarregarDados.textContent = 'Carregando...';
            
            const sucesso = await window.CarregadorDados.carregarDadosParaBanco();
            
            if (sucesso) {
                alert('Dados carregados com sucesso!');
                // Recarregar a página para mostrar os novos dados
                inicializarPagina();
            } else {
                alert('Nenhum dado foi carregado. Verifique se o arquivo JSON existe.');
            }
        } catch (error) {
            console.error('Erro ao carregar dados:', error);
            alert('Erro ao carregar dados: ' + error.message);
        } finally {
            btnCarregarDados.disabled = false;
            btnCarregarDados.textContent = 'Carregar Dados do JSON';
        }
    }
    
    // Função para exportar dados
    async function exportarDados() {
        try {
            btnExportarDados.disabled = true;
            btnExportarDados.textContent = 'Exportando...';
            
            const sucesso = await window.exportarDadosDesaparecidos();
            
            if (sucesso) {
                alert('Dados exportados com sucesso!');
            } else {
                alert('Erro ao exportar dados.');
            }
        } catch (error) {
            console.error('Erro ao exportar dados:', error);
            alert('Erro ao exportar dados: ' + error.message);
        } finally {
            btnExportarDados.disabled = false;
            btnExportarDados.textContent = 'Exportar Dados';
        }
    }
    
    // Função para recarregar dados
    async function recarregarDados() {
        if (confirm('Tem certeza que deseja recarregar todos os dados? Isso irá apagar os dados atuais e carregar novamente do arquivo JSON.')) {
            try {
                btnRecarregarDados.disabled = true;
                btnRecarregarDados.textContent = 'Recarregando...';
                
                const sucesso = await window.recarregarDadosDesaparecidos();
                
                if (sucesso) {
                    alert('Dados recarregados com sucesso!');
                    // Recarregar a página para mostrar os novos dados
                    inicializarPagina();
                } else {
                    alert('Erro ao recarregar dados.');
                }
            } catch (error) {
                console.error('Erro ao recarregar dados:', error);
                alert('Erro ao recarregar dados: ' + error.message);
            } finally {
                btnRecarregarDados.disabled = false;
                btnRecarregarDados.textContent = 'Recarregar Dados';
            }
        }
    }
    
    // Função para recarregar dados após exclusão
    window.recarregarAposExclusao = function() {
        console.log('Recarregando dados após exclusão...');
        inicializarPagina();
    };
});

// Função para compartilhar informações de um desaparecido
function compartilhar(id) {
    // Usar o banco de dados para obter a pessoa
    Database.getById('desaparecidos', parseInt(id))
        .then(pessoa => {
            if (pessoa) {
                // Aqui você pode implementar compartilhamento em redes sociais
                // Por enquanto, apenas simula o compartilhamento
                alert(`Compartilhando informações de ${pessoa.nome}`);
            }
        })
        .catch(error => {
            console.error('Erro ao compartilhar:', error);
            alert('Erro ao compartilhar informações');
        });
}

// Expandir/ocultar detalhes no card
function toggleDetalhes(id) {
    const detalhesEl = document.getElementById(`detalhes-${id}`);
    const linkEl = document.getElementById(`link-detalhes-${id}`);
    if (!detalhesEl || !linkEl) return;
    const isHidden = detalhesEl.style.display === 'none' || detalhesEl.style.display === '';
    detalhesEl.style.display = isHidden ? 'block' : 'none';
    linkEl.textContent = isHidden ? 'Ocultar detalhes' : 'Ver detalhes';
}