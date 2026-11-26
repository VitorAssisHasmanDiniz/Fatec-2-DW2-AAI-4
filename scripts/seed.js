require('dotenv').config()
const sequelize = require('../src/config/database')
const { Jogador, Treino, Configuracao } = require('../src/models')
const calcularCarga = require('../src/services/carga')

async function executar() {
    await sequelize.authenticate()
    await sequelize.sync({ alter: false })
    const nomes = [
        { nome: 'Lucas Ferreira', posicao: 'G' }, { nome: 'Rafael Souza', posicao: 'Z' },
        { nome: 'Bruno Lima', posicao: 'Z' }, { nome: 'Pedro Santos', posicao: 'M' },
        { nome: 'Mateus Oliveira', posicao: 'M' }, { nome: 'Caio Martins', posicao: 'A' },
        { nome: 'André Costa', posicao: 'A' }
    ]
    const jogadores = []
    for (const dados of nomes) {
        const [j] = await Jogador.findOrCreate({ where: { nome: dados.nome }, defaults: dados })
        jogadores.push(j)
    }
    const hoje = new Date()
    const datas = Array.from({ length: 7 }, (_, i) => { const d = new Date(hoje); d.setDate(d.getDate() - i); return d.toISOString().slice(0, 10) })
    const exemplos = [
        [0,'F',60,8],[1,'T',50,7],[2,'E',45,6],[3,'F',70,8],[4,'T',60,6],[5,'F',80,9],[6,'E',40,5],
        [0,'T',40,7],[1,'F',60,7],[2,'T',55,8],[3,'E',60,7],[4,'F',45,6],[5,'T',70,8],[6,'F',50,7],
        [0,'E',50,6],[1,'T',45,6],[2,'F',60,9],[3,'T',50,7],[4,'E',40,5],[5,'F',60,8]
    ]
    for (let i = 0; i < exemplos.length; i++) {
        const [idx, tipo, duracaoMin, intensidade] = exemplos[i]
        const codigo = `TREINO-DEMO-${String(i + 1).padStart(3, '0')}`
        const defaults = { codigo, jogadorId: jogadores[idx].id, dataTreino: datas[i % datas.length], tipo, duracaoMin, intensidade, carga: calcularCarga(duracaoMin, intensidade, tipo) }
        await Treino.findOrCreate({ where: { codigo }, defaults })
    }
    await Configuracao.findOrCreate({ where: { dataVigencia: hoje.toISOString().slice(0,10) }, defaults: { cargaMaximaSemanal: 250, dataVigencia: hoje.toISOString().slice(0,10) } })
    console.log('Massa de demonstração criada. Os registros existentes com os mesmos nomes/códigos não foram duplicados.')
    await sequelize.close()
}
executar().catch(async e => { console.error(e.message); await sequelize.close(); process.exit(1) })
