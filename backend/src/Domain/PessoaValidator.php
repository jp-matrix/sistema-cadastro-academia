<?php

declare(strict_types=1);

namespace App\Domain;

final class PessoaValidator implements PessoaValidatorInterface
{
    private const NOME_MINIMO = 3;
    private const NOME_MAXIMO = 120;
    private const STATUS_PERMITIDOS = ['ativo', 'inativo', 'bloqueado'];

    /**
     * @param array<string, mixed> $dados
     */
    public function validar(array $dados): ValidationResult
    {
        $statusBruto = mb_strtolower($this->texto($dados, 'status'));
        $status = $statusBruto === '' ? 'ativo' : $statusBruto;

        $normalizados = [
            'nome' => $this->normalizarEspacos($this->texto($dados, 'nome')),
            'cpf' => preg_replace('/\D+/', '', $this->texto($dados, 'cpf')) ?? '',
            'nome_genitora' => $this->normalizarEspacos($this->texto($dados, 'nome_genitora')),
            'status' => $status,
            'data_nascimento' => $this->texto($dados, 'data_nascimento'),
            'email' => mb_strtolower($this->texto($dados, 'email')),
            'telefone' => $this->texto($dados, 'telefone'),
            'cep' => $this->texto($dados, 'cep'),
            'endereco' => $this->normalizarEspacos($this->texto($dados, 'endereco')),
            'cidade_uf' => $this->normalizarEspacos($this->texto($dados, 'cidade_uf')),
            'escolaridade' => $this->texto($dados, 'escolaridade'),
            'estado_civil' => $this->texto($dados, 'estado_civil'),
            'profissao' => $this->normalizarEspacos($this->texto($dados, 'profissao')),
            'como_conheceu' => $this->texto($dados, 'como_conheceu'),
            'observacoes' => $this->texto($dados, 'observacoes'),
        ];

        $erros = array_filter(
            [
                'nome' => $this->validarNome($normalizados['nome'], 'nome', true),
                'cpf' => $this->validarCpf(new Cpf($normalizados['cpf'])),
                'nome_genitora' => $this->validarNome($normalizados['nome_genitora'], 'nome da mãe', false),
                'status' => in_array($status, self::STATUS_PERMITIDOS, true) ? null : 'Status de matrícula inválido.',
                'email' => $this->validarEmailOpcional($normalizados['email']),
                'telefone' => $this->validarTelefoneOpcional($normalizados['telefone']),
                'cep' => $this->validarCepOpcional($normalizados['cep']),
            ],
            static fn (?string $erro): bool => $erro !== null,
        );

        return new ValidationResult($normalizados, $erros);
    }

    /**
     * @param array<string, mixed> $dados
     */
    private function texto(array $dados, string $campo): string
    {
        $valor = $dados[$campo] ?? '';

        return is_scalar($valor) ? trim((string) $valor) : '';
    }

    private function normalizarEspacos(string $valor): string
    {
        return preg_replace('/\s+/u', ' ', $valor) ?? $valor;
    }

    private function validarNome(string $nome, string $rotulo, bool $obrigatorio): ?string
    {
        if ($nome === '') {
            return $obrigatorio ? sprintf('O %s é obrigatório.', $rotulo) : null;
        }

        if (mb_strlen($nome) < self::NOME_MINIMO) {
            return sprintf('O %s deve ter no mínimo %d caracteres.', $rotulo, self::NOME_MINIMO);
        }

        if (mb_strlen($nome) > self::NOME_MAXIMO) {
            return sprintf('O %s deve ter no máximo %d caracteres.', $rotulo, self::NOME_MAXIMO);
        }

        if (preg_match("/^[\p{L}][\p{L} '.-]*$/u", $nome) !== 1) {
            return sprintf('O %s contém caracteres inválidos.', $rotulo);
        }

        return null;
    }

    private function validarCpf(Cpf $cpf): ?string
    {
        if ($cpf->digitos() === '') {
            return 'O CPF é obrigatório.';
        }

        if (strlen($cpf->digitos()) !== 11) {
            return 'O CPF deve conter 11 dígitos.';
        }

        if (!$cpf->valido()) {
            return 'O CPF informado é inválido.';
        }

        return null;
    }

    private function validarEmailOpcional(string $email): ?string
    {
        if ($email === '') {
            return null;
        }

        if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            return 'Informe um e-mail válido.';
        }

        return null;
    }

    private function validarTelefoneOpcional(string $telefone): ?string
    {
        $digitos = preg_replace('/\D+/', '', $telefone) ?? '';
        if ($digitos === '') {
            return null;
        }

        if (strlen($digitos) < 10 || strlen($digitos) > 11) {
            return 'O telefone deve ter 10 ou 11 dígitos (com DDD).';
        }

        return null;
    }

    private function validarCepOpcional(string $cep): ?string
    {
        $digitos = preg_replace('/\D+/', '', $cep) ?? '';
        if ($digitos === '') {
            return null;
        }

        if (strlen($digitos) !== 8) {
            return 'O CEP deve conter 8 dígitos.';
        }

        return null;
    }
}
