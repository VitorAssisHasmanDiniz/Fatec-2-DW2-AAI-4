const { Configuracao } = require('../models')
async function consultar(req, res) {
    try {
        const configuracao = await Configuracao.findOne({ order: [['dataVigencia', 'DESC'], ['id', 'DESC']] })
        if (!configuracao) return res.status(404).json({ mensagem: 'Configuração ainda não cadastrada.' })
        return res.json(configuracao)
    } catch { return res.status(500).json({ mensagem: 'Erro ao consultar configuração.' }) }
}
async function atualizar(req, res) {
    try {
        const { cargaMaximaSemanal, dataVigencia } = req.body
        if (cargaMaximaSemanal === undefined || Number(cargaMaximaSemanal) < 0 || !Number.isFinite(Number(cargaMaximaSemanal))) return res.status(400).json({ mensagem: 'Informe uma carga máxima semanal válida (>= 0).' })
        const configuracao = await Configuracao.create({ cargaMaximaSemanal, dataVigencia: dataVigencia || null })
        return res.status(201).json(configuracao)
    } catch (e) { return res.status(400).json({ mensagem: e.message }) }
}
module.exports = { consultar, atualizar }
