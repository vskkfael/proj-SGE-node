# SGE – Sistema de Gerenciamento de Estoque (Node.js)

Versão web da SA: **HTML + CSS + JavaScript** no front-end e **Node.js (Express) + MySQL** no back-end.

## Como rodar
1. Crie o banco: execute `database/schema.sql` no MySQL Workbench (cria o `DB_STORAGE`).
2. Copie `.env.example` para `.env` e ajuste usuário/senha do MySQL.
3. No terminal, dentro da pasta:
   ```
   npm install
   npm start
   ```
4. Abra http://localhost:3000

Requisitos: Node.js 18+ e MySQL 8+ (o histórico usa window function).

## Mapa Java (MVC) → Node
| Java                        | Node                                   |
|-----------------------------|----------------------------------------|
| `ConnectionFactory`         | `src/config/db.js` (pool de conexões)  |
| `*DAO` (model)              | `src/models/*Model.js`                 |
| `*Controller`               | `src/controllers/*Controller.js`       |
| `*View` (menu no console)   | `public/` (HTML, CSS e `js/app.js`)    |
| `LandingPage` (menu)        | abas no topo da página                 |
| —                           | `src/routes/index.js` (API REST `/api`)|

## API
`GET/POST /api/{produtos|fornecedores|categorias}` · `GET/PUT/DELETE /api/.../:id`
`GET/POST /api/movimentacoes` (POST: `{idProduto, tipo: "E"|"S", quantidade}`) · `DELETE /api/movimentacoes/:id`

## O que mudou em relação ao Java (e por quê)
- **Estoque atual é calculado** (entradas − saídas). No Java, `qt_estoque_min` era usado como saldo e o código
  referenciava `qt_estoque_atual` e as views `vw_produto_situacao` / `vw_move_produto`, que não existem no `.sql`.
- `qt_estoque_min` voltou a ser o **mínimo**. Situação: *Sem estoque* (≤ 0), *Baixo* (< mínimo), *Normal*.
- `TB_SGE_MOVIMENTACAO.id_usuario` aceita NULL, pois ainda não há login.
- Excluir produto apaga também as movimentações dele (no Java o `DELETE` falharia pela chave estrangeira).
- Saída maior que o saldo é bloqueada; as operações de estoque usam transação + `FOR UPDATE`.
- Banco padrão: `DB_STORAGE` (o Java apontava para `sge_teste`; troque em `.env` se preferir).
