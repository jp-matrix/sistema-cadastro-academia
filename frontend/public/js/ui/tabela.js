import { formatarCpf } from '../cpf.js';
import { obterSessaoAtual } from '../auth.js';

const TOTAL_COLUNAS = 4;

const ROTULOS_STATUS = {
  ativo: 'Ativo',
  inativo: 'Inativo',
  bloqueado: 'Bloqueado',
};

const ROTULOS_ESCOLARIDADE = {
  Fundamental: 'Ensino Fundamental',
  Medio: 'Ensino Médio',
  Superior: 'Ensino Superior',
  'Pos-graduacao': 'Pós-graduação / Mestrado / Doutorado',
};

const ROTULOS_ESTADO_CIVIL = {
  'Solteiro(a)': 'Solteiro(a)',
  'Casado(a)': 'Casado(a)',
  'Divorciado(a)': 'Divorciado(a)',
  'Viuvo(a)': 'Viúvo(a)',
  'Uniao Estavel': 'União Estável',
};

const ROTULOS_COMO_CONHECEU = {
  Indicacao: 'Indicação',
  'Redes Sociais': 'Redes Sociais',
  'Pesquisa Google': 'Pesquisa na Internet',
  Outro: 'Outro',
};

function elemento(seletor) {
  return document.querySelector(seletor);
}

export function exibirCarregando() {
  const corpoTabela = elemento('#corpo-tabela');
  corpoTabela.replaceChildren();

  const linha = document.createElement('tr');
  const celula = document.createElement('td');
  celula.colSpan = TOTAL_COLUNAS;
  celula.className = 'tabela-carregando';
  celula.textContent = 'Carregando alunos...';
  linha.append(celula);
  corpoTabela.append(linha);

  elemento('#estado-vazio').hidden = true;
  elemento('#contador').textContent = '';
}

export function renderizarTabela(pessoas, acoes, totalGeral = pessoas.length) {
  const corpoTabela = elemento('#corpo-tabela');
  corpoTabela.replaceChildren();

  pessoas.forEach((pessoa) => {
    corpoTabela.append(criarLinha(pessoa, acoes));
  });

  const totalTopo = elemento('#total-cadastros');
  if (totalTopo) {
    totalTopo.textContent = String(totalGeral);
  }

  elemento('#estado-vazio').hidden = pessoas.length > 0;
  elemento('#contador').textContent = pessoas.length === 1
    ? '1 aluno exibido.'
    : `${pessoas.length} alunos exibidos.`;
}

function criarLinha(pessoa, acoes) {
  const linha = document.createElement('tr');
  linha.append(
    criarCelulaNomeComStatus(pessoa),
    criarCelula(formatarCpf(pessoa.cpf), 'celula-nowrap'),
    criarCelula(pessoa.nome_genitora || 'Não informado'),
    criarCelulaAcoes(pessoa, acoes),
  );

  return linha;
}

function criarCelula(texto, classe = '') {
  const celula = document.createElement('td');
  if (classe) celula.className = classe;
  celula.textContent = texto;
  return celula;
}

function criarCelulaNomeComStatus(pessoa) {
  const celula = document.createElement('td');
  const container = document.createElement('div');
  container.className = 'nome-com-status';

  const nomeSpan = document.createElement('span');
  nomeSpan.textContent = pessoa.nome;

  const status = pessoa.status || 'ativo';
  const pill = document.createElement('span');
  pill.className = `status-pill status-pill--${status}`;
  pill.textContent = ROTULOS_STATUS[status] ?? 'Ativo';

  container.append(nomeSpan, pill);
  celula.append(container);
  return celula;
}

function criarCelulaAcoes(pessoa, { aoVisualizar, aoEditar, aoRemover, aoAlterarStatus }) {
  const celula = document.createElement('td');
  const grupo = document.createElement('div');
  grupo.className = 'grupo-acoes';

  if (obterSessaoAtual() && aoAlterarStatus) {
    const seletorStatus = document.createElement('select');
    seletorStatus.className = `select-status-admin select-status-admin--${pessoa.status || 'ativo'}`;
    seletorStatus.setAttribute('aria-label', `Alterar status da matrícula de ${pessoa.nome}`);

    Object.entries(ROTULOS_STATUS).forEach(([valor, rotulo]) => {
      const opcao = document.createElement('option');
      opcao.value = valor;
      opcao.textContent = rotulo;
      opcao.selected = (pessoa.status || 'ativo') === valor;
      seletorStatus.append(opcao);
    });

    seletorStatus.addEventListener('change', (evento) => {
      aoAlterarStatus(pessoa, evento.target.value);
    });

    grupo.append(seletorStatus);
  }

  if (aoVisualizar) {
    const botaoVer = document.createElement('button');
    botaoVer.type = 'button';
    botaoVer.className = 'botao-acao';
    botaoVer.textContent = 'Ficha';
    botaoVer.setAttribute('aria-label', `Ver ficha de ${pessoa.nome}`);
    botaoVer.addEventListener('click', () => aoVisualizar(pessoa));
    grupo.append(botaoVer);
  }

  const botaoEditar = document.createElement('button');
  botaoEditar.type = 'button';
  botaoEditar.className = 'botao-acao';
  botaoEditar.textContent = 'Editar';
  botaoEditar.setAttribute('aria-label', `Editar ${pessoa.nome}`);
  botaoEditar.addEventListener('click', () => aoEditar(pessoa.id));

  const botaoRemover = document.createElement('button');
  botaoRemover.type = 'button';
  botaoRemover.className = 'botao-acao botao-acao--perigo';
  botaoRemover.textContent = 'Excluir';
  botaoRemover.setAttribute('aria-label', `Excluir ${pessoa.nome}`);
  botaoRemover.addEventListener('click', () => aoRemover(pessoa));

  grupo.append(botaoEditar, botaoRemover);
  celula.append(grupo);

  return celula;
}

function criarSecaoFicha(tituloSecao, itens, observacao = null) {
  const secao = document.createElement('section');
  secao.className = 'ficha-secao';

  const titulo = document.createElement('h4');
  titulo.className = 'ficha-secao-titulo';
  titulo.textContent = tituloSecao;
  secao.append(titulo);

  const grade = document.createElement('div');
  grade.className = 'ficha-grade';

  itens.forEach(([rotulo, valor, larguraTotal = false]) => {
    const item = document.createElement('div');
    item.className = larguraTotal ? 'ficha-item ficha-item--largo' : 'ficha-item';

    const label = document.createElement('span');
    label.className = 'ficha-rotulo';
    label.textContent = rotulo;

    const conteudo = document.createElement('strong');
    const vazio = !valor;
    conteudo.className = vazio ? 'ficha-valor ficha-valor--vazio' : 'ficha-valor';
    conteudo.textContent = valor || 'Não informado';

    item.append(label, conteudo);
    grade.append(item);
  });

  secao.append(grade);

  if (observacao !== null) {
    const boxObs = document.createElement('div');
    boxObs.className = 'ficha-observacao';

    const labelObs = document.createElement('span');
    labelObs.className = 'ficha-rotulo';
    labelObs.textContent = 'Observações ou necessidades específicas';

    const textoObs = document.createElement('p');
    textoObs.className = observacao ? 'ficha-obs-texto' : 'ficha-obs-texto ficha-valor--vazio';
    textoObs.textContent = observacao || 'Nenhuma observação registrada.';

    boxObs.append(labelObs, textoObs);
    secao.append(boxObs);
  }

  return secao;
}

export function abrirModalDetalhes(pessoa) {
  const modal = elemento('#modal-detalhes');
  const titulo = elemento('#modal-titulo');
  const corpo = elemento('#modal-corpo');
  if (!modal || !corpo) return;

  const status = pessoa.status || 'ativo';
  const statusTexto = ROTULOS_STATUS[status] ?? 'Ativo';

  titulo.replaceChildren();
  const wrapperTitulo = document.createElement('div');
  wrapperTitulo.className = 'ficha-cabecalho-titulo';

  const nomeEl = document.createElement('span');
  nomeEl.textContent = pessoa.nome;

  const pillStatus = document.createElement('span');
  pillStatus.className = `status-pill status-pill--${status}`;
  pillStatus.textContent = `Matrícula ${statusTexto}`;

  wrapperTitulo.append(nomeEl, pillStatus);
  titulo.append(wrapperTitulo);

  corpo.replaceChildren();

  const dadosPessoais = [
    ['Nome completo', pessoa.nome],
    ['CPF', formatarCpf(pessoa.cpf)],
    ['Nome da Mãe', pessoa.nome_genitora],
    ['Data de nascimento', pessoa.data_nascimento],
  ];

  const contatoEndereco = [
    ['E-mail', pessoa.email],
    ['Telefone / WhatsApp', pessoa.telefone],
    ['CEP', pessoa.cep],
    ['Cidade / UF', pessoa.cidade_uf],
    ['Endereço completo', pessoa.endereco, true],
  ];

  const questionario = [
    ['Escolaridade', ROTULOS_ESCOLARIDADE[pessoa.escolaridade] || pessoa.escolaridade],
    ['Estado civil', ROTULOS_ESTADO_CIVIL[pessoa.estado_civil] || pessoa.estado_civil],
    ['Profissão / Ocupação', pessoa.profissao],
    ['Como conheceu a academia', ROTULOS_COMO_CONHECEU[pessoa.como_conheceu] || pessoa.como_conheceu],
  ];

  corpo.append(
    criarSecaoFicha('1. Dados Pessoais', dadosPessoais),
    criarSecaoFicha('2. Contato e Endereço', contatoEndereco),
    criarSecaoFicha('3. Questionário Complementar', questionario, pessoa.observacoes || ''),
  );

  modal.showModal();
}
