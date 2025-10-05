// Script para busca e exibição de pessoas desaparecidas

document.addEventListener('DOMContentLoaded', function() {
    const searchBox = document.querySelector('.search-box input');
    const searchButton = document.querySelector('.search-box button');
    const alphabetLinks = document.querySelectorAll('.alphabet-bar a');
    const resultadosSection = document.createElement('section');
    resultadosSection.className = 'resultados-section';
    
    // Adicionar a seção de resultados à página
    document.querySelector('main').appendChild(resultadosSection);
    
    // Verificar se há parâmetros na URL
    const urlParams = new URLSearchParams(window.location.search);
    const termoBusca = urlParams.get('q');
    const idDesaparecido = urlParams.get('id');
    const letraBusca = urlParams.get('letra');
    
    // Inicializar o banco de dados antes de usar
    Database.init().then(() => {
        if (idDesaparecido) {
            // Exibir detalhes de um desaparecido específico
        exibirDetalhesDesaparecido(idDesaparecido);
    } else if (termoBusca) {
        // Realizar busca com o termo da URL
        if (searchBox) searchBox.value = termoBusca;
        buscarDesaparecidos(termoBusca);
    } else if (letraBusca) {
        // Filtrar por letra da URL
        destacarLetraAtiva(letraBusca);
        filtrarPorLetra(letraBusca);
    } else {
        // Carregar todos os desaparecidos
        carregarDesaparecidos();
    }
    
    // Evento de busca por texto
    if (searchButton && searchBox) {
        searchButton.addEventListener('click', function() {
            const termo = searchBox.value.trim().toLowerCase();
            if (termo) {
                buscarDesaparecidos(termo);
            } else {
                carregarDesaparecidos();
            }
        });
        
        // Busca ao pressionar Enter
        searchBox.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const termo = searchBox.value.trim().toLowerCase();
                if (termo) {
                    buscarDesaparecidos(termo);
                } else {
                    carregarDesaparecidos();
                }
            }
        });
    }
    
    // Eventos para filtrar por letra
    alphabetLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const letra = this.textContent;
            window.location.href = `busca.html?letra=${letra}`;
        });
    });
    }).catch(error => {
        console.error('Erro ao inicializar o banco de dados:', error);
    });
    
    // Função para destacar a letra ativa no alfabeto
    function destacarLetraAtiva(letra) {
        alphabetLinks.forEach(link => {
            if (link.textContent === letra) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }
    
    // Função para carregar todos os desaparecidos
    function carregarDesaparecidos() {
        // Usar o novo banco de dados em vez do localStorage
        Database.getAll('desaparecidos')
            .then(desaparecidos => {
                if (desaparecidos.length === 0) {
                    // Se não houver desaparecidos cadastrados, exibir mensagem
                    resultadosSection.innerHTML = '<h2>Nenhum desaparecido cadastrado</h2>';
                } else {
                    // Exibir todos os desaparecidos
                    exibirResultados(desaparecidos);
                }
            })
            .catch(error => {
                console.error('Erro ao carregar desaparecidos:', error);
                resultadosSection.innerHTML = '<h2>Erro ao carregar dados</h2>';
            });
    }
    
    // Função para buscar desaparecidos por termo
    function buscarDesaparecidos(termo) {
        // Usar o novo banco de dados em vez do localStorage
        Database.getAll('desaparecidos')
            .then(desaparecidos => {
                const resultados = desaparecidos.filter(pessoa => {
                    return pessoa.nome.toLowerCase().includes(termo.toLowerCase()) || 
                           pessoa.cidade.toLowerCase().includes(termo.toLowerCase()) ||
                           pessoa.ultimoLocalVisto.toLowerCase().includes(termo.toLowerCase());
                });
                exibirResultados(resultados);
            })
            .catch(error => {
                console.error('Erro ao buscar desaparecidos:', error);
                resultadosSection.innerHTML = '<h2>Erro ao buscar dados</h2>';
            });
    }
    
    // Função para filtrar por letra inicial
    function filtrarPorLetra(letra) {
        // Usar o novo banco de dados em vez do localStorage
        Database.getAll('desaparecidos')
            .then(desaparecidos => {
                const resultados = desaparecidos.filter(pessoa => {
                    return pessoa.nome.charAt(0).toUpperCase() === letra;
                });
                exibirResultados(resultados);
            })
            .catch(error => {
                console.error('Erro ao filtrar desaparecidos:', error);
                resultadosSection.innerHTML = '<h2>Erro ao filtrar dados</h2>';
            });
    }
    
    // Função para exibir os resultados na página
    function exibirResultados(desaparecidos) {
        resultadosSection.innerHTML = '';
        
        if (desaparecidos.length === 0) {
            resultadosSection.innerHTML = '<h2>Nenhum resultado encontrado</h2>';
            return;
        }
        
        const titulo = document.createElement('h2');
        titulo.textContent = `Resultados (${desaparecidos.length})`;
        resultadosSection.appendChild(titulo);
        
        const cardsContainer = document.createElement('div');
        cardsContainer.className = 'cards';
        
        desaparecidos.forEach(pessoa => {
            const card = document.createElement('div');
            card.className = 'card';
            
            // Formatar data
            const dataDesaparecimento = new Date(pessoa.dataDesaparecimento);
            const dataFormatada = dataDesaparecimento.toLocaleDateString('pt-BR');
            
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
                    <div>Desaparecido em: ${dataFormatada}</div>
                    <div>Idade: ${pessoa.idade} anos</div>
                    <div class="links">
                        <a href="#" onclick="verDetalhes(${pessoa.id}); return false;">Ver detalhes</a>
                        <a href="#" onclick="compartilhar(${pessoa.id}); return false;">Compartilhar</a>
                    </div>
                </div>
            `;
            
            cardsContainer.appendChild(card);
        });
        
        resultadosSection.appendChild(cardsContainer);
    }
});

// Função para ver detalhes de um desaparecido
function verDetalhes(id) {
    // Redirecionar para a página de detalhes
    window.location.href = `busca.html?id=${id}`;
}

// Função para exibir detalhes de um desaparecido específico
function exibirDetalhesDesaparecido(id) {
    // Garantir que exista/obter a seção de resultados
    let container = document.querySelector('.resultados-section');
    if (!container) {
        container = document.createElement('section');
        container.className = 'resultados-section';
        const mainEl = document.querySelector('main') || document.body;
        mainEl.appendChild(container);
    }

    Database.getById('desaparecidos', parseInt(id))
        .then(pessoa => {
            if (!pessoa) {
                container.innerHTML = '<h2>Desaparecido não encontrado</h2>';
                return;
            }

            // Formatar datas com fallback
            const dataDesaparecimento = pessoa.dataDesaparecimento ? new Date(pessoa.dataDesaparecimento).toLocaleDateString('pt-BR') : '';
            const dataCadastro = pessoa.dataCadastro ? new Date(pessoa.dataCadastro).toLocaleDateString('pt-BR') : '';
            const dataNascimento = pessoa.dataNascimento ? new Date(pessoa.dataNascimento).toLocaleDateString('pt-BR') : '';

            // Renderizar detalhes completos
            container.innerHTML = `
                <h2>Detalhes de ${pessoa.nome}</h2>
                <div class="detalhes-container">
                    <div class="detalhes-foto">
                        <img src="${pessoa.foto}" alt="${pessoa.nome}" onerror="this.onerror=null; this.src='https://via.placeholder.com/400x500/cccccc/666666?text=Sem+foto'">
                    </div>
                    <div class="detalhes-info">
                        <p><strong>Nome:</strong> ${pessoa.nome ?? ''}</p>
                        <p><strong>Idade:</strong> ${pessoa.idade ?? ''} anos</p>
                        ${dataNascimento ? `<p><strong>Data de Nascimento:</strong> ${dataNascimento}</p>` : ''}
                        <p><strong>Cidade:</strong> ${pessoa.cidade ?? ''}</p>
                        ${dataDesaparecimento ? `<p><strong>Data do Desaparecimento:</strong> ${dataDesaparecimento}</p>` : ''}
                        ${pessoa.ultimoLocalVisto ? `<p><strong>Último local visto:</strong> ${pessoa.ultimoLocalVisto}</p>` : ''}
                        ${pessoa.roupa ? `<p><strong>Roupa que usava:</strong> ${pessoa.roupa}</p>` : ''}
                        ${pessoa.descricao ? `<p><strong>Descrição:</strong> ${pessoa.descricao}</p>` : ''}
                        ${pessoa.contato ? `<p><strong>Contato:</strong> ${pessoa.contato}</p>` : ''}
                        ${pessoa.telefone ? `<p><strong>Telefone:</strong> ${pessoa.telefone}</p>` : ''}
                        ${dataCadastro ? `<p><strong>Data de cadastro:</strong> ${dataCadastro}</p>` : ''}
                        <div style="margin-top: 12px;">
                            <p><strong>Características</strong></p>
                            <ul style="padding-left: 18px; margin-top:4px;">
                                ${pessoa?.caracteristicas?.altura ? `<li><strong>Altura:</strong> ${pessoa.caracteristicas.altura}</li>` : ''}
                                ${pessoa?.caracteristicas?.peso ? `<li><strong>Peso:</strong> ${pessoa.caracteristicas.peso}</li>` : ''}
                                ${pessoa?.caracteristicas?.corCabelo ? `<li><strong>Cor do cabelo:</strong> ${pessoa.caracteristicas.corCabelo}</li>` : ''}
                                ${pessoa?.caracteristicas?.corOlhos ? `<li><strong>Cor dos olhos:</strong> ${pessoa.caracteristicas.corOlhos}</li>` : ''}
                                ${pessoa?.caracteristicas?.vestimenta ? `<li><strong>Vestimenta:</strong> ${pessoa.caracteristicas.vestimenta}</li>` : ''}
                            </ul>
                        </div>
                        <div class="detalhes-acoes">
                            <button onclick="compartilhar(${pessoa.id})">Compartilhar</button>
                            <button onclick="window.history.back()">Voltar</button>
                        </div>
                    </div>
                </div>
            `;

            // Estilos (injetar uma vez)
            if (!document.getElementById('detalhes-style')) {
                const style = document.createElement('style');
                style.id = 'detalhes-style';
                style.textContent = `
                    .detalhes-container { display: flex; flex-wrap: wrap; gap: 2rem; padding: 1rem; max-width: 1000px; margin: 0 auto; }
                    .detalhes-foto { flex: 1; min-width: 300px; }
                    .detalhes-foto img { width: 100%; max-width: 400px; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); }
                    .detalhes-info { flex: 2; min-width: 300px; }
                    .detalhes-info p { margin: 0.5rem 0; font-size: 1.05rem; }
                    .detalhes-acoes { margin-top: 2rem; display: flex; gap: 1rem; }
                    .detalhes-acoes button { padding: 0.75rem 1.5rem; background-color: #1a73e8; color: #fff; border: none; border-radius: 4px; cursor: pointer; font-size: 1rem; }
                    .detalhes-acoes button:hover { background-color: #1557b0; }
                `;
                document.head.appendChild(style);
            }
        })
        .catch(error => {
            console.error('Erro ao carregar detalhes:', error);
            const c = document.querySelector('.resultados-section') || document.querySelector('main');
            if (c) c.innerHTML = '<h2>Erro ao carregar detalhes</h2>';
        });
}

// Função para compartilhar informações de um desaparecido
function compartilhar(id) {
    // Usar o novo banco de dados em vez do localStorage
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