CREATE DATABASE IF NOT EXISTS star_art;
USE star_art;

CREATE TABLE usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,
    dt_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE quiz_tentativa (
    id INT PRIMARY KEY AUTO_INCREMENT,
    fk_usuario INT NOT NULL,
    quiz VARCHAR(100) NOT NULL,
    acertos INT NOT NULL,
    total INT NOT NULL,
    dt_tentativa TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (fk_usuario) REFERENCES usuarios(id)
);

-- TESTE PARA VER TODOS OS USUARIOS, QUIZ DOS USUARIOS 
select * from quiz_tentativa;
select * from usuarios;

--MOSTRA O NOME, QUIZ E OS ACERTOS DE CADA USUARIO
SELECT u.nome as Nome, 
		q.quiz as Quiz,
        q.acertos as Acertos
FROM usuarios u
LEFT JOIN quiz_tentativa q ON q.fk_usuario = u.id;

--MOSTRA O ID DO USUARIO, NOME E AS TENTATIVAS CASO HOUVER USUARIOS COM O MESMO NOME
SELECT  u.id   AS id_usuario,
        u.nome AS Nome,
        COUNT(q.id) AS tentativas
FROM usuarios u
LEFT JOIN quiz_tentativa q ON q.fk_usuario = u.id
GROUP BY u.id, u.nome
ORDER BY u.nome, u.id;


--MOSTRA UMA DETERMINADA PORCENTAGEM DE UM QUIZ FEITO
SELECT quiz AS tema, 
       ROUND((SUM(acertos) / SUM(total)) * 100, 2) AS percentual 
       FROM quiz_tentativa 
       WHERE fk_usuario = 2 --Id de exemplo
       AND quiz = 'Sistema solar'; --quiz de explo


--MOSTRA OS ACERTOS TOTAL E O TOTAL DE QUESTÕES E O PERCENTUAL DE TUDO DE UM USUARIO ESPECIFICO
SELECT
  quiz AS tema,
  COUNT(*) AS tentativas,
  SUM(acertos) AS acertos,
  SUM(total) AS total,
  ROUND((SUM(acertos) / SUM(total)) * 100, 2) AS percentual
FROM quiz_tentativa
WHERE fk_usuario = 2 --Id de exemplo
GROUP BY quiz;



--MUDA O NOME DO USUARIO PARA OUTRO
UPDATE usuarios SET nome = 'Gabriel santos' WHERE id = 1;


--INDENTIFICA O ID E O TOTAL DO QUIZ DO USUARIO
SELECT id, quiz, acertos, total
       FROM quiz_tentativa
WHERE fk_usuario = 2 --Id de exemplo
ORDER BY dt_tentativa DESC;


--ALTERA O RESULTADO DE UM QUIZ ESPECIXFICO
UPDATE quiz_tentativa
       SET acertos = 5, -- EXEMPLO DE ACERTOS
    total = 5 -- QUANTIDADE TOTAL DO QUIZ 
WHERE id = 3 -- ID DE EXEMPLO DA TENTATIVA
  AND fk_usuario = 2; -- ID DE USUARIO DE EXEMPLO