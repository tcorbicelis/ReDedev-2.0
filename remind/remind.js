(() => {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  const mobile = window.matchMedia("(max-width: 850px)");

  const progress = document.querySelector(".reading-progress");
  const waves = document.querySelector(".ambient-waves");
  const particleContainer = document.querySelector(".particles");

  // Partículas: quantidade limitada para manter a página leve.
  function createParticles() {
    if (!particleContainer) return;

    particleContainer.replaceChildren();

    if (reducedMotion.matches) return;

    const count = mobile.matches ? 10 : 22;
    const fragment = document.createDocumentFragment();

    for (let index = 0; index < count; index++) {
      const particle = document.createElement("span");

      particle.className = "particle";
      particle.style.setProperty("--x", `${Math.random() * 100}%`);
      particle.style.setProperty("--y", `${Math.random() * 100}%`);
      particle.style.setProperty("--size", `${2 + Math.random() * 2}px`);
      particle.style.setProperty("--duration", `${12 + Math.random() * 14}s`);
      particle.style.setProperty("--delay", `${-Math.random() * 25}s`);

      fragment.appendChild(particle);
    }

    particleContainer.appendChild(fragment);
  }

  // Progresso da leitura e parallax suave.
  let scrollFrame = null;

  function updateScrollEffects() {
    const documentHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    const scrollPosition = Math.max(0, window.scrollY);

    const fraction = documentHeight > 0
      ? Math.min(1, scrollPosition / documentHeight)
      : 0;

    if (progress) {
      progress.style.transform = `scaleX(${fraction})`;
    }

    if (waves) {
      const offset = reducedMotion.matches || mobile.matches
        ? 0
        : -fraction * 65;

      waves.style.setProperty("--parallax-y", `${offset}px`);
    }

    scrollFrame = null;
  }

  function requestScrollUpdate() {
    if (scrollFrame !== null) return;

    scrollFrame = requestAnimationFrame(updateScrollEffects);
  }

  window.addEventListener("scroll", requestScrollUpdate, {
    passive: true
  });

  window.addEventListener("resize", requestScrollUpdate);

  window.addEventListener("load", requestScrollUpdate);

  // Entrada de conteúdo ao rolar.
  const revealElements = document.querySelectorAll(".reveal");

  let observer = null;

  function configureReveals() {
    observer?.disconnect();

    // Revela tudo antes de reavaliar as preferências.
    revealElements.forEach((element) => {
      element.classList.remove("is-pending");
    });

    if (
      reducedMotion.matches ||
      !("IntersectionObserver" in window)
    ) {
      document.documentElement.classList.remove("reveal-enabled");
      return;
    }

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.remove("is-pending");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.1
      }
    );

    document.documentElement.classList.add("reveal-enabled");

    revealElements.forEach((element) => {
      const bounds = element.getBoundingClientRect();

      // Não esconde elementos já vistos ou acima da tela.
      if (bounds.top < window.innerHeight) return;

      element.classList.add("is-pending");
      observer.observe(element);
    });
  }

  reducedMotion.addEventListener("change", () => {
    createParticles();
    configureReveals();
    requestScrollUpdate();
  });

  mobile.addEventListener("change", () => {
    createParticles();
    requestScrollUpdate();
  });

  createParticles();
  configureReveals();
  updateScrollEffects();
})();