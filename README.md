# Procura-se

## Persistência de cadastros

O projeto agora suporta duas formas de persistência:

1) Backend (recomendado): grava diretamente no arquivo `dados-desaparecidos.json` via API.
2) Fallback local: mantém em memória e permite baixar o JSON atualizado para substituição manual.

### Rodando o backend

1. Instale dependências (uma vez):
   - Node 18+
   - `npm install`
2. Inicie o servidor:
   - `npm run server`
3. Acesse o front normalmente (ex: Live Server). O app detecta o backend em `http://localhost:3000/api` automaticamente.

### Sem backend

Use o botão "Exportar Dados Atualizados" após cadastrar e substitua manualmente o `dados-desaparecidos.json` na raiz do projeto.

# Sistema Procura-se - Baseado em Arquivo JSON

## 📋 Visão Geral

O sistema "Procura-se" foi refatorado para trabalhar **exclusivamente com o arquivo `dados-desaparecidos.json`** como banco de dados principal, eliminando a dependência de IndexedDB e localStorage.

## 🎯 Principais Mudanças

### ✅ **Sistema Anterior (Removido):**
- ❌ IndexedDB para armazenamento local
- ❌ localStorage como fallback
- ❌ Sistema de login não funcional
- ❌ Arquivos de demonstração/teste

### ✅ **Sistema Atual (Implementado):**
- ✅ **Arquivo JSON como banco de dados principal**
- ✅ **Download automático** do arquivo atualizado
- ✅ **CRUD completo** (Create, Read, Update, Delete)
- ✅ **Sistema simplificado** sem dependências externas

## 📁 Estrutura do Projeto

```
projeto-procura-se/
├── index.html              # Página inicial
├── busca.html              # Página de busca
├── cadastrar.html          # Página de cadastro
├── desaparecidos.html      # Lista de desaparecidos
├── dados-desaparecidos.json # Banco de dados principal
├── style.css               # Estilos principais
├── image/
│   └── lupa.png           # Logo do site
└── js/
    ├── database.js         # Sistema de banco JSON
    ├── sistema-global.js   # Inicialização do sistema
    ├── cadastrar.js        # Lógica de cadastro
    ├── busca.js            # Lógica de busca
    ├── desaparecidos.js    # Lógica da lista
    ├── excluir-desaparecido.js # Lógica de exclusão
    └── main.js             # Funcionalidades principais
```

## 🔧 Funcionalidades

### **1. Cadastro de Desaparecidos**
- ✅ Formulário completo com validação
- ✅ Upload de fotos (convertidas para Base64)
- ✅ Cálculo automático de idade
- ✅ **Download automático** do JSON atualizado

### **2. Busca de Desaparecidos**
- ✅ Busca por nome ou cidade
- ✅ Filtros alfabéticos
- ✅ Exibição em cards responsivos

### **3. Lista de Desaparecidos**
- ✅ Exibição de todos os registros
- ✅ Filtros por cidade e data
- ✅ Paginação
- ✅ **Exclusão com confirmação**

### **4. Exclusão de Registros**
- ✅ Confirmação antes de excluir
- ✅ **Download automático** do JSON atualizado
- ✅ Recarregamento automático da página

## 🚀 Como Usar

### **1. Cadastrar Novo Desaparecido:**
1. Acesse `cadastrar.html`
2. Preencha o formulário
3. Clique em "Cadastrar"
4. O arquivo `dados-desaparecidos.json` será **baixado automaticamente**

### **2. Buscar Desaparecidos:**
1. Acesse `busca.html`
2. Digite nome ou cidade
3. Clique em "Buscar"

### **3. Ver Todos os Desaparecidos:**
1. Acesse `desaparecidos.html`
2. Use os filtros se necessário
3. Clique no ícone de lixeira para excluir

### **4. Excluir Registro:**
1. Clique no ícone de lixeira (🗑️) no card do desaparecido
2. Confirme a exclusão
3. O arquivo JSON será **atualizado e baixado automaticamente**

## 📊 Estrutura do Arquivo JSON

```json
{
  "desaparecidos": [
    {
      "id": 1,
      "nome": "Maria Silva Santos",
      "idade": 25,
      "cidade": "São Paulo",
      "dataDesaparecimento": "2024-01-15T10:30:00.000Z",
      "dataCadastro": "2024-01-16T08:00:00.000Z",
      "foto": "data:image/jpeg;base64,...",
      "descricao": "Descrição do desaparecimento",
      "contato": "familia@email.com",
      "telefone": "(11) 99999-9999",
      "caracteristicas": {
        "altura": "1.65m",
        "peso": "60kg",
        "corCabelo": "Castanho",
        "corOlhos": "Castanhos",
        "vestimenta": "Blusa azul, calça jeans"
      }
    }
  ]
}
```

## 🔄 Fluxo de Dados

1. **Carregamento:** Sistema carrega dados do `dados-desaparecidos.json`
2. **Operações:** Todas as operações (CRUD) são feitas na memória
3. **Persistência:** Arquivo JSON é **baixado automaticamente** após cada alteração
4. **Sincronização:** Usuário substitui o arquivo original pelo baixado

## ⚡ Vantagens do Novo Sistema

- ✅ **Simplicidade:** Sem dependências de banco de dados
- ✅ **Portabilidade:** Arquivo JSON pode ser usado em qualquer lugar
- ✅ **Transparência:** Dados sempre visíveis e editáveis
- ✅ **Backup:** Download automático garante backup
- ✅ **Compatibilidade:** Funciona em qualquer navegador moderno
- ✅ **Manutenção:** Fácil de manter e atualizar

## 🛠️ Tecnologias Utilizadas

- **HTML5** - Estrutura das páginas
- **CSS3** - Estilos e responsividade
- **JavaScript ES6+** - Lógica do sistema
- **Fetch API** - Carregamento do arquivo JSON
- **File API** - Upload e conversão de imagens
- **Blob API** - Download do arquivo JSON

## 📝 Notas Importantes

- O arquivo `dados-desaparecidos.json` é o **único banco de dados**
- Todas as alterações resultam em **download automático**
- Não há armazenamento local (IndexedDB/localStorage)
- Sistema funciona **offline** após carregamento inicial
- Fotos são convertidas para **Base64** e incluídas no JSON

---

**Sistema refatorado com sucesso!** 🎉
