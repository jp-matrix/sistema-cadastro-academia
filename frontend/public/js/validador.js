import { cpfValido, somenteDigitos } from './cpf.js';

const NOME_MINIMO = 3;
const NOME_MAXIMO = 120;
const PADRAO_NOME = /^[\p{L}][\p{L} '.-]*$/u;
const PADRAO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizar(valor) {
  return String(valor ?? '').trim().replace(/\s+/g, ' ');
}

function validarNome(valor, rotulo, obrigatorio = true) {
  if (valor === '') {
    return obrigatorio ? `O ${rotulo} é obrigatório.` : null;
  }

  if (valor.length < NOME_MINIMO) {
    return `O ${rotulo} deve ter no mínimo ${NOME_MINIMO} caracteres.`;
  }

  if (valor.length > NOME_MAXIMO) {
    return `O ${rotulo} deve ter no máximo ${NOME_MAXIMO} caracteres.`;
  }

  if (!PADRAO_NOME.test(valor)) {
    return `O ${rotulo} contém caracteres inválidos.`;
  }

  return null;
}

function validarCpf(valor) {
  const digitos = somenteDigitos(valor);

  if (digitos === '') {
    return 'O CPF é obrigatório.';
  }

  if (digitos.length !== 11) {
    return 'O CPF deve conter 11 dígitos.';
  }

  if (!cpfValido(digitos)) {
    return 'O CPF informado é inválido.';
  }

  return null;
}

function validarDataNascimentoOpcional(valor) {
  const texto = String(valor ?? '').trim();
  if (texto === '') return null;

  const match = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) {
    return 'Informe a data completa no formato DD/MM/AAAA.';
  }

  const dia = Number(match[1]);
  const mes = Number(match[2]);
  const ano = Number(match[3]);
  const data = new Date(ano, mes - 1, dia);

  const valida =
    ano >= 1900 &&
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia &&
    data <= new Date();

  if (!valida) {
    return 'Informe uma data de nascimento válida.';
  }

  return null;
}

function validarEmailOpcional(valor) {
  const texto = String(valor ?? '').trim();
  if (texto === '') return null;
  if (!PADRAO_EMAIL.test(texto)) {
    return 'Informe um e-mail válido.';
  }
  return null;
}

function validarTelefoneOpcional(valor) {
  const digitos = somenteDigitos(valor);
  if (digitos === '') return null;
  if (digitos.length < 10 || digitos.length > 11) {
    return 'O telefone deve ter 10 ou 11 dígitos (com DDD).';
  }
  return null;
}

function validarCepOpcional(valor) {
  const digitos = somenteDigitos(valor);
  if (digitos === '') return null;
  if (digitos.length !== 8) {
    return 'O CEP deve conter 8 dígitos.';
  }
  return null;
}

/**
 * Valida o formulário no navegador.
 * Devolve um objeto { campo: mensagem } — o mesmo formato usado pela API.
 */
export function validarPessoa(dados) {
  const erros = {};
  const validacoes = {
    nome: validarNome(normalizar(dados.nome), 'nome', true),
    cpf: validarCpf(dados.cpf),
    nome_genitora: validarNome(normalizar(dados.nome_genitora), 'nome da mãe', false),
    data_nascimento: validarDataNascimentoOpcional(dados.data_nascimento),
    email: validarEmailOpcional(dados.email),
    telefone: validarTelefoneOpcional(dados.telefone),
    cep: validarCepOpcional(dados.cep),
  };

  Object.entries(validacoes).forEach(([campo, mensagem]) => {
    if (mensagem !== null) {
      erros[campo] = mensagem;
    }
  });

  return erros;
}
