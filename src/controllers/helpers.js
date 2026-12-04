// Validações e utilitários compartilhados entre os controllers

const soDigitos = (v) => String(v ?? '').replace(/\D/g, '');
const texto = (v) => String(v ?? '').trim();
const inteiro = (v) => (/^-?\d+$/.test(String(v ?? '').trim()) ? Number(v) : NaN);

class erroValidacao extends Error {
    constructor(msg) { super (msg); this.status = 400; }
}

const exigir = (cond, msg) => { if (!cond) throw new erroValidacao(msg) };

const rota = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { soDigitos, texto, inteiro, exigir, rota, erroValidacao };