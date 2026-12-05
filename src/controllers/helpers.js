// Validações e utilitários compartilhados pelos controllers.
const soDigitos = (v) => String(v ?? '').replace(/\D/g, '');
const texto = (v) => String(v ?? '').trim();
const inteiro = (v) => (/^-?\d+$/.test(String(v ?? '').trim()) ? Number(v) : NaN);

class ErroValidacao extends Error {
  constructor(msg) { super(msg); this.status = 400; }
}
const exigir = (cond, msg) => { if (!cond) throw new ErroValidacao(msg); };

// Envolve handlers async para que qualquer erro caia no middleware de erros.
const rota = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { soDigitos, texto, inteiro, exigir, rota, ErroValidacao };
