# Sistema de Gerenciamento de Produção de Aeronaves

## 📋 Descrição

Sistema web completo para gerenciamento da produção de aeronaves, desenvolvido como atividade avaliativa da disciplina de Programação Orientada à Objetos. O sistema permite o controle completo do processo produtivo, desde o cadastro de funcionários até a geração de relatórios de entrega.

## 🚀 Tecnologias Utilizadas

### Frontend
- **React 19** - Biblioteca JavaScript para construção de interfaces
- **TypeScript** - Superset JavaScript com tipagem estática
- **React Router DOM** - Roteamento para aplicações React
- **Vite** - Build tool e dev server rápido
- **CSS Modules** - Estilização modular

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web para Node.js
- **Prisma ORM** - ORM para banco de dados
- **SQLite** - Banco de dados local
- **CORS** - Middleware para compartilhamento de recursos

### Outros
- **html2pdf.js** - Geração de PDFs
- **ESLint** - Linting e formatação de código

## 📁 Estrutura do Projeto

```
AV2 - arquivos/
├── prisma/                    # Configuração do banco de dados
│   ├── schema.prisma         # Schema do banco de dados
│   ├── migrations/           # Migrações do banco
│   └── dev.db               # Banco SQLite
├── public/                   # Arquivos estáticos
├── src/
│   ├── lib/                 # Utilitários e configurações
│   ├── pages/               # Componentes das páginas
│   │   ├── login.tsx        # Tela de login
│   │   ├── principal*.tsx   # Páginas principais por cargo
│   │   ├── funcionarios.tsx # Gestão de funcionários
│   │   ├── etapas.tsx       # Gestão de etapas
│   │   └── ...              # Outras páginas
│   ├── App.tsx              # Componente principal
│   └── main.tsx             # Ponto de entrada da aplicação
├── server.js                # Servidor backend Express
├── package.json             # Dependências e scripts
└── vite.config.ts           # Configuração do Vite
```

## 🛠️ Instalação e Execução

### Pré-requisitos
- **Node.js** (versão 18 ou superior)
- **npm** ou **yarn**

### Passos para execução

1. **Clone o repositório e navegue até a pasta do projeto:**
   ```bash
   cd "AV2 - arquivos"
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Execute as migrações do banco de dados:**
   ```bash
   npx prisma migrate dev --name init
   ```

4. **Execute a aplicação (backend + frontend):**
   ```bash
   npm run dev:full
   ```

5. **Acesse a aplicação:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3001

### Scripts disponíveis

```bash
# Executar apenas o frontend
npm run dev

# Executar apenas o backend
npm run server

# Executar frontend e backend simultaneamente
npm run dev:full

# Build para produção
npm run build

# Preview do build
npm run preview

# Lint do código
npm run lint
```

## 👥 Usuários do Sistema

O sistema possui três tipos de usuários com permissões diferentes:

### 🔐 Administrador
- **Login:** `adm`
- **Senha:** `123`
- **Permissões:**
  - Gerenciar funcionários (CRUD completo)
  - Visualizar todas as entidades do sistema
  - Acesso total ao sistema

### 👷 Operador
- **Login:** `ope`
- **Senha:** `123`
- **Permissões:**
  - Visualizar apenas suas tarefas atribuídas
  - Interface dedicada com navegação simplificada
  - Acesso limitado ao sistema

### 🔧 Engenheiro
- **Login:** `eng`
- **Senha:** `123`
- **Permissões:**
  - Gerenciar etapas de produção
  - Associar operadores às etapas
  - Gerenciar aeronaves, peças e testes
  - Visualizar relatórios

## 📊 Funcionalidades por Módulo

### 👥 Gestão de Funcionários (Administrador)
- ✅ Cadastro de novos funcionários
- ✅ Edição de dados existentes
- ✅ Controle de cargos (Administrador, Engenheiro, Operador)
- ✅ Validação de dados obrigatórios

### ✈️ Gestão de Aeronaves (Engenheiro)
- ✅ Cadastro de modelos de aeronaves
- ✅ Controle de capacidade e alcance
- ✅ Associação com peças e etapas

### 🔧 Gestão de Peças (Engenheiro)
- ✅ Cadastro de peças por aeronave
- ✅ Controle de fornecedores
- ✅ Status de produção

### 📋 Gestão de Etapas (Engenheiro + Operador)
- ✅ Criação de etapas de produção
- ✅ Associação de operadores às etapas
- ✅ Controle de prazos e status
- ✅ Visualização filtrada por operador
- ✅ Sistema de tarefas dedicado para operadores
- ✅ Interface diferenciada baseada no cargo

### 🧪 Gestão de Testes (Engenheiro)
- ✅ Cadastro de testes por aeronave
- ✅ Controle de status (aprovado/reprovado)
- ✅ Tipos de teste configuráveis

### 📄 Relatórios de Entrega (Engenheiro)
- ✅ Geração de relatórios finais
- ✅ Download em PDF com peças, etapas e testes
- ✅ Dados pré-preenchidos automaticamente
- ✅ Cards expansíveis com detalhes completos
- ✅ Visualização de peças, etapas e testes por aeronave
- ✅ Status visual dos testes (aprovado/reprovado)
- ✅ Exclusão de relatórios

### 🔍 Sistema de Filtros e Navegação
- ✅ Filtros automáticos por aeronave selecionada
- ✅ Carregamento dinâmico de peças, etapas e testes
- ✅ Navegação baseada em permissões de usuário
- ✅ Interface adaptável por cargo (Admin/Engenheiro/Operador)
- ✅ Visualização contextual de dados relacionados

### 🧪 Integração de Testes nos Relatórios
- ✅ Carregamento automático de testes por aeronave
- ✅ Inclusão de testes no PDF do relatório
- ✅ Indicadores visuais de status (verde/vermelho)
- ✅ Seção dedicada nos detalhes expandidos
- ✅ Filtros por aeronave nos testes

## 🔗 API Endpoints

### Funcionários
- `GET /api/funcionarios` - Listar todos os funcionários
- `POST /api/funcionarios` - Criar funcionário
- `PUT /api/funcionarios` - Atualizar funcionário

### Aeronaves
- `GET /api/aeronaves` - Listar aeronaves
- `GET /api/aeronaves-select` - Listar aeronaves (id e modelo)
- `POST /api/aeronaves` - Criar aeronave

### Peças
- `GET /api/pecas` - Listar todas as peças
- `GET /api/pecas?aeronaveId={id}` - Listar peças de uma aeronave
- `POST /api/pecas` - Criar peça

### Etapas
- `GET /api/etapas` - Listar todas as etapas
- `GET /api/etapas?aeronaveId={id}` - Listar etapas de uma aeronave
- `GET /api/etapas/funcionario/:id` - Etapas de um funcionário
- `POST /api/etapas` - Criar etapa

### Testes
- `GET /api/testes` - Listar todos os testes
- `GET /api/testes?aeronaveId={id}` - Listar testes de uma aeronave
- `POST /api/testes` - Criar teste

### Relatórios
- `GET /api/relatorios` - Listar relatórios
- `POST /api/relatorios` - Criar relatório
- `DELETE /api/relatorios/:id` - Excluir relatório

## 🎨 Interface do Usuário

### Design System
- **Cores principais:** Azul (#007bff), Cinza (#6c757d), Verde (#28a745)
- **Tipografia:** Arial, sans-serif
- **Layout:** Responsivo com cards e botões padronizados
- **Estados:** Loading, erro, sucesso, vazio

### Navegação
- **Login:** Autenticação baseada em cargo
- **Redirecionamento automático:** Baseado no tipo de usuário
- **Proteção de rotas:** Middleware para controle de acesso

## 🗄️ Banco de Dados

### Modelo de Dados
```prisma
// Funcionários
model Funcionario {
  id        Int      @id @default(autoincrement())
  nome      String
  telefone  String
  endereco  String
  login     String   @unique
  senha     String
  cargo     String   @default("operador")
  etapas    Etapa[]  @relation("EtapaFuncionarios")
}

// Aeronaves
model Aeronave {
  id         Int      @id @default(autoincrement())
  modelo     String
  capacidade Int
  alcance    Int
  tipo       String   @default("comercial")
  pecas      Peca[]
  etapas     Etapa[]
  testes     Teste[]
  relatorios Relatorio[]
}

// Relacionamentos
- Funcionario ↔ Etapa (Muitos-para-Muitos)
- Aeronave → Peca (Um-para-Muitos)
- Aeronave → Etapa (Um-para-Muitos)
- Aeronave → Teste (Um-para-Muitos)
- Aeronave → Relatorio (Um-para-Muitos)
```

### Migrações
```bash
# Aplicar migrações
npx prisma migrate dev

# Resetar banco (desenvolvimento)
npx prisma migrate reset

# Visualizar banco
npx prisma studio
```

## 🧪 Testes

### Usuários de Teste Adicionais
Além dos usuários padrão, o sistema possui funcionários de teste:

- **Operador Teste:** login `teste1`, senha `teste`
- **Operador Sistema:** login `ope`, senha `123`

### Cenários de Teste
1. **Login e autenticação** por cargo
2. **CRUD completo** de entidades
3. **Associação** operador-etapa
4. **Geração de PDFs** de relatório
5. **Filtros** de visualização por usuário

## 📝 Desenvolvimento

### Convenções de Código
- **TypeScript:** Tipagem estática obrigatória
- **ESLint:** Regras de linting ativas
- **Git:** Commits descritivos e feature branches

### Estrutura de Componentes
```typescript
// Exemplo de componente funcional
import React, { useState, useEffect } from 'react';

interface ComponentProps {
  // Props tipadas
}

export default function Component({ prop }: ComponentProps) {
  const [state, setState] = useState<Type>(initialValue);

  useEffect(() => {
    // Efeitos colaterais
  }, [dependencies]);

  return (
    <div className="component">
      {/* JSX */}
    </div>
  );
}
```

## 🚨 Tratamento de Erros

### Frontend
- **Estados de erro:** Mensagens específicas por operação
- **Loading states:** Indicadores visuais de carregamento
- **Fallbacks:** Valores padrão para dados ausentes

### Backend
- **HTTP Status Codes:** Respostas padronizadas
- **Logs:** Console.error para debugging
- **Validação:** Verificação de dados obrigatórios

## 🔒 Segurança

- **Autenticação:** Baseada em login/senha
- **Autorização:** Controle por cargo de usuário
- **Sessão:** Dados armazenados no localStorage
- **API:** Validação de entrada e sanitização

## 📈 Performance

- **Lazy Loading:** Componentes carregados sob demanda
- **Optimistic UI:** Atualizações imediatas na interface
- **Memoização:** React.memo para componentes pesados
- **Bundle Splitting:** Separação de código por rotas

## 🤝 Contribuição

1. **Fork** o projeto
2. **Clone** sua fork: `git clone https://github.com/seu-usuario/projeto.git`
3. **Crie** uma branch: `git checkout -b feature/nova-funcionalidade`
4. **Commit** suas mudanças: `git commit -m 'Adiciona nova funcionalidade'`
5. **Push** para a branch: `git push origin feature/nova-funcionalidade`
6. **Abra** um Pull Request

## 📄 Licença

Este projeto foi desenvolvido como atividade acadêmica para a disciplina de Programação Orientada à Objetos.

---

## 📞 Suporte

Para dúvidas ou problemas:
1. Verifique os logs do console do navegador
2. Confirme se o servidor backend está rodando
3. Valide as credenciais de login
4. Consulte a documentação da API

**Versão:** 1.0.0
**Data:** Dezembro 2024
**Desenvolvido por:** Igor Mateus (AV2 - FATEC)</contents>
</xai:function_call">Write