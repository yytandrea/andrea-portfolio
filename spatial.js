gsap.registerPlugin (Flip);
gsap.registerPlugin (ScrollTrigger);

// Init Lenis//
const lenis = new Lenis({
    duration: 0.5,
    easing: (x) => x,
    smooth:true,
});
  
function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// Synchronize Lenis scrolling with GSAP's ScrollTrigger plugin
lenis.on('scroll', ScrollTrigger.update);

// Add Lenis's requestAnimationFrame (raf) method to GSAP's ticker
// This ensures Lenis's smooth scroll animation updates on each GSAP tick
gsap.ticker.add((time) => {
  lenis.raf(time * 1000); // Convert time from seconds to milliseconds
});

// Disable lag smoothing in GSAP to prevent any delay in scroll animations
gsap.ticker.lagSmoothing(0);

// --- Data for each project (edit paths/titles/descriptions) ---
const PROJECTS = {
  bivouac: {
    title: "On the remnants of society",
    desc: "Short description goes here. Add more text to test scrolling.",
    slides: [
      "assets/images/spatial/bivouac.png",
      "assets/images/spatial/bivouac-2.jpg",
      "assets/images/spatial/bivouac-3.jpg"
    ]
  },
  kindergarten: {
    title: "Playtime",
    desc: "Description for the kindergarten project.",
    slides: [
      "assets/images/spatial/kindergarten.JPG",
      "assets/images/spatial/kindergarten-2.jpg"
    ]
  }
  // Add more keys matching your img alt (or switch to data-project attributes)
};

// --- Elements ---
const gallery = document.querySelector(".image-gallery");
const modal = document.getElementById("projectModal");
const box = document.getElementById("projectBox");
const slideFrame = document.getElementById("slideFrame");
const titleEl = document.getElementById("projectTitle");
const descEl = document.getElementById("projectDesc");

const closeBtn = document.getElementById("modalClose");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

let active = null;          // { key, slides, index, imgEl, placeholderEl, originalParent, originalNextSibling, originalSrc }

// Size modal box to 80% of <main> and keep it below the nav bar
function layoutModal() {
  const topbar = document.getElementById("topbar");
  const main = document.querySelector("main");

  const navRect = topbar.getBoundingClientRect();
  const mainRect = main.getBoundingClientRect();

  const padding = 16;
  const availableTop = navRect.bottom + padding;

  // visible height under nav (viewport-based, stable)
  const visibleMainHeight = window.innerHeight - availableTop - padding;

  modal.style.top = `${availableTop}px`;
  modal.style.height = `${visibleMainHeight}px`;

  // width based on main's visible width
  const boxW = Math.floor(mainRect.width * 0.8);

  // 🔴 CHANGE IS HERE: 90% instead of 80%
  const boxH = Math.floor(visibleMainHeight * 0.9);

  box.style.width = `${boxW}px`;
  box.style.height = `${boxH}px`;
}


// Open modal + Flip the clicked image into the slideshow
function openProjectFromImg(imgEl) {
  const key = (imgEl.getAttribute("alt") || "").trim();
  const project = PROJECTS[key];

  // If no project data found, still open with just this image
  const slides = project?.slides?.length ? project.slides.slice() : [imgEl.src];
  const title = project?.title || "";
  const desc = project?.desc || "";

  // Make the clicked image be slide #1 (index 0)
  // Ensure slides[0] matches clicked image src if you want exact
  slides[0] = imgEl.getAttribute("src");

  // Save original placement so we can return it on close
  const placeholder = document.createElement("div");
  placeholder.className = "img-placeholder";
  placeholder.style.width = "100%";
  placeholder.style.height = "100%";
  placeholder.style.display = "block";

  const originalParent = imgEl.parentElement;
  const originalNextSibling = imgEl.nextSibling;
  originalParent.insertBefore(placeholder, imgEl);

  active = {
    key,
    slides,
    index: 0,
    imgEl,
    placeholderEl: placeholder,
    originalParent,
    originalNextSibling,
    originalSrc: imgEl.getAttribute("src")
  };

  // Fill text
  titleEl.textContent = title;
  descEl.textContent = desc;

  // Show modal + blur gallery
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  gallery.classList.add("is-blurred");

  layoutModal();

  // Flip animation: capture state, move element, animate
  const state = Flip.getState(imgEl);
  slideFrame.innerHTML = "";           // clear existing
  slideFrame.appendChild(imgEl);       // move the actual img into the modal
  imgEl.style.opacity = "1";           // reset if hover affected it

  Flip.from(state, {
    duration: 0.6,
    ease: "power2.out",
    absolute: true
  });

  updateArrows();
}

// Update slideshow image without breaking layout
function showSlide(newIndex) {
  if (!active) return;

  const n = active.slides.length;
  active.index = (newIndex + n) % n;

  // Fade swap src
  const img = active.imgEl;
  gsap.to(img, {
    opacity: 0,
    duration: 0.18,
    onComplete: () => {
      img.src = active.slides[active.index];
      gsap.to(img, { opacity: 1, duration: 0.18 });
      updateArrows();
    }
  });
}

function updateArrows() {
  if (!active) return;
  const many = active.slides.length > 1;
  prevBtn.disabled = !many;
  nextBtn.disabled = !many;
  prevBtn.style.opacity = many ? "1" : "0.4";
  nextBtn.style.opacity = many ? "1" : "0.4";
}

// Close modal and return the image to its grid spot
function closeModal() {
  if (!active) return;

  const { imgEl, placeholderEl, originalParent, originalNextSibling } = active;

  // Flip back
  const state = Flip.getState(imgEl);

  // Put image back where it came from
  if (originalNextSibling) originalParent.insertBefore(imgEl, originalNextSibling);
  else originalParent.appendChild(imgEl);

  // Remove placeholder
  placeholderEl.remove();

  Flip.from(state, {
    duration: 0.55,
    ease: "power2.inOut",
    absolute: true,
    onComplete: () => {
      // Hide modal + unblur
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      gallery.classList.remove("is-blurred");
      slideFrame.innerHTML = ""; // cleanup
      active = null;
    }
  });
}

// Click handlers on the grid images
document.querySelectorAll(".img-item img").forEach(img => {
  img.addEventListener("click", (e) => openProjectFromImg(e.currentTarget));
});

// Slideshow arrows
prevBtn.addEventListener("click", () => showSlide(active.index - 1));
nextBtn.addEventListener("click", () => showSlide(active.index + 1));

// Close actions
closeBtn.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  // click outside the box closes
  if (e.target === modal) closeModal();
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});
window.addEventListener("resize", () => {
  if (modal.classList.contains("is-open")) layoutModal();
});
