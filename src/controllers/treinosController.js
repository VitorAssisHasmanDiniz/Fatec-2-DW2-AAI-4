const { Op } = require('sequelize')
const { Jogador, Treino } = require('../models')
const calcularCarga = require('../services/carga')

async function criar(req, res) {
    try {
        const { codigo, jogadorId, dataTreino, tipo, duracaoMin, intensidade } = req.body
        if (!codigo || !jogadorId || !dataTreino || !tipo || duracaoMin === undefined || intensidade === undefined) return res.status(400).json({ mensagem: 'Preencha todos os campos obrigatórios.' })
        const jogador = await Jogador.findByPk(jogadorId)
        if (!jogador) return res.status(404).json({ mensagem: 'Jogador não encontrado.' })
        if (!jogador.ativo) return res.status(400).json({ mensagem: 'Não é possível registrar treino para jogador inativo.' })
        const carga = calcularCarga(Number(duracaoMin), Number(intensidade), tipo)
        const treino = await Treino.create({ codigo, jogadorId, dataTreino, tipo, duracaoMin, intensidade, carga })
        return res.status(201).json(treino)
    } catch (e) { return res.status(e.name === 'SequelizeUniqueConstraintError' ? 409 : 400).json({ mensagem: e.message }) }
}
async function listar(req, res) {
    try {
        const where = {}
        if (req.query.jogadorId) where.jogadorId = req.query.jogadorId
        if (req.query.tipo) where.tipo = req.query.tipo
        if (req.query.inicio || req.query.fim) {
            if (!req.query.inicio || !req.query.fim || req.query.inicio > req.query.fim) return res.status(400).json({ mensagem: 'Informe um intervalo válido usando inicio e fim.' })
            where.dataTreino = { [Op.between]: [req.query.inicio, req.query.fim] }
        }
        return res.json(await Treino.findAll({ where, include: [{ model: Jogador, attributes: ['id', 'nome', 'posicao', 'ativo'] }], order: [['dataTreino', 'DESC'], ['id', 'DESC']] }))
    } catch { return res.status(500).json({ mensagem: 'Erro ao listar treinos.' }) }
}
async function doJogador(req, res) {
    try {
        const jogador = await Jogador.findByPk(req.params.id)
        if (!jogador) return res.status(404).json({ mensagem: 'Jogador não encontrado.' })
        return res.json(await Treino.findAll({ where: { jogadorId: jogador.id }, include: [Jogador], order: [['dataTreino', 'DESC']] }))
    } catch { return res.status(500).json({ mensagem: 'Erro ao consultar treinos.' }) }
}
async function excluir(req, res) {
    try {
        const treino = await Treino.findOne({ where: { codigo: req.params.codigo } })
        if (!treino) return res.status(404).json({ mensagem: 'Treino não encontrado.' })
        await treino.destroy()
        return res.json({ mensagem: 'Treino excluído.' })
    } catch { return res.status(500).json({ mensagem: 'Erro ao excluir treino.' }) }
}
module.exports = { criar, listar, doJogador, excluir }
