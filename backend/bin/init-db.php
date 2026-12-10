<?php

declare(strict_types=1);

use App\Config\Config;
use App\Database\Connection;

require dirname(__DIR__) . '/src/autoload.php';

$dbPath = Config::dbPath();
$dbDir = dirname($dbPath);

if (!is_dir($dbDir) && !mkdir($dbDir, 0775, true) && !is_dir($dbDir)) {
    fwrite(STDERR, sprintf("[init-db] Não foi possível criar o diretório: %s%s", $dbDir, PHP_EOL));
    exit(1);
}

$schema = file_get_contents(dirname(__DIR__) . '/database/schema.sql');

if ($schema === false) {
    fwrite(STDERR, "[init-db] Arquivo database/schema.sql não encontrado." . PHP_EOL);
    exit(1);
}

$pdo = Connection::create($dbPath);
$pdo->exec($schema);

// Garante a criação das novas colunas caso o banco SQLite já exista no volume Docker
$colunasExistentes = [];
$stmt = $pdo->query('PRAGMA table_info(pessoas)');
if ($stmt !== false) {
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $coluna) {
        $colunasExistentes[] = $coluna['name'];
    }
}

$novasColunas = [
    'status' => "'ativo'",
    'data_nascimento' => "''",
    'email' => "''",
    'telefone' => "''",
    'cep' => "''",
    'endereco' => "''",
    'cidade_uf' => "''",
    'escolaridade' => "''",
    'estado_civil' => "''",
    'profissao' => "''",
    'como_conheceu' => "''",
    'observacoes' => "''",
];

foreach ($novasColunas as $coluna => $padrao) {
    if (!in_array($coluna, $colunasExistentes, true)) {
        $pdo->exec(sprintf('ALTER TABLE pessoas ADD COLUMN %s TEXT NOT NULL DEFAULT %s', $coluna, $padrao));
    }
}

// Insere 5 alunos fictícios de exemplo se a tabela estiver vazia
$total = (int) $pdo->query('SELECT COUNT(*) FROM pessoas')->fetchColumn();

if ($total === 0) {
    $exemplos = [
        [
            'nome' => 'Lucas Almeida Ferreira',
            'cpf' => '52998224725',
            'nome_genitora' => 'Helena Almeida Ferreira',
            'status' => 'ativo',
            'data_nascimento' => '15/04/1998',
            'email' => 'lucas.ferreira@exemplo.com',
            'telefone' => '(62) 99123-4567',
            'cep' => '74000-010',
            'endereco' => 'Rua 10, 420 - Setor Central',
            'cidade_uf' => 'Goiânia - GO',
            'escolaridade' => 'Superior',
            'estado_civil' => 'Solteiro(a)',
            'profissao' => 'Desenvolvedor de Software',
            'como_conheceu' => 'Indicacao',
            'observacoes' => 'Treino de musculação 5x na semana, período noturno.',
        ],
        [
            'nome' => 'Mariana Costa Ribeiro',
            'cpf' => '11144477735',
            'nome_genitora' => 'Patrícia Costa Ribeiro',
            'status' => 'ativo',
            'data_nascimento' => '22/09/2001',
            'email' => 'mariana.ribeiro@exemplo.com',
            'telefone' => '(62) 98234-5678',
            'cep' => '74150-100',
            'endereco' => 'Av. T-4, 890 - Setor Bueno',
            'cidade_uf' => 'Goiânia - GO',
            'escolaridade' => 'Superior',
            'estado_civil' => 'Solteiro(a)',
            'profissao' => 'Nutricionista',
            'como_conheceu' => 'Redes Sociais',
            'observacoes' => 'Plano semestral com avaliação física concluída.',
        ],
        [
            'nome' => 'Carlos Eduardo Nogueira',
            'cpf' => '71428793860',
            'nome_genitora' => 'Sônia Maria Nogueira',
            'status' => 'inativo',
            'data_nascimento' => '08/02/1989',
            'email' => 'carlos.nogueira@exemplo.com',
            'telefone' => '(62) 99345-6789',
            'cep' => '74810-200',
            'endereco' => 'Rua 56, 115 - Jardim Goiás',
            'cidade_uf' => 'Goiânia - GO',
            'escolaridade' => 'Pos-graduacao',
            'estado_civil' => 'Casado(a)',
            'profissao' => 'Engenheiro Civil',
            'como_conheceu' => 'Pesquisa Google',
            'observacoes' => 'Matrícula trancada temporariamente por viagem a trabalho.',
        ],
        [
            'nome' => 'Beatriz Santos Oliveira',
            'cpf' => '39053344705',
            'nome_genitora' => 'Cláudia Santos Oliveira',
            'status' => 'bloqueado',
            'data_nascimento' => '30/11/1995',
            'email' => 'beatriz.oliveira@exemplo.com',
            'telefone' => '(62) 98456-7890',
            'cep' => '74210-030',
            'endereco' => 'Alameda das Rosas, 310 - Setor Oeste',
            'cidade_uf' => 'Goiânia - GO',
            'escolaridade' => 'Medio',
            'estado_civil' => 'Uniao Estavel',
            'profissao' => 'Designer Gráfica',
            'como_conheceu' => 'Indicacao',
            'observacoes' => 'Acesso bloqueado: aguardando renovação de atestado médico.',
        ],
        [
            'nome' => 'Rafael Mendes da Silva',
            'cpf' => '84629105360',
            'nome_genitora' => 'Márcia Mendes da Silva',
            'status' => 'ativo',
            'data_nascimento' => '11/07/2003',
            'email' => 'rafael.mendes@exemplo.com',
            'telefone' => '(62) 99567-8901',
            'cep' => '74605-010',
            'endereco' => 'Av. Universitária, 1500 - Setor Leste Universitário',
            'cidade_uf' => 'Goiânia - GO',
            'escolaridade' => 'Superior',
            'estado_civil' => 'Solteiro(a)',
            'profissao' => 'Estudante Universitário',
            'como_conheceu' => 'Outro',
            'observacoes' => 'Plano estudante ativo, treino funcional e musculação.',
        ],
    ];

    $insert = $pdo->prepare(
        'INSERT INTO pessoas (
            nome, cpf, nome_genitora, status, data_nascimento, email, telefone,
            cep, endereco, cidade_uf, escolaridade, estado_civil,
            profissao, como_conheceu, observacoes
        ) VALUES (
            :nome, :cpf, :nome_genitora, :status, :data_nascimento, :email, :telefone,
            :cep, :endereco, :cidade_uf, :escolaridade, :estado_civil,
            :profissao, :como_conheceu, :observacoes
        )'
    );

    foreach ($exemplos as $aluno) {
        $insert->execute($aluno);
    }
}

fwrite(STDOUT, sprintf("[init-db] Banco pronto em %s%s", $dbPath, PHP_EOL));
