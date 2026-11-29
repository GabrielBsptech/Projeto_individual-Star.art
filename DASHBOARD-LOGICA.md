# Dashboard — como os dados funcionam

Documento de apoio para entender o caminho do dado no projeto **Star.art**:
da **inserção** (quando o quiz é respondido) até a **leitura** (quando a dashboard é aberta).

---

## 1. Visão geral: duas viagens

```
FIM DO QUIZ
quiz.js
  → POST /quiz/salvar
  → routes/quiz.js
  → quizController.salvar
  → quizModel.salvarTentativa
  → INSERT no banco

ABRE A DASHBOARD
dashboard.js
  → GET /quiz/dashboard/:idUsuario
  → routes/quiz.js
  → quizController.dashboard
  → quizModel.buscarResumosPorUsuario
  → SELECT no banco
```

O banco **só guarda tentativas**. Quem faz as contas (contar e somar) é o `SELECT ... GROUP BY quiz`.
O `dashboard.js` apenas **casa** cada assunto da lista `QUIZZES` com a linha vinda do SQL e **formata** os números.

---

## 2. Estrutura usada no banco

Tabela `quiz_tentativa` (uma linha = uma tentativa de um quiz):

| Coluna | Significado |
|---|---|
| `id` | id único da tentativa (auto-incremento) — **não** identifica o quiz |
| `fk_usuario` | id do usuário (`usuarios.id`) |
| `quiz` | nome do assunto, exatamente como em `QUIZZES` |
| `acertos` | quantas acertou naquela tentativa |
| `total` | quantas questões tinha o quiz |
| `dt_tentativa` | data/hora (padrão `CURRENT_TIMESTAMP`) |

> Observação: o script do projeto (`src/database/script-star-art.sql`) usa `fk_usuario` e `usuarios.id`.

---

## 3. Inserção (guardar a tentativa)

| O que acontece | Onde está |
|---|---|
| Ao terminar, `mostrarResultado()` chama `salvarResultado(quiz)` | `public/js/quiz.js:135-141` (chamada na 139) |
| Monta o `POST` com `idUsuario`, `quiz: quiz.nome`, `acertos`, `total` | `public/js/quiz.js:119-128` |
| Rota recebe `POST /quiz/salvar` | `src/routes/quiz.js:6-8` |
| Controller valida e chama o model | `src/controllers/quizController.js:3-22` |
| `INSERT` de **uma linha** por tentativa | `src/models/quizModel.js:3-9` |

SQL da inserção (`src/models/quizModel.js:5`):

```sql
INSERT INTO quiz_tentativa (fk_usuario, quiz, acertos, total) VALUES (?, ?, ?, ?);
```

---

## 4. Leitura (buscar para a dashboard)

| O que acontece | Onde está |
|---|---|
| `carregarDashboard()` faz `GET /quiz/dashboard/<idUsuario>` | `public/js/dashboard.js:253-254` |
| Rota recebe `GET /quiz/dashboard/:idUsuario` | `src/routes/quiz.js:10-12` |
| Controller pega o id e chama o model | `src/controllers/quizController.js:32-39` |
| `SELECT` que **conta e soma** por assunto | `src/models/quizModel.js:11-22` |

SQL da leitura (`src/models/quizModel.js:12`):

```sql
SELECT quiz,
       COUNT(*)   AS qtd,
       SUM(acertos) AS acertos,
       SUM(total)   AS total
FROM quiz_tentativa
WHERE fk_usuario = ?
GROUP BY quiz;
```

O `GROUP BY quiz` transforma várias linhas em **uma linha por assunto**, já com:
- `qtd` = quantas tentativas,
- `acertos` = soma dos acertos,
- `total` = soma das questões.

Exemplo de resposta (JSON):

```json
[ { "quiz": "Sistema Solar", "qtd": 3, "acertos": 12, "total": 15 } ]
```

---

## 5. Lista de quizzes (fonte da verdade)

- **Arquivo:** `public/js/quiz-data.js`
- **Variável:** `const QUIZZES` (linha 1)
- **Nomes/ordem:** `Sistema Solar` (3), `Exoplanetas` (14), `Buracos Negros` (25), `Galáxias` (36)
- É a mesma lista que o quiz usa para gravar (`quiz.js:124` → `quiz: quiz.nome`).
- O total `N` dos KPIs vem de `QUIZZES.length` (nunca um número fixo).
- A dashboard carrega esse arquivo via `public/dashboard.html` (antes de `js/dashboard.js`).

---

## 6. A ponte: lista + casamento (`montarModulos`)

`public/js/dashboard.js:34-61` percorre `QUIZZES` e, para cada assunto, procura a linha do SQL com o **mesmo nome** (`42-45`). Se não achar, completa com zero (`48-50`):

```js
const qtd = resumo ? Number(resumo.qtd) : 0;
```

Calcula a média **daquele assunto** (`52-55`):

```js
media = (acertos / total) * 100;   // só se qtd > 0 e total > 0
```

Resultado: um array `modulos` **sempre com os 4 assuntos na ordem**, mesmo os sem tentativa (`media = null`).

---

## 7. KPIs — `mostrarKpis` em `dashboard.js:63-88`

### KPI 1 — Assuntos respondidos (`64-69`, exibição em `80`)

```js
if (modulos[i].qtd > 0) respondidos++;
...
"statStudied" = respondidos + "/" + QUIZZES.length;
```

Conta quantos itens da lista têm `qtd > 0`. Como percorre `modulos` (que vem de `QUIZZES`), conta **apenas assuntos da lista**.
Exemplo: Sistema Solar, Exoplanetas e Buracos Negros feitos → **3/4**.

### KPI 2 — Quizzes realizados (`71-78`, exibição em `81`)

```js
tentativas += Number(resumos[i].qtd);
```

Soma a quantidade de tentativas de todas as linhas do SQL = total de tentativas.
Exemplo: **6**.

### KPI 3 — Média de acertos (`72-78`, exibição em `83-87`)

```js
acertos += ...;
total   += ...;
Math.round((acertos / total) * 100) + "%";   // se total > 0
"statAverage" = "—";                          // se não houver tentativa
```

Fórmula: **soma dos acertos ÷ soma das questões × 100**.
Exemplo: 19 acertos ÷ 30 questões = **63%**. Sem dados → **"—"**.

---

## 8. Gráfico 1 — Média por assunto (`dashboard.js:182-251`)

- Monta `nomes`, `medias` e `cores` a partir de `modulos` (`186-194`).
- **Altura da barra** = `modulos[i].media` (a % calculada em `montarModulos:54`), no eixo de 0 a 100 (`216-228`).
- **Cor** via `corDaBarra` (`11-22`):
  - `media === null` → transparente (sem barra)
  - `>= 70` → verde (`#22c55e`)
  - `>= 50` → amarelo (`#eab308`)
  - abaixo de 50 → vermelho (`#ef4444`)
- **% acima da barra** → `pluginValores` (`153-180`): se `null`, escreve `"—"` (`168-170`); senão, valor arredondado (`172-174`).
- **Linha tracejada de 70%** → `pluginLinhaMeta` (`128-151`).

Exemplo: Sistema Solar 12/15 = 80%, Exoplanetas 5/10 = 50%, Buracos Negros 2/5 = 40%, Galáxias sem dados.

---

## 9. Gráfico 2 — Estado dos módulos (`dashboard.js:90-126`)

- **Status** em `statusDoModulo` (`24-32`):
  - `qtd === 0` → "Não iniciado" (cinza)
  - `media >= 70` → "Concluído" (verde)
  - senão → "Em andamento" (amarelo)
- **Numeração** 01, 02, 03... em `97`.
- **Texto de baixo** (`99-107`): "N tentativa(s) · média X%" ou "Sem tentativas ainda".



## 10. Resumo em uma frase

O banco **guarda tentativas** (`INSERT`); o `SELECT ... GROUP BY quiz` **conta e soma por assunto**; e o `dashboard.js` **casa** cada assunto de `QUIZZES` com a linha do SQL e **formata** os 3 KPIs e os 2 gráficos.

---

