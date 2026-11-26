const { Op, fn, col } = require('sequelize')
const { Jogador, Treino, Configuracao } = require('../models')

function intervaloSemana(data) {
    const d = new Date(`${data}T00:00:00Z`)
    if (Number.isNaN(d.getTime())) throw new Error('Data de referência inválida.')
    const dia = d.getUTCDay()
    d.setUTCDate(d.getUTCDate() - ((dia + 6) % 7))
    const inicio = d.toISOString().slice(0, 10)
    d.setUTCDate(d.getUTCDate() + 6)
    return { inicio, fim: d.toISOString().slice(0, 10) }
}
async function semanal(req, res) {
    try {
        const referencia = req.query.data || new Date().toISOString().slice(0, 10)
        const { inicio, fim } = intervaloSemana(referencia)
        const whereSemana = { dataTreino: { [Op.between]: [inicio, fim] } }
        const treinos = await Treino.findAll({
            where: whereSemana,
            include: [{ model: Jogador, attributes: ['id', 'nome', 'posicao'] }]
        })
        // Agregações SQL construídas pelo Sequelize, além da consolidação detalhada abaixo.
        const agregadosTipo = await Treino.findAll({ where: whereSemana, attributes: ['tipo', [fn('COUNT', col('id')), 'quantidade'], [fn('AVG', col('carga')), 'cargaMedia']], group: ['tipo'], raw: true })
        const agregadosPosicao = await Treino.findAll({ where: whereSemana, include: [{ model: Jogador, attributes: [] }], attributes: [[col('Jogador.posicao'), 'posicao'], [fn('COUNT', col('Treino.id')), 'quantidade'], [fn('AVG', col('Treino.carga')), 'cargaMedia']], group: [col('Jogador.posicao')], raw: true })
        const configuracao = await Configuracao.findOne({
            where: { [Op.or]: [{ dataVigencia: null }, { dataVigencia: { [Op.lte]: inicio } }] },
            order: [['dataVigencia', 'DESC'], ['id', 'DESC']]
        })
        const limite = configuracao ? Number(configuracao.cargaMaximaSemanal) : null
        const porJogador = new Map()
        const tipos = { F: [], T: [], E: [] }
        const posicoes = {}
        for (const t of treinos) {
            const carga = Number(t.carga)
            const j = t.Jogador
            if (!porJogador.has(j.id)) porJogador.set(j.id, { jogadorId: j.id, nome: j.nome, posicao: j.posicao, cargaTotal: 0, quantidadeTreinos: 0 })
            const p = porJogador.get(j.id)
            p.cargaTotal = Number((p.cargaTotal + carga).toFixed(2)); p.quantidadeTreinos++
            tipos[t.tipo].push(carga)
            if (!posicoes[j.posicao]) posicoes[j.posicao] = { posicao: j.posicao, quantidadeTreinos: 0, cargaTotal: 0 }
            posicoes[j.posicao].quantidadeTreinos++; posicoes[j.posicao].cargaTotal += carga
        }
        const atletas = [...porJogador.values()].sort((a, b) => b.cargaTotal - a.cargaTotal)
        const maior = atletas.length ? atletas.filter(a => a.cargaTotal === atletas[0].cargaTotal) : []
        const menor = atletas.length ? atletas.filter(a => a.cargaTotal === atletas[atletas.length - 1].cargaTotal) : []
        const emRisco = limite === null ? [] : atletas.filter(a => a.cargaTotal > limite)
        const mediaPorTipo = Object.fromEntries(['F', 'T', 'E'].map(tipo => { const agg = agregadosTipo.find(a => a.tipo === tipo); return [tipo, { quantidade: agg ? Number(agg.quantidade) : 0, cargaMedia: agg ? Number(Number(agg.cargaMedia).toFixed(2)) : 0 }] }))
        const porPosicao = agregadosPosicao.map(p => ({ posicao: p.posicao, quantidadeTreinos: Number(p.quantidade), cargaMediaPorSessao: Number(Number(p.cargaMedia).toFixed(2)), cargaTotal: Number((posicoes[p.posicao]?.cargaTotal || 0).toFixed(2)) }))
        return res.json({ semana: { inicio, fim }, limiteSemanal: limite, totalTreinos: treinos.length, porJogador: atletas, maiorCargaSemanal: maior, menorCargaSemanal: menor, jogadoresEmRisco: { quantidade: emRisco.length, atletas: emRisco }, mediaPorTipo, porPosicao, criterioRanking: 'Somente jogadores com ao menos um treino na semana. Empates são retornados em lista.', observacao: treinos.length ? undefined : 'Semana sem treinos; indicadores numéricos e rankings retornados vazios ou zerados.' })
    } catch (e) { return res.status(400).json({ mensagem: e.message || 'Erro ao gerar relatório.' }) }
}
module.exports = { semanal }
