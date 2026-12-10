<?php

declare(strict_types=1);

namespace App\Repository;

use App\Domain\Cpf;
use App\Domain\Pessoa;
use PDO;

final class PdoPessoaRepository implements PessoaRepository
{
    private const COLUMNS = 'id, nome, cpf, nome_genitora, status, data_nascimento, email, telefone, cep, endereco, cidade_uf, escolaridade, estado_civil, profissao, como_conheceu, observacoes';

    public function __construct(private readonly PDO $pdo)
    {
    }

    public function todos(): array
    {
        $statement = $this->pdo->query(
            'SELECT ' . self::COLUMNS . ' FROM pessoas ORDER BY nome COLLATE NOCASE, id',
        );

        return array_map([$this, 'hydrate'], $statement->fetchAll());
    }

    public function buscar(int $id): ?Pessoa
    {
        $statement = $this->pdo->prepare('SELECT ' . self::COLUMNS . ' FROM pessoas WHERE id = :id');
        $statement->execute(['id' => $id]);
        $row = $statement->fetch();

        return $row === false ? null : $this->hydrate($row);
    }

    public function buscarPorCpf(string $cpf): ?Pessoa
    {
        $statement = $this->pdo->prepare('SELECT ' . self::COLUMNS . ' FROM pessoas WHERE cpf = :cpf');
        $statement->execute(['cpf' => $cpf]);
        $row = $statement->fetch();

        return $row === false ? null : $this->hydrate($row);
    }

    public function criar(Pessoa $pessoa): Pessoa
    {
        $statement = $this->pdo->prepare(
            'INSERT INTO pessoas (
                nome, cpf, nome_genitora, status, data_nascimento, email, telefone,
                cep, endereco, cidade_uf, escolaridade, estado_civil,
                profissao, como_conheceu, observacoes
            ) VALUES (
                :nome, :cpf, :nome_genitora, :status, :data_nascimento, :email, :telefone,
                :cep, :endereco, :cidade_uf, :escolaridade, :estado_civil,
                :profissao, :como_conheceu, :observacoes
            )',
        );

        $statement->execute($this->toParameters($pessoa));

        return $pessoa->comId((int) $this->pdo->lastInsertId());
    }

    public function atualizar(Pessoa $pessoa): bool
    {
        $statement = $this->pdo->prepare(
            'UPDATE pessoas
                SET nome = :nome,
                    cpf = :cpf,
                    nome_genitora = :nome_genitora,
                    status = :status,
                    data_nascimento = :data_nascimento,
                    email = :email,
                    telefone = :telefone,
                    cep = :cep,
                    endereco = :endereco,
                    cidade_uf = :cidade_uf,
                    escolaridade = :escolaridade,
                    estado_civil = :estado_civil,
                    profissao = :profissao,
                    como_conheceu = :como_conheceu,
                    observacoes = :observacoes,
                    atualizado_em = strftime(\'%Y-%m-%dT%H:%M:%SZ\', \'now\')
              WHERE id = :id',
        );

        $statement->execute($this->toParameters($pessoa) + ['id' => $pessoa->id()]);

        return $statement->rowCount() > 0;
    }

    public function remover(int $id): bool
    {
        $statement = $this->pdo->prepare('DELETE FROM pessoas WHERE id = :id');
        $statement->execute(['id' => $id]);

        return $statement->rowCount() > 0;
    }

    /**
     * @return array<string, string>
     */
    private function toParameters(Pessoa $pessoa): array
    {
        return [
            'nome' => $pessoa->nome(),
            'cpf' => $pessoa->cpf()->digitos(),
            'nome_genitora' => $pessoa->nomeGenitora(),
            'status' => $pessoa->status(),
            'data_nascimento' => $pessoa->dataNascimento(),
            'email' => $pessoa->email(),
            'telefone' => $pessoa->telefone(),
            'cep' => $pessoa->cep(),
            'endereco' => $pessoa->endereco(),
            'cidade_uf' => $pessoa->cidadeUf(),
            'escolaridade' => $pessoa->escolaridade(),
            'estado_civil' => $pessoa->estadoCivil(),
            'profissao' => $pessoa->profissao(),
            'como_conheceu' => $pessoa->comoConheceu(),
            'observacoes' => $pessoa->observacoes(),
        ];
    }

    /**
     * @param array<string, mixed> $row
     */
    private function hydrate(array $row): Pessoa
    {
        return new Pessoa(
            (int) $row['id'],
            (string) $row['nome'],
            new Cpf((string) $row['cpf']),
            (string) $row['nome_genitora'],
            (string) ($row['status'] ?? 'ativo'),
            (string) ($row['data_nascimento'] ?? ''),
            (string) ($row['email'] ?? ''),
            (string) ($row['telefone'] ?? ''),
            (string) ($row['cep'] ?? ''),
            (string) ($row['endereco'] ?? ''),
            (string) ($row['cidade_uf'] ?? ''),
            (string) ($row['escolaridade'] ?? ''),
            (string) ($row['estado_civil'] ?? ''),
            (string) ($row['profissao'] ?? ''),
            (string) ($row['como_conheceu'] ?? ''),
            (string) ($row['observacoes'] ?? ''),
        );
    }
}
