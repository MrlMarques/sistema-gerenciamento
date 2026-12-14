# Sistema de Gerenciamento — MRL Marques

Sistema completo de **clientes, pedidos e estoque** para pequenos negócios, em formato de aplicativo (PWA) instalável no celular e no computador, com banco de dados em **Google Sheets** via **Apps Script** — sem mensalidade de plataforma.

> Desenvolvido por **Murilo Marques (MRL Marques)** · WhatsApp [(12) 99142-1077](https://wa.me/5512991421077)

## Funcionalidades

### Painel
- Faturamento do mês, pedidos do mês, pedidos pendentes e total de clientes
- **Relatório de vendas** por período (Hoje, Últimos 7 dias, Este mês, Mês anterior), considerando os pedidos **entregues**: faturamento, nº de pedidos, ticket médio, produtos mais vendidos (top 5) e vendas por forma de pagamento, com gráficos de barras
- Últimos pedidos e alerta de produtos em estoque baixo
- **Exportação**: CSV das vendas do período selecionado, CSV de clientes (separador `;`, valores em formato brasileiro, abre no Excel/Sheets) e impressão do resumo do período

### Clientes
- Cadastro, edição, exclusão e busca por nome ou telefone
- Histórico de pedidos e total comprado por cliente
- Botão direto para o WhatsApp do cliente

### Pedidos
- Novo pedido com vários itens (busca do produto pelo nome), forma de pagamento, **desconto e frete** com total recalculado ao vivo (subtotal − desconto + frete)
- Status: Pendente → Em andamento → Entregue (ou Cancelado/Reabrir)
- **Baixa automática no estoque ao entregar** e devolução ao reabrir/cancelar um pedido entregue
- Filtro por status
- **Comprovante imprimível** em cada pedido (cliente, descrição dos itens, desconto, frete, total, pagamento, status e data), em formato limpo para A4 ou impressora térmica

### Estoque
- Cadastro de produtos com preço, quantidade e estoque mínimo
- Alerta visual de estoque baixo, botão de **entrada** de mercadoria e botão de **saída manual** (perda, uso interno, ajuste), sem deixar o estoque negativo
- **Histórico de movimentações do estoque**: cada entrada/saída manual (com motivo), baixa por pedido entregue, devolução por reabertura/cancelamento, estoque inicial e ajuste manual ficam registrados com data/hora, quantidade (+/−), estoque resultante e referência, com filtro por produto

### Acesso e demonstração
- Tela de senha validada no Apps Script (a senha fica nas Propriedades do Script, nunca no código)
- **Modo demonstração**: enquanto a URL do Apps Script não é configurada, o sistema abre com dados de exemplo salvos no navegador — ideal para apresentar a possíveis clientes
- PWA instalável, responsivo e com funcionamento offline da interface
- **Visual profissional MRL Marques**: animação de entrada, ícones próprios dourados, tela de senha elaborada, avisos toast de sucesso/erro, botão flutuante "+" de ação rápida, **barra de abas fixa na parte inferior do celular** (estilo aplicativo, com área segura do iPhone) **esqueletos de carregamento** com brilho dourado enquanto os dados são buscados na planilha, **deslizar entre abas** com gesto horizontal no celular e **busca global** no cabeçalho que encontra cliente, pedido e produto de uma vez e leva direto ao registro destacado

## Arquitetura

```mermaid
flowchart LR
  A[PWA no GitHub Pages] -->|senha + ações| B[Apps Script<br/>Aplicativo da Web]
  B --> C[(Google Sheets<br/>Clientes · Produtos<br/>Pedidos · ItensPedido · Movimentacoes)]
  A -->|botão| D[WhatsApp do cliente]
```

- **Front-end**: HTML, CSS e JavaScript puro, hospedado no GitHub Pages
- **Ponte/API**: Google Apps Script (`apps-script/Codigo.gs`)
- **Banco de dados**: planilha Google Sheets **na conta do cliente** — os dados são dele, no Drive dele

## Banco de dados (abas da planilha)

| Aba | Colunas |
| --- | --- |
| `Clientes` | ID, Nome, Telefone, Email, Endereco, Observacoes, CriadoEm |
| `Produtos` | ID, Nome, Preco, Quantidade, EstoqueMinimo |
| `Pedidos` | ID, ClienteId, ClienteNome, Total, Pagamento, Status, CriadoEm, Desconto, Frete |
| `ItensPedido` | ID, PedidoId, ProdutoId, ProdutoNome, Quantidade, PrecoUnitario |
| `Movimentacoes` | ID, Data, ProdutoId, ProdutoNome, Tipo, Quantidade, EstoqueResultante, Referencia |

Os nomes das abas precisam ficar exatamente assim (sem acento), pois o código procura por eles.

## Instalação passo a passo (conta Google do cliente)

1. Na conta Google **do cliente**, crie uma planilha nova no Google Sheets (o título pode ser, por exemplo, `Sistema de Gerenciamento — Banco de Dados`).
2. Abra **Extensões → Apps Script**, apague o código de exemplo e cole todo o conteúdo de `apps-script/Codigo.gs`. Salve.
3. Selecione a função `prepararPlanilha` e clique em **Executar** uma única vez. Autorize o acesso quando o Google pedir. As abas serão criadas e formatadas.
4. Abra **Configurações do projeto (engrenagem) → Propriedades do script → Adicionar propriedade**: nome `SENHA_SISTEMA`, valor = a senha de acesso combinada com o cliente. Salve.
5. Clique em **Implantar → Nova implantação → Aplicativo da Web**:
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
   - Clique em **Implantar** e copie a URL que termina em `/exec`.
6. No arquivo `js/app.js`, cole essa URL na constante `URL_PLANILHA`:
   ```javascript
   const URL_PLANILHA = 'https://script.google.com/macros/s/.../exec';
   ```
7. Publique no GitHub Pages (abaixo) e envie o link ao cliente. Ele entra com a senha e pode instalar como aplicativo: no celular, menu do navegador → **Adicionar à tela inicial**.

> Ao alterar o `Codigo.gs` depois, publique como **nova versão da mesma implantação** (Implantar → Gerenciar implantações → editar → Nova versão), para a URL `/exec` continuar a mesma.

## Publicação no GitHub Pages

1. Crie um repositório público no GitHub (por exemplo, `sistema-gerenciamento`) e envie estes arquivos para a branch `main`.
2. No repositório, abra **Settings → Pages**.
3. Em **Build and deployment**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`, e salve.
4. Em poucos minutos o sistema fica no ar em `https://SEU-USUARIO.github.io/sistema-gerenciamento/`.
5. Merges/commits na `main` atualizam o site automaticamente. Ao mudar o JavaScript, aumente o `?v=` do `app.js` no `index.html` e o `CACHE_NAME` no `sw.js` para forçar a atualização nos aparelhos.

## Segurança

- A senha de acesso vive apenas na propriedade `SENHA_SISTEMA` do Apps Script — nunca no código do site nem do script, mesmo com o repositório público.
- Todas as leituras e gravações passam pela validação da senha no Apps Script.
- Os dados ficam na conta Google do cliente; trocar a senha é só mudar o valor da propriedade.

## Estrutura do projeto

```
index.html              Interface do sistema (abas Painel, Clientes, Pedidos, Estoque)
js/app.js               Lógica do PWA + modo demonstração + URL_PLANILHA
manifest.json           Configuração do aplicativo instalável
sw.js                   Service worker (cache/offline)
icon.svg                Ícone MRL Marques
apps-script/Codigo.gs   API e banco de dados na planilha
README.md               Esta vitrine
```

---

**Murilo Marques (MRL Marques)** — sistemas de agendamento, gerenciamento, estacionamento, catálogos online, automações de planilhas com banco de dados integrado, automações n8n e aplicativos PWA.
