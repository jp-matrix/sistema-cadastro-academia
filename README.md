# Cadastro de Alunos — Painel da Academia (CRUD Full-Stack)

Sistema web completo que implementa um CRUD (**C**reate, **R**ead, **U**pdate, **D**elete) de **alunos e matrículas de academia**, evoluído a partir do projeto didático de separação entre frontend e backend via HTTP/JSON.

O objetivo é **pedagógico**: demonstrar, sem frameworks externos, como estruturar uma aplicação em camadas no backend (PHP 8.3 + SQLite) e uma interface modular e reativa no frontend (HTML5, CSS3 *glassmorphism* e JavaScript ES Modules).

**Sem frameworks.** Nada de Laravel, Symfony, React, Vue, jQuery, Bootstrap, Composer ou npm.
Apenas Apache, PHP, JavaScript, HTML, CSS e Docker. *(O `frontend/package.json` existe apenas para declarar `type: module` e o script de testes; não há dependências para instalar.)*

---

## 1. Stack e portas

| Camada        | Tecnologia                                 | Endereço                 |
| ------------- | ------------------------------------------ | ------------------------ |
| Frontend      | Apache `httpd:2.4-alpine` + HTML/CSS/JS    | http://localhost:8080    |
| Backend (API) | Apache + PHP 8.3 (imagem `php:8.3-apache`) | http://localhost:8081    |
| Banco         | SQLite via PDO (arquivo em volume Docker)  | interno ao backend       |

```
┌──────────────────────────┐        HTTP + JSON        ┌──────────────────────────┐
│  Navegador               │  fetch() + CORS           │  API PHP                 │
│  http://localhost:8080   │ ───────────────────────►  │  http://localhost:8081   │
│  Login + Painel + Temas  │ ◄───────────────────────  │  Router → Controller →   │
└──────────────────────────┘        JSON / erros       │  Service → Repository    │
                                                       │  → PDO → SQLite          │
                                                       └──────────────────────────┘
```

Os dois containers são independentes: o frontend **não** executa PHP e a API **não** devolve HTML.
O único contrato entre eles é a API JSON documentada abaixo.

---

## 2. Principais funcionalidades do sistema

- **Autenticação Administrativa (`auth.js`):** tela de login protegida (`administrador` / `1234`) com opção *"Lembrar sessão"* (`localStorage` / `sessionStorage`) e botão de saída no cabeçalho.
- **Interface Translúcida (*Glassmorphism*) com Tema Claro e Escuro:** alternância instantânea pelo seletor flutuante no canto inferior direito, com persistência automática da preferência no navegador.
- **Formulário Organizado em 3 Etapas (Abas):**
  1. **Dados Pessoais:** nome completo, CPF (máscara automática com preservação de cursor e validação de dígitos verificadores), nome da mãe (opcional), data de nascimento e status da matrícula (`Ativo`, `Inativo`, `Bloqueado`).
  2. **Contato e Endereço:** e-mail, telefone/WhatsApp, CEP, endereço completo e cidade/UF.
  3. **Questionário Complementar:** escolaridade, estado civil, profissão/ocupação, canal de captação (*como conheceu*) e observações clínicas ou de treino.
- **Gestão e Listagem Dinâmica:**
  - Contador total de alunos no cabeçalho;
  - Busca em tempo real por nome, nome da mãe ou CPF + filtro por status da matrícula;
  - Alteração rápida do status da matrícula diretamente na tabela;
  - Modal (`<dialog>`) com a **Ficha Completa** do aluno organizada por seções.
- **Notificações Flutuantes (*Toasts*):** avisos visuais fixos no canto superior direito para acompanhar ações de cadastro, modo de edição, exclusão e erros de validação.

---

## 3. Como executar

Pré-requisitos: **Docker** e **Docker Compose**.

```bash
# na raiz do projeto
docker compose up --build -d
```

Aguarde o backend ficar `healthy` e acesse <http://localhost:8080> *(ou <http://localhost>, conforme mapeamento de porta ativo)*.

### Credenciais de acesso ao painel
- **Usuário:** `administrador`
- **Senha:** `1234`

### Comandos úteis do Docker

```bash
docker compose down          # para os containers mantendo o banco (volume)
docker compose down -v       # para os containers e apaga também o banco
docker compose logs -f backend
docker compose logs -f frontend
```

---

## 4. Estrutura do projeto

```
.
├── docker-compose.yml              # serviços da aplicação + perfis de teste
├── backend/
│   ├── Dockerfile                  # php:8.3-apache + mod_rewrite
│   ├── bin/init-db.php             # cria/migra as tabelas na subida do container
│   ├── database/schema.sql         # DDL do banco SQLite
│   ├── docker/
│   │   ├── apache-vhost.conf       # DocumentRoot -> public/
│   │   ├── php.ini
│   │   └── entrypoint.sh           # inicializa o banco e sobe o Apache
│   ├── public/
│   │   ├── index.php               # front controller (único arquivo acessível)
│   │   └── .htaccess               # encaminha todas as rotas para index.php
│   ├── tests/                      # suítes sem PHPUnit, assertivas próprias
│   │   ├── unidade.php             # runner unitário e de contrato
│   │   ├── rodar.php               # suíte HTTP contra o container
│   │   ├── contrato.php            # promessas de PessoaRepository (PDO e memória)
│   │   ├── repositorioEmMemoria.php # dublê que prova o contrato sem SQL
│   │   ├── assertivas.php          # micro-runner (afirmar, afirmarIgual, capturar)
│   │   ├── http.php                # cliente HTTP mínimo (sem curl)
│   │   ├── apoioHttp.php           # pedido à API, CPF novo, aluno descartável
│   │   ├── grupos/                 # cpf, validação, resultado, rotas, serviço, erros
│   │   └── casos/                  # HTTP: crud e protocolo (CORS, 405, JSON)
│   └── src/
│       ├── autoload.php            # autoload PSR-4 sem Composer
│       ├── Bootstrap.php           # composition root (monta as dependências)
│       ├── Routes.php              # tabela de rotas da API
│       ├── Config/                 # variáveis de ambiente
│       ├── Database/               # fábrica de conexão PDO
│       ├── Domain/                 # Pessoa, Cpf, ValidationResult, validador + interface
│       ├── Repository/             # interface + implementação PDO
│       ├── Service/                # regras de negócio (CPF único etc.)
│       ├── Controller/             # tradução HTTP <-> serviço
│       ├── Http/                   # Request, Response, Router, Cors, ErrorHandler, Presenter
│       └── Exception/              # erros com semântica HTTP (sem JSON)
├── frontend/
│   ├── Dockerfile                  # httpd:2.4-alpine
│   ├── package.json                # metadados + script de teste (sem dependências)
│   ├── tests/                      # suíte do navegador, sem npm install
│   │   ├── rodar.js                # runner (cpf, validação, api, máscara)
│   │   ├── assertivas.js           # micro-runner (afirmar, afirmarIgual, capturar)
│   │   └── grupos/                 # cpf, validação, api, formulário
│   └── public/
│       ├── index.html              # tela de login, painel em abas, modal e seletor de tema
│       ├── css/style.css           # temas escuro/claro translúcidos e toasts flutuantes
│       ├── img/icone-pessoa.png    # identidade visual do sistema
│       └── js/
│           ├── config.js           # endereço da API
│           ├── auth.js             # autenticação administrativa e controle de sessão
│           ├── api.js              # cliente HTTP (fetch injetável)
│           ├── cpf.js              # máscara e validação de CPF
│           ├── validador.js        # validação dos campos no navegador
│           ├── ui.js               # fachada da apresentação
│           ├── ui/
│           │   ├── formulario.js   # abas, máscaras, campos, erros e eventos
│           │   ├── tabela.js       # listagem, status inline, modal de ficha e ações
│           │   └── mensagens.js    # feedback ao usuário
│           └── app.js              # orquestração de eventos, tema, toasts e filtros
└── scripts/smoke-test.sh           # teste de fumaça do CRUD com curl
```

**Por que essa divisão?** Cada arquivo tem uma responsabilidade única (SRP):

- `Domain/Pessoa` não conhece HTTP nem SQL; `PessoaValidator` devolve um `ValidationResult` (dados + erros);
- `Controller` apenas converte requisições HTTP em chamadas de serviço;
- `Service` aplica as regras de negócio (validação, unicidade de CPF) e depende de `PessoaRepository` e `PessoaValidatorInterface`;
- `Repository` é uma interface; `PdoPessoaRepository` é a implementação SQLite;
- `Http/ErrorHandler` é o único ponto que traduz exceções em JSON padronizado;
- `Http/PessoaPresenter` é o único ponto que define o formato JSON de saída de um registro.

---

## 5. API REST

Base: `http://localhost:8081`

| Método   | Rota            | Descrição              | Sucesso |
| -------- | --------------- | ---------------------- | ------- |
| `GET`    | `/health`       | Verificação de saúde   | `200`   |
| `GET`    | `/pessoas`      | Lista alunos           | `200`   |
| `GET`    | `/pessoas/{id}` | Busca um aluno por ID  | `200`   |
| `POST`   | `/pessoas`      | Cadastra novo aluno    | `201`   |
| `PUT`    | `/pessoas/{id}` | Atualiza aluno/status  | `200`   |
| `DELETE` | `/pessoas/{id}` | Remove aluno           | `204`   |

### Corpo de entrada (POST / PUT)

```json
{
  "nome": "Camila Ferreira Rocha",
  "cpf": "153.509.460-56",
  "nome_genitora": "Helena Ferreira Rocha",
  "data_nascimento": "14/03/1998",
  "status": "ativo",
  "email": "camila.rocha@exemplo.com",
  "telefone": "(62) 99142-3810",
  "cep": "74000-010",
  "endereco": "Rua 85, 420 - Setor Sul",
  "cidade_uf": "Goiânia - GO",
  "escolaridade": "Superior",
  "estado_civil": "Solteiro(a)",
  "profissao": "Designer Gráfica",
  "como_conheceu": "Redes Sociais",
  "observacoes": "Objetivo de hipertrofia e condicionamento físico geral."
}
```

O CPF pode ser enviado com ou sem máscara: a API normaliza e armazena apenas os 11 dígitos.

### Resposta de sucesso

```json
{
  "data": {
    "id": 1,
    "nome": "Camila Ferreira Rocha",
    "cpf": "15350946056",
    "nome_genitora": "Helena Ferreira Rocha",
    "data_nascimento": "14/03/1998",
    "status": "ativo",
    "email": "camila.rocha@exemplo.com",
    "telefone": "(62) 99142-3810",
    "cep": "74000-010",
    "endereco": "Rua 85, 420 - Setor Sul",
    "cidade_uf": "Goiânia - GO",
    "escolaridade": "Superior",
    "estado_civil": "Solteiro(a)",
    "profissao": "Designer Gráfica",
    "como_conheceu": "Redes Sociais",
    "observacoes": "Objetivo de hipertrofia e condicionamento físico geral."
  }
}
```

A listagem inclui `meta.total`. O `POST` devolve também o cabeçalho `Location: /pessoas/{id}`.

### Resposta de erro

```json
{
  "error": {
    "code": "validation_error",
    "message": "Existem campos inválidos na requisição.",
    "fields": {
      "cpf": "O CPF informado é inválido."
    }
  }
}
```

| Status | Código                 | Quando acontece                                       |
| ------ | ---------------------- | ----------------------------------------------------- |
| `400`  | `invalid_json`         | JSON malformado                                       |
| `404`  | `not_found`            | Rota ou aluno inexistente                             |
| `405`  | `method_not_allowed`   | Método não permitido na rota (responde `Allow`)       |
| `409`  | `cpf_conflict`         | CPF recusado pela restrição `UNIQUE`                  |
| `415`  | `unsupported_media_type` | Corpo enviado sem `Content-Type: application/json`  |
| `422`  | `validation_error`     | Validação de campos (inclusive CPF duplicado)         |
| `500`  | `internal_error`       | Erro inesperado (detalhes apenas no log do container) |

---

## 6. Regras de validação e CORS

| Campo             | Regra                                                                 |
| ----------------- | --------------------------------------------------------------------- |
| `nome`            | Obrigatório, 3–120 caracteres, letras/espaços/apóstrofo/ponto/hífen   |
| `cpf`             | Obrigatório, 11 dígitos, dígitos verificadores válidos e **único**     |
| `nome_genitora`   | Opcional; quando preenchido, segue as mesmas regras de caracteres de `nome` |
| `data_nascimento` | Opcional; formato `DD/MM/AAAA` com data válida no calendário          |
| `status`          | Aceita `ativo`, `inativo` ou `bloqueado` (padrão: `ativo`)            |
| `email`           | Opcional; formato de e-mail válido quando informado                   |
| `telefone`        | Opcional; formato `(00) 0000-0000` ou `(00) 00000-0000`               |
| `cep`             | Opcional; formato `00000-000`                                         |
| Demais campos     | Opcionais, sanitizados e limitados por tamanho máximo                 |

A validação ocorre **em duas camadas**:
- **No navegador (`js/validador.js`):** feedback imediato ao usuário antes do envio;
- **Na API (`Domain/PessoaValidator.php`):** fonte única da verdade, garantindo integridade mesmo em chamadas diretas via `curl` ou Postman.

### CORS

Como o frontend (`:8080`) e a API (`:8081`) rodam em portas distintas, a classe `Http/Cors.php` gerencia os cabeçalhos `Access-Control-Allow-Origin`, `Vary: Origin` e as respostas `204` para requisições *preflight* `OPTIONS`, mantendo a lógica pura e testável sem chamadas diretas a `header()`.

---

## 7. Banco de dados

O sistema utiliza **SQLite via PDO** com *prepared statements* (proteção contra SQL Injection), persistido no volume Docker `backend-data` (`/var/lib/crud-pessoas/pessoas.sqlite`).

```sql
CREATE TABLE pessoas (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    nome            TEXT NOT NULL,
    cpf             TEXT NOT NULL UNIQUE,
    nome_genitora   TEXT NOT NULL DEFAULT '',
    data_nascimento TEXT NOT NULL DEFAULT '',
    status          TEXT NOT NULL DEFAULT 'ativo',
    email           TEXT NOT NULL DEFAULT '',
    telefone        TEXT NOT NULL DEFAULT '',
    cep             TEXT NOT NULL DEFAULT '',
    endereco        TEXT NOT NULL DEFAULT '',
    cidade_uf       TEXT NOT NULL DEFAULT '',
    escolaridade    TEXT NOT NULL DEFAULT '',
    estado_civil    TEXT NOT NULL DEFAULT '',
    profissao       TEXT NOT NULL DEFAULT '',
    como_conheceu   TEXT NOT NULL DEFAULT '',
    observacoes     TEXT NOT NULL DEFAULT '',
    criado_em       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    atualizado_em   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
```

---

## 8. Testando

### 8.1 Suítes automatizadas

```bash
docker compose --profile testes run --rm unidade           # casos unitários e de contrato
docker compose --profile testes run --rm testes            # suíte HTTP contra o container no ar
docker compose --profile testes run --rm frontend-testes   # suíte ES Modules do navegador
```

Ou diretamente na máquina (com `php` e `node` instalados):

```bash
php backend/tests/unidade.php
APP_URL=http://localhost:8081 php backend/tests/rodar.php
cd frontend && node tests/rodar.js
```

### 8.2 Teste de fumaça

Com os containers em execução:

```bash
./scripts/smoke-test.sh
```

### 8.3 Checklist de validação manual

1. Acessar a tela de login, testar credencial inválida (toast de erro) e entrar com `administrador` / `1234`;
2. Alternar entre **Modo Escuro** e **Modo Claro** no botão flutuante inferior direito e recarregar a página para confirmar a persistência;
3. Cadastrar um aluno preenchendo as 3 abas (`Dados Pessoais`, `Contato e Endereço` e `Questionário Complementar`);
4. Tentar cadastrar outro aluno com o mesmo CPF → bloqueio por duplicidade;
5. Abrir a **Ficha** completa no modal, alterar o **Status** diretamente na tabela e testar a busca por nome/CPF;
6. Clicar em **Editar** → verificar o aviso flutuante no canto superior direito e salvar com `PUT`;
7. Excluir um registro → confirmar remoção e persistência após recarregar a página.

---

## 9. Decisões didáticas e aderência ao SOLID

- **Autoload próprio** (`spl_autoload_register`) em vez de Composer e **ES Modules nativos** (`<script type="module">`) sem *bundler*;
- **`public/index.php` como único ponto de entrada** no backend (`src/` e `database/` inacessíveis pela web);
- **Proteção contra XSS** utilizando `textContent` e criação segura de elementos DOM na montagem da tabela e do modal;
- **Trava de envio duplo** no formulário para evitar requisições `POST` duplicadas.

| Princípio | Aplicação no projeto |
| --------- | -------------------- |
| **SRP**   | Separação estrita entre `Controller`, `Service`, `Repository`, `ErrorHandler`, `PessoaPresenter`, `Routes` e módulos de UI (`formulario.js`, `tabela.js`, `mensagens.js`, `auth.js`) |
| **OCP**   | `Router::map()` aceita novos verbos e rotas sem alterar o núcleo do roteador; hierarquia extensível de `HttpException` |
| **LSP**   | `PdoPessoaRepository` e `PessoaRepositoryEmMemoria` cumprem exatamente o mesmo contrato em `tests/contrato.php` |
| **ISP**   | Interfaces enxutas (`PessoaValidatorInterface` e `PessoaRepository`) expondo apenas os métodos necessários ao serviço |
| **DIP**   | `PessoaService` depende de interfaces injetadas pelo `Bootstrap`; `criarPessoasApi()` permite injetar `fetch` nos testes do frontend |

---

## 10. Limitações e aviso didático

- Projeto **didático** desenvolvido para a disciplina de Programação Web: a autenticação do painel administrativo é demonstrativa (client-side), sem HTTPS, rate limit ou paginação.
- Todos os CPFs e dados utilizados no sistema são **fictícios** (LGPD).

---

## 11. Solução de problemas

| Sintoma                                 | Causa provável / solução                                     |
| --------------------------------------- | ------------------------------------------------------------ |
| `Não foi possível conectar ao servidor` | Backend parado ou porta 8081 ocupada (`docker compose ps`)   |
| Erro de CORS no console                 | Origem fora de `CORS_ALLOWED_ORIGINS` no `docker-compose.yml`|
| Porta 8080/8081 em uso                  | Altere o mapeamento no `docker-compose.yml` e `js/config.js` |
| Alterações de CSS/JS não aparecem       | Rebuild com `docker compose up --build -d` e limpeza de cache do navegador |
| Resetar o banco de dados                | `docker compose down -v && docker compose up --build -d`     |
