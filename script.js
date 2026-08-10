const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const intro = $("#cinematicIntro");
const slides = $$(".intro-slide");
const progress = $(".intro-progress i");
const welcome = $("#welcome");
const experience = $("#experience");
const startButton = $("#startButton");
const music = $("#music");
const musicToggle = $("#musicToggle");
let slideIndex = 0;
let introTimer;

function showSlide(index){
  slides.forEach((s,i)=>s.classList.toggle("active",i===index));
  progress.style.width = `${((index+1)/slides.length)*100}%`;
}
function finishIntro(){
  clearInterval(introTimer);
  intro.style.opacity = "0";
  setTimeout(()=>{
    intro.remove();
    welcome.classList.remove("hidden-before");
  },1200);
}
function nextSlide(){
  slideIndex++;
  if(slideIndex < slides.length) showSlide(slideIndex);
  else finishIntro();
}
showSlide(0);
introTimer = setInterval(nextSlide, 3000);
$("#skipIntro").addEventListener("click", finishIntro);

startButton.addEventListener("click", async ()=>{
  music.volume = .38;
  try{ await music.play(); }catch(e){}
  musicToggle.style.display = "block";
  welcome.style.opacity = "0";
  welcome.style.transform = "scale(.98)";
  setTimeout(()=>{
    welcome.style.display = "none";
    experience.classList.remove("hidden");
    document.body.style.overflowY = "auto";
    $("#experience").scrollIntoView({behavior:"smooth"});
  },650);
});

musicToggle.addEventListener("click",()=>{
  if(music.paused){music.play(); musicToggle.textContent="♫"; musicToggle.setAttribute("aria-label","Pausar música")}
  else{music.pause(); musicToggle.textContent="▶"; musicToggle.setAttribute("aria-label","Reproducir música")}
});

function updateCounter(){
  const start = new Date(2025,3,9,0,0,0);
  const now = new Date();
  let years = now.getFullYear()-start.getFullYear();
  let months = now.getMonth()-start.getMonth();
  let days = now.getDate()-start.getDate();
  if(days < 0){
    months--;
    const prev = new Date(now.getFullYear(),now.getMonth(),0);
    days += prev.getDate();
  }
  if(months < 0){years--; months += 12}
  const totalDays = Math.floor((now-start)/86400000);
  $("#counter").innerHTML = `
    <div><strong>${years}</strong><span>años</span></div>
    <div><strong>${months}</strong><span>meses</span></div>
    <div><strong>${days}</strong><span>días</span></div>
    <div><strong>${totalDays}</strong><span>días juntos</span></div>`;
}
updateCounter();
setInterval(updateCounter, 60000);

// =====================================================
// GALERÍA — FOTO 00 HASTA FOTO 16
// =====================================================

const captions = Array.from({length: 17}, (_, i) =>
  recuerdos[i]?.descripcion || "Escribe aquí el recuerdo de este capítulo."
);

const photoFiles = Array.from({length: 17}, (_, i) =>
  `foto${String(i).padStart(2, "0")}`
);

const gallery = $("#galleryGrid");
const ext = [".jpg", ".jpeg", ".png", ".webp"];

function escapeHtml(text){
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

photoFiles.forEach((name, i) => {
  const fig = document.createElement("figure");
  fig.className = "photo-card";
  fig.style.setProperty("--rot", `${i % 2 === 0 ? -1.5 : 1.5}deg`);

  const badge = document.createElement("div");
  badge.className = "memory-badge";
  badge.textContent = recuerdos[i]?.mes || `MES ${String(i).padStart(2, "0")}`;

  const img = document.createElement("img");
  img.alt = recuerdos[i]?.titulo || `Recuerdo ${i + 1}`;
  img.loading = "lazy";

  const title = document.createElement("h3");
  title.textContent = recuerdos[i]?.titulo || "Nuestro recuerdo";

  const cap = document.createElement("figcaption");
  cap.textContent = captions[i];

  const hint = document.createElement("small");
  hint.className = "photo-open-hint";
  hint.textContent = "Toca para ampliar ❤️";

  fig.append(badge, img, title, cap, hint);
  gallery.appendChild(fig);

  let found = false;
  let idx = 0;

  function tryNext(){
    if(found) return;
    if(idx >= ext.length){
      fig.classList.add("missing");
      return;
    }
    const candidate = `img/${name}${ext[idx++]}`;
    const test = new Image();
    test.onload = () => {
      if(!found){
        found = true;
        img.src = candidate;
        fig.classList.add("loaded");
      }
    };
    test.onerror = tryNext;
    test.src = candidate;
  }

  tryNext();

  fig.addEventListener("click", () => {
    if(!found) return;
    $("#lightboxImg").src = img.src;
    $("#lightboxImg").alt = recuerdos[i]?.titulo || "Nuestro recuerdo";
    $("#lightboxCaption").innerHTML =
      `<strong>${escapeHtml(recuerdos[i]?.mes || `MES ${String(i).padStart(2,"0")}`)} · ${escapeHtml(recuerdos[i]?.titulo || "Nuestro recuerdo")}</strong><br><span>${escapeHtml(captions[i])}</span>`;
    $("#lightbox").classList.add("open");
    $("#lightbox").setAttribute("aria-hidden", "false");
  });
});

function closeLightbox(){
  $("#lightbox").classList.remove("open");
  $("#lightbox").setAttribute("aria-hidden", "true");
}

$("#closeLightbox").addEventListener("click", closeLightbox);
$("#lightbox").addEventListener("click", e => {
  if(e.target.id === "lightbox") closeLightbox();
});

document.addEventListener("keydown", e => {
  if(e.key === "Escape") closeLightbox();
});

const secrets = {
  secret1:"Confieso que todavía me pongo nervioso cuando voy a verte. Creo que una parte de mí sigue sintiendo lo mismo que aquel primer día: “qué linda está Nay”. ❤️",
  secret2:"Si tuviera que guardar un recuerdo en una cajita, guardaría aquella vez en la piscina: tus locuras, nuestras risas y ese momento en que nos olvidamos completamente de lo que pensaran los demás. 🌙",
  secret3:"Te prometo que no quiero que nuestra historia se quede solamente en aniversarios. Quiero caminos, viajes, aventuras, una relación cada vez más bonita y, algún día, una familia que nos haga mirar atrás y decir: valió la pena. 🌎"
};
$$(".choice").forEach(btn=>btn.addEventListener("click",()=>{
  $("#secretBox").textContent = secrets[btn.dataset.secret];
  $("#secretBox").animate([{opacity:0,transform:"translateY(10px)"},{opacity:1,transform:"none"}],{duration:500,fill:"forwards"});
}));

$("#letterButton").addEventListener("click",()=>{
  $("#letter").classList.toggle("open");
  $("#letterButton").textContent = $("#letter").classList.contains("open") ? "💗 Cerrar mi carta" : "💌 Abrir mi carta";
});

const questions = [
 "¿A qué lugar deberíamos escaparnos juntos primero?",
 "¿Cuál de nuestras locuras repetirías sin pensarlo?",
 "¿Qué recuerdo nuestro te hace sonreír inmediatamente?",
 "¿Qué canción debería acompañar nuestra próxima aventura?",
 "¿Qué lugar del mundo te gustaría conocer conmigo?",
 "¿Cómo imaginas nuestra vida dentro de unos años?",
 "¿Cuál debería ser nuestra próxima foto para guardar aquí?"
];
let qi=0;
$("#nextQuestion").addEventListener("click",()=>{
  qi=(qi+1)%questions.length;
  $("#question").animate([{opacity:0},{opacity:1}],{duration:400,fill:"forwards"});
  setTimeout(()=>$("#question").textContent=questions[qi],180);
});

const observer = new IntersectionObserver(entries=>{
  entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add("show")});
},{threshold:.15});
$$(".reveal").forEach(el=>observer.observe(el));

const hearts=$("#hearts");
setInterval(()=>{
  const h=document.createElement("span");
  h.textContent=Math.random()>.5?"❤️":"♡";
  h.style.position="absolute";
  h.style.left=Math.random()*100+"vw";
  h.style.bottom="-30px";
  h.style.fontSize=12+Math.random()*22+"px";
  h.style.opacity=.15+Math.random()*.55;
  h.style.animation=`floatHeart ${6+Math.random()*5}s linear forwards`;
  hearts.appendChild(h);
  setTimeout(()=>h.remove(),11000);
},900);
const extraStyle=document.createElement("style");
extraStyle.textContent="@keyframes floatHeart{to{transform:translateY(-110vh) rotate(360deg);opacity:0}}";
document.head.appendChild(extraStyle);

$("#replayButton").addEventListener("click",()=>location.reload());
