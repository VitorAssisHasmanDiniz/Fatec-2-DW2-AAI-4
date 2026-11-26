const express = require('express')
const routes = require('./routes')
const app = express()
app.use(express.json())
app.get('/', (req, res) => res.json({ mensagem: 'API Sistema de Treinos Esportivos funcionando.' }))
app.use(routes)
app.use((req, res) => res.status(404).json({ mensagem: 'Endpoint não encontrado.' }))
app.use((err, req, res, next) => res.status(500).json({ mensagem: 'Erro interno do servidor.' }))
module.exports = app
