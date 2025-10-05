// Script para a página inicial

document.addEventListener('DOMContentLoaded', function() {
    // Aguardar o sistema global inicializar e depois configurar a página
    aguardarSistemaEConfigurar();
});

// Função para aguardar o sistema global e configurar a página
async function aguardarSistemaEConfigurar() {
    try {
        // Aguardar o sistema global estar inicializado
        await aguardarSistemaInicializado();
        
        // Carregar desaparecidos recentes para a seção de destaques
        carregarDestaques();
        
        // Verificar se o usuário está logado
        verificarUsuarioLogado();
        
        // Configurar o formulário de busca na página inicial
        configurarFormularioBusca();
        
    } catch (error) {
        console.error('Erro ao configurar a página:', error);
    }
}

// Função para aguardar o sistema estar inicializado
async function aguardarSistemaInicializado() {
    // Aguardar até que o sistema global esteja inicializado
    while (!window.SistemaGlobal || !window.SistemaGlobal.isInicializado()) {
        await new Promise(resolve => setTimeout(resolve, 100));
    }
}

// Função para configurar o formulário de busca
function configurarFormularioBusca() {
    const searchForm = document.querySelector('.search-box');
    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const termo = document.querySelector('.search-box input').value.trim();
            if (termo) {
                // Redirecionar para a página de busca com o termo como parâmetro
                window.location.href = `busca.html?q=${encodeURIComponent(termo)}`;
            }
        });
    }
}

// Função para verificar se o usuário está logado e atualizar a interface
function verificarUsuarioLogado() {
    const usuarioLogadoJSON = sessionStorage.getItem('usuarioLogado');
    
    if (usuarioLogadoJSON) {
        try {
            const usuarioLogado = JSON.parse(usuarioLogadoJSON);
            
            // Atualizar o botão de login para mostrar o nome do usuário
            const loginBtn = document.querySelector('.login-btn');
            if (loginBtn) {
                loginBtn.textContent = `Olá, ${usuarioLogado.nome.split(' ')[0]}`;
                loginBtn.href = '#'; // Poderia redirecionar para uma página de perfil
                
                // Adicionar opção de logout
                const nav = document.querySelector('.nav');
                if (nav) {
                    // Verificar se já existe um botão de logout
                    if (!document.querySelector('.logout-btn')) {
                        const logoutBtn = document.createElement('a');
                        logoutBtn.href = '#';
                        logoutBtn.className = 'logout-btn';
                        logoutBtn.textContent = 'Sair';
                        logoutBtn.addEventListener('click', function(e) {
                            e.preventDefault();
                            // Remover informações do usuário da sessão
                            sessionStorage.removeItem('usuarioLogado');
                            // Redirecionar para a página inicial
                            window.location.href = 'index.html';
                        });
                        nav.appendChild(logoutBtn);
                    }
                }
            }
        } catch (error) {
            console.error('Erro ao processar informações do usuário:', error);
        }
    }
}

// Função para carregar os destaques na página inicial
function carregarDestaques() {
    // Obter desaparecidos do banco de dados
    Database.getAll('desaparecidos')
        .then(desaparecidos => {
            // Se não houver desaparecidos cadastrados, manter os exemplos estáticos
            if (desaparecidos.length === 0) {
                return;
            }
            
            // Ordenar por data de cadastro (mais recentes primeiro)
            desaparecidos.sort((a, b) => new Date(b.dataCadastro) - new Date(a.dataCadastro));
            
            // Pegar os 3 mais recentes
            const recentes = desaparecidos.slice(0, 3);
            
            // Atualizar a seção de destaques
            atualizarCardsDestaques(recentes);
        })
        .catch(error => {
            console.error('Erro ao carregar destaques:', error);
        });
}

// Função para atualizar os cards de destaques
function atualizarCardsDestaques(recentes) {
    const cardsContainer = document.querySelector('.destaques .cards');
    if (cardsContainer) {
        cardsContainer.innerHTML = '';
        
        recentes.forEach(pessoa => {
            // Formatar data
            const dataDesaparecimento = new Date(pessoa.dataDesaparecimento);
            const dataFormatada = dataDesaparecimento.toLocaleDateString('pt-BR');
            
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
                        <a href="#" onclick="compartilhar(${pessoa.id}); return false;">Compartilhe</a>
                        <a href="busca.html?id=${pessoa.id}">Saiba mais</a>
                    </div>
                </div>
            `;
            
            cardsContainer.appendChild(card);
        });
    }
}

// Função para compartilhar informações de um desaparecido
function compartilhar(id) {
    Database.getById('desaparecidos', id)
        .then(pessoa => {
            if (pessoa) {
                // Aqui você pode implementar compartilhamento em redes sociais
                // Por enquanto, apenas simula o compartilhamento
                alert(`Compartilhando informações de ${pessoa.nome}`);
            } else {
                console.error('Pessoa não encontrada com o ID:', id);
            }
        })
        .catch(error => {
            console.error('Erro ao buscar pessoa para compartilhar:', error);
        });
}