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


  
// Animate loader sequence
/*window.addEventListener("load",()=>{

  const loader = document.getElementById("loader");

  function loaderIntro(){
    const loaderChildren = Array.from(loader.children);
    let tl = gsap.timeline();

    loaderChildren.forEach((element, index) => {
      tl.from(element, {
        x: 100,
        opacity: 0,
        duration: loaderChildren.length - index ,
        ease: "power3.inOut"
      }, index*1.5);
    });
    return tl;
  }
  
  function loaderOutro(){

    const pairs = [
      { item: ".loader-name", newContainer: ".nav-name" },
      { item: ".loader-icon-spatial", newContainer: ".nav-spatial" },
      { item: ".loader-icon-visual", newContainer: ".nav-visual" },
      { item: ".loader-icon-interactive", newContainer: ".nav-interactive" }
    ];

    pairs.forEach(({ item, newContainer }) => {
      const element = document.querySelector(item);
      const target = document.querySelector(newContainer);
      const state = Flip.getState(element);

      target.appendChild(element); // move element to target

      Flip.from(state, {
        duration: 1,
        ease: "power2.inOut",
        absolute: true,
        scale: true
      });
    });

  }


  function loaderRemove(){
    const tl = gsap.timeline();
    tl.to(loader, {
      opacity: 0,
      duration: 2,
      onComplete: () => loader.remove()
    });
    return tl;
  }


  let tlLoader=gsap.timeline()
    .add(loaderIntro())
    .add(()=>loaderOutro())
    .add(loaderRemove());
});
*/


window.addEventListener("load", () =>{

  const body = document.querySelector("body");

  const initImgs = document.querySelectorAll(".init-img");
  const initImgTargets = document.querySelectorAll(".initNewContainer");

  function initSequence(index){

    const initImgState = Flip.getState(initImgs[index]);
    initImgTargets[index].appendChild(initImgs[index]);
    

    document.body.style.overflow = 'hidden';

    Flip.from(initImgState, {
      duration: 2,
      ease: "power2.inOut",
      absolute: true,
      scale: true,
      onComplete:()=>{
    
      }
    })
  };

   

  
  const gallerySlides = document.querySelectorAll(".gallery-slide");
  gallerySlides.forEach(slide =>{
    slide.setAttribute("style", `width:${body.offsetWidth-100}px`)
  });
  const gallery = document.querySelector(".gallery-stack");
  const numSlides = gallery.children.length;

  const tlSpatial = gsap.timeline({
    scrollTrigger:{
      trigger: ".home-spatial",
      start:"top 80px",
      end: () => `+=${gallery.offsetWidth}`,
      scrub: true,
      pin:true,
      anticipatePin:1 ,
      markers:true
    },

  })

  tlSpatial.call(() => initSequence(0))              
  .to(gallery, { 
      xPercent: -100 * (numSlides - 1), 
      ease: "none" 
    });
 

  const shelf = document.querySelector(".visual-shelf");
  shelf.setAttribute("style",`width:${body.offsetWidth-100}px`);
  const text = document.querySelector(".visual-text");
 
  const tlVisual = gsap.timeline({
    scrollTrigger:{
      trigger: ".home-visual",
      start: 'top 100px',
      end: () => `+=${shelf.scrollHeight-text.clientHeight}`,
      scrub:true,
      pin:text,
    } 
  })
  
  //tlVisual.add(()=>initSequence(1))
   // .to(text,{},">1")

    

  const track = document.querySelector(".interactive-track");
  const intText = document.querySelector(".interactive-text");
  const interactive = document.querySelector(".home-interactive")
  const intTitle = document.querySelector(".interactive-title");
  //interactive.setAttribute("style",`width:${body.offsetWidth-100}px`);


  function syncInteractiveHeights() {
    const h = track.offsetHeight;
    interactive.style.minHeight = `${h}px`;
    intText.style.height = `${h}px`;
  }

  syncInteractiveHeights();


  gsap.to(intText,{
    scrollTrigger:{
      trigger: ".home-interactive",
      start: 'top 100px',
      end: () => `+=${track.scrollHeight} bottom`,
      scrub:true,
      pin:intTitle,
      invalidateOnRefresh: true
    }
  })

  
  requestAnimationFrame(() => ScrollTrigger.refresh());

  window.addEventListener("resize", () => {
    syncInteractiveHeights();
    ScrollTrigger.refresh();
  });
  
  const images = [
    "assets/images/interactive/persian-rug.mp4",
    "assets/images/interactive/brand-redesign.mp4",
    "assets/images/interactive/retro-insta.mp4",
    "assets/images/interactive/snake.mp4"
  ]

  const trackItems = document.querySelectorAll(".track-item");
  const imgWrapper = document.querySelector(".img-wrapper");
  


  trackItems.forEach((trackItem, index) => {
    trackItem.addEventListener("mouseenter", () => {
      imgWrapper.innerHTML = "";

      const video = document.createElement("video");
      video.src = images[index];

      video.muted = true;
      video.autoplay = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "metadata";   // better for heavy files
      video.controls = false;

      imgWrapper.appendChild(video);

      // ensure playback starts
      video.addEventListener("canplay", () => {
        video.play().catch(() => {});
      });
    });

    trackItem.addEventListener("mouseleave", () => {
      imgWrapper.innerHTML = "";
    });
  });




})

