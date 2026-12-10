(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  const progressTrack = document.createElement("div");
  const progressBar = document.createElement("span");
  Object.assign(progressTrack.style, {
    position: "fixed",
    zIndex: "10000",
    top: "0",
    right: "0",
    left: "0",
    height: "3px",
    pointerEvents: "none",
    background: "rgba(255, 255, 255, 0.08)",
  });
  Object.assign(progressBar.style, {
    display: "block",
    width: "100%",
    height: "100%",
    transform: "scaleX(0)",
    transformOrigin: "left center",
    background: "linear-gradient(90deg, #08a834, #63ffb4, #c7ff4a)",
    boxShadow: "0 0 12px rgba(71, 255, 165, 0.8)",
  });
  progressTrack.setAttribute("aria-hidden", "true");
  progressTrack.append(progressBar);
  document.body.append(progressTrack);

  let scrollUpdateQueued = false;
  function updateScrollProgress() {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
    progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
    scrollUpdateQueued = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (scrollUpdateQueued) return;
      scrollUpdateQueued = true;
      window.requestAnimationFrame(updateScrollProgress);
    },
    { passive: true },
  );
  window.addEventListener("resize", updateScrollProgress);
  updateScrollProgress();

  if (reduceMotion) return;

  const reveal = (element, delay = 0) => {
    element?.animate(
      [
        { opacity: 0, filter: "blur(7px)", transform: "translateY(28px) scale(0.985)" },
        { opacity: 1, filter: "blur(0)", transform: "translateY(0) scale(1)" },
      ],
      {
        duration: 780,
        delay,
        easing: "cubic-bezier(0.2, 0.75, 0.25, 1)",
        fill: "both",
      },
    );
  };

  const hero = document.querySelector(".Container-hero");
  const revealDelays = new Map();
  document.querySelectorAll("header .Container").forEach((element) => {
    revealDelays.set(element, 0);
  });

  document.querySelectorAll("section").forEach((section) => {
    const contentRoot = section.firstElementChild;
    if (!contentRoot) return;

    const sectionItems = Array.from(contentRoot.children).flatMap((element) => {
      if (element.matches(".LightBox, img")) return [];
      if (element.matches(".Before-After-Grid, .Kumpulan-Gallery")) {
        return Array.from(element.children).filter((child) => !child.matches(".LightBox, img"));
      }
      return [element];
    });

    sectionItems.forEach((element, index) => {
      revealDelays.set(element, index * 110);
    });
  });

  const revealTargets = Array.from(revealDelays.keys());
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          reveal(entry.target, revealDelays.get(entry.target) || 0);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -32px 0px" },
    );
    revealTargets.forEach((element) => revealObserver.observe(element));
  } else {
    revealTargets.forEach((element) => reveal(element));
  }

  if (!finePointer) return;

  const heroImage = hero?.querySelector(":scope > img");
  const spotlight = document.createElement("div");
  if (hero && heroImage) {
    Object.assign(spotlight.style, {
      position: "absolute",
      zIndex: "1",
      inset: "0",
      pointerEvents: "none",
      opacity: "0.75",
      background:
        "radial-gradient(circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(72, 255, 160, 0.22), transparent 30%)",
    });
    hero.append(spotlight);
    heroImage.style.transition = "transform 450ms cubic-bezier(0.2, 0.65, 0.3, 1)";

    hero.addEventListener("pointermove", (event) => {
      const bounds = hero.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      spotlight.style.setProperty("--spot-x", `${(x + 0.5) * 100}%`);
      spotlight.style.setProperty("--spot-y", `${(y + 0.5) * 100}%`);
      heroImage.style.transform = `translate3d(${x * 10}px, ${y * 8}px, 0) scale(1.035)`;
    });

    hero.addEventListener("pointerleave", () => {
      heroImage.style.transform = "";
      spotlight.style.setProperty("--spot-x", "50%");
      spotlight.style.setProperty("--spot-y", "50%");
    });
  }

  document.querySelectorAll(".download-btn").forEach((button) => {
    button.style.transition = "transform 180ms ease";
    button.addEventListener("pointermove", (event) => {
      const bounds = button.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      button.style.transform = `perspective(650px) rotateX(${-y * 7}deg) rotateY(${x * 9}deg) translateY(-3px)`;
    });
    button.addEventListener("pointerleave", () => {
      button.style.transform = "";
    });
  });

  document.querySelectorAll(".Before img, .After img").forEach((image) => {
    image.style.cursor = "zoom-in";
    image.style.transition = "transform 200ms ease";
    image.addEventListener("pointermove", (event) => {
      const bounds = image.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      image.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg) scale(1.025)`;
    });
    image.addEventListener("pointerleave", () => {
      image.style.transform = "";
    });
    image.addEventListener("click", () => {
      const lightbox = document.querySelector(".LightBox");
      const preview = document.querySelector("#lightbox-image");
      if (lightbox && preview) {
        requestAnimationFrame(() => {
          if (getComputedStyle(lightbox).display === "none") return;
          lightbox.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 260,
            easing: "ease-out",
          });
          preview.animate(
            [
              { opacity: 0, transform: "scale(0.94) translateY(12px)" },
              { opacity: 1, transform: "scale(1) translateY(0)" },
            ],
            { duration: 340, easing: "cubic-bezier(0.2, 0.8, 0.25, 1)" },
          );
        });
      }
    });
  });
})();
