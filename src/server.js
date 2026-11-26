require('dotenv').config()
const app = require('./app')
const sequelize = require('./config/database')
require('./models')
const PORT = process.env.PORT || 3000
sequelize.authenticate().then(() => app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`))).catch(() => { console.error('Falha ao conectar ao banco. Confira as variáveis de ambiente.'); process.exit(1) })
