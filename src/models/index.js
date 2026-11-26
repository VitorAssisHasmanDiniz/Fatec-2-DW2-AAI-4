const Jogador = require('./Jogador')
const Treino = require('./Treino')
const Configuracao = require('./Configuracao')

Jogador.hasMany(Treino, { foreignKey: 'jogadorId', onDelete: 'RESTRICT' })
Treino.belongsTo(Jogador, { foreignKey: 'jogadorId' })

module.exports = { Jogador, Treino, Configuracao }
