// Lista de preços: os produtos adicionados ficam salvos neste navegador (localStorage).
const CHAVE = 'coffee-lovers:produtos';

const lista = document.getElementById('precos');
const form = document.getElementById('form-produto');
const campoProduto = document.getElementById('produto');
const campoPreco = document.getElementById('preco');
const mensagem = document.getElementById('mensagem');

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function lerProdutos() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE));
    return Array.isArray(dados) ? dados : [];
  } catch {
    return [];
  }
}

function salvarProdutos(produtos) {
  localStorage.setItem(CHAVE, JSON.stringify(produtos));
}

function criarItem(produto, indice) {
  const li = document.createElement('li');

  const nome = document.createElement('span');
  const negrito = document.createElement('strong');
  negrito.textContent = produto.nome; // textContent: não interpreta HTML digitado
  nome.appendChild(negrito);

  const valor = document.createElement('span');
  valor.className = 'valor';
  valor.textContent = moeda.format(produto.preco);

  const remover = document.createElement('button');
  remover.type = 'button';
  remover.className = 'remover';
  remover.textContent = '×';
  remover.setAttribute('aria-label', `Remover ${produto.nome}`);
  remover.addEventListener('click', () => removerProduto(indice));

  li.append(nome, valor, remover);
  return li;
}

function renderizarAdicionados() {
  lista.querySelectorAll('li[data-adicionado]').forEach((li) => li.remove());
  lerProdutos().forEach((produto, indice) => {
    const li = criarItem(produto, indice);
    li.dataset.adicionado = 'true';
    lista.appendChild(li);
  });
}

function mostrarMensagem(texto, ok = false) {
  mensagem.textContent = texto;
  mensagem.classList.toggle('ok', ok);
}

function adicionarProduto() {
  const nome = campoProduto.value.trim();
  const preco = Number(campoPreco.value);

  if (!nome) {
    mostrarMensagem('Digite o nome do produto.');
    campoProduto.focus();
    return;
  }
  if (campoPreco.value === '' || !Number.isFinite(preco) || preco <= 0) {
    mostrarMensagem('Digite um preço maior que zero.');
    campoPreco.focus();
    return;
  }

  const produtos = lerProdutos();
  produtos.push({ nome, preco });
  salvarProdutos(produtos);
  renderizarAdicionados();

  form.reset();
  campoProduto.focus();
  mostrarMensagem(`${nome} adicionado!`, true);
}

function removerProduto(indice) {
  const produtos = lerProdutos();
  produtos.splice(indice, 1);
  salvarProdutos(produtos);
  renderizarAdicionados();
  mostrarMensagem('Produto removido.', true);
}

form.addEventListener('submit', (evento) => {
  evento.preventDefault();
  adicionarProduto();
});

renderizarAdicionados();
