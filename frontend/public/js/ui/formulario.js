import { formatarCpf, somenteDigitos } from '../cpf.js';

const CAMPOS_TEXTO = [
  'nome',
  'cpf',
  'nome_genitora',
  'data_nascimento',
  'status',
  'email',
  'telefone',
  'cep',
  'endereco',
  'cidade_uf',
  'escolaridade',
  'estado_civil',
  'profissao',
  'como_conheceu',
  'observacoes',
];

function elemento(seletor) {
  return document.querySelector(seletor);
}

function campos() {
  const mapa = {};
  CAMPOS_TEXTO.forEach((nome) => {
    const el = elemento(`#${nome}`);
    if (el) mapa[nome] = el;
  });
  return mapa;
}

export function ativarAba(idAba) {
  document.querySelectorAll('.aba').forEach((botao) => {
    const selecionada = botao.dataset.aba === idAba;
    botao.classList.toggle('ativa', selecionada);
    botao.setAttribute('aria-selected', String(selecionada));
  });

  document.querySelectorAll('.painel-aba').forEach((painel) => {
    const ativo = painel.id === idAba;
    painel.classList.toggle('ativo', ativo);
    painel.hidden = !ativo;
  });
}

export function obterDadosFormulario() {
  const entradas = campos();
  const dados = {};

  Object.entries(entradas).forEach(([nome, entrada]) => {
    dados[nome] = entrada.value;
  });

  return dados;
}

export function obterIdEmEdicao() {
  const valor = elemento('#pessoa-id').value;
  return valor === '' ? null : Number(valor);
}

export function limparFormulario() {
  elemento('#form-pessoa').reset();
  elemento('#pessoa-id').value = '';
  limparErros();
  ativarAba('aba-pessoais');
  elemento('#titulo-formulario').textContent = 'Novo aluno';
  elemento('#botao-salvar').textContent = 'Cadastrar';
  elemento('#botao-cancelar').hidden = true;
}

/**
 * Limpa apenas os campos da aba atualmente visível, sem afetar as demais
 * abas nem sair da etapa atual.
 */
export function limparAbaAtual() {
  const painelAtivo = document.querySelector('.painel-aba.ativo')
    || document.querySelector('.painel-aba:not([hidden])');

  if (!painelAtivo) return;

  painelAtivo.querySelectorAll('input, select, textarea').forEach((campo) => {
    campo.value = campo.id === 'status' ? 'ativo' : '';
    if (campo.id) {
      limparErroCampo(campo.id);
    }
  });

  const primeiroCampo = painelAtivo.querySelector('input, select, textarea');
  primeiroCampo?.focus();
}

export function iniciarEdicao(pessoa) {
  const entradas = campos();

  elemento('#pessoa-id').value = String(pessoa.id);

  CAMPOS_TEXTO.forEach((nome) => {
    if (!entradas[nome]) return;
    if (nome === 'cpf') {
      entradas.cpf.value = formatarCpf(pessoa.cpf ?? '');
    } else if (nome === 'data_nascimento') {
      entradas.data_nascimento.value = formatarData(pessoa.data_nascimento ?? '');
    } else if (nome === 'status') {
      entradas.status.value = pessoa.status || 'ativo';
    } else if (nome === 'telefone') {
      entradas.telefone.value = formatarTelefone(pessoa.telefone ?? '');
    } else if (nome === 'cep') {
      entradas.cep.value = formatarCep(pessoa.cep ?? '');
    } else {
      entradas[nome].value = pessoa[nome] ?? '';
    }
  });

  limparErros();
  ativarAba('aba-pessoais');

  elemento('#titulo-formulario').textContent = `Editar aluno #${pessoa.id}`;
  elemento('#botao-salvar').textContent = 'Salvar alterações';
  elemento('#botao-cancelar').hidden = false;

  elemento('#form-pessoa').scrollIntoView({ behavior: 'smooth', block: 'start' });
  entradas.nome.focus({ preventScroll: true });
}

export function mostrarErros(erros) {
  const entradas = campos();
  limparErros();
  let primeiroCampo = null;

  Object.entries(erros).forEach(([campo, mensagem]) => {
    const entrada = entradas[campo];
    const textoErro = document.querySelector(`[data-erro-de="${campo}"]`);

    if (textoErro) {
      textoErro.textContent = mensagem;
      textoErro.hidden = false;
    }

    if (entrada) {
      entrada.classList.add('campo-invalido');
      entrada.setAttribute('aria-invalid', 'true');
      primeiroCampo ??= entrada;
    }
  });

  if (primeiroCampo) {
    const painelPai = primeiroCampo.closest('.painel-aba');
    if (painelPai) {
      ativarAba(painelPai.id);
    }
    primeiroCampo.focus();
  }
}

export function limparErros() {
  Object.values(campos()).forEach((entrada) => {
    entrada.classList.remove('campo-invalido');
    entrada.removeAttribute('aria-invalid');
  });

  document.querySelectorAll('[data-erro-de]').forEach((textoErro) => {
    textoErro.textContent = '';
    textoErro.hidden = true;
  });
}

export function aoSubmeter(handler) {
  elemento('#form-pessoa').addEventListener('submit', handler);
}

export function definirEnvioEmAndamento(emAndamento) {
  const botao = elemento('#botao-salvar');
  botao.disabled = emAndamento;
  botao.setAttribute('aria-busy', String(emAndamento));
}

export function aoCancelarEdicao(handler) {
  elemento('#botao-cancelar').addEventListener('click', handler);
}

export function configurarEventosDeFormulario() {
  const entradas = campos();

  document.querySelectorAll('.aba').forEach((botao) => {
    botao.addEventListener('click', () => {
      ativarAba(botao.dataset.aba);
    });
  });

  const botaoLimpar = elemento('#botao-limpar');
  if (botaoLimpar) {
    botaoLimpar.addEventListener('click', () => {
      limparAbaAtual();
    });
  }

  entradas.cpf?.addEventListener('input', () => aplicarMascara(entradas.cpf, formatarCpf));
  entradas.data_nascimento?.addEventListener('input', () => aplicarMascara(entradas.data_nascimento, formatarData));
  entradas.telefone?.addEventListener('input', () => aplicarMascara(entradas.telefone, formatarTelefone));
  entradas.cep?.addEventListener('input', () => {
    aplicarMascara(entradas.cep, formatarCep);
    buscarCepAutomatico(entradas);
  });

  Object.entries(entradas).forEach(([nome, entrada]) => {
    entrada.addEventListener('input', () => limparErroCampo(nome));
  });
}

async function buscarCepAutomatico(entradas) {
  const cepLimpo = somenteDigitos(entradas.cep.value);
  if (cepLimpo.length !== 8) return;

  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
    if (!resposta.ok) return;
    const dados = await resposta.json();
    if (dados.erro) return;

    if (entradas.endereco && !entradas.endereco.value.trim()) {
      const partes = [dados.logradouro, dados.bairro].filter(Boolean);
      entradas.endereco.value = partes.join(' - ');
    }
    if (entradas.cidade_uf && !entradas.cidade_uf.value.trim() && dados.localidade) {
      entradas.cidade_uf.value = `${dados.localidade} - ${dados.uf}`;
    }
  } catch {
    // Falha silenciosa caso esteja sem internet
  }
}

export function formatarData(valor) {
  const texto = String(valor ?? '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(texto)) {
    const [ano, mes, dia] = texto.split('-');
    return `${dia}/${mes}/${ano}`;
  }

  const d = somenteDigitos(texto).slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

export function formatarTelefone(valor) {
  const d = somenteDigitos(valor).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function formatarCep(valor) {
  const d = somenteDigitos(valor).slice(0, 8);
  if (d.length <= 5) return d;
  return `${d.slice(0, 5)}-${d.slice(5)}`;
}

export function aplicarMascaraDeCpf(entrada) {
  aplicarMascara(entrada, formatarCpf);
}

function aplicarMascara(entrada, formatador) {
  const posicaoAnterior = entrada.selectionStart ?? entrada.value.length;
  const digitosAntesDoCursor = somenteDigitos(entrada.value.slice(0, posicaoAnterior)).length;
  const formatado = formatador(entrada.value);

  if (formatado === entrada.value) {
    return;
  }

  entrada.value = formatado;

  const novaPosicao = posicaoAposDigitos(formatado, digitosAntesDoCursor);
  entrada.setSelectionRange(novaPosicao, novaPosicao);
}

function posicaoAposDigitos(texto, quantidade) {
  if (quantidade === 0) return 0;

  let contados = 0;
  for (let indice = 0; indice < texto.length; indice += 1) {
    if (/\d/.test(texto[indice])) {
      contados += 1;
      if (contados === quantidade) {
        return indice + 1;
      }
    }
  }
  return texto.length;
}

function limparErroCampo(campo) {
  const entrada = campos()[campo];
  if (!entrada) return;

  const textoErro = document.querySelector(`[data-erro-de="${campo}"]`);
  entrada.classList.remove('campo-invalido');
  entrada.removeAttribute('aria-invalid');

  if (textoErro) {
    textoErro.textContent = '';
    textoErro.hidden = true;
  }
}
