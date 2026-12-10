<?php

declare(strict_types=1);

namespace App\Domain;

final class Pessoa
{
    public function __construct(
        private readonly ?int $id,
        private readonly string $nome,
        private readonly Cpf $cpf,
        private readonly string $nomeGenitora,
        private readonly string $status = 'ativo',
        private readonly string $dataNascimento = '',
        private readonly string $email = '',
        private readonly string $telefone = '',
        private readonly string $cep = '',
        private readonly string $endereco = '',
        private readonly string $cidadeUf = '',
        private readonly string $escolaridade = '',
        private readonly string $estadoCivil = '',
        private readonly string $profissao = '',
        private readonly string $comoConheceu = '',
        private readonly string $observacoes = '',
    ) {
    }

    public function id(): ?int
    {
        return $this->id;
    }

    public function nome(): string
    {
        return $this->nome;
    }

    public function cpf(): Cpf
    {
        return $this->cpf;
    }

    public function nomeGenitora(): string
    {
        return $this->nomeGenitora;
    }

    public function status(): string
    {
        return $this->status;
    }

    public function dataNascimento(): string
    {
        return $this->dataNascimento;
    }

    public function email(): string
    {
        return $this->email;
    }

    public function telefone(): string
    {
        return $this->telefone;
    }

    public function cep(): string
    {
        return $this->cep;
    }

    public function endereco(): string
    {
        return $this->endereco;
    }

    public function cidadeUf(): string
    {
        return $this->cidadeUf;
    }

    public function escolaridade(): string
    {
        return $this->escolaridade;
    }

    public function estadoCivil(): string
    {
        return $this->estadoCivil;
    }

    public function profissao(): string
    {
        return $this->profissao;
    }

    public function comoConheceu(): string
    {
        return $this->comoConheceu;
    }

    public function observacoes(): string
    {
        return $this->observacoes;
    }

    public function comId(int $id): self
    {
        return new self(
            $id,
            $this->nome,
            $this->cpf,
            $this->nomeGenitora,
            $this->status,
            $this->dataNascimento,
            $this->email,
            $this->telefone,
            $this->cep,
            $this->endereco,
            $this->cidadeUf,
            $this->escolaridade,
            $this->estadoCivil,
            $this->profissao,
            $this->comoConheceu,
            $this->observacoes,
        );
    }
}
