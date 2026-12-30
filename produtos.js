// CRUD de produtos da cafeteria (somente front-end).
// Os dados ficam salvos no navegador (localStorage); não há servidor.

const CHAVE = 'coffee-lovers:produtos:v2';
const CATEGORIAS = ['Cafés quentes', 'Cafés gelados', 'Bebidas', 'Salgados', 'Doces'];
const PRECO_MAXIMO_CENTAVOS = 999999; // R$ 9.999,99

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

// ---------- Dados ----------

function exemplos() {
  const agora = Date.now();
  const itens = [
    ['Expresso', 'Cafés quentes', 500, 'Café curto e encorpado.', true],
    ['Cappuccino', 'Cafés quentes', 700, 'Expresso com leite vaporizado e espuma.', true],
    ['Mocha', 'Cafés quentes', 800, 'Expresso com chocolate e leite.', true],
    ['Café gelado', 'Cafés gelados', 900, 'Expresso com gelo e um toque de baunilha.', true],
    ['Pão de queijo', 'Salgados', 600, 'Porção com 3 unidades.', true],
    ['Brownie', 'Doces', 1000, 'Brownie de chocolate meio amargo.', false],
  ];
  return itens.map(([nome, categoria, centavos, descricao, disponivel], i) => ({
    id: novoId(),
    nome,
    categoria,
    centavos,
    descricao,
    disponivel,
    criadoEm: agora + i,
  }));
}

function novoId() {
  return globalThis.crypto?.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function produtoValido(p) {
  return p && typeof p.id === 'string' && typeof p.nome === 'string'
    && CATEGORIAS.includes(p.categoria)
    && Number.isInteger(p.centavos) && p.centavos > 0;
}

function carregar() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE));
    if (Array.isArray(dados)) return dados.filter(produtoValido);
  } catch { /* cai nos exemplos */ }
  const iniciais = exemplos();
  salvar(iniciais);
  return iniciais;
}

function salvar(lista) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(lista));
    return true;
  } catch {
    return false;
  }
}

let produtos = carregar();

function persistir() {
  if (!salvar(produtos)) {
    mostrarMensagem('Não foi possível salvar no navegador. Os dados valem só até fechar a página.', true);
  }
}

// ---------- Elementos ----------

const $ = (id) => document.getElementById(id);
const corpo = $('corpo');
const tabela = $('tabela');
const vazio = $('vazio');
const mensagem = $('mensagem');
const busca = $('busca');
const filtroCategoria = $('filtro-categoria');
const ordenar = $('ordenar');
const btnNovo = $('btn-novo');

const dlgProduto = $('dlg-produto');
const formProduto = $('form-produto');
const campos = {
  id: $('produto-id'),
  nome: $('nome'),
  categoria: $('categoria'),
  preco: $('preco'),
  descricao: $('descricao'),
  disponivel: $('disponivel'),
};

// ---------- Utilidades ----------

function normalizar(texto) {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

let timerMensagem;
function mostrarMensagem(texto, erro = false) {
  mensagem.textContent = texto;
  mensagem.classList.toggle('erro-msg', erro);
  clearTimeout(timerMensagem);
  if (texto) timerMensagem = setTimeout(() => { mensagem.textContent = ''; }, 5000);
}

function elemento(tag, props = {}, ...filhos) {
  const el = document.createElement(tag);
  Object.assign(el, props);
  el.append(...filhos);
  return el;
}

// ---------- Listagem (Read) ----------

function produtosVisiveis() {
  const termo = normalizar(busca.value);
  const categoria = filtroCategoria.value;

  const lista = produtos.filter((p) => {
    if (categoria && p.categoria !== categoria) return false;
    if (!termo) return true;
    return normalizar(`${p.nome} ${p.descricao || ''}`).includes(termo);
  });

  const criterios = {
    nome: (a, b) => a.nome.localeCompare(b.nome, 'pt-BR'),
    menor: (a, b) => a.centavos - b.centavos,
    maior: (a, b) => b.centavos - a.centavos,
    recentes: (a, b) => b.criadoEm - a.criadoEm,
  };
  return lista.sort(criterios[ordenar.value] || criterios.nome);
}

function criarLinha(p) {
  const nome = elemento('td', { className: 'col-nome' });
  nome.dataset.label = 'Produto';
  nome.append(elemento('strong', { textContent: p.nome }));
  if (p.descricao) nome.append(elemento('small', { textContent: p.descricao }));

  const categoria = elemento('td', { textContent: p.categoria });
  categoria.dataset.label = 'Categoria';

  const preco = elemento('td', { className: 'num', textContent: moeda.format(p.centavos / 100) });
  preco.dataset.label = 'Preço';

  const alternar = elemento('button', {
    type: 'button',
    className: `status ${p.disponivel ? 'on' : 'off'}`,
    textContent: p.disponivel ? 'Disponível' : 'Indisponível',
    title: 'Clique para alterar',
  });
  alternar.setAttribute('aria-pressed', String(p.disponivel));
  alternar.setAttribute('aria-label', `${p.nome}: ${p.disponivel ? 'disponível' : 'indisponível'}. Alterar disponibilidade`);
  alternar.addEventListener('click', () => alternarDisponibilidade(p.id));
  const status = elemento('td', {}, alternar);
  status.dataset.label = 'Status';

  const editar = elemento('button', { type: 'button', className: 'secundario', textContent: 'Editar' });
  editar.setAttribute('aria-label', `Editar ${p.nome}`);
  editar.addEventListener('click', () => abrirFormulario(p.id));
  const excluir = elemento('button', { type: 'button', className: 'perigo-suave', textContent: 'Excluir' });
  excluir.setAttribute('aria-label', `Excluir ${p.nome}`);
  excluir.addEventListener('click', () => pedirExclusao(p.id));
  const acoes = elemento('td', {}, elemento('div', { className: 'acoes' }, editar, excluir));

  return elemento('tr', {}, nome, categoria, preco, status, acoes);
}

function renderizar() {
  const visiveis = produtosVisiveis();
  corpo.replaceChildren(...visiveis.map(criarLinha));

  const disponiveis = produtos.filter((p) => p.disponivel).length;
  $('total').textContent = produtos.length;
  $('disponiveis').textContent = disponiveis;
  $('indisponiveis').textContent = produtos.length - disponiveis;

  const semResultado = visiveis.length === 0;
  tabela.hidden = semResultado;
  vazio.hidden = !semResultado;
  if (semResultado) {
    vazio.textContent = produtos.length === 0
      ? 'Nenhum produto cadastrado ainda. Clique em "Novo produto" para começar.'
      : 'Nenhum produto encontrado com esses filtros.';
  }
}

// ---------- Criar e editar (Create / Update) ----------

function limparErros() {
  document.querySelectorAll('#form-produto .erro').forEach((el) => { el.textContent = ''; });
  Object.values(campos).forEach((c) => c.removeAttribute?.('aria-invalid'));
}

function erroNoCampo(campo, texto) {
  $(`erro-${campo}`).textContent = texto;
  campos[campo].setAttribute('aria-invalid', 'true');
}

function abrirFormulario(id = null) {
  limparErros();
  const produto = id ? produtos.find((p) => p.id === id) : null;

  $('dlg-titulo').textContent = produto ? 'Editar produto' : 'Novo produto';
  campos.id.value = produto ? produto.id : '';
  campos.nome.value = produto ? produto.nome : '';
  campos.categoria.value = produto ? produto.categoria : CATEGORIAS[0];
  campos.preco.value = produto ? (produto.centavos / 100).toFixed(2) : '';
  campos.descricao.value = produto ? produto.descricao || '' : '';
  campos.disponivel.checked = produto ? produto.disponivel : true;

  dlgProduto.showModal();
  campos.nome.focus();
}

function lerFormulario() {
  limparErros();
  const id = campos.id.value;
  const nome = campos.nome.value.trim().replace(/\s+/g, ' ');
  const descricao = campos.descricao.value.trim();
  const textoPreco = campos.preco.value.trim().replace(',', '.');
  let valido = true;

  if (nome.length < 2) {
    erroNoCampo('nome', 'Digite o nome do produto (mínimo 2 letras).');
    valido = false;
  } else if (produtos.some((p) => p.id !== id && normalizar(p.nome) === normalizar(nome))) {
    erroNoCampo('nome', 'Já existe um produto com esse nome.');
    valido = false;
  }

  if (!CATEGORIAS.includes(campos.categoria.value)) {
    erroNoCampo('categoria', 'Escolha uma categoria.');
    valido = false;
  }

  let centavos = 0;
  if (!/^\d+(\.\d{1,2})?$/.test(textoPreco)) {
    erroNoCampo('preco', 'Digite um preço válido, com até 2 casas decimais.');
    valido = false;
  } else {
    centavos = Math.round(Number(textoPreco) * 100);
    if (centavos <= 0) {
      erroNoCampo('preco', 'O preço precisa ser maior que zero.');
      valido = false;
    } else if (centavos > PRECO_MAXIMO_CENTAVOS) {
      erroNoCampo('preco', 'O preço máximo é R$ 9.999,99.');
      valido = false;
    }
  }

  if (descricao.length > 120) {
    erroNoCampo('descricao', 'A descrição pode ter no máximo 120 caracteres.');
    valido = false;
  }

  if (!valido) {
    const primeiro = dlgProduto.querySelector('[aria-invalid="true"]');
    primeiro?.focus();
    return null;
  }
  return { id, nome, categoria: campos.categoria.value, centavos, descricao, disponivel: campos.disponivel.checked };
}

function salvarFormulario(evento) {
  evento.preventDefault();
  const dados = lerFormulario();
  if (!dados) return;

  if (dados.id) {
    produtos = produtos.map((p) => (p.id === dados.id ? { ...p, ...dados } : p));
    mostrarMensagem(`"${dados.nome}" atualizado.`);
  } else {
    produtos.push({ ...dados, id: novoId(), criadoEm: Date.now() });
    mostrarMensagem(`"${dados.nome}" adicionado.`);
  }
  persistir();
  dlgProduto.close();
  renderizar();
}

function alternarDisponibilidade(id) {
  const p = produtos.find((x) => x.id === id);
  if (!p) return;
  p.disponivel = !p.disponivel;
  persistir();
  renderizar();
  mostrarMensagem(`"${p.nome}" agora está ${p.disponivel ? 'disponível' : 'indisponível'}.`);
}

// ---------- Excluir (Delete) e confirmações ----------

const dlgConfirma = $('dlg-confirma');
let aoConfirmar = null;

function confirmar({ titulo, texto, botao }, acao) {
  $('confirma-titulo').textContent = titulo;
  $('confirma-texto').textContent = texto;
  $('confirma-sim').textContent = botao;
  aoConfirmar = acao;
  dlgConfirma.showModal();
  $('confirma-nao').focus();
}

function pedirExclusao(id) {
  const p = produtos.find((x) => x.id === id);
  if (!p) return;
  confirmar(
    { titulo: 'Excluir produto?', texto: `"${p.nome}" será removido do cardápio. Esta ação não pode ser desfeita.`, botao: 'Excluir' },
    () => {
      produtos = produtos.filter((x) => x.id !== id);
      persistir();
      renderizar();
      mostrarMensagem(`"${p.nome}" excluído.`);
      btnNovo.focus();
    },
  );
}

function pedirRestauracao() {
  confirmar(
    { titulo: 'Restaurar dados de exemplo?', texto: 'Todos os produtos atuais serão substituídos pelos produtos de exemplo.', botao: 'Restaurar' },
    () => {
      produtos = exemplos();
      persistir();
      renderizar();
      mostrarMensagem('Dados de exemplo restaurados.');
    },
  );
}

$('confirma-sim').addEventListener('click', () => {
  const acao = aoConfirmar;
  aoConfirmar = null;
  dlgConfirma.close();
  acao?.();
});
$('confirma-nao').addEventListener('click', () => { aoConfirmar = null; dlgConfirma.close(); });

// Clicar fora da caixa (no fundo escuro) fecha o diálogo.
for (const dlg of [dlgProduto, dlgConfirma]) {
  dlg.addEventListener('mousedown', (e) => { if (e.target === dlg) dlg.close(); });
}

// ---------- Inicialização ----------

filtroCategoria.append(elemento('option', { value: '', textContent: 'Todas as categorias' }));
for (const c of CATEGORIAS) {
  filtroCategoria.append(elemento('option', { value: c, textContent: c }));
  campos.categoria.append(elemento('option', { value: c, textContent: c }));
}

busca.addEventListener('input', renderizar);
filtroCategoria.addEventListener('change', renderizar);
ordenar.addEventListener('change', renderizar);
btnNovo.addEventListener('click', () => abrirFormulario());
$('btn-cancelar').addEventListener('click', () => dlgProduto.close());
$('btn-restaurar').addEventListener('click', pedirRestauracao);
formProduto.addEventListener('submit', salvarFormulario);

renderizar();
