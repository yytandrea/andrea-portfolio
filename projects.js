const webImages = (folder, names, prefix = "") => names.split(" ").map(name => folder + "/web/" + prefix + name + ".jpg");
const knollRows = [
  "1.1 1.2 1.3 2.1 2.2",
  "2.3 2.3.0 2.3.1 2.4 3.1 3.2 3.3",
  "4.1 4.2 4.3 4.4",
  "5.1 5.2 5.3 5.4",
  "5.5 5.6 5.7"
].map(names => webImages("211", names));
const fireStationRows = [
  ["212/1.1.jpg", "212/1.2.jpg", "212/1.3.jpg", "212/1.4.jpg", "212/1.5.jpg", "212/1.6.jpg"],
  ["212/2.1.png", "212/2.2.png", "212/2.3.jpg"],
  ["212/3 (1).jpg"],
  ["212/3 (5).jpg", "212/3 (6).jpg", "212/3 (7).jpg", "212/3 (8).jpg", "212/4 (1).jpg", "212/4 (2).jpg"],
  ["212/3 (2).jpg", "212/3 (3).jpg", "212/3 (4).jpg"],
  ["212/5 (2).png", "212/5 (3).png"],
  ["212/5 (4).png", "212/5 (5).png", "212/5 (6).png"]
];
const columnHabitatRows = [
  ["311/1 (0).png", "311/1 (1).jpg", "311/web/1 (2).jpg", "311/web/1 (3).jpg", "311/web/2 (1).jpg", "311/web/2 (2).jpg"],
  ["311/web/3 (1).jpg", "311/web/3 (2).jpg", "311/web/3 (3).jpg"],
  ["311/web/3 (4).jpg", "311/web/4 (1).jpg", "311/4 (1).png", "311/web/4 (3).jpg"],
  ["311/web/5 (1).jpg", "311/web/5 (2).jpg", "311/5(3).jpg", "311/5 (4).jpg", "311/web/5 (5).jpg"]
];
const laImages = (...names) => names.map(name => "312/web/" + name + ".jpg");
const loveAngelesRows = [
  laImages("0", "1 (0)"),
  laImages("1 (1)", "1 (2)", "1 (3)", "1 (4)"),
  ["312/portal-web.mp4"],
  laImages("2 (2)", "2 (4)", "2 (5)"),
  laImages("2 (6)", "3"),
  laImages("4 (1)", "4 (2)", "4 (3)"),
  ["312/4 (4).mp4"],
  laImages("5 (1)", "5 (2)", "5 (3)", "5 (5)"),
  laImages("6(1)"),
  laImages("6(1.5)", "6(2)"),
  laImages("6(3)", "6(5)"),
  laImages("7(1)", "7(2)", "7(3)")
];
const treehouseRows = [
  ["411a/1 (1).png", "411a/1 (3).png", "411a/1 (4).png"],
  ["411a/1 (5).png"]
];
const ghirlandaioRows = [
  ["Ghirlandaio/web/1(1).jpg", "Ghirlandaio/1(2).jpg"],
  ["Ghirlandaio/web/2 (1).jpg", "Ghirlandaio/web/2 (2).jpg"]
];
const projects = {
  montessori: ["Piazza Inside, Classroom Outside", "classroom3.png", "classroom.png", "classroom2.png", "homePage/montessori.png"],
  treehouse: ["Treehouse on the Ground", "treehouse.png", ...treehouseRows.flat()],
  ghirlandaio: ["Ghirlandaio's Illusion", "Ghirlandaio/web/ghirlandaio.jpg", ...ghirlandaioRows.flat()],
  la: ["Love Angeles", "312/1 (1).jpg", ...loveAngelesRows.flat()],
  skyscraper: ["Column Habitat", "skyscraper2.jpg", ...columnHabitatRows.flat()],
  firestation: ["The 31st Fire Station", "firestation.jpg", ...fireStationRows.flat()],
  knoll: ["The Knoll", "dio.jpg", ...knollRows.flat()],
  // The original 10.png and 10.5.JPG correspond to web copies 10.0 and 10.
  playtime: ["Playtime", "kindergarten.JPG", ...webImages("112", "game-1 game-2"),
    ...webImages("112", "1 2 3 4 5 7 8 9 10.0 10 11 12 13 14", "kindergarten-")],
  bivouac: ["On the Remnants of Society", "bivouac2.jpg"],
  furniture: ["Furniture", "furniture.JPG"],
  "building-system": ["Kraus Gateway Center - Case Study", "building-system.png"],
  "env-sys": ["Environmental System", "env-sys.jpg"],
  "brise-vent": ["Brise-Vent", "brise-vent.jpg"]
};

const highlightPages = {
  spection: ["-Spection", "-Spection/web/max model 1.2.jpg"],
  studio412: ["Domestic Inside Out", "412/web/sp26_arch412_kempf_yao-andrea_perspective.jpg"]
};
const pages = { ...projects, ...highlightPages };
const highlights = {
  la: "homePage/la.png",
  spection: pages.spection[1],
  ghirlandaio: pages.ghirlandaio[1],
  "brise-vent": "homePage/brise-vent.jpg",
  studio412: pages.studio412[1]
};

const base = "assets/images/";
const grid = document.querySelector("#projects");

function projectLink(id, file, featured) {
  const link = document.createElement("a");
  link.href = "project.html?id=" + id;
  const image = new Image();
  image.src = base + file;
  image.alt = pages[id][0];
  link.append(image);
  if (featured) {
    link.className = "gallery-slide";
  } else {
    image.loading = "lazy";
    const caption = document.createElement("span");
    caption.textContent = image.alt;
    caption.setAttribute("aria-hidden", "true");
    link.append(caption);
  }
  return link;
}

if (grid) {
  const gallery = document.querySelector(".gallery-stack");
  for (const [id, file] of Object.entries(highlights)) {
    gallery.append(projectLink(id, file, true));
  }
  for (const [id, [, cover]] of Object.entries(projects)) {
    grid.append(projectLink(id, cover, false));
  }
} else {
  const id = new URLSearchParams(location.search).get("id");
  if (!Object.hasOwn(pages, id)) {
    location.replace("index.html#projects");
  } else {
    const [title, ...files] = pages[id];
    document.title = title + " | Andrea Yao";
    document.querySelector("h2").textContent = title;
    const details = projectDetails[id];
    if (details?.info) document.querySelector(".project-info").textContent = details.info.join("\n");
    if (details?.description) document.querySelector(".description p").textContent = details.description;
    const hero = document.querySelector(".hero");
    hero.alt = title;
    if (id === "bivouac") {
      hero.src = base + "111/bivouac (2).jpg";
      document.querySelector(".project-info").innerHTML = "Instructor: Lindsey Stouffer<br>Spring 2023";
      document.querySelector(".description p").innerHTML = "This project explores bodily and external strategies for survival in a post-apocalyptic world, inspired by Margaret Atwood&rsquo;s science fiction short story <em>Time Capsule Found on the Dead Planet</em>. I envisioned the landscape as a city submerged beneath a desert, with subterranean spaces in buildings partially filled with sand. Initially, a body device is designed to assist travelers in traversing the dunes. This device then inspired the creation of a bivouac&mdash;a temporary shelter for two to three people.";
      // Web copies in the numeric order of the originals in 111.
      const images = [
        "photo01", "bivouac (2)", "photo03", "photo04",
        "hybridimage", "tracing", "tracing+device", "floorplan",
        "section", "siteplan", "model pic 1 edited", "model pic 2 edited",
        "final model detail 2"
      ];
      addMedia(title, images.map(name => "111/web/" + name + ".jpg"));
    } else {
      hero.src = base + files[0];
      const rows = { knoll: knollRows, firestation: fireStationRows, skyscraper: columnHabitatRows,
        la: loveAngelesRows, treehouse: treehouseRows, ghirlandaio: ghirlandaioRows }[id];
      if (rows) {
        for (const group of rows) {
          const line = document.createElement("div");
          line.className = "project-line";
          if (id === "treehouse" || id === "ghirlandaio") {
            line.classList.add("keep-together");
            if (group === rows.at(-1)) line.classList.add("compact");
          }
          if (id === "la" && group.length === 1) line.classList.add("feature-line");
          if (id === "la" && (group === rows.at(-1) || group.length === 2 && group[0].startsWith("312/web/6("))) {
            line.classList.add("keep-together");
          }
          document.querySelector(".project-rows").append(line);
          addMedia(title, group, line);
        }
      } else {
        addMedia(title, files.slice(1));
      }
    }
    if (!document.querySelector(".description p").textContent) document.querySelector(".description p").remove();
    setupLightbox({ bivouac: 1, knoll: 13, skyscraper: 15, la: 2 }[id] ?? -1, details, title);
  }
}

function addMedia(title, files, row = document.querySelector(".project-rows")) {
  // Use larger target heights only for images that fit in the first two lines.
  function sizeRows() {
    if (row.classList.contains("project-line")) return;
    const gap = parseFloat(getComputedStyle(row).columnGap);
    const target = window.innerHeight * 0.29;
    const width = row.clientWidth;
    let line = 1, used = 0;
    for (const item of row.children) {
      const size = item.tagName === "VIDEO" ? width : target * Number(item.style.getPropertyValue("--ratio") || 1);
      if (used && used + gap + size > width) {
        line++;
        used = 0;
      }
      item.classList.toggle("tall", line <= 2);
      used += (used ? gap : 0) + size;
    }
  }
  window.addEventListener("resize", sizeRows);
  for (const file of files) {
    const video = file.endsWith(".mp4");
    const media = document.createElement(video ? "video" : "img");
    if (video) {
      media.controls = true;
      media.defaultMuted = true;
      media.muted = true;
      media.autoplay = true;
      media.playsInline = true;
      media.setAttribute("aria-label", title + (file.endsWith("portal-web.mp4") ? " portal animation" : " video"));
    } else {
      media.loading = "lazy";
      media.alt = title + " — " + file.split("/").pop().split("_").pop().split(".")[0];
    }
    media.src = base + file;
    if (video) {
      row.append(media);
    } else {
      const button = document.createElement("button");
      const sizeImage = () => {
        button.style.setProperty("--ratio", media.naturalWidth / media.naturalHeight);
        sizeRows();
      };
      if (media.naturalWidth) sizeImage();
      else media.addEventListener("load", sizeImage, { once: true });
      button.setAttribute("aria-label", "Enlarge " + media.alt);
      button.append(media);
      row.append(button);
    }
  }
  sizeRows();
}

function setupLightbox(heroIndex, details, title) {
  const hero = document.querySelector(".hero-open");
  const buttons = [...document.querySelectorAll(".project-rows button")];
  if (heroIndex < 0) buttons.unshift(hero);
  else hero.onclick = () => buttons[heroIndex].click();
  const dialog = document.querySelector(".lightbox");
  const preview = dialog.querySelector("img");
  const caption = dialog.querySelector("figcaption span");
  const prev = dialog.querySelector(".prev");
  const next = dialog.querySelector(".next");
  let current = 0;

  function show(index) {
    current = (index + buttons.length) % buttons.length;
    const image = buttons[current].querySelector("img");
    preview.src = current === heroIndex ? hero.querySelector("img").src : image.src;
    const name = decodeURIComponent(image.src.split("/").pop()).replace(/\.[^.]+$/, "");
    const group = name.match(/^\d+|^[a-z]+/i)?.[0];
    caption.textContent = details?.captions?.[group] || details?.caption || title;
    caption.scrollTop = 0;
    preview.alt = title + ", image " + (current + 1) + " of " + buttons.length;
  }

  buttons.forEach((button, index) => {
    button.onclick = () => {
      show(index);
      dialog.showModal();
    };
  });
  prev.hidden = next.hidden = buttons.length === 1;
  prev.onclick = () => show(current - 1);
  next.onclick = () => show(current + 1);
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close();
  };
  dialog.onkeydown = event => {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  };
}
