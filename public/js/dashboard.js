const nomeUsuario = sessionStorage.NOME_USUARIO;
const idUsuario = sessionStorage.ID_USUARIO;

function pegarElemento(id) {
  return document.getElementById(id);
}

pegarElemento("greeting").textContent =
  "Olá, " + (nomeUsuario || "Usuário") + "! Bem-vindo ao dashboard";

function corDaBarra(media) {
  if (media === null) {
    return "rgba(0,0,0,0)";
  }
  if (media >= 70) {
    return "#22c55e";
  }
  if (media >= 50) {
    return "#eab308";
  }
  return "#ef4444";
}

function statusDoModulo(modulo) {
  if (modulo.qtd === 0) {
    return { texto: "Não iniciado", classe: "nao-iniciado" };
  }
  if (modulo.media !== null && modulo.media >= 70) {
    return { texto: "Concluído", classe: "dominado" };
  }
  return { texto: "Em andamento", classe: "andamento" };
}

function montarModulos(resumos) {
  const modulos = [];

  for (let i = 0; i < QUIZZES.length; i++) {
    const nome = QUIZZES[i].nome;
    let resumo = null;

    for (let j = 0; j < resumos.length; j++) {
      if (resumos[j].quiz === nome) {
        resumo = resumos[j];
        break;
      }
    }

    const qtd = resumo ? Number(resumo.qtd) : 0;
    const acertos = resumo ? Number(resumo.acertos) : 0;
    const total = resumo ? Number(resumo.total) : 0;

    let media = null;
    if (qtd > 0 && total > 0) {
      media = (acertos / total) * 100;
    }

    modulos.push({ nome: nome, qtd: qtd, media: media });
  }

  return modulos;
}

function mostrarKpis(modulos, resumos) {
  let respondidos = 0;
  for (let i = 0; i < modulos.length; i++) {
    if (modulos[i].qtd > 0) {
      respondidos++;
    }
  }

  let tentativas = 0;
  let acertos = 0;
  let total = 0;
  for (let i = 0; i < resumos.length; i++) {
    tentativas += Number(resumos[i].qtd);
    acertos += Number(resumos[i].acertos);
    total += Number(resumos[i].total);
  }

  pegarElemento("statStudied").textContent = respondidos + "/" + QUIZZES.length;
  pegarElemento("statAttempts").textContent = tentativas;

  if (total > 0) {
    pegarElemento("statAverage").textContent = Math.round((acertos / total) * 100) + "%";
  } else {
    pegarElemento("statAverage").textContent = "—";
  }
}

function mostrarModulos(modulos) {
  const lista = pegarElemento("modulesList");
  lista.innerHTML = "";

  for (let i = 0; i < modulos.length; i++) {
    const modulo = modulos[i];
    const status = statusDoModulo(modulo);
    const numero = String(i + 1).padStart(2, "0");

    let meta;
    if (modulo.qtd === 0) {
      meta = "Sem tentativas ainda";
    } else {
      meta = modulo.qtd + (modulo.qtd > 1 ? " tentativas" : " tentativa");
      if (modulo.media !== null) {
        meta = meta + " · média " + Math.round(modulo.media) + "%";
      }
    }

    const elemento = document.createElement("div");
    elemento.className = "module";
    elemento.innerHTML =
      '<div class="row">' +
        '<span class="module-name">' + numero + " " + modulo.nome + "</span>" +
        '<span class="badge ' + status.classe + '">' + status.texto + "</span>" +
      "</div>" +
      '<span class="module-meta">' + meta + "</span>";
    lista.appendChild(elemento);
  }

  const botao = pegarElemento("btnStart");
  botao.hidden = false;
  botao.textContent = "Fazer novo quiz";
  botao.onclick = function () {
    window.location.href = "quiz.html";
  };
}

const pluginLinhaMeta = {
  id: "linhaMeta",
  afterDatasetsDraw: function (grafico) {
    const ctx = grafico.ctx;
    const area = grafico.chartArea;
    const y = grafico.scales.y.getPixelForValue(70);

    ctx.save();
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(area.left, y);
    ctx.lineTo(area.right, y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "600 12px Inter, system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText("Meta 70%", area.right, y - 4);
    ctx.restore();
  }
};

const pluginValores = {
  id: "valores",
  afterDatasetsDraw: function (grafico) {
    const ctx = grafico.ctx;
    const area = grafico.chartArea;
    const valores = grafico.data.datasets[0].data;

    ctx.save();
    ctx.font = "600 14px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";

    for (let i = 0; i < valores.length; i++) {
      const x = grafico.scales.x.getPixelForValue(i);

      if (valores[i] === null) {
        ctx.fillStyle = "#8a8a8a";
        ctx.fillText("—", x, area.bottom - 6);
      } else {
        const barra = grafico.getDatasetMeta(0).data[i];
        ctx.fillStyle = "#e5e5e5";
        ctx.fillText(Math.round(valores[i]) + "%", x, barra.y - 6);
      }
    }

    ctx.restore();
  }
};

function mostrarGrafico(modulos) {
  Chart.defaults.font.family = "Inter, system-ui, sans-serif";
  Chart.defaults.color = "#b5b5b5";

  const nomes = [];
  const medias = [];
  const cores = [];

  for (let i = 0; i < modulos.length; i++) {
    nomes.push(modulos[i].nome);
    medias.push(modulos[i].media);
    cores.push(corDaBarra(modulos[i].media));
  }

  new Chart(pegarElemento("chartModules"), {
    type: "bar",
    data: {
      labels: nomes,
      datasets: [
        {
          label: "Média de acertos",
          data: medias,
          backgroundColor: cores,
          borderRadius: 4,
          barPercentage: 0.3,
          categoryPercentage: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: { top: 24 } },
      scales: {
        y: {
          min: 0,
          max: 100,
          ticks: {
            stepSize: 25,
            callback: function (valor) {
              return valor + "%";
            },
            font: { size: 14, weight: "600" }
          },
          grid: { color: "#2d2d2d" },
          border: { display: false }
        },
        x: {
          ticks: { font: { size: 14, weight: "600" } },
          grid: { display: false },
          border: { color: "#2d2d2d" }
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (contexto) {
              if (contexto.parsed.y === null) {
                return "Sem avaliação";
              }
              return Math.round(contexto.parsed.y) + "%";
            }
          }
        }
      }
    },
    plugins: [pluginLinhaMeta, pluginValores]
  });
}

function carregarDashboard() {
  fetch("/quiz/dashboard/" + idUsuario)
    .then(function (resposta) {
      if (resposta.ok) {
        return resposta.json();
      }
      return [];
    })
    .catch(function (erro) {
      console.error("Erro ao carregar os dados do quiz:", erro);
      return [];
    })
    .then(function (resumos) {
      const modulos = montarModulos(resumos);
      mostrarKpis(modulos, resumos);
      mostrarModulos(modulos);
      mostrarGrafico(modulos);
    });
}

carregarDashboard();
