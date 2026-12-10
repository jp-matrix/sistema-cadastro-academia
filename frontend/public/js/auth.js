const CHAVE_SESSAO = 'crud_alunos_sessao';

const ADMIN_PADRAO = {
  nome: 'Administrador',
  usuario: 'administrador',
  senha: '1234',
};

export function obterSessaoAtual() {
  try {
    return JSON.parse(
      sessionStorage.getItem(CHAVE_SESSAO) || localStorage.getItem(CHAVE_SESSAO) || 'null'
    );
  } catch {
    return null;
  }
}

function iniciarSessao(admin, lembrar = true) {
  const sessao = { nome: admin.nome, usuario: admin.usuario };
  const dados = JSON.stringify(sessao);

  sessionStorage.setItem(CHAVE_SESSAO, dados);
  if (lembrar) {
    localStorage.setItem(CHAVE_SESSAO, dados);
  } else {
    localStorage.removeItem(CHAVE_SESSAO);
  }

  return sessao;
}

export function encerrarSessao() {
  sessionStorage.removeItem(CHAVE_SESSAO);
  localStorage.removeItem(CHAVE_SESSAO);
}

export function configurarAutenticacao(aoAutenticar) {
  const telaLogin = document.querySelector('#tela-login');
  const sistemaPrincipal = document.querySelector('#sistema-principal');
  const formLogin = document.querySelector('#form-login');
  const feedback = document.querySelector('#login-feedback');

  function mostrarFeedback(texto, tipo = 'erro') {
    if (!feedback) return;
    feedback.textContent = texto;
    feedback.className = `mensagem mensagem--${tipo}`;
    feedback.hidden = false;
  }

  function limparFeedback() {
    if (!feedback) return;
    feedback.textContent = '';
    feedback.hidden = true;
  }

  function entrarNoSistema(sessao) {
    telaLogin.hidden = true;
    sistemaPrincipal.hidden = false;
    const nomeEl = document.querySelector('#usuario-logado-nome');
    if (nomeEl) {
      nomeEl.textContent = sessao.nome || sessao.usuario;
    }
    aoAutenticar();
  }

  formLogin?.addEventListener('submit', (e) => {
    e.preventDefault();
    limparFeedback();

    const usuarioDigitado = document.querySelector('#login-usuario').value.trim().toLowerCase();
    const senhaDigitada = document.querySelector('#login-senha').value;
    const lembrar = document.querySelector('#lembrar-acesso')?.checked ?? true;

    const credenciaisValidas =
      usuarioDigitado === ADMIN_PADRAO.usuario && senhaDigitada === ADMIN_PADRAO.senha;

    if (!credenciaisValidas) {
      mostrarFeedback('Usuário ou senha inválidos.', 'erro');
      return;
    }

    formLogin.reset();
    const sessao = iniciarSessao(ADMIN_PADRAO, lembrar);
    entrarNoSistema(sessao);
  });

  document.querySelector('#botao-sair')?.addEventListener('click', () => {
    encerrarSessao();
    limparFeedback();
    sistemaPrincipal.hidden = true;
    telaLogin.hidden = false;
  });

  const sessaoAtiva = obterSessaoAtual();
  if (sessaoAtiva) {
    entrarNoSistema(sessaoAtiva);
  }
}
