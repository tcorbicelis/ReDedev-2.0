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

// Menu mobile do ReMind.
(() => {
  const header = document.querySelector(".page-header");
  const toggle = document.querySelector("#remind-menu-toggle");
  const nav = document.querySelector("#remind-navigation");

  if (!header || !toggle || !nav) return;

  const mobileMenu = window.matchMedia("(max-width: 850px)");

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute(
      "aria-label",
      open ? "Fechar menu" : "Abrir menu"
    );

    nav.classList.toggle("is-open", open);
  }

  function updateLayout() {
    // Evita manter o foco em um link que será escondido.
    if (mobileMenu.matches && nav.contains(document.activeElement)) {
      toggle.focus();
    }

    setOpen(false);
  }

  toggle.hidden = false;
  header.classList.add("menu-ready");

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    setOpen(!open);
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (!mobileMenu.matches) return;

      toggle.focus({ preventScroll: true });
      setOpen(false);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      mobileMenu.matches &&
      toggle.getAttribute("aria-expanded") === "true"
    ) {
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (mobileMenu.matches && !header.contains(event.target)) {
      setOpen(false);
    }
  });

  // Fecha quando a navegação por teclado sai do cabeçalho.
  document.addEventListener("focusin", (event) => {
    if (mobileMenu.matches && !header.contains(event.target)) {
      setOpen(false);
    }
  });

  mobileMenu.addEventListener("change", updateLayout);
  updateLayout();
})();