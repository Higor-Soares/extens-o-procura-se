// Script para manipulação do formulário de cadastro baseado em JSON

document.addEventListener('DOMContentLoaded', function() {
    // Aguardar o sistema global inicializar
    aguardarSistemaEConfigurar();
});

// Função para aguardar o sistema global e configurar a página
async function aguardarSistemaEConfigurar() {
    try {
        // Aguardar o sistema global estar inicializado
        await aguardarSistemaInicializado();
        
        // Configurar o formulário
        configurarFormulario();
        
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

// Função para configurar o formulário
function configurarFormulario() {
    const form = document.querySelector('.cadastro-form');
    const nascimentoInput = document.getElementById('nascimento');
    const idadeInput = document.getElementById('idade');
    const fotoInput = document.getElementById('foto');
    const telefoneInput = document.getElementById('telefone');
    const alturaInput = document.getElementById('altura');
    const pesoInput = document.getElementById('peso');
    let fotoBase64 = '';

    // Travar o campo idade para edição manual
    if (idadeInput) {
        idadeInput.readOnly = true;
    }

    // Calcular idade automaticamente ao preencher data de nascimento
    if (nascimentoInput && idadeInput) {
        nascimentoInput.addEventListener('change', function() {
            const nascimento = new Date(this.value);
            const hoje = new Date();
            let idade = hoje.getFullYear() - nascimento.getFullYear();
            const m = hoje.getMonth() - nascimento.getMonth();
            if (m < 0 || (m === 0 && hoje.getDate() < nascimento.getDate())) {
                idade--;
            }
            idadeInput.value = (this.value ? idade : '');
        });
    }

    // Converter a foto para Base64
    if (fotoInput) {
        fotoInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    fotoBase64 = e.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Sem botões/avisos: se handle já existir, salva direto; senão, fallback de download

    // Máscaras
    if (telefoneInput) {
        telefoneInput.addEventListener('input', function() {
            this.value = aplicarMascaraTelefone(this.value);
        });
    }
    if (alturaInput) {
        alturaInput.addEventListener('input', function() {
            this.value = aplicarMascaraAltura(this.value);
        });
    }
    if (pesoInput) {
        pesoInput.addEventListener('input', function() {
            this.value = aplicarMascaraPeso(this.value);
        });
    }

    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Coletar dados do formulário
            const dataInputValue = document.getElementById('dataDesaparecimento')?.value || '';
            const dataDesapISO = dataInputValue ? new Date(dataInputValue).toISOString() : '';
            const desaparecido = {
                id: Date.now(), // ID único baseado no timestamp
                nome: document.getElementById('nome').value,
                idade: parseInt(document.getElementById('idade').value),
                cidade: document.getElementById('cidade').value,
                dataDesaparecimento: dataDesapISO,
                dataCadastro: new Date().toISOString(),
                foto: fotoBase64 || 'https://via.placeholder.com/300x400/cccccc/666666?text=Foto+não+disponível',
                descricao: document.getElementById('descricao').value,
                contato: document.getElementById('contato').value,
                telefone: document.getElementById('telefone').value,
                caracteristicas: {
                    altura: document.getElementById('altura').value || 'Não informado',
                    peso: document.getElementById('peso').value || 'Não informado',
                    corCabelo: document.getElementById('corCabelo').value || 'Não informado',
                    corOlhos: document.getElementById('corOlhos').value || 'Não informado',
                    vestimenta: document.getElementById('vestimenta').value || 'Não informado'
                }
            };

            // Salvar no sistema JSON e fazer download automático
            salvarDesaparecido(desaparecido)
                .then(async () => {
                    try {
                        // Na primeira vez, dentro do gesto de clique do usuário, pedir o arquivo
                        if (!window.__jsonFileHandle && typeof window.showOpenFilePicker === 'function' && typeof window.conectarArquivoJSON === 'function') {
                            await window.conectarArquivoJSON();
                        }
                        // Tenta gravar direto se já houver handle; senão, faz download (fallback)
                        await window.JSONDatabase.salvarDados();
                        
                        alert('Cadastro realizado com sucesso!\n\nO arquivo dados-desaparecidos.json foi atualizado e baixado automaticamente.');
                        
                    } catch (error) {
                        console.error('Erro ao fazer download do JSON:', error);
                        alert('Cadastro salvo, mas houve erro ao fazer download do arquivo JSON.');
                    }
                    
                    form.reset();
                    fotoBase64 = '';
                })
                .catch(error => {
                    console.error('Erro ao salvar cadastro:', error);
                    alert('Erro ao salvar cadastro. Por favor, tente novamente.');
                });
        });
    }
    
    // Configurar botões de controle do JSON
    configurarBotoesJSON();
}

// Função para configurar os botões de controle do JSON
function configurarBotoesJSON() {
    const btnExportarJson = document.getElementById('btn-exportar-json');
    const btnAtualizarJson = document.getElementById('btn-atualizar-json');
    const btnConectarJson = document.getElementById('btn-conectar-json');
    
    if (btnExportarJson) {
        btnExportarJson.addEventListener('click', async function() {
            try {
                btnExportarJson.disabled = true;
                btnExportarJson.textContent = 'Exportando...';
                
                const sucesso = await window.JSONDatabase.downloadAtualizado();
                
                if (sucesso) {
                    alert('Arquivo JSON exportado com sucesso!');
                } else {
                    alert('Erro ao exportar arquivo JSON.');
                }
            } catch (error) {
                console.error('Erro ao exportar dados:', error);
                alert('Erro ao exportar dados: ' + error.message);
            } finally {
                btnExportarJson.disabled = false;
                btnExportarJson.textContent = 'Exportar Dados Atualizados';
            }
        });
    }
    
    if (btnAtualizarJson) {
        btnAtualizarJson.addEventListener('click', async function() {
            try {
                btnAtualizarJson.disabled = true;
                btnAtualizarJson.textContent = 'Atualizando...';
                
                // Recarregar dados do JSON
                await window.JSONDatabase.carregarDados();
                
                alert('Dados do JSON recarregados com sucesso!');
            } catch (error) {
                console.error('Erro ao atualizar dados:', error);
                alert('Erro ao atualizar dados: ' + error.message);
            } finally {
                btnAtualizarJson.disabled = false;
                btnAtualizarJson.textContent = 'Atualizar JSON';
            }
        });
    }

    if (btnConectarJson) {
        btnConectarJson.addEventListener('click', async function() {
            try {
                btnConectarJson.disabled = true;
                btnConectarJson.textContent = 'Conectando...';
                const ok = await (window.conectarArquivoJSON ? window.conectarArquivoJSON() : Promise.resolve(false));
                if (ok) {
                    alert('Arquivo JSON conectado! Novos cadastros serão gravados diretamente.');
                    btnConectarJson.textContent = 'Conectado';
                    btnConectarJson.style.backgroundColor = '#198754';
                } else {
                    alert('Não foi possível conectar ao arquivo.');
                    btnConectarJson.disabled = false;
                    btnConectarJson.textContent = 'Conectar arquivo JSON';
                }
            } catch (error) {
                console.error('Erro ao conectar arquivo JSON:', error);
                alert('Erro ao conectar arquivo JSON: ' + error.message);
                btnConectarJson.disabled = false;
                btnConectarJson.textContent = 'Conectar arquivo JSON';
            }
        });
    }
}

// Função para salvar no sistema JSON
async function salvarDesaparecido(desaparecido) {
    try {
        // Forçar uso do JSON local (sem backend)
        const id = await window.JSONDatabase.add('desaparecidos', desaparecido);
        console.log('Desaparecido salvo no sistema JSON:', desaparecido.nome, 'ID:', id);
        return id;
    } catch (error) {
        console.error('Erro ao salvar desaparecido:', error);
        throw error;
    }
}

// Conecta ao arquivo dados-desaparecidos.json se ainda não houver handle
async function garantirArquivoJSONConectado() {
    try {
        if (window.__jsonFileHandle) {
            return true;
        }
        if (!window.showOpenFilePicker) {
            return false;
        }
        const [handle] = await window.showOpenFilePicker({
            multiple: false,
            types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }]
        });
        const perm = await handle.requestPermission({ mode: 'readwrite' });
        if (perm !== 'granted') {
            throw new Error('Permissão negada para escrever no arquivo.');
        }
        window.__jsonFileHandle = handle;
        return true;
    } catch (e) {
        console.warn('Não foi possível conectar ao arquivo JSON:', e);
        return false;
    }
}

// Utilitários de máscara
function apenasNumeros(str) {
    return (str || '').replace(/\D+/g, '');
}

function aplicarMascaraTelefone(valor) {
    const nums = apenasNumeros(valor).slice(0, 11);
    if (nums.length <= 10) {
        // (00) 0000-0000
        return nums
            .replace(/(\d{2})(\d)/, '($1) $2')
            .replace(/(\d{4})(\d)/, '$1-$2')
            .replace(/(-\d{4})\d+?$/, '$1');
    }
    // (00) 00000-0000
    return nums
        .replace(/(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{5})(\d)/, '$1-$2')
        .replace(/(-\d{4})\d+?$/, '$1');
}

function aplicarMascaraAltura(valor) {
    // 1.70m, aceita 0-9 com ponto
    const nums = apenasNumeros(valor).slice(0, 3); // ex: 170
    if (nums.length <= 2) {
        return nums;
    }
    const inteiro = nums.slice(0, 1);
    const dec = nums.slice(1);
    return `${inteiro}.${dec}m`;
}

function aplicarMascaraPeso(valor) {
    // 70kg, 120kg
    const nums = apenasNumeros(valor).slice(0, 3);
    if (!nums) return '';
    return `${parseInt(nums, 10)}kg`;
}
