gsap.registerPlugin(ScrollTrigger);

const lenis = window.Lenis && new Lenis({ duration: 0.5, easing: x => x });
if (lenis) {
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

const loader = document.querySelector("#loader");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (location.hash === "#projects" && performance.getEntriesByType("navigation")[0]?.type !== "reload") {
  loader.remove();
} else {
  gsap.timeline()
    .from("#loader h1", { scale: reducedMotion ? 1 : 2, opacity: 0, duration: 2.5, ease: "power3.inOut" })
    .to(loader, { opacity: 0, duration: 0.4, onComplete: () => loader.remove() }, 3);
}

const stack = document.querySelector(".gallery-stack");
const slideSteps = stack.children.length - 1;
if (!reducedMotion && slideSteps > 0) {
  gsap.to(stack, {
    xPercent: -100 * slideSteps,
    ease: "none",
    scrollTrigger: {
      trigger: ".highlights",
      start: "center center",
      end: () => "+=" + stack.offsetWidth * 1.25,
      scrub: true,
      snap: {
        snapTo: 1 / slideSteps,
        directional: false,
        inertia: false,
        duration: 0.25
      },
      pin: true,
      anticipatePin: 1
    }
  });
}

window.addEventListener("load", () => {
  ScrollTrigger.refresh();
  if (location.hash === "#projects") {
    document.querySelector("#projects").scrollIntoView();
  }
});
