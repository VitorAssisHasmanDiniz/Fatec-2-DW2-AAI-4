function calcularCarga(duracaoMin, intensidade, tipo) {
    if (!Number.isInteger(duracaoMin) || duracaoMin <= 0) throw new Error('A duração deve ser um inteiro positivo.')
    if (!Number.isInteger(intensidade) || intensidade < 1 || intensidade > 10) throw new Error('A intensidade deve ser um inteiro de 1 a 10.')
    const multiplicadores = { F: 1.5, T: 1.2, E: 1.0 }
    if (!multiplicadores[tipo]) throw new Error('Tipo de treino inválido.')
    return Number(((duracaoMin / 10) * intensidade * multiplicadores[tipo]).toFixed(2))
}
module.exports = calcularCarga
