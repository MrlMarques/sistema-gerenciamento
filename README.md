<div align="center">

# 🖤💛 Sistema de Gerenciamento — MRL Marques

### Clientes · Pedidos · Estoque, em um aplicativo instalável no celular e no computador

[![Sistema ao vivo](https://img.shields.io/badge/▶_Sistema_ao_vivo-mrlmarques.github.io-f5a600?style=for-the-badge)](https://mrlmarques.github.io/sistema-gerenciamento/)
[![Demonstração](https://img.shields.io/badge/👀_Ver_demonstração-sem_senha-111111?style=for-the-badge)](https://mrlmarques.github.io/sistema-gerenciamento/)
[![WhatsApp](https://img.shields.io/badge/WhatsApp-(12)_99142--1077-25D366?style=for-the-badge)](https://wa.me/5512991421077)

| | |
|---|---|
| 🌐 **Sistema ao vivo** | [mrlmarques.github.io/sistema-gerenciamento](https://mrlmarques.github.io/sistema-gerenciamento/) |
| 👀 **Demonstração pública** | Abra o link acima e toque em **“Ver demonstração”** — sem senha, com dados fictícios |
| 💬 **Contato** | [WhatsApp (12) 99142-1077](https://wa.me/5512991421077) |

</div>

---

## Visão geral

Sistema completo de gestão para pequenos comércios: cadastre **clientes**, registre **pedidos** com desconto e frete, controle o **estoque** com baixa automática na entrega e acompanhe as **vendas** em relatório por período — tudo em uma interface preta e dourada, responsiva, com cara de aplicativo nativo no celular (barra de abas inferior, deslizar entre abas, botão flutuante) e tabelas completas no computador.

Os dados ficam em uma **planilha Google do próprio negócio**, ligada ao sistema por uma ponte em Google Apps Script. O dono enxerga e confere tudo abrindo a planilha, sem depender de painel fechado de terceiros.

**Como funciona, em 3 passos:**

1. 📱 O usuário acessa pelo link e instala como aplicativo (PWA), sem loja de apps.
2. 🔐 Entra com a senha do sistema e trabalha normalmente: clientes, pedidos e estoque.
3. 📊 Cada ação grava na planilha Google do negócio, em tempo real.

---

## 👀 Modo demonstração pública

Na tela de acesso, o botão **“Ver demonstração”** abre o sistema completo **sem senha**, com dados fictícios de um pequeno comércio (clientes, produtos, pedidos em todos os status, movimentações e relatório com valores).

- Todas as funcionalidades funcionam na demonstração: cadastrar, criar pedido com busca de produto/desconto/frete, entregar com baixa de estoque, relatório, exportação, impressão, busca global e navegação por gestos.
- Os dados da demonstração vivem **somente no navegador de quem visita** — nunca chamam a ponte do Apps Script e **nunca tocam na planilha real**.
- Um selo “Modo demonstração” fica visível no topo, com atalho para o WhatsApp comercial.
- O acesso real continua protegido pela senha, como sempre.

É a vitrine viva do sistema: o cliente em potencial experimenta antes de contratar.

---

## Funcionalidades

### 📊 Painel e relatório de vendas
- Indicadores do mês: faturamento, pedidos (com pendentes), clientes e produtos em estoque baixo.
- Relatório de vendas por período — **Hoje / Últimos 7 dias / Este mês / Mês anterior**: faturamento de pedidos entregues, quantidade de pedidos e ticket médio com **comparativo percentual vs. período anterior equivalente**, **gráfico de vendas por dia** (por hora em Hoje), produtos mais vendidos (top 5) e vendas por forma de pagamento, com gráficos de barras douradas.
- Exportação em **CSV** (vendas do período e clientes, prontos para Excel/Google Sheets) e **impressão do resumo completo** do período — indicadores com comparativo, vendas dia a dia (por hora em Hoje) com barras e melhor dia, produtos mais vendidos, formas de pagamento com participação e data/hora de emissão, em via limpa para A4.
- Últimos pedidos e alerta de estoque baixo logo na abertura.

### 👥 Clientes
- Cadastro completo: nome, telefone/WhatsApp com **máscara automática** `(DD) 9XXXX-XXXX`, e-mail, endereço e observações.
- Busca por nome ou telefone, botão direto de **WhatsApp**, **histórico de pedidos** com total comprado, editar e excluir.

### 🛒 Pedidos
- Novo pedido com **busca de produto pelo nome** (sugestões com preço e estoque, sem diferenciar acentos), múltiplos itens, forma de pagamento e status inicial.
- **Desconto e frete** com resumo ao vivo: Subtotal − Desconto + Frete = Total.
- Fluxo de status **Pendente → Em andamento → Entregue / Cancelado**, com reabertura.
- **Baixa automática de estoque** ao entregar e devolução ao reabrir/cancelar.
- **Comprovante imprimível** por pedido: cabeçalho MRL Marques, dados do cliente, descrição dos itens, desconto, frete, total, pagamento e data — em largura para folha A4 e impressora térmica.
- Filtro por status.

### 📦 Estoque e movimentações
- Produtos com preço, quantidade e estoque mínimo, com **alerta visual de estoque baixo**.
- **Entrada** e **saída manual** (com motivo: perda, uso interno, ajuste), sem deixar o estoque ficar negativo.
- **Histórico de movimentações**: cada entrada, saída, baixa por pedido, devolução, estoque inicial e ajuste manual registrado com data/hora, quantidade +/−, estoque resultante e referência — com filtro por produto.

### ✨ Experiência e responsividade
- **Animação de entrada** e tela de acesso na identidade MRL Marques (preto e dourado).
- **Ícones próprios** em SVG dourado nas abas, botões e indicadores.
- No celular: **barra de abas fixa inferior** estilo aplicativo, **deslizar entre abas**, **botão flutuante “+”**, registros em cartões empilhados sem corte lateral e campos sem zoom automático no iPhone.
- **Busca global** no cabeçalho: encontra cliente, pedido ou produto de uma vez e destaca o registro.
- **Esqueletos de carregamento** com brilho dourado enquanto os dados vêm da planilha.
- **Avisos na tela (toasts)** ao salvar, excluir e atualizar — sem alertas do navegador.
- Instalável como **PWA** no celular e no computador, com ícone próprio.

---

## Arquitetura e integração

```mermaid
flowchart LR
    U[📱 Usuário<br/>celular ou computador] --> PWA[🌐 PWA no GitHub Pages<br/>HTML · CSS · JavaScript]
    PWA -->|senha + dados em JSON| GAS[⚙️ Google Apps Script<br/>ponte / API]
    GAS --> SHEETS[(📊 Google Sheets<br/>banco de dados do negócio)]
    PWA -.->|modo demonstração<br/>só no navegador| DEMO[👀 Dados fictícios<br/>localStorage]
    PWA -->|botão WhatsApp| WA[💬 WhatsApp do cliente]
```

- **Front-end (PWA):** páginas e lógica hospedadas no GitHub Pages, publicadas a cada atualização do repositório. O mesmo link serve celular e computador.
- **Ponte (Apps Script):** recebe as requisições do PWA, confere a senha, lê e grava na planilha com trava de concorrência (`LockService`) para não corromper registros em acessos simultâneos.
- **Banco de dados (Google Sheets):** planilha na conta Google do negócio, com abas organizadas e formatadas. Fácil de auditar, exportar e fazer backup.
- **Demonstração:** roda inteiramente no navegador do visitante, isolada dos dados reais.

### Ações da ponte (Apps Script)

| Ação | Tipo | Descrição |
|---|---|---|
| `?acao=dados&chave=…` | GET | Devolve clientes, produtos, pedidos, itens e movimentações (exige senha) |
| `salvarCliente` / `excluirCliente` | POST | Cria, atualiza ou exclui cliente |
| `salvarProduto` / `excluirProduto` | POST | Cria, atualiza ou exclui produto, registrando a movimentação de estoque |
| `criarPedido` | POST | Grava pedido e itens; calcula o total com desconto e frete; baixa o estoque se já nascer entregue |
| `atualizarStatusPedido` | POST | Muda o status e ajusta o estoque (baixa na entrega, devolução na reabertura/cancelamento) |

---

## Banco de dados (Google Sheets)

A função `prepararPlanilha()` cria e formata todas as abas automaticamente — inclusive completando cabeçalhos novos em planilhas antigas, sem apagar dados.

| Aba | Colunas | Para que serve |
|---|---|---|
| **Clientes** | ID, Nome, Telefone, Email, Endereco, Observacoes, CriadoEm | Cadastro de clientes |
| **Produtos** | ID, Nome, Preco, Quantidade, EstoqueMinimo | Catálogo e estoque atual |
| **Pedidos** | ID, ClienteId, ClienteNome, Total, Pagamento, Status, CriadoEm, Desconto, Frete | Pedidos e seus valores |
| **ItensPedido** | ID, PedidoId, ProdutoId, ProdutoNome, Quantidade, PrecoUnitario | Itens de cada pedido |
| **Movimentacoes** | ID, Data, ProdutoId, ProdutoNome, Tipo, Quantidade, EstoqueResultante, Referencia | Histórico completo do estoque |

Status de pedido: `Pendente`, `Em andamento`, `Entregue` e `Cancelado`.

---

## Segurança

- 🔐 A senha de acesso fica **somente nas Propriedades do Script** do Apps Script (`SENHA_SISTEMA`) — nunca no código do site nem neste repositório público.
- 👀 O modo demonstração **não tem acesso à planilha**: não conhece a senha, não chama a ponte e usa apenas dados fictícios no navegador do visitante.
- 🏠 Os dados pertencem ao negócio: a planilha e o Apps Script são instalados **na conta Google do cliente**.
- 🔁 Trocar a senha é só alterar a propriedade do script — vale na hora, sem republicar o site.

---

## Tecnologias

- **HTML, CSS e JavaScript** puros no front-end (sem framework), com ícones SVG próprios.
- **PWA**: `manifest.json` + service worker com estratégia *network-first* (atualizações chegam sozinhas; cache só como reserva offline).
- **Google Apps Script** como ponte/API e **Google Sheets** como banco de dados.
- **GitHub Pages** para publicação do aplicativo.

---

## Estrutura do repositório

```text
sistema-gerenciamento/
├── index.html            # Telas, estilos, ícones e diálogos
├── js/
│   └── app.js            # Lógica completa (abas, relatório, pedidos, estoque, demonstração)
├── manifest.json         # Manifesto do PWA instalável
├── sw.js                 # Service worker (cache e atualizações)
├── icon.svg              # Ícone do aplicativo
├── apps-script/
│   └── Codigo.gs         # Ponte com a planilha (colar no Apps Script do cliente)
└── README.md             # Esta vitrine
```

---

## Instalação na conta Google do cliente

1. Crie uma planilha na conta Google do negócio (sugestão: “Banco de Dados de Gerenciamento”) e abra **Extensões → Apps Script**.
2. Cole o conteúdo de `apps-script/Codigo.gs`, salve e execute **`prepararPlanilha()`** uma vez — ela cria e formata as abas Clientes, Produtos, Pedidos, ItensPedido e Movimentacoes.
3. Em **Configurações do projeto → Propriedades do script**, crie a propriedade **`SENHA_SISTEMA`** com a senha de acesso (nunca coloque a senha no código).
4. **Implantar → Nova implantação → Aplicativo da Web**: executar como “Eu”, acesso “Qualquer pessoa”. Copie a URL `/exec`.
5. Cole a URL em `URL_PLANILHA` no `js/app.js` e publique. Pronto: o link do sistema passa a usar a planilha do cliente, protegido pela senha.
6. Atualizações futuras do `Codigo.gs`: cole o código novo, salve, rode `prepararPlanilha()` se houver aba/coluna nova e publique como **nova versão da implantação existente** (a URL `/exec` continua a mesma).

Para instalar no celular: abra o link no navegador → menu/compartilhar → **“Adicionar à tela de início”**.

---

<div align="center">

### Quer um sistema assim para o seu negócio?

**[💬 Chamar no WhatsApp — (12) 99142-1077](https://wa.me/5512991421077)**

Desenvolvido por **Murilo Marques (MRL Marques)**
Sistemas sob medida · Automações · Aplicativos PWA

</div>
