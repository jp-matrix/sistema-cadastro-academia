import { ApiError, pessoasApi } from './api.js';
import { validarPessoa } from './validador.js';
import { somenteDigitos } from './cpf.js';
import { configurarAutenticacao } from './auth.js';
import * as ui from './ui.js';

const CHAVE_TEMA = 'crud_alunos_tema';
let enviando = false;
let listaPessoas = [];
let timerToast = null;

function configurarTema() {
  const botaoTema = document.querySelector('#botao-tema');
  const temaSalvo = localStorage.getItem(CHAVE_TEMA) || 'escuro';

  function aplicarTema(tema) {
    if (tema === 'claro') {
      document.body.setAttribute('data-tema', 'claro');
    } else {
      document.body.removeAttribute('data-tema');
    }
    localStorage.setItem(CHAVE_TEMA, tema);
  }

  aplicarTema(temaSalvo);

  botaoTema?.addEventListener('click', () => {
    const estaClaro = document.body.getAttribute('data-tema') === 'claro';
    aplicarTema(estaClaro ? 'escuro' : 'claro');
  });
}

function configurarToastFlutuante() {
  const box = document.querySelector('#mensagem');
  if (!box) return;

  const observador = new MutationObserver(() => {
    if (box.hidden || !box.textContent.trim()) return;

    // Garante o botão de fechar (×) dentro do pop-up
    if (!box.querySelector('.toast-fechar')) {
      const btnFechar = document.createElement('button');
      btnFechar.type = 'button';
      btnFechar.className = 'toast-fechar';
      btnFechar.setAttribute('aria-label', 'Fechar aviso');
      btnFechar.textContent = '×';
      btnFechar.addEventListener('click', () => {
        box.hidden = true;
      });
      box.append(btnFechar);
    }

    clearTimeout(timerToast);

    // Mantém fixo apenas enquanto estiver editando; nos demais casos fecha sozinho
    const editandoAtivo = box.textContent.startsWith('Editando o cadastro');
    if (!editandoAtivo) {
      timerToast = setTimeout(() => {
        box.hidden = true;
      }, 4200);
    }
  });

  observador.observe(box, {
    attributes: true,
    attributeFilter: ['hidden', 'class'],
    childList: true,
  });
}

function tratarErro(erro, mensagemPadrao) {
  if (erro instanceof ApiError) {
    ui.mostrarErros(erro.fields);
    ui.exibirMensagem(erro.message, 'erro');
    return;
  }

  console.error(erro);
  ui.exibirMensagem(mensagemPadrao, 'erro');
}

function aplicarFiltros() {
  const termo = (document.querySelector('#busca-pessoa')?.value ?? '').trim().toLowerCase();
  const termoDigitos = somenteDigitos(termo);
  const statusFiltro = document.querySelector('#filtro-status')?.value ?? 'todos';

  const filtradas = listaPessoas.filter((pessoa) => {
    const statusPessoa = pessoa.status || 'ativo';
    if (statusFiltro !== 'todos' && statusPessoa !== statusFiltro) return false;

    if (!termo) return true;

    const nomeBate = pessoa.nome.toLowerCase().includes(termo);
    const maeBate = (pessoa.nome_genitora ?? '').toLowerCase().includes(termo);
    const cpfBate = termoDigitos !== '' && somenteDigitos(pessoa.cpf).includes(termoDigitos);

    return nomeBate || maeBate || cpfBate;
  });

  ui.renderizarTabela(
    filtradas,
    {
      aoVisualizar: ui.abrirModalDetalhes,
      aoEditar: iniciarEdicao,
      aoRemover: excluirPessoa,
      aoAlterarStatus: alterarStatusMatricula,
    },
    listaPessoas.length,
  );
}

async function carregarPessoas() {
  ui.exibirCarregando();

  try {
    listaPessoas = await pessoasApi.listar();
    aplicarFiltros();
  } catch (erro) {
    listaPessoas = [];
    ui.renderizarTabela([], {}, 0);
    tratarErro(erro, 'Não foi possível carregar os cadastros de alunos.');
  }
}

async function iniciarEdicao(id) {
  try {
    const pessoa = await pessoasApi.buscar(id);
    ui.iniciarEdicao(pessoa);
    ui.exibirMensagem(`Editando o cadastro do aluno ${pessoa.nome}.`, 'info');
  } catch (erro) {
    tratarErro(erro, 'Não foi possível carregar o cadastro do aluno.');
  }
}

async function alterarStatusMatricula(pessoa, novoStatus) {
  try {
    await pessoasApi.atualizar(pessoa.id, { ...pessoa, status: novoStatus });
    const rotulos = { ativo: 'Ativa', inativo: 'Inativa', bloqueado: 'Bloqueada' };
    ui.exibirMensagem(`Matrícula de ${pessoa.nome} alterada para ${rotulos[novoStatus] ?? novoStatus}.`, 'sucesso');
    await carregarPessoas();
  } catch (erro) {
    tratarErro(erro, 'Não foi possível alterar o status da matrícula.');
    await carregarPessoas();
  }
}

async function salvar(evento) {
  evento.preventDefault();

  if (enviando) {
    return;
  }

  const dados = ui.obterDadosFormulario();
  const erros = validarPessoa(dados);

  if (Object.keys(erros).length > 0) {
    ui.mostrarErros(erros);
    ui.exibirMensagem('Revise os campos destacados antes de enviar.', 'erro');
    return;
  }

  ui.limparErros();
  const id = ui.obterIdEmEdicao();

  enviando = true;
  ui.definirEnvioEmAndamento(true);

  try {
    if (id === null) {
      await pessoasApi.criar(dados);
      ui.exibirMensagem('Aluno cadastrado com sucesso.', 'sucesso');
    } else {
      await pessoasApi.atualizar(id, dados);
      ui.exibirMensagem('Cadastro do aluno atualizado com sucesso.', 'sucesso');
    }

    ui.limparFormulario();
    await carregarPessoas();
  } catch (erro) {
    tratarErro(erro, 'Não foi possível salvar o cadastro do aluno.');
  } finally {
    enviando = false;
    ui.definirEnvioEmAndamento(false);
  }
}

async function excluirPessoa(pessoa) {
  const confirmado = window.confirm(`Excluir o cadastro do aluno "${pessoa.nome}"?`);

  if (!confirmado) {
    return;
  }

  try {
    await pessoasApi.remover(pessoa.id);

    if (ui.obterIdEmEdicao() === pessoa.id) {
      ui.limparFormulario();
    }

    ui.exibirMensagem('Cadastro do aluno excluído com sucesso.', 'sucesso');
    await carregarPessoas();
  } catch (erro) {
    tratarErro(erro, 'Não foi possível excluir o cadastro do aluno.');
  }
}

function configurarFiltrosEModal() {
  document.querySelector('#busca-pessoa')?.addEventListener('input', aplicarFiltros);
  document.querySelector('#filtro-status')?.addEventListener('change', aplicarFiltros);

  const modal = document.querySelector('#modal-detalhes');
  document.querySelector('#fechar-modal')?.addEventListener('click', () => modal?.close());
  modal?.addEventListener('click', (evento) => {
    if (evento.target === modal) modal.close();
  });
}

function iniciar() {
  configurarTema();
  configurarToastFlutuante();
  ui.aoSubmeter(salvar);
  ui.aoCancelarEdicao(() => {
    ui.limparFormulario();
    ui.exibirMensagem('Edição cancelada.', 'info');
  });
  ui.configurarEventosDeFormulario();
  configurarFiltrosEModal();
  configurarAutenticacao(() => {
    carregarPessoas();
  });
}

iniciar();
