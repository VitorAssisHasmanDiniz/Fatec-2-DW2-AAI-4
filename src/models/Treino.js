const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const Treino = sequelize.define('Treino', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    codigo: { type: DataTypes.STRING(40), allowNull: false, unique: true, validate: { notEmpty: true } },
    jogadorId: { type: DataTypes.INTEGER, allowNull: false },
    dataTreino: { type: DataTypes.DATEONLY, allowNull: false },
    tipo: { type: DataTypes.ENUM('F', 'T', 'E'), allowNull: false },
    duracaoMin: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, isInt: true } },
    intensidade: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 10, isInt: true } },
    carga: { type: DataTypes.DECIMAL(10, 2), allowNull: false }
}, { tableName: 'treinos', timestamps: false })

module.exports = Treino
