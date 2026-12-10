<?php

declare(strict_types=1);

namespace App\Service;

use App\Domain\Cpf;
use App\Domain\Pessoa;
use App\Domain\PessoaValidatorInterface;
use App\Exception\NotFoundException;
use App\Exception\ValidationException;
use App\Repository\PessoaRepository;

final class PessoaService
{
    public const MENSAGEM_CPF_DUPLICADO = 'Já existe uma pessoa cadastrada com este CPF.';

    public function __construct(
        private readonly PessoaRepository $repository,
        private readonly PessoaValidatorInterface $validator,
    ) {
    }

    /**
     * @return Pessoa[]
     */
    public function listar(): array
    {
        return $this->repository->todos();
    }

    public function buscar(int $id): Pessoa
    {
        $pessoa = $this->repository->buscar($id);

        if ($pessoa === null) {
            throw new NotFoundException('Pessoa não encontrada.');
        }

        return $pessoa;
    }

    /**
     * @param array<string, mixed> $dados
     */
    public function criar(array $dados): Pessoa
    {
        $validados = $this->validar($dados, null);

        return $this->repository->criar($this->montar(null, $validados));
    }

    /**
     * @param array<string, mixed> $dados
     */
    public function atualizar(int $id, array $dados): Pessoa
    {
        $this->buscar($id);

        $pessoa = $this->montar($id, $this->validar($dados, $id));

        if (!$this->repository->atualizar($pessoa)) {
            throw new NotFoundException('Pessoa não encontrada.');
        }

        return $pessoa;
    }

    public function remover(int $id): void
    {
        if (!$this->repository->remover($id)) {
            throw new NotFoundException('Pessoa não encontrada.');
        }
    }

    /**
     * @param array<string, mixed> $dados
     * @return array<string, string>
     */
    private function validar(array $dados, ?int $idIgnorado): array
    {
        $resultado = $this->validator->validar($dados);

        if (!isset($resultado->erros()['cpf']) && $this->cpfPertenceAOutraPessoa($resultado->dados()['cpf'], $idIgnorado)) {
            $resultado = $resultado->comErro('cpf', self::MENSAGEM_CPF_DUPLICADO);
        }

        if (!$resultado->valido()) {
            throw new ValidationException($resultado->erros());
        }

        return $resultado->dados();
    }

    private function cpfPertenceAOutraPessoa(string $cpf, ?int $idIgnorado): bool
    {
        $encontrada = $this->repository->buscarPorCpf($cpf);

        return $encontrada !== null && $encontrada->id() !== $idIgnorado;
    }

    /**
     * @param array<string, string> $dados
     */
    private function montar(?int $id, array $dados): Pessoa
    {
        return new Pessoa(
            $id,
            $dados['nome'],
            new Cpf($dados['cpf']),
            $dados['nome_genitora'],
            $dados['status'] ?? 'ativo',
            $dados['data_nascimento'] ?? '',
            $dados['email'] ?? '',
            $dados['telefone'] ?? '',
            $dados['cep'] ?? '',
            $dados['endereco'] ?? '',
            $dados['cidade_uf'] ?? '',
            $dados['escolaridade'] ?? '',
            $dados['estado_civil'] ?? '',
            $dados['profissao'] ?? '',
            $dados['como_conheceu'] ?? '',
            $dados['observacoes'] ?? '',
        );
    }
}
