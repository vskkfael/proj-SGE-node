// ===== Camada de acesso à API (fala com o back-end Node.js) =====
async function api(url, metodo = 'GET', corpo) {
  const r = await fetch('/api' + url, {
    method: metodo,
    headers: corpo ? { 'Content-Type': 'application/json' } : undefined,
    body: corpo ? JSON.stringify(corpo) : undefined
  });
  const dados = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(dados.erro || 'Erro inesperado.');
  return dados;
}

// ===== Utilidades =====
const $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtCnpj = (c) => c.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
const fmtTel = (t) => !t ? '—' : t.length === 11 ? t.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3') : t.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3');
const fmtData = (d) => { const x = new Date(String(d).replace(' ', 'T')); return isNaN(x) ? d : x.toLocaleString('pt-BR'); };
const opcoes = (lista, rot) => lista.map((i) => ({ valor: i.id, rotulo: rot(i) }));

// ===== Configuração de cada tela (colunas e formulários) =====
const telas = {
  produtos: {
    titulo: 'Produtos', rota: '/produtos', novo: 'Novo produto',
    colunas: [['id', 'ID'], ['nome', 'Produto'], ['categoria', 'Categoria'], ['fornecedor', 'Fornecedor'],
      ['estoqueMin', 'Mínimo'], ['estoqueAtual', 'Atual'], ['situacao', 'Situação', (v) => `<span class="tag ${v.replace(" ", "-")}">${v}</span>`]],
    extras: (i) => `<button data-a="entrada" data-id="${i.id}">+ Entrada</button><button data-a="saida" data-id="${i.id}">− Saída</button>`,
    campos: async (item) => {
      const [cats, forns] = await Promise.all([api('/categorias'), api('/fornecedores')]);
      const c = [
        { n: 'nome', r: 'Nome do produto', max: 80 },
        { n: 'idCategoria', r: 'Categoria', tipo: 'select', ops: opcoes(cats, (x) => x.nome) },
        { n: 'idFornecedor', r: 'Fornecedor', tipo: 'select', ops: opcoes(forns, (x) => x.razaoSocial) },
        { n: 'estoqueMin', r: 'Estoque mínimo', tipo: 'number', min: 0 }
      ];
      if (!item) c.push({ n: 'estoqueInicial', r: 'Estoque inicial (opcional)', tipo: 'number', min: 0, opc: true });
      return c;
    }
  },
  fornecedores: {
    titulo: 'Fornecedores', rota: '/fornecedores', novo: 'Novo fornecedor',
    colunas: [['id', 'ID'], ['razaoSocial', 'Razão social'], ['cnpj', 'CNPJ', fmtCnpj], ['telefone', 'Telefone', fmtTel]],
    campos: async () => [
      { n: 'razaoSocial', r: 'Razão social', max: 80 },
      { n: 'cnpj', r: 'CNPJ (14 dígitos)', max: 18, dica: '00.000.000/0000-00' },
      { n: 'telefone', r: 'Telefone com DDD', max: 15, opc: true, dica: '(47) 99999-9999' }
    ]
  },
  categorias: {
    titulo: 'Categorias', rota: '/categorias', novo: 'Nova categoria',
    colunas: [['id', 'ID'], ['nome', 'Categoria'], ['descricao', 'Descrição']],
    campos: async () => [{ n: 'nome', r: 'Nome', max: 80 }, { n: 'descricao', r: 'Descrição', max: 200 }]
  },
  movimentacoes: {
    titulo: 'Movimentações', rota: '/movimentacoes', somenteLeitura: true,
    colunas: [['id', 'ID'], ['produto', 'Produto'], ['tipo', 'Tipo', (v) => `<span class="tag ${v}">${v === 'E' ? 'Entrada' : 'Saída'}</span>`],
      ['quantidade', 'Qtd.'], ['estoqueApos', 'Estoque após'], ['data', 'Data', fmtData]]
  }
};

let aba = 'produtos', dados = [], salvarAtual = null;

// ===== Renderização da tabela =====
async function carregar() {
  const t = telas[aba];
  $('#titulo').textContent = t.titulo;
  $('#acoes').innerHTML = t.novo ? `<button class="btn" id="btn-novo">+ ${t.novo}</button>` : '';
  if (t.novo) $('#btn-novo').onclick = () => abrirForm();
  try { dados = await api(t.rota); } catch (e) { return aviso(e.message, true); }
  const cab = t.colunas.map((c) => `<th>${c[1]}</th>`).join('') + '<th></th>';
  const linhas = dados.map((i) => '<tr>' + t.colunas.map(([k, , f]) => `<td>${f ? f(i[k]) : esc(i[k])}</td>`).join('') +
    `<td class="acoes">${t.extras ? t.extras(i) : ''}${t.somenteLeitura ? '' : `<button data-a="editar" data-id="${i.id}">Editar</button>`}` +
    `<button class="del" data-a="excluir" data-id="${i.id}">Excluir</button></td></tr>`).join('');
  $('#tabela').innerHTML = `<thead><tr>${cab}</tr></thead><tbody>${linhas}</tbody>`;
  $('#vazio').hidden = dados.length > 0;
}

function aviso(msg, erro = false) {
  const a = $('#aviso'); a.textContent = msg; a.className = erro ? 'erro' : ''; a.hidden = false;
  clearTimeout(aviso.t); aviso.t = setTimeout(() => (a.hidden = true), 4500);
}

// ===== Formulário (modal) =====
async function abrirForm(item) {
  const t = telas[aba];
  const campos = await t.campos(item);
  montarModal(item ? `Editar ${t.titulo.toLowerCase().replace(/s$/, '')}` : t.novo, campos, item, async (v) => {
    item ? await api(`${t.rota}/${item.id}`, 'PUT', v) : await api(t.rota, 'POST', v);
    aviso(item ? 'Registro atualizado!' : 'Registro cadastrado!');
  });
}

function montarModal(titulo, campos, item, aoSalvar) {
  $('#modal-titulo').textContent = titulo;
  $('#modal-erro').hidden = true;
  $('#campos').innerHTML = campos.map((c) => {
    const val = item?.[c.n] ?? '';
    const ctl = c.tipo === 'select'
      ? `<select name="${c.n}" required>${c.ops.map((o) => `<option value="${o.valor}" ${o.valor == val ? 'selected' : ''}>${esc(o.rotulo)}</option>`).join('')}</select>`
      : `<input name="${c.n}" type="${c.tipo || 'text'}" value="${esc(val)}" ${c.min !== undefined ? `min="${c.min}"` : ''} ${c.max ? `maxlength="${c.max}"` : ''} ${c.dica ? `placeholder="${c.dica}"` : ''} ${c.opc ? '' : 'required'}>`;
    return `<label>${c.r}${ctl}</label>`;
  }).join('');
  salvarAtual = aoSalvar;
  $('#modal').showModal();
}

$('#form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await salvarAtual(Object.fromEntries(new FormData(e.target)));
    $('#modal').close();
    carregar();
  } catch (err) { $('#modal-erro').textContent = err.message; $('#modal-erro').hidden = false; }
});
$('#cancelar').onclick = () => $('#modal').close();

// ===== Entrada / saída de estoque =====
function movimentar(tipo, produto) {
  montarModal(`${tipo === 'E' ? 'Entrada' : 'Saída'} — ${produto.nome} (atual: ${produto.estoqueAtual})`,
    [{ n: 'quantidade', r: 'Quantidade', tipo: 'number', min: 1 }], null,
    async (v) => { const r = await api('/movimentacoes', 'POST', { idProduto: produto.id, tipo, quantidade: v.quantidade }); aviso(r.mensagem); });
}

// ===== Eventos (menu e botões da tabela) =====
$('#menu').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  aba = b.dataset.tab;
  document.querySelectorAll('#menu button').forEach((x) => x.classList.toggle('ativo', x === b));
  carregar();
});

$('#tabela').addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-a]'); if (!b) return;
  const item = dados.find((i) => i.id == b.dataset.id), t = telas[aba];
  if (b.dataset.a === 'editar') return abrirForm(item);
  if (b.dataset.a === 'entrada') return movimentar('E', item);
  if (b.dataset.a === 'saida') return movimentar('S', item);
  if (b.dataset.a === 'excluir') {
    const extra = aba === 'produtos' ? ' O histórico de movimentações dele também será apagado.' : '';
    if (!confirm(`Excluir o registro #${item.id}?${extra}`)) return;
    try { const r = await api(`${t.rota}/${item.id}`, 'DELETE'); aviso(r.mensagem); carregar(); }
    catch (err) { aviso(err.message, true); }
  }
});

carregar();
