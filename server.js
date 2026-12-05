require('dotenv').config();
const express = require('express');
const path = require('path');
const routes = require('./src/routes');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));   // front-end (HTML/CSS/JS)
app.use('/api', routes);                                   // back-end (API REST)

app.use('/api', (req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));

// Tradutor de erros do MySQL para mensagens que o usuário entende.
app.use((err, req, res, next) => {
  const dup = { UN_CNPJ_FORNECEDOR: 'Já existe um fornecedor com esse CNPJ.', UN_TELEFONE_FORNECEDOR: 'Já existe um fornecedor com esse telefone.' };
  if (err.code === 'ER_DUP_ENTRY') {
    const chave = Object.keys(dup).find((k) => err.message.includes(k));
    return res.status(409).json({ erro: dup[chave] || 'Registro duplicado.' });
  }
  if (err.code === 'ER_ROW_IS_REFERENCED_2')
    return res.status(409).json({ erro: 'Não é possível excluir: este registro está sendo usado em outro cadastro (ex.: produtos).' });
  if (err.code === 'ER_NO_REFERENCED_ROW_2')
    return res.status(400).json({ erro: 'Categoria ou fornecedor informado não existe.' });
  if (err.status) return res.status(err.status).json({ erro: err.message });
  console.error(err);
  res.status(500).json({ erro: 'Erro interno. Verifique a conexão com o banco de dados.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`SGE rodando em http://localhost:${PORT}`));
