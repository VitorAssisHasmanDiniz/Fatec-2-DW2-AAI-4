const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const Jogador = sequelize.define('Jogador', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nome: { type: DataTypes.STRING(120), allowNull: false, validate: { notEmpty: true } },
    posicao: { type: DataTypes.ENUM('G', 'Z', 'M', 'A'), allowNull: false },
    ativo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { tableName: 'jogadores', timestamps: false })

module.exports = Jogador
