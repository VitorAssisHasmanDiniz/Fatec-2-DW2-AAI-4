require('dotenv').config()
const sequelize = require('../src/config/database')
require('../src/models')

sequelize.sync({ alter: false }).then(() => {
    console.log('Tabelas criadas (sem apagar dados existentes).')
    return sequelize.close()
}).catch(async () => {
    console.error('Falha ao criar tabelas.')
    await sequelize.close()
    process.exit(1)
})
