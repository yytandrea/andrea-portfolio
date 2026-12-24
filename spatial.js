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
    title: "On the Remnants of Society",
    desc: "Short description goes here. Add more text to test scrolling.",
    slides: [
      "assets/images/spatial/bivouac2.jpg",
      "assets/images/spatial/bivouac-2.jpg",
      "assets/images/spatial/bivouac-3.jpg"
    ]
  },
  kindergarten: {
    title: "Playtime",
    desc: "Description for the kindergarten project.",
    slides: [
      
      "assets/images/spatial/kindergarten-2.jpg"
    ]
  },
  la: {
    title: "Love Angeles",
    desc: "Description for the project.",
    slides: [
      "assets/images/spatial/la.jpg",
      "assets/images/spatial/la/portal-animation.MP4",
    ]
  }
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

// --- Deep link helpers (URL hash) ---
function parseHash() {
  // supports: #project=bivouac&slide=2
  const hash = window.location.hash.replace(/^#/, "");
  const params = new URLSearchParams(hash);
  const project = params.get("project");
  const slide = parseInt(params.get("slide") || "0", 10);
  return { project, slide: Number.isFinite(slide) ? slide : 0 };
}

function setHash(projectKey, slideIndex = 0) {
  const params = new URLSearchParams();
  params.set("project", projectKey);
  params.set("slide", String(slideIndex));
  history.replaceState(null, "", `#${params.toString()}`);
}

function clearHash() {
  history.replaceState(null, "", window.location.pathname + window.location.search);
}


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


function isVideoSrc(src) {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(src);
}

function makeSlideEl(src) {
  if (isVideoSrc(src)) {
    const v = document.createElement("video");
    v.src = src;
    v.muted = true;
    v.autoplay = true;
    v.loop = true;
    v.playsInline = true;
    v.preload = "metadata";

    v.controls = true;          // IMPORTANT: must be true
    v.className = "slide-media slide-video";

    return v;
  }



  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  img.className = "slide-media";
  return img;
}


// Open modal + Flip the clicked image into the slideshow
function openProjectFromImg(imgEl, startIndex = 0) {
  const key = (imgEl.dataset.project || "").trim();
  const project = PROJECTS[key];

  // Use project slides if available; otherwise fall back to clicked image only
  const slides = project?.slides?.length ? project.slides.slice() : [imgEl.src];
  const title = project?.title || "";
  const desc = project?.desc || "";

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
    index: startIndex,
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

  // Flip animation: move the actual clicked <img> into the modal for the intro
  const state = Flip.getState(imgEl);
  slideFrame.innerHTML = "";
  slideFrame.appendChild(imgEl);
  imgEl.style.opacity = "1";

  Flip.from(state, {
    duration: 0.6,
    ease: "power2.out",
    absolute: true,
    onComplete: () => {
      // After the Flip, render the real slide for startIndex
      renderSlide(startIndex);
    }
  });

  // Update URL immediately
  setHash(key, startIndex);
  updateArrows();
}


function renderSlide(index) {
  if (!active) return;

  const n = active.slides.length;
  active.index = (index + n) % n;

  // Remove the flipped-in grid img (we’ll put it back on close)
  // and replace with real slide media (img or video)
  slideFrame.innerHTML = "";
  slideFrame.appendChild(makeSlideEl(active.slides[active.index]));

  // If video, kick play
  const media = slideFrame.querySelector("video");
  if (media) media.play().catch(() => {});

  updateArrows();
  setHash(active.key, active.index);
}


// Update slideshow image without breaking layout
function showSlide(newIndex) {
  if (!active) return;

  // quick fade on the frame, then swap content
  gsap.to(slideFrame, {
    opacity: 0,
    duration: 0.18,
    onComplete: () => {
      renderSlide(newIndex);
      gsap.to(slideFrame, { opacity: 1, duration: 0.18 });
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

  // ensure the original grid image is in the modal temporarily so Flip can animate it back
  if (!imgEl.parentElement) {
    slideFrame.innerHTML = "";
    slideFrame.appendChild(imgEl);
  }

  const state = Flip.getState(imgEl);

  if (originalNextSibling) originalParent.insertBefore(imgEl, originalNextSibling);
  else originalParent.appendChild(imgEl);

  placeholderEl.remove();

  Flip.from(state, {
    duration: 0.55,
    ease: "power2.inOut",
    absolute: true,
    onComplete: () => {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      gallery.classList.remove("is-blurred");
      slideFrame.innerHTML = "";
      clearHash();
      active = null;
    }
  });
}


// Click handlers on the grid images
document.querySelectorAll(".img-item img").forEach(img => {
  img.addEventListener("click", (e) => openProjectFromImg(e.currentTarget, 0));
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


function openFromHashIfPresent() {
  const { project, slide } = parseHash();
  if (!project) return;

  const imgEl = document.querySelector(`.img-item img[data-project="${project}"]`);
  if (!imgEl) return;

  openProjectFromImg(imgEl, slide);
}

// open modal if URL has a project hash
window.addEventListener("load", openFromHashIfPresent);

// if hash changes while modal is open, jump slides; otherwise open modal
window.addEventListener("hashchange", () => {
  const { project, slide } = parseHash();

  if (!project) {
    if (active) closeModal();
    return;
  }

  if (active) {
    showSlide(slide);
  } else {
    openFromHashIfPresent();
  }
});
