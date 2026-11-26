# Sistema de Treinos Esportivos com Carga e Risco de Lesão

API REST didática com Node.js, Express, MySQL e Sequelize. O indicador de carga/risco é didático e **não é diagnóstico clínico**.

## Requisitos
- Node.js 18+ (preferencialmente 20+)
- MySQL 8 ou MariaDB compatível

## Configuração
1. Crie o banco no servidor MySQL, por exemplo: `CREATE DATABASE treinos_esportivos;`
2. Copie `.env.example` para `.env` e ajuste as credenciais.
3. Instale dependências: `npm install`
4. Crie as tabelas: `npm run db:create`
5. (Opcional) massa demonstrativa: `npm run seed`
6. Inicie: `npm start` ou `npm run dev`.

A sincronização de tabelas usa `sequelize.sync({ alter: false })` e não usa `force: true`. Em produção, recomenda-se migrations versionadas.

## CRUD e endpoints
| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/jogadores` | Criar jogador |
| GET | `/jogadores` | Listar jogadores |
| GET | `/jogadores/:id` | Consultar jogador e histórico |
| PUT | `/jogadores/:id` | Atualizar nome/posição |
| PATCH | `/jogadores/:id/desativar` | Desativar, sem remover histórico |
| GET | `/configuracao` | Consultar limite atual |
| PUT | `/configuracao` | Registrar nova configuração de limite (preserva anteriores) |
| POST | `/treinos` | Registrar sessão para jogador ativo, carga calculada automaticamente |
| GET | `/treinos` | Listar e filtrar treinos |
| GET | `/treinos?jogadorId=1` | Filtrar por atleta |
| GET | `/treinos?tipo=F` | Filtrar por tipo |
| GET | `/treinos?inicio=2026-11-23&fim=2026-11-29` | Filtrar período |
| GET | `/treinos/jogador/:id` | Histórico de treinos de jogador |
| DELETE | `/treinos/:codigo` | Excluir treino pelo código |
| GET | `/relatorios/semanal?data=2026-11-26` | Relatório da semana (segunda a domingo) |

### Exemplos de payload
**POST /jogadores**
```json
{"nome":"Nome do atleta","posicao":"M"}
```
Posições: `G`, `Z`, `M`, `A`.

**PUT /jogadores/:id**
```json
{"nome":"Nome atualizado","posicao":"A"}
```
A rota de atualização não permite reativar/desativar através de `ativo`; a desativação é via PATCH.

**PUT /configuracao** (cada atualização cria um registro de vigência, preservando o histórico)
```json
{"cargaMaximaSemanal":250,"dataVigencia":"2026-11-26"}
```

**POST /treinos**
```json
{"codigo":"TREINO-001","jogadorId":1,"dataTreino":"2026-11-26","tipo":"F","duracaoMin":60,"intensidade":8}
```
Tipo: `F` físico (1,5), `T` técnico (1,2), `E` estratégico (1,0). Carga = duração/10 × intensidade × multiplicador. A carga é calculada pelo servidor e não aceita valor enviado pelo cliente.

## Coerência e validações
- FK `jogadorId` e associação `Jogador.hasMany(Treino)` / `Treino.belongsTo(Jogador)`.
- Treino só pode ser cadastrado para atleta existente e ativo.
- Desativar jogador não apaga os treinos e não é exclusão física.
- Código do treino único; colisão retorna HTTP 409.
- Intensidade inteira de 1 a 10; duração inteira positiva; enums validados.
- Treinos são vinculados ao atleta por FK, não por nome, evitando duplicidade/ambiguidade.
- Configurações de limite são mantidas como histórico; relatórios escolhem a configuração mais recente aplicável à semana (vigência anterior ou igual ao início da semana, ou sem vigência).

## Relatório semanal
O relatório calcula semana de segunda a domingo e inclui total, carga e número de sessões por jogador, empates nos maiores/menores totais, atletas acima do limite, médias por tipo e métricas por posição. Ranking considera somente atletas que treinaram naquela semana. Empates são retornados como arrays. Se não houver sessões, os rankings ficam vazios e total/médias são zerados.

## Onde Sequelize é utilizado
Os models usam validações do Sequelize. Controllers e relatório utilizam `create`, `findAll`, `findByPk`, `findOne`, `update`, `destroy`, `include`, `Op.between`, `Op.lte`, `fn`/`col` (models estão preparados para consultas agregadas; consolidação semanal também agrega dados carregados por associação). Todas as operações de persistência usam Sequelize e async/await; não há SQL direto na lógica da API.

## Respostas e erros
JSON e códigos HTTP 200, 201, 400, 404, 409 e 500 conforme o caso. Mensagens genéricas de erro interno não expõem credenciais.
