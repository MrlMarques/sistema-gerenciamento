// Sistema de Gerenciamento — MRL Marques
// Cole aqui a URL /exec do Apps Script para ligar na planilha real.
// Vazia = modo demonstração com dados de exemplo salvos no navegador.
const URL_PLANILHA = 'https://script.google.com/macros/s/AKfycbwxQG1kRJy7E0MC1mt0siSodxaDaC1XYyH3m1VN5XixxSDLOZFKevlIprVytPUCcfENdQ/exec';

const MODO_DEMO = !URL_PLANILHA;
// Demonstração pública: entra sem senha, só com dados fictícios no navegador.
// Nunca chama o Apps Script nem toca na planilha real.
let modoDemonstracao = false;
const emDemo = () => MODO_DEMO || modoDemonstracao;
let senha = sessionStorage.getItem('senhaSistema') || '';
let dados = { clientes: [], produtos: [], pedidos: [], itens: [], movimentacoes: [] };
let periodoRelatorio = 'mes';
let abaAtual = 'painel';

const $ = (id) => document.getElementById(id);
const moeda = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => 'id' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function icone(nome) { return '<svg class="icone" aria-hidden="true"><use href="#i-' + nome + '"></use></svg>'; }
function toast(msg, tipo) {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const t = document.createElement('div');
  t.className = 'toast' + (tipo ? ' ' + tipo : ''); t.textContent = msg;
  t.setAttribute('role', tipo === 'erro' ? 'alert' : 'status');
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3600);
}

// ---------- Dados de demonstração ----------
function dadosDemo() {
  const hoje = new Date(); const dia = (n) => { const d = new Date(hoje); d.setDate(d.getDate() - n); return d.toISOString(); };
  return {
    clientes: [
      { id: 'c1', nome: 'Maria Silva', telefone: '(12) 99111-2233', email: 'maria@email.com', endereco: 'Rua das Flores, 123', observacoes: 'Cliente fiel', criadoEm: dia(40) },
      { id: 'c2', nome: 'João Santos', telefone: '(12) 99222-3344', email: 'joao@email.com', endereco: 'Av. Central, 456', observacoes: '', criadoEm: dia(35) },
      { id: 'c3', nome: 'Ana Oliveira', telefone: '(12) 99333-4455', email: 'ana@email.com', endereco: 'Rua do Comércio, 78', observacoes: 'Prefere Pix', criadoEm: dia(20) },
      { id: 'c4', nome: 'Carlos Pereira', telefone: '(12) 99444-5566', email: '', endereco: '', observacoes: '', criadoEm: dia(10) },
      { id: 'c5', nome: 'Fernanda Costa', telefone: '(12) 99555-6677', email: 'fer@email.com', endereco: 'Rua Nova, 900', observacoes: '', criadoEm: dia(5) },
      { id: 'c6', nome: 'Loja Boa Praça', telefone: '(12) 99666-7788', email: 'contato@boapraca.example.com', endereco: 'Praça Central, 10 — Taubaté/SP', observacoes: 'Compra para revenda', criadoEm: dia(60) }
    ],
    produtos: [
      { id: 'p1', nome: 'Garrafa térmica 1L', preco: 59.9, quantidade: 42, estoqueMinimo: 10 },
      { id: 'p2', nome: 'Fone de ouvido Bluetooth', preco: 129.9, quantidade: 4, estoqueMinimo: 8 },
      { id: 'p3', nome: 'Camiseta básica', preco: 39.9, quantidade: 85, estoqueMinimo: 20 },
      { id: 'p4', nome: 'Mochila escolar', preco: 99.9, quantidade: 18, estoqueMinimo: 5 },
      { id: 'p5', nome: 'Relógio de pulso', preco: 149.9, quantidade: 3, estoqueMinimo: 5 },
      { id: 'p6', nome: 'Óculos de sol', preco: 79.9, quantidade: 27, estoqueMinimo: 10 },
      { id: 'p7', nome: 'Caixa de som portátil', preco: 159.9, quantidade: 14, estoqueMinimo: 5 },
      { id: 'p8', nome: 'Caderno capa dura', preco: 24.9, quantidade: 120, estoqueMinimo: 30 }
    ],
    pedidos: [
      { id: 'ped1', clienteId: 'c1', clienteNome: 'Maria Silva', total: 189.7, desconto: 0, frete: 0, pagamento: 'Pix', status: 'Entregue', criadoEm: dia(0) },
      { id: 'ped2', clienteId: 'c2', clienteNome: 'João Santos', total: 129.9, desconto: 0, frete: 0, pagamento: 'Cartão de crédito', status: 'Em andamento', criadoEm: dia(0) },
      { id: 'ped3', clienteId: 'c3', clienteNome: 'Ana Oliveira', total: 79.8, desconto: 0, frete: 0, pagamento: 'Pix', status: 'Pendente', criadoEm: dia(0) },
      { id: 'ped4', clienteId: 'c5', clienteNome: 'Fernanda Costa', total: 149.9, desconto: 0, frete: 0, pagamento: 'Dinheiro', status: 'Pendente', criadoEm: dia(1) },
      { id: 'ped5', clienteId: 'c4', clienteNome: 'Carlos Pereira', total: 154.8, desconto: 15, frete: 10, pagamento: 'Pix', status: 'Entregue', criadoEm: dia(1) },
      { id: 'ped6', clienteId: 'c1', clienteNome: 'Maria Silva', total: 259.8, desconto: 0, frete: 0, pagamento: 'Cartão de crédito', status: 'Entregue', criadoEm: dia(3) },
      { id: 'ped7', clienteId: 'c6', clienteNome: 'Loja Boa Praça', total: 399, desconto: 20, frete: 0, pagamento: 'Boleto', status: 'Entregue', criadoEm: dia(5) },
      { id: 'ped8', clienteId: 'c3', clienteNome: 'Ana Oliveira', total: 119.8, desconto: 0, frete: 0, pagamento: 'Cartão de débito', status: 'Entregue', criadoEm: dia(9) },
      { id: 'ped9', clienteId: 'c2', clienteNome: 'João Santos', total: 79.9, desconto: 0, frete: 0, pagamento: 'Pix', status: 'Cancelado', criadoEm: dia(12) },
      { id: 'ped10', clienteId: 'c5', clienteNome: 'Fernanda Costa', total: 199.8, desconto: 0, frete: 0, pagamento: 'Pix', status: 'Entregue', criadoEm: dia(35) }
    ],
    itens: [
      { id: 'i1', pedidoId: 'ped1', produtoId: 'p1', produtoNome: 'Garrafa térmica 1L', quantidade: 2, precoUnitario: 59.9 },
      { id: 'i2', pedidoId: 'ped1', produtoId: 'p6', produtoNome: 'Óculos de sol', quantidade: 1, precoUnitario: 69.9 },
      { id: 'i3', pedidoId: 'ped2', produtoId: 'p2', produtoNome: 'Fone de ouvido Bluetooth', quantidade: 1, precoUnitario: 129.9 },
      { id: 'i4', pedidoId: 'ped3', produtoId: 'p3', produtoNome: 'Camiseta básica', quantidade: 2, precoUnitario: 39.9 },
      { id: 'i5', pedidoId: 'ped4', produtoId: 'p5', produtoNome: 'Relógio de pulso', quantidade: 1, precoUnitario: 149.9 },
      { id: 'i6', pedidoId: 'ped5', produtoId: 'p4', produtoNome: 'Mochila escolar', quantidade: 1, precoUnitario: 99.9 },
      { id: 'i7', pedidoId: 'ped5', produtoId: 'p1', produtoNome: 'Garrafa térmica 1L', quantidade: 1, precoUnitario: 59.9 },
      { id: 'i8', pedidoId: 'ped6', produtoId: 'p2', produtoNome: 'Fone de ouvido Bluetooth', quantidade: 2, precoUnitario: 129.9 },
      { id: 'i9', pedidoId: 'ped7', produtoId: 'p3', produtoNome: 'Camiseta básica', quantidade: 10, precoUnitario: 41.9 },
      { id: 'i10', pedidoId: 'ped8', produtoId: 'p1', produtoNome: 'Garrafa térmica 1L', quantidade: 2, precoUnitario: 59.9 },
      { id: 'i11', pedidoId: 'ped9', produtoId: 'p6', produtoNome: 'Óculos de sol', quantidade: 1, precoUnitario: 79.9 },
      { id: 'i12', pedidoId: 'ped10', produtoId: 'p4', produtoNome: 'Mochila escolar', quantidade: 2, precoUnitario: 99.9 }
    ],
    movimentacoes: [
      { id: 'm1', data: dia(6), produtoId: 'p1', produtoNome: 'Garrafa térmica 1L', tipo: 'Entrada manual', quantidade: 20, estoqueResultante: 44, referencia: '' },
      { id: 'm2', data: dia(3), produtoId: 'p2', produtoNome: 'Fone de ouvido Bluetooth', tipo: 'Baixa por pedido', quantidade: -2, estoqueResultante: 6, referencia: 'Pedido de Maria Silva' },
      { id: 'm3', data: dia(2), produtoId: 'p2', produtoNome: 'Fone de ouvido Bluetooth', tipo: 'Saída manual', quantidade: -1, estoqueResultante: 5, referencia: 'perda' },
      { id: 'm4', data: dia(1), produtoId: 'p4', produtoNome: 'Mochila escolar', tipo: 'Baixa por pedido', quantidade: -1, estoqueResultante: 18, referencia: 'Pedido de Carlos Pereira' },
      { id: 'm5', data: dia(0), produtoId: 'p1', produtoNome: 'Garrafa térmica 1L', tipo: 'Baixa por pedido', quantidade: -2, estoqueResultante: 42, referencia: 'Pedido de Maria Silva' },
      { id: 'm6', data: dia(0), produtoId: 'p6', produtoNome: 'Óculos de sol', tipo: 'Baixa por pedido', quantidade: -1, estoqueResultante: 27, referencia: 'Pedido de Maria Silva' }
    ]
  };
}
function salvarDemo() { localStorage.setItem('sistemaGerenciamentoDemoV2', JSON.stringify(dados)); }
function carregarDemo() {
  try { const salvo = JSON.parse(localStorage.getItem('sistemaGerenciamentoDemoV2')); if (salvo && salvo.clientes) { dados = salvo; return; } } catch (e) { /* usa exemplo */ }
  dados = dadosDemo(); salvarDemo();
}

// ---------- Comunicação com Apps Script ----------
async function apiGet() {
  const r = await fetch(URL_PLANILHA + '?acao=dados&chave=' + encodeURIComponent(senha));
  return r.json();
}
async function apiPost(corpo) {
  const r = await fetch(URL_PLANILHA, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ chave: senha }, corpo)) });
  return r.json();
}

// ---------- Esqueletos de carregamento ----------
function skLinhas(larguras) {
  return larguras.map((l) => '<div class="sk sk-linha" style="width:' + l + '%"></div>').join('');
}
function skItens(qtd, comBotoes) {
  let html = '';
  for (let i = 0; i < qtd; i++) {
    html += '<div class="sk-item"><div class="sk sk-linha sk-nome"></div>' + skLinhas([85, 60]) +
      (comBotoes ? '<div class="sk-botoes"><div class="sk sk-botao"></div><div class="sk sk-botao"></div><div class="sk sk-botao"></div></div>' : '') + '</div>';
  }
  return '<div aria-hidden="true">' + html + '</div>';
}
function mostrarEsqueletos() {
  const principal = document.querySelector('main');
  if (principal) principal.setAttribute('aria-busy', 'true');
  // Painel: 4 indicadores, relatório, últimos pedidos e estoque baixo
  $('indicadores').innerHTML = Array.from({ length: 4 }, () =>
    '<div class="card" aria-hidden="true"><div class="sk sk-linha sk-titulo"></div><div class="sk sk-valor"></div></div>').join('');
  $('relatorio-vendas').innerHTML = '<div aria-hidden="true"><div class="grid">' +
    Array.from({ length: 3 }, () => '<div class="card"><div class="sk sk-linha sk-titulo"></div><div class="sk sk-valor"></div></div>').join('') +
    '</div><div class="relatorio-grade" style="margin-top:16px"><div>' + skLinhas([50, 90, 75, 85]) + '</div><div>' + skLinhas([60, 80, 70, 55]) + '</div></div></div>';
  $('ultimos-pedidos').innerHTML = skItens(3, false);
  $('estoque-baixo').innerHTML = skItens(2, false);
  // Listas das demais abas (para a troca de aba durante a busca também mostrar o esqueleto)
  $('lista-clientes').innerHTML = skItens(4, true);
  $('lista-pedidos').innerHTML = skItens(4, true);
  $('lista-produtos').innerHTML = skItens(4, true);
  const lm = $('lista-movimentacoes'); if (lm) lm.innerHTML = skItens(3, false);
}
function esconderEsqueletos() {
  const principal = document.querySelector('main');
  if (principal) principal.removeAttribute('aria-busy');
}

// ---------- Entrada ----------
async function entrar() {
  senha = $('senha').value.trim();
  $('erro-senha').textContent = '';
  if (MODO_DEMO) { modoDemonstracao = true; carregarDemo(); mostrarApp(); return; }
  if (!senha) { $('erro-senha').textContent = 'Digite a senha.'; return; }
  $('btn-entrar').disabled = true; $('btn-entrar').textContent = 'Verificando...';
  // Mostra o sistema com esqueletos enquanto os dados vêm da planilha;
  // se a senha estiver errada ou a conexão falhar, volta para a tela de senha.
  mostrarApp(true);
  try {
    const r = await apiGet();
    if (!r.ok) {
      voltarParaSenha(r.erro === 'senha_nao_configurada' ? 'Senha ainda não configurada no Apps Script (propriedade SENHA_SISTEMA).' : 'Senha incorreta.');
      return;
    }
    dados = r.dados; sessionStorage.setItem('senhaSistema', senha); renderizarTudo();
  } catch (e) { voltarParaSenha('Não foi possível conectar. Confira a URL do Apps Script.'); }
  finally {
    $('btn-entrar').disabled = false;
    $('btn-entrar').innerHTML = icone('cadeado') + ' Entrar no sistema';
  }
}
function entrarDemonstracao() {
  modoDemonstracao = true;
  $('erro-senha').textContent = '';
  carregarDemo();
  mostrarApp();
  toast('Modo demonstração: explore à vontade, os dados são fictícios.');
}
function sair() {
  if (emDemo()) {
    modoDemonstracao = false;
    $('app').classList.add('escondido');
    $('tela-senha').classList.remove('escondido');
    $('senha').value = '';
    return;
  }
  sessionStorage.removeItem('senhaSistema');
  location.reload();
}
function mostrarApp(comEsqueletos) {
  $('tela-senha').classList.add('escondido'); $('app').classList.remove('escondido');
  $('aviso-demo').classList.toggle('escondido', !emDemo());
  if (comEsqueletos) mostrarEsqueletos(); else renderizarTudo();
}
function voltarParaSenha(mensagemErro) {
  renderizarTudo(); // limpa os esqueletos (nunca deixar esqueleto infinito)
  $('app').classList.add('escondido'); $('tela-senha').classList.remove('escondido');
  $('erro-senha').textContent = mensagemErro;
}
async function atualizar() {
  if (emDemo()) { carregarDemo(); renderizarTudo(); toast('Demonstração atualizada.'); return; }
  const botao = $('btn-atualizar');
  botao.disabled = true;
  mostrarEsqueletos();
  try {
    const r = await apiGet();
    if (r.ok) { dados = r.dados; renderizarTudo(); toast('Dados atualizados.'); }
    else { renderizarTudo(); toast('Erro ao atualizar.', 'erro'); }
  } catch (e) {
    renderizarTudo(); // restaura o conteúdo anterior, sem esqueleto infinito
    toast('Erro de conexão ao atualizar.', 'erro');
  } finally { botao.disabled = false; }
}

// ---------- Renderização ----------
function badgeStatus(s) {
  const cls = s === 'Entregue' ? 'b-entregue' : s === 'Cancelado' ? 'b-cancelado' : s === 'Em andamento' ? 'b-andamento' : 'b-pendente';
  return '<span class="badge ' + cls + '">' + esc(s) + '</span>';
}
function renderizarTudo() { if (!dados.movimentacoes) dados.movimentacoes = []; esconderEsqueletos(); renderPainel(); renderClientes(); renderPedidos(); renderProdutos(); renderMovimentacoes(); }

function renderPainel() {
  const agora = new Date();
  const doMes = dados.pedidos.filter((p) => { const d = new Date(p.criadoEm); return d.getMonth() === agora.getMonth() && d.getFullYear() === agora.getFullYear() && p.status !== 'Cancelado'; });
  const faturamento = doMes.reduce((s, p) => s + Number(p.total || 0), 0);
  const pendentes = dados.pedidos.filter((p) => p.status === 'Pendente').length;
  const baixo = dados.produtos.filter((p) => Number(p.quantidade) <= Number(p.estoqueMinimo));
  $('indicadores').innerHTML =
    '<div class="card"><h3>' + icone('relatorio') + 'Faturamento do mês</h3><div class="valor">' + moeda(faturamento) + '</div></div>' +
    '<div class="card"><h3>' + icone('pedidos') + 'Pedidos no mês</h3><div class="valor">' + doMes.length + ' <small>(' + pendentes + ' pendentes)</small></div></div>' +
    '<div class="card"><h3>' + icone('clientes') + 'Clientes</h3><div class="valor">' + dados.clientes.length + '</div></div>' +
    '<div class="card' + (baixo.length ? ' alerta' : '') + '"><h3>Produtos em estoque baixo</h3><div class="valor">' + baixo.length + '</div></div>';
  const ultimos = [...dados.pedidos].sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm)).slice(0, 5);
  $('ultimos-pedidos').innerHTML = ultimos.length ? tabelaPedidos(ultimos, false) : '<p class="sub">Nenhum pedido ainda.</p>';
  renderRelatorio();
  $('estoque-baixo').innerHTML = baixo.length
    ? '<table><tr><th>Produto</th><th>Quantidade</th><th>Mínimo</th></tr>' + baixo.map((p) => '<tr><td data-label="Produto"><strong>' + esc(p.nome) + '</strong></td><td data-label="Quantidade"><span class="badge b-baixo">' + p.quantidade + ' un.</span></td><td data-label="Mínimo">' + p.estoqueMinimo + ' un.</td></tr>').join('') + '</table>'
    : '<p class="sub">Nenhum produto abaixo do estoque mínimo. </p>';
}

function limitesPeriodo(periodo) {
  const agora = new Date();
  const inicioDia = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  if (periodo === 'hoje') return { inicio: inicioDia(agora), fim: new Date(inicioDia(agora).getTime() + 864e5) };
  if (periodo === '7dias') return { inicio: new Date(inicioDia(agora).getTime() - 6 * 864e5), fim: new Date(inicioDia(agora).getTime() + 864e5) };
  if (periodo === 'mes-anterior') return { inicio: new Date(agora.getFullYear(), agora.getMonth() - 1, 1), fim: new Date(agora.getFullYear(), agora.getMonth(), 1) };
  return { inicio: new Date(agora.getFullYear(), agora.getMonth(), 1), fim: new Date(agora.getFullYear(), agora.getMonth() + 1, 1) };
}
function barras(itens, formatar) {
  if (!itens.length) return '<p class="sub">Sem vendas no período.</p>';
  const maior = Math.max(...itens.map((i) => i.valor), 0);
  return itens.map((i) => '<div class="barra-linha"><div class="rotulo"><span>' + esc(i.nome) + '</span><strong>' + formatar(i) + '</strong></div>' +
    '<div class="barra"><i style="width:' + (maior ? Math.max(4, Math.round(i.valor / maior * 100)) : 0) + '%"></i></div></div>').join('');
}

function rotuloPeriodo(periodo) {
  return { hoje: 'Hoje', '7dias': 'Últimos 7 dias', mes: 'Este mês', 'mes-anterior': 'Mês anterior' }[periodo] || periodo;
}
function limitesPeriodoAnterior(periodo) {
  const agora = new Date();
  const inicioDia = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  if (periodo === 'hoje') {
    // Mesmo horário decorrido de ontem, para a comparação ser justa ao longo do dia.
    const inicio = new Date(inicioDia(agora).getTime() - 864e5);
    return { inicio, fim: new Date(agora.getTime() - 864e5), rotulo: 'vs. ontem até este horário' };
  }
  if (periodo === '7dias') {
    const inicioAtual = new Date(inicioDia(agora).getTime() - 6 * 864e5);
    return { inicio: new Date(inicioAtual.getTime() - 7 * 864e5), fim: inicioAtual, rotulo: 'vs. 7 dias anteriores' };
  }
  if (periodo === 'mes-anterior') {
    return { inicio: new Date(agora.getFullYear(), agora.getMonth() - 2, 1),
      fim: new Date(agora.getFullYear(), agora.getMonth() - 1, 1), rotulo: 'vs. mês retrasado' };
  }
  // Este mês: mesmos dias já decorridos do mês anterior (limitado ao tamanho dele).
  const ultimoDiaMesAnterior = new Date(agora.getFullYear(), agora.getMonth(), 0).getDate();
  const diaLimite = Math.min(agora.getDate(), ultimoDiaMesAnterior);
  return { inicio: new Date(agora.getFullYear(), agora.getMonth() - 1, 1),
    fim: new Date(agora.getFullYear(), agora.getMonth() - 1, diaLimite + 1),
    rotulo: 'vs. mesmos dias do mês anterior' };
}
function metricasEntregues(inicio, fim) {
  const entregues = dados.pedidos.filter((p) => {
    const d = new Date(p.criadoEm);
    return p.status === 'Entregue' && d >= inicio && d < fim;
  });
  const faturamento = entregues.reduce((s, p) => s + Number(p.total || 0), 0);
  return { entregues, faturamento, ticket: entregues.length ? faturamento / entregues.length : 0 };
}
function variacaoPercentual(atual, anterior) {
  if (!anterior) return null;
  return (atual - anterior) / anterior * 100;
}
function formatarVariacao(atual, anterior) {
  const variacao = variacaoPercentual(atual, anterior);
  if (variacao === null) return atual ? 'sem base de comparação' : 'sem vendas nos dois períodos';
  const texto = Math.abs(variacao).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  if (Math.abs(variacao) < 0.05) return '0%';
  return (variacao > 0 ? '▲ +' : '▼ −') + texto + '%';
}
function variacaoHtml(atual, anterior, rotulo) {
  const variacao = variacaoPercentual(atual, anterior);
  const classe = variacao === null || Math.abs(variacao) < 0.05 ? 'neutra' : (variacao > 0 ? 'alta' : 'queda');
  return '<div class="variacao ' + classe + '">' + formatarVariacao(atual, anterior) +
    ' <span>' + esc(rotulo) + '</span></div>';
}
function vendasPorDia(inicio, fim, entregues) {
  const porHora = periodoRelatorio === 'hoje';
  const colunas = [];
  if (porHora) {
    for (let hora = 0; hora <= new Date().getHours(); hora++) {
      colunas.push({ rotulo: String(hora).padStart(2, '0') + 'h', detalhe: 'Hoje, ' + String(hora).padStart(2, '0') + 'h–' + String(hora + 1).padStart(2, '0') + 'h', valor: 0, pedidos: 0, mostrarRotulo: hora % (new Date().getHours() <= 8 ? 2 : 4) === 0 || hora === new Date().getHours() });
    }
    entregues.forEach((p) => {
      const coluna = colunas[new Date(p.criadoEm).getHours()];
      coluna.valor += Number(p.total || 0); coluna.pedidos++;
    });
  } else {
    const fimGrafico = periodoRelatorio === 'mes' ? new Date(Math.min(fim, new Date().setHours(24, 0, 0, 0))) : fim;
    const totalDias = Math.round((fimGrafico - inicio) / 864e5);
    for (let i = 0; i < totalDias; i++) {
      const dia = new Date(inicio.getTime() + i * 864e5);
      const rotulo = String(dia.getDate()).padStart(2, '0') + '/' + String(dia.getMonth() + 1).padStart(2, '0');
      colunas.push({ rotulo, detalhe: dia.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }),
        valor: 0, pedidos: 0, mostrarRotulo: totalDias <= 7 || i === 0 || i === totalDias - 1 || (dia.getDate() % 5 === 0 && i < totalDias - 3) });
    }
    entregues.forEach((p) => {
      const d = new Date(p.criadoEm);
      const indice = Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - inicio) / 864e5);
      if (colunas[indice]) { colunas[indice].valor += Number(p.total || 0); colunas[indice].pedidos++; }
    });
  }
  return colunas;
}
function graficoVendas(colunas) {
  if (!colunas.some((c) => c.valor > 0)) return '<p class="sub">Sem vendas no período.</p>';
  const maior = Math.max(...colunas.map((c) => c.valor));
  const melhor = colunas.reduce((a, c) => c.valor > a.valor ? c : a, colunas[0]);
  const detalhe = (c) => c.detalhe + ': ' + moeda(c.valor) + ' · ' + c.pedidos + (c.pedidos === 1 ? ' pedido entregue' : ' pedidos entregues');
  return '<div class="grafico-dias" role="group" aria-label="Gráfico de faturamento entregue por ' + (periodoRelatorio === 'hoje' ? 'hora' : 'dia') + '">' +
    colunas.map((c) => '<button type="button" class="grafico-coluna" data-detalhe="' + esc(detalhe(c)) + '" title="' + esc(detalhe(c)) + '" aria-label="' + esc(detalhe(c)) + '">' +
      '<span class="grafico-haste' + (c.valor ? '' : ' zerada') + '" style="height:' + (c.valor ? Math.max(5, Math.round(c.valor / maior * 100)) : 2) + '%"></span>' +
      '<span class="grafico-rotulo">' + (c.mostrarRotulo ? esc(c.rotulo) : '') + '</span></button>').join('') +
    '</div><p class="grafico-detalhe" id="grafico-detalhe">Melhor ' + (periodoRelatorio === 'hoje' ? 'hora' : 'dia') + ': ' + esc(detalhe(melhor)) + '. Toque numa barra para ver o valor.</p>';
}
function dadosRelatorio() {
  const { inicio, fim } = limitesPeriodo(periodoRelatorio);
  const entregues = dados.pedidos.filter((p) => {
    const d = new Date(p.criadoEm);
    return p.status === 'Entregue' && d >= inicio && d < fim;
  }).sort((a, b) => new Date(a.criadoEm) - new Date(b.criadoEm));
  const faturamento = entregues.reduce((s, p) => s + Number(p.total || 0), 0);
  const ids = new Set(entregues.map((p) => p.id));
  const porProduto = {};
  dados.itens.filter((i) => ids.has(i.pedidoId)).forEach((i) => {
    const chave = i.produtoNome || 'Produto';
    porProduto[chave] = porProduto[chave] || { nome: chave, quantidade: 0, valor: 0 };
    porProduto[chave].quantidade += Number(i.quantidade || 0);
    porProduto[chave].valor += Number(i.quantidade || 0) * Number(i.precoUnitario || 0);
  });
  const porPagamento = {};
  entregues.forEach((p) => { const k = p.pagamento || 'Não informado'; porPagamento[k] = (porPagamento[k] || 0) + Number(p.total || 0); });
  const anteriorLimites = limitesPeriodoAnterior(periodoRelatorio);
  const anterior = metricasEntregues(anteriorLimites.inicio, anteriorLimites.fim);
  return { inicio, fim, entregues, faturamento, ticket: entregues.length ? faturamento / entregues.length : 0,
    anterior, rotuloComparativo: anteriorLimites.rotulo, porDia: vendasPorDia(inicio, fim, entregues),
    topProdutos: Object.values(porProduto).sort((a,b)=>b.quantidade-a.quantidade||b.valor-a.valor).slice(0,5),
    pagamentos: Object.entries(porPagamento).map(([nome,valor])=>({nome,valor})).sort((a,b)=>b.valor-a.valor) };
}
function csvCelula(v) {
  const texto = String(v == null ? '' : v);
  return /[";\n]/.test(texto) ? '"' + texto.replace(/"/g, '""') + '"' : texto;
}
function baixarCsv(nomeArquivo, cabecalho, linhas) {
  const conteudo = '\ufeff' + [cabecalho, ...linhas].map((l) => l.map(csvCelula).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob([conteudo], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = nomeArquivo;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const numeroCsv = (v) => Number(v || 0).toFixed(2).replace('.', ',');
function exportarVendas() {
  const rel = dadosRelatorio();
  if (!rel.entregues.length) { toast('Sem vendas entregues no período para exportar.', 'aviso'); return; }
  baixarCsv('vendas-' + periodoRelatorio + '.csv',
    ['Data','Cliente','Telefone','Itens','Subtotal (R$)','Desconto (R$)','Frete (R$)','Total (R$)','Pagamento','Status'],
    rel.entregues.map((p) => {
      const cliente = dados.clientes.find((c) => c.id === p.clienteId) || {};
      const itens = dados.itens.filter((i) => i.pedidoId === p.id);
      const subtotal = itens.reduce((s,i)=>s+Number(i.quantidade||0)*Number(i.precoUnitario||0),0);
      return [new Date(p.criadoEm).toLocaleDateString('pt-BR'), p.clienteNome, cliente.telefone ? formatarTelefone(cliente.telefone) : '',
        itens.map((i)=>i.quantidade+'x '+i.produtoNome).join(' | '), numeroCsv(subtotal), numeroCsv(p.desconto), numeroCsv(p.frete), numeroCsv(p.total), p.pagamento, p.status];
    }));
  toast('CSV das vendas baixado!');
}
function exportarClientes() {
  if (!dados.clientes.length) { toast('Nenhum cliente para exportar.', 'aviso'); return; }
  baixarCsv('clientes.csv', ['Nome','Telefone','E-mail','Endereço','Observações','Pedidos','Total comprado (R$)','Cadastro'],
    dados.clientes.map((c) => {
      const pedidos = dados.pedidos.filter((p)=>p.clienteId===c.id);
      const total = pedidos.filter((p)=>p.status!=='Cancelado').reduce((s,p)=>s+Number(p.total||0),0);
      return [c.nome, c.telefone ? formatarTelefone(c.telefone) : '', c.email || '', c.endereco || '', c.observacoes || '', pedidos.length, numeroCsv(total),
        c.criadoEm ? new Date(c.criadoEm).toLocaleDateString('pt-BR') : ''];
    }));
  toast('CSV de clientes baixado!');
}
function imprimirHtml(html, classe) {
  const area = $('area-impressao');
  area.className = classe || '';
  area.innerHTML = html;
  setTimeout(() => window.print(), 60);
}
function cabecalhoImpressao(titulo, subtitulo) {
  return '<div class="comp-cabecalho"><div class="comp-logo">MRL</div><h1>MRL Marques</h1><p><strong>' + esc(titulo) + '</strong></p>' +
    (subtitulo ? '<p>' + esc(subtitulo) + '</p>' : '') + '<p>WhatsApp (12) 99142-1077</p></div>';
}
function imprimirResumo() {
  const rel = dadosRelatorio();
  const periodo = rotuloPeriodo(periodoRelatorio) + ' · ' + rel.inicio.toLocaleDateString('pt-BR') + ' a ' + new Date(rel.fim.getTime()-864e5).toLocaleDateString('pt-BR');
  const emissao = new Date().toLocaleString('pt-BR');
  const comparativo = (atual, anterior) => formatarVariacao(atual, anterior) + ' ' + rel.rotuloComparativo;
  const metricas = [
    ['Faturamento (pedidos entregues)', moeda(rel.faturamento), comparativo(rel.faturamento, rel.anterior.faturamento)],
    ['Pedidos entregues', String(rel.entregues.length), comparativo(rel.entregues.length, rel.anterior.entregues.length)],
    ['Ticket médio', moeda(rel.ticket), comparativo(rel.ticket, rel.anterior.ticket)]
  ];
  let html = cabecalhoImpressao('Resumo de vendas', periodo) +
    '<h2>Indicadores do período</h2><table><tr><th>Indicador</th><th class="num">Valor</th><th class="num">Comparativo</th></tr>' +
    metricas.map((m) => '<tr><td><strong>' + esc(m[0]) + '</strong></td><td class="num"><strong>' + esc(m[1]) + '</strong></td><td class="num">' + esc(m[2]) + '</td></tr>').join('') +
    '</table>';
  if (!rel.entregues.length) {
    html += '<div class="resumo-vazio"><strong>Sem vendas entregues no período.</strong><br>Não há faturamento, produtos vendidos ou formas de pagamento para detalhar neste recorte.</div>';
  } else {
    const maior = Math.max(...rel.porDia.map((c) => c.valor), 0);
    const melhor = rel.porDia.reduce((a, c) => c.valor > a.valor ? c : a, rel.porDia[0]);
    const unidade = periodoRelatorio === 'hoje' ? 'hora' : 'dia';
    html += '<h2>Vendas por ' + unidade + '</h2>' +
      '<p class="resumo-melhor">Melhor ' + unidade + ': <strong>' + esc(melhor.detalhe) + '</strong> — ' + moeda(melhor.valor) + ' · ' + melhor.pedidos + (melhor.pedidos === 1 ? ' pedido entregue' : ' pedidos entregues') + '.</p>' +
      '<table class="resumo-dias"><tr><th>' + (unidade === 'hora' ? 'Hora' : 'Data') + '</th><th class="resumo-grafico-col">Faturamento</th><th class="num">Pedidos</th><th class="num">Valor</th></tr>' +
      rel.porDia.map((c) => '<tr' + (c === melhor && c.valor > 0 ? ' class="resumo-melhor-linha"' : '') + '><td>' + esc(unidade === 'hora' ? c.rotulo : c.detalhe) + (c === melhor && c.valor > 0 ? ' ★' : '') + '</td>' +
        '<td class="resumo-grafico-col"><span class="resumo-barra-fundo"><span class="resumo-barra" style="width:' + (maior && c.valor ? Math.max(2, Math.round(c.valor / maior * 100)) : 0) + '%"></span></span></td>' +
        '<td class="num">' + c.pedidos + '</td><td class="num">' + moeda(c.valor) + '</td></tr>').join('') +
      '<tr class="resumo-total-linha"><td><strong>Total do período</strong></td><td></td><td class="num"><strong>' + rel.entregues.length + '</strong></td><td class="num"><strong>' + moeda(rel.faturamento) + '</strong></td></tr></table>' +
      '<h2>Produtos mais vendidos (top 5)</h2>' +
      (rel.topProdutos.length ? '<table><tr><th>#</th><th>Produto</th><th class="num">Quantidade</th><th class="num">Valor</th></tr>' +
        rel.topProdutos.map((i, indice) => '<tr><td>' + (indice + 1) + '</td><td>' + esc(i.nome) + '</td><td class="num">' + i.quantidade + ' un.</td><td class="num">' + moeda(i.valor) + '</td></tr>').join('') + '</table>'
        : '<p>Sem itens vendidos no período.</p>') +
      '<h2>Vendas por forma de pagamento</h2>' +
      (rel.pagamentos.length ? '<table><tr><th>Forma de pagamento</th><th class="num">Valor</th><th class="num">Participação</th></tr>' +
        rel.pagamentos.map((i) => '<tr><td>' + esc(i.nome) + '</td><td class="num">' + moeda(i.valor) + '</td><td class="num">' +
          (rel.faturamento ? (i.valor / rel.faturamento * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%' : '—') + '</td></tr>').join('') +
        '<tr class="resumo-total-linha"><td><strong>Total</strong></td><td class="num"><strong>' + moeda(rel.faturamento) + '</strong></td><td class="num"><strong>100%</strong></td></tr></table>'
        : '<p>Sem vendas no período.</p>');
  }
  html += '<div class="comp-rodape">Emitido em ' + esc(emissao) + (emDemo() ? ' · Modo demonstração (dados fictícios)' : '') +
    '<br>Relatório de pedidos entregues · Sistema de Gerenciamento — MRL Marques</div>';
  imprimirHtml(html, 'resumo-impresso');
}
function imprimirComprovante(pedidoId) {
  const p = dados.pedidos.find((x) => x.id === pedidoId);
  if (!p) { toast('Pedido não encontrado para imprimir.', 'erro'); return; }
  const cliente = dados.clientes.find((c) => c.id === p.clienteId) || {};
  const itens = dados.itens.filter((i) => i.pedidoId === p.id);
  const subtotal = itens.reduce((s,i)=>s+Number(i.quantidade||0)*Number(i.precoUnitario||0),0);
  const desconto = Number(p.desconto || 0), frete = Number(p.frete || 0);
  const dataHora = new Date(p.criadoEm).toLocaleString('pt-BR');
  imprimirHtml(cabecalhoImpressao('Comprovante do pedido', 'Pedido ' + String(p.id).slice(-8).toUpperCase() + ' · ' + dataHora) +
    '<h2>Cliente</h2><p><strong>' + esc(p.clienteNome || cliente.nome || '-') + '</strong></p>' +
    (cliente.telefone ? '<p>Telefone: ' + esc(formatarTelefone(cliente.telefone)) + '</p>' : '') +
    (cliente.email ? '<p>E-mail: ' + esc(cliente.email) + '</p>' : '') +
    (cliente.endereco ? '<p>Endereço: ' + esc(cliente.endereco) + '</p>' : '') +
    '<h2>Descrição do pedido</h2><table><tr><th>Produto</th><th class="num">Qtd.</th><th class="num">Unitário</th><th class="num">Subtotal</th></tr>' +
    (itens.length ? itens.map((i)=>'<tr><td>'+esc(i.produtoNome)+'</td><td class="num">'+i.quantidade+'</td><td class="num">'+moeda(i.precoUnitario)+'</td><td class="num">'+moeda(Number(i.quantidade||0)*Number(i.precoUnitario||0))+'</td></tr>').join('')
      : '<tr><td colspan="4">Sem itens registrados.</td></tr>') + '</table>' +
    '<div class="comp-totais">' +
    '<div class="comp-linha"><span>Subtotal</span><span>' + moeda(subtotal) + '</span></div>' +
    (desconto ? '<div class="comp-linha"><span>Desconto</span><span>− ' + moeda(desconto) + '</span></div>' : '') +
    (frete ? '<div class="comp-linha"><span>Frete</span><span>+ ' + moeda(frete) + '</span></div>' : '') +
    '<div class="comp-linha comp-total"><span>Total</span><span>' + moeda(p.total) + '</span></div>' +
    '<div class="comp-linha"><span>Forma de pagamento</span><strong>' + esc(p.pagamento || '-') + '</strong></div>' +
    '<div class="comp-linha"><span>Status</span><strong>' + esc(p.status || '-') + '</strong></div></div>' +
    '<div class="comp-rodape">Obrigado pela preferência!<br>Sistema de Gerenciamento — MRL Marques</div>');
}

function renderRelatorio() {
  document.querySelectorAll('#relatorio-periodos button').forEach((b) => b.classList.toggle('ativa', b.dataset.periodo === periodoRelatorio));
  const rel = dadosRelatorio();
  const topProdutos = rel.topProdutos.map((i) => ({ nome: i.nome, valor: i.quantidade, total: i.valor }));
  $('relatorio-vendas').innerHTML =
    '<div class="grid">' +
    '<div class="card"><h3>Faturamento (entregues)</h3><div class="valor">' + moeda(rel.faturamento) + '</div>' + variacaoHtml(rel.faturamento, rel.anterior.faturamento, rel.rotuloComparativo) + '</div>' +
    '<div class="card"><h3>Pedidos entregues</h3><div class="valor">' + rel.entregues.length + '</div>' + variacaoHtml(rel.entregues.length, rel.anterior.entregues.length, rel.rotuloComparativo) + '</div>' +
    '<div class="card"><h3>Ticket médio</h3><div class="valor">' + moeda(rel.ticket) + '</div>' + variacaoHtml(rel.ticket, rel.anterior.ticket, rel.rotuloComparativo) + '</div>' +
    '</div>' +
    '<div class="grafico-bloco"><h4>' + (periodoRelatorio === 'hoje' ? 'Vendas por hora' : 'Vendas por dia') + '</h4>' + graficoVendas(rel.porDia) + '</div>' +
    '<div class="relatorio-grade" style="margin-top:16px">' +
    '<div><h4>Produtos mais vendidos (top 5)</h4>' + barras(topProdutos, (i) => i.valor + ' un. · ' + moeda(i.total)) + '</div>' +
    '<div><h4>Vendas por forma de pagamento</h4>' + barras(rel.pagamentos, (i) => moeda(i.valor)) + '</div>' +
    '</div>';
  document.querySelectorAll('.grafico-coluna').forEach((botao) => {
    botao.onclick = () => { const detalhe = $('grafico-detalhe'); if (detalhe) detalhe.textContent = botao.dataset.detalhe; };
  });
}

function renderClientes() {
  const busca = ($('busca-cliente').value || '').toLowerCase();
  const lista = dados.clientes.filter((c) => (c.nome + ' ' + (c.telefone || '')).toLowerCase().includes(busca));
  $('lista-clientes').innerHTML = lista.length
    ? '<table><tr><th>Nome</th><th>Telefone</th><th>E-mail</th><th>Pedidos</th><th>Ações</th></tr>' + lista.map((c) => {
        const qtd = dados.pedidos.filter((p) => p.clienteId === c.id).length;
        const tel = String(c.telefone || '').replace(/\D/g, '');
        return '<tr id="registro-cliente-' + esc(c.id) + '"><td data-label="Nome"><strong>' + esc(c.nome) + '</strong></td><td data-label="Telefone">' + esc(c.telefone ? formatarTelefone(c.telefone) : '-') + '</td><td data-label="E-mail">' + esc(c.email || '-') + '</td><td data-label="Pedidos">' + qtd + '</td>' +
          '<td data-label="Ações" class="celula-acoes"><div class="linha acoes">' +
          (tel ? '<a class="btn sec pequeno" target="_blank" rel="noopener" href="https://wa.me/55' + tel + '">' + icone('whatsapp') + 'WhatsApp</a>' : '') +
          '<button class="btn sec pequeno" data-historico="' + c.id + '">' + icone('historico') + 'Histórico</button>' +
          '<button class="btn sec pequeno" data-editar-cliente="' + c.id + '">' + icone('editar') + 'Editar</button>' +
          '<button class="btn perigo pequeno" data-excluir-cliente="' + c.id + '">' + icone('excluir') + 'Excluir</button></div></td></tr>';
      }).join('') + '</table>'
    : '<p class="sub">Nenhum cliente encontrado.</p>';
}

function tabelaPedidos(lista, comAcoes) {
  return '<table><tr><th>Cliente</th><th>Data</th><th>Itens</th><th>Total</th><th>Pagamento</th><th>Status</th>' + (comAcoes ? '<th>Ações</th>' : '') + '</tr>' +
    lista.map((p) => {
      const itens = dados.itens.filter((i) => i.pedidoId === p.id);
      const resumo = itens.map((i) => i.quantidade + '× ' + esc(i.produtoNome)).join(' · ') || '-';
      const data = new Date(p.criadoEm).toLocaleDateString('pt-BR');
      let acoes = '<td data-label="Ações" class="celula-acoes"><div class="linha acoes">' +
          '<button class="btn sec pequeno" data-imprimir="' + p.id + '">' + icone('imprimir') + 'Imprimir</button>';
      if (comAcoes) {
        acoes +=
          (p.status === 'Pendente' ? '<button class="btn sec pequeno" data-status="' + p.id + '|Em andamento">' + icone('iniciar') + 'Iniciar</button>' : '') +
          (p.status !== 'Entregue' && p.status !== 'Cancelado' ? '<button class="btn pequeno" data-status="' + p.id + '|Entregue">' + icone('check') + 'Entregar</button>' : '') +
          (p.status !== 'Cancelado' && p.status !== 'Entregue' ? '<button class="btn perigo pequeno" data-status="' + p.id + '|Cancelado">' + icone('x') + 'Cancelar</button>' : '') +
          (p.status === 'Entregue' || p.status === 'Cancelado' ? '<button class="btn sec pequeno" data-status="' + p.id + '|Pendente">' + icone('atualizar') + 'Reabrir</button>' : '');
      }
      acoes += '</div></td>';
      const detalhe = (Number(p.desconto || 0) > 0 || Number(p.frete || 0) > 0)
        ? '<span class="detalhe-total">' + (Number(p.desconto || 0) > 0 ? 'Desconto − ' + moeda(p.desconto) + ' ' : '') + (Number(p.frete || 0) > 0 ? 'Frete + ' + moeda(p.frete) : '') + '</span>' : '';
      return '<tr id="registro-pedido-' + esc(p.id) + '"><td data-label="Cliente"><strong>' + esc(p.clienteNome) + '</strong></td><td data-label="Data">' + data + '</td><td data-label="Itens">' + resumo + '</td><td data-label="Total"><strong>' + moeda(p.total) + '</strong>' + detalhe + '</td><td data-label="Pagamento">' + esc(p.pagamento) + '</td><td data-label="Status">' + badgeStatus(p.status) + '</td>' + acoes + '</tr>';
    }).join('') + '</table>';
}
function renderPedidos() {
  const filtro = $('filtro-status').value;
  const lista = [...dados.pedidos].sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm)).filter((p) => !filtro || p.status === filtro);
  $('lista-pedidos').innerHTML = lista.length ? tabelaPedidos(lista, true) : '<p class="sub">Nenhum pedido encontrado.</p>';
}

function renderProdutos() {
  const busca = ($('busca-produto').value || '').toLowerCase();
  const lista = dados.produtos.filter((p) => p.nome.toLowerCase().includes(busca));
  $('lista-produtos').innerHTML = lista.length
    ? '<table><tr><th>Produto</th><th>Preço</th><th>Quantidade</th><th>Mínimo</th><th>Ações</th></tr>' + lista.map((p) => {
        const baixo = Number(p.quantidade) <= Number(p.estoqueMinimo);
        return '<tr id="registro-produto-' + esc(p.id) + '"><td data-label="Produto"><strong>' + esc(p.nome) + '</strong></td><td data-label="Preço">' + moeda(p.preco) + '</td>' +
          '<td data-label="Quantidade">' + p.quantidade + ' un.' + (baixo ? ' <span class="badge b-baixo">estoque baixo</span>' : '') + '</td><td data-label="Mínimo">' + p.estoqueMinimo + ' un.</td>' +
          '<td data-label="Ações" class="celula-acoes"><div class="linha acoes"><button class="btn sec pequeno" data-entrada="' + p.id + '">' + icone('entrada') + 'Entrada</button>' +
          '<button class="btn sec pequeno" data-saida="' + p.id + '">' + icone('saida') + 'Saída</button>' +
          '<button class="btn sec pequeno" data-editar-produto="' + p.id + '">' + icone('editar') + 'Editar</button>' +
          '<button class="btn perigo pequeno" data-excluir-produto="' + p.id + '">' + icone('excluir') + 'Excluir</button></div></td></tr>';
      }).join('') + '</table>'
    : '<p class="sub">Nenhum produto encontrado.</p>';
}

function renderMovimentacoes() {
  const alvo = $('lista-movimentacoes');
  if (!alvo) return;
  const filtro = normalizarBusca(($('filtro-movimentacao') || {}).value || '');
  const lista = [...(dados.movimentacoes || [])]
    .sort((a, b) => new Date(b.data) - new Date(a.data))
    .filter((m) => !filtro || normalizarBusca(m.produtoNome).includes(filtro) || normalizarBusca(m.tipo).includes(filtro));
  alvo.innerHTML = lista.length
    ? '<table><tr><th>Produto</th><th>Data/hora</th><th>Tipo</th><th>Quantidade</th><th>Estoque</th><th>Referência</th></tr>' + lista.slice(0, 100).map((m) => {
        const qtd = Number(m.quantidade || 0);
        return '<tr><td data-label="Produto"><strong>' + esc(m.produtoNome) + '</strong></td>' +
          '<td data-label="Data/hora">' + new Date(m.data).toLocaleString('pt-BR') + '</td>' +
          '<td data-label="Tipo">' + esc(m.tipo) + '</td>' +
          '<td data-label="Quantidade"><span class="badge ' + (qtd >= 0 ? 'b-entrada' : 'b-saida') + '">' + (qtd > 0 ? '+' : '') + qtd + ' un.</span></td>' +
          '<td data-label="Estoque">' + Number(m.estoqueResultante || 0) + ' un.</td>' +
          '<td data-label="Referência">' + esc(m.referencia || '-') + '</td></tr>';
      }).join('') + '</table>'
    : '<p class="sub">Nenhuma movimentação registrada ainda. Entradas, saídas e baixas por pedido entregue aparecem aqui.</p>';
}
function registrarMovDemo(produto, tipo, quantidade, referencia) {
  if (!dados.movimentacoes) dados.movimentacoes = [];
  dados.movimentacoes.push({ id: uid(), data: new Date().toISOString(), produtoId: produto.id, produtoNome: produto.nome,
    tipo, quantidade, estoqueResultante: Number(produto.quantidade || 0), referencia: referencia || '' });
}

// ---------- Ações (demo local ou Apps Script) ----------
async function executar(corpo, aplicarDemo, msgOk) {
  if (emDemo()) { aplicarDemo(); salvarDemo(); renderizarTudo(); toast(msgOk); return true; }
  try {
    const r = await apiPost(corpo);
    if (!r.ok) { toast('Erro: ' + (r.erro || 'não foi possível salvar'), 'erro'); return false; }
    dados = r.dados; renderizarTudo(); toast(msgOk); return true;
  } catch (e) { toast('Erro de conexão com a planilha.', 'erro'); return false; }
}

function ajustarEstoqueDemo(pedido, sinal) {
  dados.itens.filter((i) => i.pedidoId === pedido.id).forEach((i) => {
    const prod = dados.produtos.find((p) => p.id === i.produtoId);
    if (!prod) return;
    const antes = Number(prod.quantidade || 0);
    prod.quantidade = Math.max(0, antes + sinal * Number(i.quantidade));
    const delta = prod.quantidade - antes;
    if (delta !== 0) registrarMovDemo(prod, sinal < 0 ? 'Baixa por pedido' : 'Devolução (reabertura/cancelamento)', delta, 'Pedido de ' + (pedido.clienteNome || ''));
  });
}
async function mudarStatus(pedidoId, novoStatus) {
  const pedido = dados.pedidos.find((p) => p.id === pedidoId);
  if (!pedido) return;
  if (!confirm('Mudar o pedido de ' + pedido.clienteNome + ' para "' + novoStatus + '"?')) return;
  await executar({ acao: 'atualizarStatusPedido', id: pedidoId, status: novoStatus }, () => {
    if (novoStatus === 'Entregue' && pedido.status !== 'Entregue') ajustarEstoqueDemo(pedido, -1);
    if (pedido.status === 'Entregue' && novoStatus !== 'Entregue') ajustarEstoqueDemo(pedido, +1);
    pedido.status = novoStatus;
  }, novoStatus === 'Entregue' ? 'Pedido entregue e estoque atualizado!' : 'Status atualizado.');
}

// Máscara de telefone igual à do PWA do salão: (DD) 9XXXX-XXXX
function formatarTelefone(valor) {
  let d = String(valor || '').replace(/\D/g, '');
  if (d.length > 11 && d.startsWith('55')) d = d.slice(2);
  d = d.slice(0, 11);
  if (d.length <= 2) return d ? '(' + d : '';
  if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
  if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
  return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
}

// ---------- Formulários ----------
function abrirCliente(c) {
  $('titulo-cliente').textContent = c ? 'Editar cliente' : 'Novo cliente';
  $('c-id').value = c ? c.id : ''; $('c-nome').value = c ? c.nome : '';
  $('c-telefone').value = c ? formatarTelefone(c.telefone) : ''; $('c-email').value = c ? (c.email || '') : '';
  $('c-endereco').value = c ? (c.endereco || '') : ''; $('c-obs').value = c ? (c.observacoes || '') : '';
  $('dlg-cliente').showModal();
}
async function salvarCliente(ev) {
  ev.preventDefault();
  const cliente = { id: $('c-id').value || uid(), nome: $('c-nome').value.trim(), telefone: formatarTelefone($('c-telefone').value), email: $('c-email').value.trim(), endereco: $('c-endereco').value.trim(), observacoes: $('c-obs').value.trim() };
  if (!cliente.nome) return;
  const ok = await executar({ acao: 'salvarCliente', cliente }, () => {
    const i = dados.clientes.findIndex((c) => c.id === cliente.id);
    if (i >= 0) dados.clientes[i] = Object.assign({}, dados.clientes[i], cliente);
    else dados.clientes.push(Object.assign({ criadoEm: new Date().toISOString() }, cliente));
  }, 'Cliente salvo!');
  if (ok) $('dlg-cliente').close();
}
function abrirProduto(p) {
  $('titulo-produto').textContent = p ? 'Editar produto' : 'Novo produto';
  $('p-id').value = p ? p.id : ''; $('p-nome').value = p ? p.nome : '';
  $('p-preco').value = p ? p.preco : 0; $('p-qtd').value = p ? p.quantidade : 0; $('p-min').value = p ? p.estoqueMinimo : 5;
  $('dlg-produto').showModal();
}
async function salvarProduto(ev) {
  ev.preventDefault();
  const produto = { id: $('p-id').value || uid(), nome: $('p-nome').value.trim(), preco: Number($('p-preco').value || 0), quantidade: Number($('p-qtd').value || 0), estoqueMinimo: Number($('p-min').value || 0) };
  if (!produto.nome) return;
  const ok = await executar({ acao: 'salvarProduto', produto }, () => {
    const i = dados.produtos.findIndex((p) => p.id === produto.id);
    if (i >= 0) {
      const delta = Number(produto.quantidade) - Number(dados.produtos[i].quantidade || 0);
      dados.produtos[i] = produto;
      if (delta !== 0) registrarMovDemo(produto, 'Ajuste manual', delta, 'Edição do produto');
    } else {
      dados.produtos.push(produto);
      if (Number(produto.quantidade) > 0) registrarMovDemo(produto, 'Estoque inicial', Number(produto.quantidade), 'Cadastro do produto');
    }
  }, 'Produto salvo!');
  if (ok) $('dlg-produto').close();
}

function normalizarBusca(texto) {
  return String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}
function linhaItem() {
  const div = document.createElement('div'); div.className = 'item-pedido';
  div.innerHTML = '<div class="busca-produto">' +
      '<input class="item-busca" type="search" autocomplete="off" placeholder="Buscar produto pelo nome..." aria-label="Buscar produto pelo nome">' +
      '<div class="sugestoes-produto escondido"></div>' +
      '<div class="item-selecionado"></div>' +
    '</div>' +
    '<input class="item-qtd" type="number" min="1" value="1" aria-label="Quantidade">' +
    '<button type="button" class="btn perigo pequeno item-remover" aria-label="Remover item"><svg class="icone" aria-hidden="true"><use href="#i-x"></use></svg></button>';

  const busca = div.querySelector('.item-busca');
  const sugestoes = div.querySelector('.sugestoes-produto');
  const selecionado = div.querySelector('.item-selecionado');

  function selecionarProduto(produto) {
    div.dataset.produtoId = produto.id;
    busca.value = produto.nome;
    selecionado.textContent = moeda(produto.preco) + ' · ' + produto.quantidade + ' un. em estoque';
    sugestoes.classList.add('escondido');
    atualizarTotalPedido();
  }
  function limparSelecao() {
    delete div.dataset.produtoId;
    selecionado.textContent = '';
    atualizarTotalPedido();
  }
  function mostrarSugestoes() {
    const termo = normalizarBusca(busca.value);
    const encontrados = dados.produtos
      .filter((p) => !termo || normalizarBusca(p.nome).includes(termo))
      .slice(0, 10);
    sugestoes.innerHTML = encontrados.length
      ? encontrados.map((p) => '<button type="button" data-produto-id="' + esc(p.id) + '">' + esc(p.nome) +
          '<small>' + moeda(p.preco) + ' · ' + p.quantidade + ' un. em estoque</small></button>').join('')
      : '<div class="sem-resultado">Nenhum produto encontrado com esse nome.</div>';
    sugestoes.querySelectorAll('[data-produto-id]').forEach((botao) => {
      // mousedown/touchstart antes do blur do campo, para o toque registrar a escolha
      const escolher = (ev) => {
        ev.preventDefault();
        const produto = dados.produtos.find((p) => p.id === botao.dataset.produtoId);
        if (produto) selecionarProduto(produto);
      };
      botao.addEventListener('mousedown', escolher);
      botao.addEventListener('touchstart', escolher, { passive: false });
    });
    sugestoes.classList.remove('escondido');
  }

  busca.addEventListener('focus', mostrarSugestoes);
  busca.addEventListener('input', () => {
    const atual = dados.produtos.find((p) => p.id === div.dataset.produtoId);
    if (!atual || normalizarBusca(busca.value) !== normalizarBusca(atual.nome)) limparSelecao();
    mostrarSugestoes();
  });
  busca.addEventListener('blur', () => {
    // Se digitou o nome exato sem tocar na sugestão, vincula mesmo assim
    if (!div.dataset.produtoId) {
      const exato = dados.produtos.find((p) => normalizarBusca(p.nome) === normalizarBusca(busca.value));
      if (exato) selecionarProduto(exato);
    }
    setTimeout(() => sugestoes.classList.add('escondido'), 150);
  });

  div.querySelector('.item-remover').onclick = () => { div.remove(); atualizarTotalPedido(); };
  div.querySelector('.item-qtd').oninput = atualizarTotalPedido;
  return div;
}
function itensDoFormulario() {
  return [...document.querySelectorAll('.item-pedido')].map((div) => {
    const produtoId = div.dataset.produtoId || '';
    const produto = dados.produtos.find((p) => p.id === produtoId);
    const quantidade = Math.max(1, Number(div.querySelector('.item-qtd').value || 1));
    return { produtoId: produto ? produto.id : '', produtoNome: produto ? produto.nome : '', quantidade, precoUnitario: produto ? Number(produto.preco) : 0 };
  }).filter((i) => i.produtoId);
}
function valoresPedido() {
  const subtotal = itensDoFormulario().reduce((s, i) => s + i.quantidade * i.precoUnitario, 0);
  const desconto = Math.max(0, Number(($('ped-desconto') || {}).value || 0));
  const frete = Math.max(0, Number(($('ped-frete') || {}).value || 0));
  return { subtotal, desconto, frete, total: Math.max(0, subtotal - desconto + frete) };
}
function atualizarTotalPedido() {
  const v = valoresPedido();
  $('ped-subtotal').textContent = moeda(v.subtotal);
  $('ped-desconto-valor').textContent = '− ' + moeda(v.desconto);
  $('ped-frete-valor').textContent = '+ ' + moeda(v.frete);
  $('ped-total').textContent = moeda(v.total);
}
function abrirPedido() {
  if (!dados.clientes.length || !dados.produtos.length) { toast('Cadastre ao menos um cliente e um produto antes.', 'aviso'); return; }
  $('ped-cliente').innerHTML = dados.clientes.map((c) => '<option value="' + c.id + '">' + esc(c.nome) + '</option>').join('');
  $('ped-itens').innerHTML = ''; $('ped-itens').appendChild(linhaItem());
  $('ped-desconto').value = 0; $('ped-frete').value = 0;
  atualizarTotalPedido(); $('dlg-pedido').showModal();
}
async function salvarPedido(ev) {
  ev.preventDefault();
  const cliente = dados.clientes.find((c) => c.id === $('ped-cliente').value);
  const linhas = [...document.querySelectorAll('.item-pedido')];
  const linhaInvalida = linhas.find((div) => !dados.produtos.some((p) => p.id === div.dataset.produtoId));
  if (linhaInvalida) {
    toast('Busque e selecione um produto válido em cada item do pedido.', 'aviso');
    linhaInvalida.querySelector('.item-busca').focus();
    return;
  }
  const itens = itensDoFormulario();
  if (!cliente || !itens.length) { toast('Escolha o cliente e ao menos um item.', 'aviso'); return; }
  const valores = valoresPedido();
  const pedido = { id: uid(), clienteId: cliente.id, clienteNome: cliente.nome, pagamento: $('ped-pagamento').value, status: $('ped-status').value, desconto: valores.desconto, frete: valores.frete, total: valores.total };
  const ok = await executar({ acao: 'criarPedido', pedido, itens }, () => {
    dados.pedidos.push(Object.assign({ criadoEm: new Date().toISOString() }, pedido));
    itens.forEach((i) => dados.itens.push(Object.assign({ id: uid(), pedidoId: pedido.id }, i)));
    if (pedido.status === 'Entregue') ajustarEstoqueDemo(pedido, -1);
  }, 'Pedido criado!');
  if (ok) $('dlg-pedido').close();
}

function historico(clienteId) {
  const cliente = dados.clientes.find((c) => c.id === clienteId);
  const pedidos = dados.pedidos.filter((p) => p.clienteId === clienteId).sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm));
  const total = pedidos.filter((p) => p.status !== 'Cancelado').reduce((s, p) => s + Number(p.total || 0), 0);
  $('hist-titulo').textContent = 'Histórico de ' + (cliente ? cliente.nome : '');
  $('hist-conteudo').innerHTML = '<p class="sub">' + pedidos.length + ' pedido(s) · total comprado: <strong>' + moeda(total) + '</strong></p>' +
    (pedidos.length ? tabelaPedidos(pedidos, false) : '<p class="sub">Nenhum pedido ainda.</p>');
  $('dlg-historico').showModal();
}

// ---------- Abas, busca global e deslizar entre abas ----------
const ORDEM_ABAS = ['painel', 'clientes', 'pedidos', 'estoque'];
function ativarAba(aba) {
  if (!ORDEM_ABAS.includes(aba)) return;
  abaAtual = aba;
  document.querySelectorAll('nav.abas button').forEach((x) => x.classList.toggle('ativa', x.dataset.aba === aba));
  ORDEM_ABAS.forEach((a) => $('aba-' + a).classList.toggle('escondido', a !== aba));
  const rotulosFab = { painel: 'Novo pedido', clientes: 'Novo cliente', pedidos: 'Novo pedido', estoque: 'Novo produto' };
  $('btn-flutuante').setAttribute('aria-label', rotulosFab[aba]);
  $('btn-flutuante').title = rotulosFab[aba];
}
function destacarRegistro(idElemento) {
  const el = document.getElementById(idElemento);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el.classList.remove('destaque'); void el.offsetWidth; el.classList.add('destaque');
  setTimeout(() => el.classList.remove('destaque'), 2500);
}
function fecharBuscaGlobal() { $('resultados-busca-global').classList.add('escondido'); }
function buscarGlobal() {
  const campo = $('busca-global'), caixa = $('resultados-busca-global');
  const termo = normalizarBusca(campo.value);
  if (termo.length < 2) { fecharBuscaGlobal(); return; }
  const clientes = dados.clientes.filter((c) => normalizarBusca(c.nome + ' ' + (c.telefone || '') + ' ' + (c.email || '')).includes(termo)).slice(0, 5);
  const produtos = dados.produtos.filter((pr) => normalizarBusca(pr.nome).includes(termo)).slice(0, 5);
  const pedidos = [...dados.pedidos].sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm)).filter((pe) => {
    const itens = dados.itens.filter((i) => i.pedidoId === pe.id).map((i) => i.produtoNome).join(' ');
    return normalizarBusca(pe.clienteNome + ' ' + pe.status + ' ' + pe.pagamento + ' ' + itens).includes(termo);
  }).slice(0, 5);
  if (!clientes.length && !produtos.length && !pedidos.length) {
    caixa.innerHTML = '<div class="sem-resultado">Nada encontrado para "' + esc(campo.value.trim()) + '".</div>';
  } else {
    caixa.innerHTML =
      (clientes.length ? '<h4>Clientes</h4>' + clientes.map((c) => '<button type="button" data-busca-tipo="cliente" data-busca-id="' + esc(c.id) + '">' + esc(c.nome) + '<small>' + esc(c.telefone ? formatarTelefone(c.telefone) : (c.email || 'Sem contato')) + '</small></button>').join('') : '') +
      (pedidos.length ? '<h4>Pedidos</h4>' + pedidos.map((pe) => '<button type="button" data-busca-tipo="pedido" data-busca-id="' + esc(pe.id) + '">' + esc(pe.clienteNome) + ' · ' + moeda(pe.total) + '<small>' + new Date(pe.criadoEm).toLocaleDateString('pt-BR') + ' · ' + esc(pe.status) + ' · ' + esc(pe.pagamento) + '</small></button>').join('') : '') +
      (produtos.length ? '<h4>Produtos</h4>' + produtos.map((pr) => '<button type="button" data-busca-tipo="produto" data-busca-id="' + esc(pr.id) + '">' + esc(pr.nome) + '<small>' + moeda(pr.preco) + ' · ' + pr.quantidade + ' un. em estoque</small></button>').join('') : '');
    caixa.querySelectorAll('[data-busca-tipo]').forEach((botao) => {
      const escolher = (ev) => {
        ev.preventDefault();
        const tipo = botao.dataset.buscaTipo, id = botao.dataset.buscaId;
        fecharBuscaGlobal(); $('busca-global').blur();
        if (tipo === 'cliente') {
          const c = dados.clientes.find((x) => x.id === id);
          $('busca-cliente').value = c ? c.nome : ''; renderClientes(); ativarAba('clientes');
          setTimeout(() => destacarRegistro('registro-cliente-' + id), 60);
        } else if (tipo === 'produto') {
          const pr = dados.produtos.find((x) => x.id === id);
          $('busca-produto').value = pr ? pr.nome : ''; renderProdutos(); ativarAba('estoque');
          setTimeout(() => destacarRegistro('registro-produto-' + id), 60);
        } else {
          $('filtro-status').value = ''; renderPedidos(); ativarAba('pedidos');
          setTimeout(() => destacarRegistro('registro-pedido-' + id), 60);
        }
      };
      botao.addEventListener('mousedown', escolher);
      botao.addEventListener('touchstart', escolher, { passive: false });
    });
  }
  caixa.classList.remove('escondido');
}
function ligarDeslizarAbas() {
  let inicioX = 0, inicioY = 0, inicioT = 0, valido = false;
  document.addEventListener('touchstart', (e) => {
    valido = false;
    if (window.innerWidth > 640 || e.touches.length !== 1) return;
    if ($('app').classList.contains('escondido')) return;
    if (document.querySelector('dialog[open]')) return;
    if (e.target.closest('input,select,textarea,button,a,nav.abas,#btn-flutuante,dialog,.resultados-busca,.sugestoes-produto,.toast')) return;
    inicioX = e.touches[0].clientX; inicioY = e.touches[0].clientY; inicioT = Date.now(); valido = true;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!valido || !e.changedTouches.length) return;
    valido = false;
    const dx = e.changedTouches[0].clientX - inicioX;
    const dy = e.changedTouches[0].clientY - inicioY;
    if (Date.now() - inicioT > 650) return;
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6) return; // rolagem vertical não troca de aba
    const indice = ORDEM_ABAS.indexOf(abaAtual) + (dx < 0 ? 1 : -1);
    if (indice >= 0 && indice < ORDEM_ABAS.length) ativarAba(ORDEM_ABAS[indice]);
  }, { passive: true });
}

// ---------- Eventos ----------
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => { const s = $('splash'); if (s) s.remove(); }, 2400);
  if (MODO_DEMO) $('aviso-demo-senha').classList.remove('escondido');
  $('btn-entrar').onclick = entrar;
  $('senha').addEventListener('keydown', (e) => { if (e.key === 'Enter') entrar(); });
  $('btn-sair').onclick = sair;
  $('btn-demonstracao').onclick = entrarDemonstracao;
  $('btn-atualizar').onclick = atualizar;
  document.querySelectorAll('nav.abas button').forEach((b) => { b.onclick = () => ativarAba(b.dataset.aba); });
  ligarDeslizarAbas();
  $('busca-global').addEventListener('input', buscarGlobal);
  $('busca-global').addEventListener('focus', buscarGlobal);
  document.addEventListener('click', (e) => { if (!e.target.closest('.busca-global')) fecharBuscaGlobal(); });
  $('filtro-movimentacao').oninput = renderMovimentacoes;
  $('btn-movimentacoes').onclick = () => $('cartao-movimentacoes').scrollIntoView({ behavior: 'smooth', block: 'start' });
  $('busca-cliente').oninput = renderClientes;
  $('busca-produto').oninput = renderProdutos;
  $('filtro-status').onchange = renderPedidos;
  $('btn-novo-cliente').onclick = () => abrirCliente(null);
  $('btn-novo-produto').onclick = () => abrirProduto(null);
  $('btn-novo-pedido').onclick = abrirPedido;
  document.querySelectorAll('#relatorio-periodos button').forEach((b) => { b.onclick = () => { periodoRelatorio = b.dataset.periodo; renderRelatorio(); }; });
  $('ped-desconto').oninput = atualizarTotalPedido;
  $('ped-frete').oninput = atualizarTotalPedido;
  $('btn-exportar-vendas').onclick = exportarVendas;
  $('btn-exportar-clientes').onclick = exportarClientes;
  $('btn-imprimir-resumo').onclick = imprimirResumo;
  $('btn-flutuante').onclick = () => {
    if (abaAtual === 'clientes') abrirCliente(null);
    else if (abaAtual === 'estoque') abrirProduto(null);
    else abrirPedido();
  };
  $('btn-add-item').onclick = () => { $('ped-itens').appendChild(linhaItem()); atualizarTotalPedido(); };
  // Cancelar/Fechar: type=button + close() direto (submit com preventDefault impedia o method=dialog de fechar)
  document.querySelectorAll('[data-fechar]').forEach((b) => { b.onclick = () => $(b.dataset.fechar).close(); });
  // Fechar clicando fora do diálogo (no backdrop)
  document.querySelectorAll('dialog').forEach((d) => {
    d.addEventListener('click', (e) => {
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
    });
  });
  $('c-telefone').addEventListener('input', (e) => { e.target.value = formatarTelefone(e.target.value); });
  $('form-cliente').addEventListener('submit', salvarCliente);
  $('form-produto').addEventListener('submit', salvarProduto);
  $('form-pedido').addEventListener('submit', salvarPedido);
  document.body.addEventListener('click', async (e) => {
    const alvo = e.target.closest('button'); if (!alvo) return;
    if (alvo.dataset.status) { const [id, status] = alvo.dataset.status.split('|'); mudarStatus(id, status); }
    if (alvo.dataset.editarCliente) abrirCliente(dados.clientes.find((c) => c.id === alvo.dataset.editarCliente));
    if (alvo.dataset.editarProduto) abrirProduto(dados.produtos.find((p) => p.id === alvo.dataset.editarProduto));
    if (alvo.dataset.historico) historico(alvo.dataset.historico);
    if (alvo.dataset.imprimir) imprimirComprovante(alvo.dataset.imprimir);
    if (alvo.dataset.excluirCliente && confirm('Excluir este cliente?')) {
      const id = alvo.dataset.excluirCliente;
      executar({ acao: 'excluirCliente', id }, () => { dados.clientes = dados.clientes.filter((c) => c.id !== id); }, 'Cliente excluído.');
    }
    if (alvo.dataset.excluirProduto && confirm('Excluir este produto?')) {
      const id = alvo.dataset.excluirProduto;
      executar({ acao: 'excluirProduto', id }, () => { dados.produtos = dados.produtos.filter((p) => p.id !== id); }, 'Produto excluído.');
    }
    if (alvo.dataset.saida) {
      const produto = dados.produtos.find((p) => p.id === alvo.dataset.saida);
      if (!produto) return;
      const atual = Number(produto.quantidade || 0);
      if (atual <= 0) { toast('"' + produto.nome + '" já está sem estoque.', 'aviso'); return; }
      const qtd = Number(prompt('Quantas unidades saíram de "' + produto.nome + '"? (estoque atual: ' + atual + ' un.)', '1'));
      if (!(qtd > 0)) return;
      if (qtd > atual) { toast('Saída maior que o estoque atual (' + atual + ' un.). Nada foi alterado.', 'erro'); return; }
      const motivo = prompt('Motivo da saída (perda, uso interno, ajuste, outro):', 'ajuste');
      if (motivo === null) return;
      if (!confirm('Registrar saída de ' + qtd + ' un. de "' + produto.nome + '"' + (motivo.trim() ? ' — motivo: ' + motivo.trim() : '') + '?\nEstoque: ' + atual + ' → ' + (atual - qtd) + ' un.')) return;
      const atualizado = Object.assign({}, produto, { quantidade: atual - qtd });
      executar({ acao: 'salvarProduto', produto: atualizado, movimentacao: { tipo: 'Saída manual', quantidade: -qtd, referencia: motivo.trim() } }, () => { produto.quantidade = atualizado.quantidade; registrarMovDemo(produto, 'Saída manual', -qtd, motivo.trim()); }, 'Saída registrada!');
    }
    if (alvo.dataset.entrada) {
      const produto = dados.produtos.find((p) => p.id === alvo.dataset.entrada);
      const qtd = Number(prompt('Quantas unidades entraram de "' + produto.nome + '"?', '10'));
      if (qtd > 0) {
        const atualizado = Object.assign({}, produto, { quantidade: Number(produto.quantidade) + qtd });
        executar({ acao: 'salvarProduto', produto: atualizado, movimentacao: { tipo: 'Entrada manual', quantidade: qtd, referencia: '' } }, () => { produto.quantidade = atualizado.quantidade; registrarMovDemo(produto, 'Entrada manual', qtd, ''); }, 'Entrada registrada!');
      }
    }
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
});
