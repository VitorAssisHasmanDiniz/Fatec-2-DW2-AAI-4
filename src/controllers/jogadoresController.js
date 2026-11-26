const { Jogador, Treino } = require('../models')

async function criar(req, res) {
    try {
        const jogador = await Jogador.create(req.body)
        return res.status(201).json(jogador)
    } catch (e) { return res.status(e.name === 'SequelizeUniqueConstraintError' ? 409 : 400).json({ mensagem: e.message }) }
}
async function listar(req, res) {
    try { return res.json(await Jogador.findAll({ order: [['id', 'ASC']] })) }
    catch { return res.status(500).json({ mensagem: 'Erro ao listar jogadores.' }) }
}
async function consultar(req, res) {
    try {
        const jogador = await Jogador.findByPk(req.params.id, { include: Treino })
        if (!jogador) return res.status(404).json({ mensagem: 'Jogador não encontrado.' })
        return res.json(jogador)
    } catch { return res.status(500).json({ mensagem: 'Erro ao consultar jogador.' }) }
}
async function atualizar(req, res) {
    try {
        const jogador = await Jogador.findByPk(req.params.id)
        if (!jogador) return res.status(404).json({ mensagem: 'Jogador não encontrado.' })
        if ('ativo' in req.body) return res.status(400).json({ mensagem: 'Use o endpoint de desativação para alterar o status ativo.' })
        await jogador.update(req.body)
        return res.json(jogador)
    } catch (e) { return res.status(400).json({ mensagem: e.message }) }
}
async function desativar(req, res) {
    try {
        const jogador = await Jogador.findByPk(req.params.id)
        if (!jogador) return res.status(404).json({ mensagem: 'Jogador não encontrado.' })
        await jogador.update({ ativo: false })
        return res.json({ mensagem: 'Jogador desativado. O histórico de treinos foi preservado.', jogador })
    } catch { return res.status(500).json({ mensagem: 'Erro ao desativar jogador.' }) }
}
module.exports = { criar, listar, consultar, atualizar, desativar }
