 var hero = document.querySelector('.hero');
    var marte = document.querySelector('.marte');
    var texto = document.querySelector('.hero-texto');
    var fundo = document.querySelector('.estrelas');

    function animarHero() {
      var total = hero.offsetHeight - window.innerHeight;
      var p = window.scrollY / total;
      if (p < 0) p = 0;
      if (p > 1) p = 1;

      marte.style.transform = 'translateX(' + (p * 12) + 'vw) scale(' + (1 + p * 1.2) + ') rotate(' + (p * 30) + 'deg)';

      texto.style.opacity = 1 - p * 1.5;
      texto.style.transform = 'translateY(' + (-p * 80) + 'px)';

      fundo.style.transform = 'translateY(' + (p * 120) + 'px) scale(' + (1 + p * 0.15) + ')';
    }

    window.addEventListener('scroll', animarHero);
    animarHero();

    var navbar = document.getElementById('navbar');

    function encolherLogo() {
      if (window.scrollY > 50) {
        navbar.classList.add('pequena');
      } else {
        navbar.classList.remove('pequena');
      }
    }

    window.addEventListener('scroll', encolherLogo);
    encolherLogo();

    var observador = new IntersectionObserver(function (itens) {
      itens.forEach(function (item) {
        if (item.isIntersecting) {
          item.target.classList.add('visivel');
        }
      });
    }, { threshold: 0.2 });

    document.querySelectorAll('.aparecer').forEach(function (el) {
      observador.observe(el);
    });