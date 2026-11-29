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


--MUDA O NOME DO USUARIO PARA OUTRO
UPDATE usuarios SET nome = 'Gabriel santos' WHERE id = 1;


-- Altera a tentativa de quiz com id = 6: passa ela para o usuário 5 e deixa o resultado em 5 acertos de 5 questões (100%).
UPDATE quiz_tentativa SET fk_usuario = 5, acertos = 5, total = 5 WHERE id = 6;