# ☕ Coffee Lovers

Sistema para cafeterias, **somente front-end**: uma página inicial para o público e um painel de **produtos com CRUD completo** (criar, listar, editar e excluir). Sem servidor nem banco de dados: os dados ficam salvos no próprio navegador.

![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

## ✨ Funcionalidades

**Página inicial**
- Apresentação da cafeteria, "Sobre nós", mapa com o endereço e botão flutuante de WhatsApp

**Painel de produtos (CRUD)**
- ➕ **Criar** produto: nome, categoria, preço, descrição e se está disponível
- 📋 **Listar** com contadores (total, disponíveis, indisponíveis)
- 🔎 **Buscar** por nome ou descrição (ignora acentos e maiúsculas), **filtrar** por categoria e **ordenar** por nome, preço ou mais recentes
- ✏️ **Editar** qualquer campo
- 🔁 **Alternar** disponível / indisponível com um clique
- 🗑️ **Excluir** com confirmação
- ♻️ **Restaurar dados de exemplo**
- ✅ Validações: nome obrigatório e sem repetição, preço maior que zero (até R$ 9.999,99, 2 casas decimais), descrição de até 120 caracteres
- 💾 Dados salvos no navegador (`localStorage`), então continuam lá ao recarregar
- 📱 Responsivo: no celular, cada produto vira um cartão
- ♿ Acessível: formulários com rótulos, diálogos nativos (`<dialog>`) com foco e `Esc`, leitura de avisos por leitor de tela

> Os dados ficam só neste navegador e neste computador. Limpar os dados do site apaga os produtos.

## 🗂️ Estrutura

```
├── index.html      página inicial
├── produtos.html   painel de produtos (CRUD)
├── base.css        estilos compartilhados (menu, botões, rodapé, cores)
├── home.css        estilos da página inicial
├── produtos.css    estilos do painel
└── produtos.js     lógica do CRUD, validação e armazenamento
```

Feito só com HTML, CSS e JavaScript puro, sem bibliotecas nem etapa de build.

## ▶️ Como ver

🌐 **Online:** [liipez.github.io/Caffe-lovers](https://liipez.github.io/Caffe-lovers/)

Ou baixe o projeto e abra o `index.html` no navegador:

```bash
git clone https://github.com/Liipez/Caffe-lovers.git
```

```bash
cd Caffe-lovers
```

Depois é só abrir o `index.html` com dois cliques.

## 🔧 Para personalizar

Estes dados são de exemplo e ficam no `index.html`. Troque pelos reais:

- número do WhatsApp (`wa.me/...`)
- endereço e mapa
- links do Instagram e e-mail

As categorias ficam no começo do `produtos.js` (`CATEGORIAS`).

## 🛣️ Próximos passos

- [ ] Back-end e banco de dados para os dados valerem em qualquer aparelho
- [ ] Pedidos e comandas
- [ ] Login para o painel

## 👨‍💻 Autor

**Luiz Felipe** · [GitHub](https://github.com/Liipez) · [LinkedIn](https://www.linkedin.com/in/luiz-felipe-rodrigues-gusmao)
