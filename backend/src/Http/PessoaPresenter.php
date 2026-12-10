<?php

declare(strict_types=1);

namespace App\Http;

use App\Domain\Pessoa;

final class PessoaPresenter
{
    /**
     * @return array<string, mixed>
     */
    public static function toArray(Pessoa $pessoa): array
    {
        return [
            'id' => $pessoa->id(),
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
}
