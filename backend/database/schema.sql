-- Esquema do banco de dados (SQLite).
-- Executado por bin/init-db.php na subida do container; é idempotente.

CREATE TABLE IF NOT EXISTS pessoas (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    nome             TEXT NOT NULL,
    cpf              TEXT NOT NULL UNIQUE,
    rg               TEXT NOT NULL DEFAULT '',
    nome_genitora    TEXT NOT NULL,
    status           TEXT NOT NULL DEFAULT 'ativo',
    data_nascimento  TEXT NOT NULL DEFAULT '',
    email            TEXT NOT NULL DEFAULT '',
    telefone         TEXT NOT NULL DEFAULT '',
    cep              TEXT NOT NULL DEFAULT '',
    endereco         TEXT NOT NULL DEFAULT '',
    cidade_uf        TEXT NOT NULL DEFAULT '',
    escolaridade     TEXT NOT NULL DEFAULT '',
    estado_civil     TEXT NOT NULL DEFAULT '',
    profissao        TEXT NOT NULL DEFAULT '',
    como_conheceu    TEXT NOT NULL DEFAULT '',
    observacoes      TEXT NOT NULL DEFAULT '',
    criado_em        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    atualizado_em    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_pessoas_nome ON pessoas (nome);
