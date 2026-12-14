/**
 * Sistema de Gerenciamento — MRL Marques
 * Banco de dados: Google Sheets (Clientes, Produtos, Pedidos, ItensPedido, Movimentacoes)
 *
 * Instalação (na conta Google do cliente):
 * 1. Crie uma planilha e abra Extensões > Apps Script.
 * 2. Cole este código, salve e rode prepararPlanilha() uma vez.
 * 3. Em Configurações do projeto > Propriedades do script, crie
 *    SENHA_SISTEMA com a senha de acesso (nunca coloque a senha no código).
 * 4. Implante como Aplicativo da Web: executar como "Eu", acesso "Qualquer pessoa".
 * 5. Copie a URL /exec e cole em URL_PLANILHA no js/app.js.
 */

var ABAS = {
  Clientes: ['ID', 'Nome', 'Telefone', 'Email', 'Endereco', 'Observacoes', 'CriadoEm'],
  Produtos: ['ID', 'Nome', 'Preco', 'Quantidade', 'EstoqueMinimo'],
  Pedidos: ['ID', 'ClienteId', 'ClienteNome', 'Total', 'Pagamento', 'Status', 'CriadoEm', 'Desconto', 'Frete'],
  ItensPedido: ['ID', 'PedidoId', 'ProdutoId', 'ProdutoNome', 'Quantidade', 'PrecoUnitario'],
  Movimentacoes: ['ID', 'Data', 'ProdutoId', 'ProdutoNome', 'Tipo', 'Quantidade', 'EstoqueResultante', 'Referencia']
};

function prepararPlanilha() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(ABAS).forEach(function (nome) {
    var aba = ss.getSheetByName(nome) || ss.insertSheet(nome);
    if (aba.getLastRow() === 0) {
      aba.appendRow(ABAS[nome]);
    } else {
      // Planilha antiga: completa o cabeçalho com colunas novas (ex.: Desconto/Frete em Pedidos)
      var atuais = aba.getRange(1, 1, 1, Math.max(aba.getLastColumn(), 1)).getValues()[0];
      ABAS[nome].forEach(function (coluna, i) {
        if (String(atuais[i] || '') !== coluna) aba.getRange(1, i + 1).setValue(coluna);
      });
    }
    var cab = aba.getRange(1, 1, 1, ABAS[nome].length);
    cab.setBackground('#f5a600').setFontColor('#111111').setFontWeight('bold').setHorizontalAlignment('center');
    aba.setFrozenRows(1);
    aba.autoResizeColumns(1, ABAS[nome].length);
  });
  var padrao = ss.getSheetByName('Página1') || ss.getSheetByName('Sheet1');
  if (padrao && ss.getSheets().length > Object.keys(ABAS).length) ss.deleteSheet(padrao);
  return 'Planilha preparada: ' + Object.keys(ABAS).join(', ');
}

function senhaConfere(chave) {
  var senha = PropertiesService.getScriptProperties().getProperty('SENHA_SISTEMA');
  if (!senha) return 'senha_nao_configurada';
  return String(chave || '') === senha ? 'ok' : 'senha_incorreta';
}

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  var params = (e && e.parameter) || {};
  if (params.acao === 'dados') {
    var confere = senhaConfere(params.chave);
    if (confere !== 'ok') return responder({ ok: false, erro: confere });
    return responder({ ok: true, dados: lerTudo() });
  }
  return responder({ ok: true, servico: 'sistema-gerenciamento-mrl' });
}

function doPost(e) {
  var corpo;
  try { corpo = JSON.parse(e.postData.contents); } catch (err) { return responder({ ok: false, erro: 'json_invalido' }); }
  var confere = senhaConfere(corpo.chave);
  if (confere !== 'ok') return responder({ ok: false, erro: confere });

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    switch (corpo.acao) {
      case 'salvarCliente': salvarRegistro('Clientes', clienteParaLinha(corpo.cliente)); break;
      case 'excluirCliente': excluirRegistro('Clientes', corpo.id); break;
      case 'salvarProduto': salvarProdutoComMovimentacao(corpo.produto, corpo.movimentacao); break;
      case 'excluirProduto': excluirRegistro('Produtos', corpo.id); break;
      case 'criarPedido': criarPedido(corpo.pedido, corpo.itens || []); break;
      case 'atualizarStatusPedido': atualizarStatusPedido(corpo.id, corpo.status); break;
      default: return responder({ ok: false, erro: 'acao_desconhecida' });
    }
    return responder({ ok: true, dados: lerTudo() });
  } catch (err) {
    return responder({ ok: false, erro: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

// ---------- Leitura ----------
function lerAba(nome) {
  var aba = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nome);
  if (!aba || aba.getLastRow() < 2) return [];
  var valores = aba.getRange(2, 1, aba.getLastRow() - 1, ABAS[nome].length).getValues();
  return valores.filter(function (linha) { return linha[0] !== ''; });
}
function lerTudo() {
  return {
    clientes: lerAba('Clientes').map(function (l) {
      return { id: String(l[0]), nome: l[1], telefone: l[2], email: l[3], endereco: l[4], observacoes: l[5], criadoEm: dataIso(l[6]) };
    }),
    produtos: lerAba('Produtos').map(function (l) {
      return { id: String(l[0]), nome: l[1], preco: Number(l[2] || 0), quantidade: Number(l[3] || 0), estoqueMinimo: Number(l[4] || 0) };
    }),
    pedidos: lerAba('Pedidos').map(function (l) {
      return { id: String(l[0]), clienteId: String(l[1]), clienteNome: l[2], total: Number(l[3] || 0), pagamento: l[4], status: l[5], criadoEm: dataIso(l[6]), desconto: Number(l[7] || 0), frete: Number(l[8] || 0) };
    }),
    itens: lerAba('ItensPedido').map(function (l) {
      return { id: String(l[0]), pedidoId: String(l[1]), produtoId: String(l[2]), produtoNome: l[3], quantidade: Number(l[4] || 0), precoUnitario: Number(l[5] || 0) };
    }),
    // Aba ausente (planilha antiga, antes de rodar prepararPlanilha) retorna vazio, sem quebrar a tela
    movimentacoes: lerAba('Movimentacoes').map(function (l) {
      return { id: String(l[0]), data: dataIso(l[1]), produtoId: String(l[2]), produtoNome: l[3], tipo: l[4], quantidade: Number(l[5] || 0), estoqueResultante: Number(l[6] || 0), referencia: l[7] || '' };
    })
  };
}
function dataIso(valor) {
  if (valor instanceof Date) return valor.toISOString();
  return String(valor || new Date().toISOString());
}

// ---------- Escrita ----------
function clienteParaLinha(c) {
  return [c.id, c.nome || '', c.telefone || '', c.email || '', c.endereco || '', c.observacoes || '', c.criadoEm || new Date().toISOString()];
}
function produtoParaLinha(p) {
  return [p.id, p.nome || '', Number(p.preco || 0), Number(p.quantidade || 0), Number(p.estoqueMinimo || 0)];
}
function salvarRegistro(nomeAba, linha) {
  var aba = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nomeAba);
  var ids = aba.getLastRow() > 1 ? aba.getRange(2, 1, aba.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]); }) : [];
  var indice = ids.indexOf(String(linha[0]));
  if (indice >= 0) {
    // preserva a data de criação original dos clientes
    if (nomeAba === 'Clientes') linha[6] = aba.getRange(indice + 2, 7).getValue() || linha[6];
    aba.getRange(indice + 2, 1, 1, linha.length).setValues([linha]);
  } else {
    aba.appendRow(linha);
  }
}
function excluirRegistro(nomeAba, id) {
  var aba = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nomeAba);
  if (aba.getLastRow() < 2) return;
  var ids = aba.getRange(2, 1, aba.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]); });
  var indice = ids.indexOf(String(id));
  if (indice >= 0) aba.deleteRow(indice + 2);
}

// ---------- Histórico de movimentações do estoque ----------
function registrarMovimentacao(produtoId, produtoNome, tipo, quantidade, estoqueResultante, referencia) {
  var aba = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Movimentacoes');
  if (!aba) return; // planilha antiga: rode prepararPlanilha() para criar a aba
  aba.appendRow([Utilities.getUuid(), new Date().toISOString(), produtoId, produtoNome || '', tipo,
    Number(quantidade || 0), Number(estoqueResultante || 0), referencia || '']);
}
function salvarProdutoComMovimentacao(produto, movimentacao) {
  var existentes = lerAba('Produtos').filter(function (l) { return String(l[0]) === String(produto.id); });
  var quantidadeAntes = existentes.length ? Number(existentes[0][3] || 0) : null;
  salvarRegistro('Produtos', produtoParaLinha(produto));
  var quantidadeDepois = Number(produto.quantidade || 0);
  if (quantidadeAntes === null) {
    if (quantidadeDepois > 0) registrarMovimentacao(produto.id, produto.nome, 'Estoque inicial', quantidadeDepois, quantidadeDepois, 'Cadastro do produto');
    return;
  }
  var delta = quantidadeDepois - quantidadeAntes;
  if (delta === 0) return;
  var tipo = movimentacao && movimentacao.tipo ? movimentacao.tipo : 'Ajuste manual';
  var referencia = movimentacao && movimentacao.referencia ? movimentacao.referencia : (movimentacao ? '' : 'Edição do produto');
  registrarMovimentacao(produto.id, produto.nome, tipo, delta, quantidadeDepois, referencia);
}

function criarPedido(pedido, itens) {
  if (!pedido || !pedido.clienteId || !itens.length) throw new Error('pedido_incompleto');
  var subtotal = itens.reduce(function (s, i) { return s + Number(i.quantidade) * Number(i.precoUnitario); }, 0);
  var desconto = Math.max(0, Number(pedido.desconto || 0));
  var frete = Math.max(0, Number(pedido.frete || 0));
  var total = Math.max(0, subtotal - desconto + frete);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.getSheetByName('Pedidos').appendRow([
    pedido.id, pedido.clienteId, pedido.clienteNome || '', total,
    pedido.pagamento || 'Pix', pedido.status || 'Pendente', new Date().toISOString(),
    desconto, frete
  ]);
  var abaItens = ss.getSheetByName('ItensPedido');
  itens.forEach(function (i) {
    abaItens.appendRow([Utilities.getUuid(), pedido.id, i.produtoId, i.produtoNome || '', Number(i.quantidade), Number(i.precoUnitario)]);
  });
  if (pedido.status === 'Entregue') ajustarEstoque(pedido.id, -1, 'Baixa por pedido', 'Pedido de ' + (pedido.clienteNome || ''));
}

function atualizarStatusPedido(id, novoStatus) {
  var permitidos = ['Pendente', 'Em andamento', 'Entregue', 'Cancelado'];
  if (permitidos.indexOf(novoStatus) < 0) throw new Error('status_invalido');
  var aba = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Pedidos');
  var linhas = lerAba('Pedidos');
  for (var i = 0; i < linhas.length; i++) {
    if (String(linhas[i][0]) === String(id)) {
      var statusAtual = linhas[i][5];
      if (novoStatus === 'Entregue' && statusAtual !== 'Entregue') ajustarEstoque(id, -1, 'Baixa por pedido', 'Pedido de ' + (linhas[i][2] || ''));
      if (statusAtual === 'Entregue' && novoStatus !== 'Entregue') ajustarEstoque(id, +1, 'Devolução (reabertura/cancelamento)', 'Pedido de ' + (linhas[i][2] || '') + ' — ' + novoStatus);
      aba.getRange(i + 2, 6).setValue(novoStatus);
      return;
    }
  }
  throw new Error('pedido_nao_encontrado');
}

function ajustarEstoque(pedidoId, sinal, tipo, referencia) {
  var itens = lerAba('ItensPedido').filter(function (l) { return String(l[1]) === String(pedidoId); });
  var aba = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Produtos');
  var produtos = lerAba('Produtos');
  itens.forEach(function (item) {
    for (var i = 0; i < produtos.length; i++) {
      if (String(produtos[i][0]) === String(item[2])) {
        var antes = Number(produtos[i][3] || 0);
        var novaQtd = Math.max(0, antes + sinal * Number(item[4] || 0));
        aba.getRange(i + 2, 4).setValue(novaQtd);
        produtos[i][3] = novaQtd;
        if (novaQtd !== antes) registrarMovimentacao(String(item[2]), produtos[i][1], tipo || (sinal < 0 ? 'Baixa por pedido' : 'Devolução (reabertura/cancelamento)'), novaQtd - antes, novaQtd, referencia || '');
      }
    }
  });
}
