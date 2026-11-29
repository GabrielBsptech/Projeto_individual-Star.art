var database = require("../database/config");

function salvarTentativa(idUsuario, quiz, acertos, total) {
    var sql = `
        INSERT INTO quiz_tentativa (fk_usuario, quiz, acertos, total)
        VALUES (?, ?, ?, ?);
    `;
    return database.executar(sql, [idUsuario, quiz, acertos, total]);
}

function buscarResumosPorUsuario(idUsuario) {
    var sql = `
        SELECT quiz,
               COUNT(*) AS qtd,
               SUM(acertos) AS acertos,
               SUM(total) AS total
        FROM quiz_tentativa
        WHERE fk_usuario = ?
        GROUP BY quiz;
    `;
    return database.executar(sql, [idUsuario]);
}

module.exports = {
    salvarTentativa,
    buscarResumosPorUsuario
};
