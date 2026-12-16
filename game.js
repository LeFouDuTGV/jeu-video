const $ = (id) => document.getElementById(id);
const SAVE_KEY = "theLastVoyageV2";
const CHAPTERS = [
  {title:"Le départ",kicker:"CHAPITRE 01 · COMPRENDRE",desc:"Avant de réduire nos émissions, il faut comprendre d’où elles viennent.",mission:"Mesurer l’empreinte du transport maritime et comprendre les indicateurs.",locations:[["Passerelle","⌖","Officier de pont"],["Salle des machines","⚙","Chef mécanicien"],["Centre cargaison","▦","Responsable cargaison"],["Centre énergie","ϟ","Officier énergie"]],quote:"« On ne peut pas piloter ce que l’on ne mesure pas. Commencez par comprendre les chiffres. »"},
  {title:"Alerte machine",kicker:"CHAPITRE 02 · INNOVER",desc:"Une baisse de rendement est détectée. Une hélice adaptative pourrait-elle aider ?",mission:"Découvrir les alliages à mémoire de forme et le concept d’hélice adaptative.",locations:[["Laboratoire matériaux","◈","Ingénieure matériaux"],["Atelier hélice","✥","Architecte naval"],["Banc d’essai","⌁","Chef mécanicien"],["Console propulsion","ϟ","Officier énergie"]],quote:"« Le Nitinol peut changer de phase et produire une déformation utile. Mais il faut comprendre comment et dans quelles limites. »"},
  {title:"Sous la flottaison",kicker:"CHAPITRE 03 · PROTÉGER",desc:"La coque se couvre d’organismes. La résistance à l’avancement augmente.",mission:"Comprendre le biofouling et comparer les stratégies antifouling plus durables.",locations:[["Inspection de coque","◉","Officier de pont"],["Laboratoire peintures","◈","Ingénieure surfaces"],["Drone sous-marin","⌁","Technicien ROV"],["Local entretien","⚙","Chef mécanicien"]],quote:"« Une coque propre est une coque plus efficace. Mais une peinture dite verte doit aussi faire ses preuves. »"},
  {title:"La stratégie climat",kicker:"CHAPITRE 04 · TRANSFORMER",desc:"Les objectifs climatiques doivent être compris avec leurs bons indicateurs.",mission:"Distinguer intensité carbone, émissions absolues et objectifs de l’OMI.",locations:[["Bureau environnement","◎","Responsable RSE"],["Salle de conférence","▤","Officier stratégie"],["Tableau de bord","▥","Analyste énergie"],["Salle de veille","⌁","Officier de quart"]],quote:"« Un objectif n’est pas un résultat. Et une baisse d’intensité ne garantit pas une baisse des émissions totales. »"},
  {title:"Escale à Toulon",kicker:"CHAPITRE 05 · ÉLECTRIFIER",desc:"Au port, le raccordement électrique peut réduire les nuisances locales.",mission:"Découvrir l’alimentation électrique à quai et le dispositif CENAQ de Toulon.",locations:[["Terminal portuaire","⚓","Agent portuaire"],["Poste électrique","ϟ","Technicien réseau"],["Groupes auxiliaires","⚙","Chef mécanicien"],["Supervision CENAQ","ϟ","Technicien portuaire"]],quote:"« À quai, alimenter le navire depuis la terre permet de limiter le fonctionnement de certains groupes auxiliaires. »"},
  {title:"La mission finale",kicker:"CHAPITRE 06 · DÉCIDER",desc:"Les solutions doivent être évaluées ensemble, du laboratoire à l’exploitation.",mission:"Mobiliser vos connaissances pour construire une stratégie cohérente.",locations:[["Cellule de décision","◇","Commandant"],["Analyse environnementale","▧","Ingénieure matériaux"],["Plan de navigation","⌖","Officier stratégie"],["Salle de synthèse","◇","Commandant"]],quote:"« La décarbonation n’a pas de solution miracle. Elle se construit avec des choix mesurés et vérifiés. »"}
];
const ICONS = ["◉","⚙","▦"];
const DEFAULT_STATE = {chapter:1,xp:0,correct:0,wrong:0,done:{},seen:[],codex:[],started:false,finished:false};
let state = loadState(), questions = [], activeTimer = null, timerStarted = 0, timerLimit = 30, soundOn = false;

function loadState(){
  try { const saved = JSON.parse(localStorage.getItem(SAVE_KEY)); return saved ? {...DEFAULT_STATE,...saved,done:saved.done||{}} : {...DEFAULT_STATE}; }
  catch { return {...DEFAULT_STATE}; }
}
function saveState(){
  try { localStorage.setItem(SAVE_KEY,JSON.stringify(state)); $("save-status").textContent="PROGRESSION ENREGISTRÉE"; }
  catch { $("save-status").textContent="SAUVEGARDE INDISPONIBLE"; }
  renderHUD();
}
function chapterDone(ch){ return (state.done[ch]||[]).length >= 4; }
function grade(){
  if(state.xp>=1800)return "CAPITAINE";
  if(state.xp>=1200)return "SECOND";
  if(state.xp>=700)return "OFFICIER";
  if(state.xp>=300)return "MARIN CONFIRMÉ";
  return "CADET";
}
function accuracy(){const n=state.correct+state.wrong;return n?Math.round(state.correct/n*100)+" %":"—";}
function renderHUD(){
  $("xp-value").textContent=state.xp+" XP";
  $("xp-fill").style.width=Math.min(100,(state.xp%500)/500*100)+"%";
  $("rank-chip").textContent=grade();
  $("correct-count").textContent=state.correct;
  $("wrong-count").textContent=state.wrong;
  $("accuracy").textContent=accuracy();
  $("codex-count").textContent=state.codex.length;
  $("chapter-count").textContent=String(state.chapter).padStart(2,"0")+" / 06";
  const c=CHAPTERS[state.chapter-1], done=state.done[state.chapter]||[];
  $("chapter-kicker").textContent=c.kicker;
  $("chapter-title").textContent=c.title;
  $("chapter-description").textContent=c.desc;
  $("chapter-progress-label").textContent=done.length+" / 3";
  $("chapter-progress").style.width=(done.length/4*100)+"%";
  renderChapterList();
  renderHotspots();
}
function renderChapterList(){
  const root=$("chapter-list");root.replaceChildren();
  CHAPTERS.forEach((c,i)=>{
    const n=i+1,complete=chapterDone(n),unlocked=n<=state.chapter;
    const b=document.createElement("button");b.className="chapter-item"+(n===state.chapter?" active":"")+(complete?" complete":"")+(unlocked?"":" locked");
    b.disabled=!unlocked || n!==state.chapter;b.innerHTML=`<span class="chapter-num">${complete?"✓":String(n).padStart(2,"0")}</span><span class="chapter-info"><b></b><small></small></span><span class="chapter-state">${complete?"✓":unlocked?"›":"⌑"}</span>`;
    b.querySelector("b").textContent=c.title;b.querySelector("small").textContent=complete?"MISSION VALIDÉE":unlocked?"EN COURS":"VERROUILLÉ";
    b.addEventListener("click",()=>{if(unlocked){state.chapter=n;saveState();updateBrief();}});
    root.append(b);
  });
}
function renderHotspots(){
  const root=$("hotspots");root.replaceChildren();
  const c=CHAPTERS[state.chapter-1],done=state.done[state.chapter]||[];
  const positions=[{x:50,y:25},{x:29,y:52},{x:71,y:60},{x:50,y:77}];
  c.locations.forEach((loc,i)=>{
    const isDone=done.includes(i),b=document.createElement("button");
    b.className="hotspot "+(isDone?"done":"next");b.style.left=positions[i].x+"%";b.style.top=positions[i].y+"%";
    b.innerHTML=`<span class="hot-icon"></span><b></b><small></small>`;
    b.querySelector(".hot-icon").textContent=isDone?"✓":loc[1];
    b.querySelector("b").textContent=loc[0];b.querySelector("small").textContent=isDone?"INSPECTION TERMINÉE":loc[2].toUpperCase();
    b.disabled=isDone||!state.started||state.finished;
    b.addEventListener("click",()=>visitLocation(i));
    root.append(b);
  });
  const marker=$("player-marker");const current=done.length;
  const p=positions[Math.min(current,3)];marker.style.left=(p.x)+"%";marker.style.top=(p.y+8)+"%";
  $("scene-caption").textContent=state.finished?"Traversée terminée — bravo, officier.":!state.started?"Le commandant vous attend. Lisez le briefing pour embarquer.":chapterDone(state.chapter)?"Toutes les zones sont inspectées. Vous pouvez poursuivre.":`${4-done.length} inspection(s) restante(s) dans ce chapitre.`;
  $("system-message").textContent=state.finished?"Toutes les missions ont été validées.":`${done.length}/3 zones inspectées dans ce chapitre.`;
}
function updateBrief(){
  const c=CHAPTERS[state.chapter-1];
  $("brief-title").textContent=state.started?c.title:"Bienvenue à bord, officier.";
  $("brief-text").textContent=state.started?c.mission:"Le commandant vous attend sur la passerelle. Votre mission : comprendre les technologies et les décisions qui peuvent rendre le transport maritime moins émetteur.";
  $("brief-speaker").textContent=state.started?"ORDRE DE MISSION · CHAPITRE "+String(state.chapter).padStart(2,"0"):"COMMANDANT · PONT SUPÉRIEUR";
  $("brief-icon").textContent=state.started?"✦":"⚓";
  $("crew-message").textContent=c.quote;
  $("brief-action").textContent=state.started?"OUVRIR LE BRIEFING ↗":"LIRE LE BRIEFING ↗";
}
function showModal(tag,html){
  $("modal-tag").textContent=tag;$("modal-content").replaceChildren();
  if(typeof html==="string")$("modal-content").innerHTML=html;else $("modal-content").append(html);
  $("modal").hidden=false;
}
function closeModal(){clearInterval(activeTimer);activeTimer=null;$("modal").hidden=true;}
$("modal-close").addEventListener("click",closeModal);
$("modal").addEventListener("click",e=>{if(e.target===$("modal"))closeModal();});
function startGame(){
  if(state.finished){showEnd();return;}
  if(!state.started){
    const c=CHAPTERS[state.chapter-1];
    showModal("BRIEFING DU COMMANDANT",`<h2>Bienvenue à bord.</h2><p>Vous embarquez comme jeune officier sur un porte-conteneurs engagé dans une traversée pédagogique consacrée à la décarbonation maritime.</p><p>Votre mission consiste à inspecter quatre zones par chapitre, répondre aux questions de l’équipage et constituer votre codex scientifique.</p><div class="explanation-box"><b>COMMENT JOUER</b><p>Sélectionnez les points lumineux sur le navire. Chaque lieu déclenche une question. Une mauvaise réponse ne bloque pas la mission : l’explication vous permettra de progresser.</p></div><button class="primary-button" id="board-button">MONTER À BORD →</button>`);
    $("board-button").addEventListener("click",()=>{state.started=true;saveState();closeModal();updateBrief();renderHotspots();toast("Bienvenue à bord. Bonne traversée !");});
  }else{
    const c=CHAPTERS[state.chapter-1];
    showModal("BRIEFING DE MISSION",`<h2>${c.title}</h2><p>${c.mission}</p><div class="explanation-box"><b>MESSAGE DU COMMANDANT</b><p>${c.quote}</p></div><button class="primary-button" id="brief-close">COMPRIS — À L’ACTION</button>`);
    $("brief-close").addEventListener("click",closeModal);
  }
}
function visitLocation(index){
  if(!state.started||state.finished)return;
  const used=state.seen;
  const pool=questions.filter(q=>q.chapter===state.chapter&&!used.includes(q.id));
  if(!pool.length){toast("Toutes les questions de ce chapitre ont été découvertes.");return;}
  const q=pool[Math.floor(Math.random()*pool.length)];
  const c=CHAPTERS[state.chapter-1],loc=c.locations[index];
  showModal("INSPECTION · "+loc[0].toUpperCase(),`<div class="question-meta"><span class="pill">CHAPITRE ${String(state.chapter).padStart(2,"0")}</span><span class="pill gold">${q.difficulty.toUpperCase()}</span><span class="pill">${q.topic}</span></div><h2>${loc[0]}</h2><p>Votre interlocuteur : ${loc[2]}. Répondez à la question pour valider cette inspection.</p><button class="primary-button" id="start-question">COMMENCER LE TEST →</button>`);
  $("start-question").addEventListener("click",()=>askQuestion(q,index));
}
function askQuestion(q,locationIndex){
  timerLimit=q.difficulty==="facile"?35:q.difficulty==="intermediaire"?30:25;
  timerStarted=Date.now();
  const letters=["A","B","C","D"];
  const wrapper=document.createElement("div");
  const meta=document.createElement("div");meta.className="question-meta";
  meta.innerHTML=`<span class="pill">QUESTION · ${q.topic.toUpperCase()}</span><span class="pill gold">${q.difficulty.toUpperCase()}</span>`;
  const timer=document.createElement("div");timer.className="quiz-timer";timer.innerHTML=`<span>TEMPS RESTANT</span><b id="timer-value">${timerLimit} s</b>`;
  const track=document.createElement("div");track.className="timer-track";track.innerHTML='<span id="timer-fill"></span>';
  const title=document.createElement("p");title.className="question-text";title.textContent=q.question;
  const answers=document.createElement("div");answers.className="answer-list";
  q.answers.forEach((a,i)=>{
    const b=document.createElement("button");b.className="answer-option";b.innerHTML=`<span class="answer-letter">${letters[i]}</span><span></span>`;b.querySelector("span:last-child").textContent=a;
    b.addEventListener("click",()=>submitAnswer(i,q,locationIndex,answers));answers.append(b);
  });
  wrapper.append(meta,timer,track,title,answers);
  showModal("ÉVALUATION DES CONNAISSANCES",wrapper);
  activeTimer=setInterval(()=>{
    const left=Math.max(0,timerLimit-(Date.now()-timerStarted)/1000);
    const v=$("timer-value"),f=$("timer-fill");
    if(v)v.textContent=Math.ceil(left)+" s";if(f)f.style.width=(left/timerLimit*100)+"%";
    if(left<=0)submitAnswer(-1,q,locationIndex,answers);
  },100);
}
function submitAnswer(choice,q,locationIndex,answerRoot){
  if(!activeTimer&&$("modal").hidden)return;
  clearInterval(activeTimer);activeTimer=null;
  const ok=choice===q.correct;
  if(ok){state.correct++;state.xp+=100;}else{state.wrong++;state.xp+=25;}
  state.seen.push(q.id);if(!state.codex.includes(q.id))state.codex.push(q.id);
  const completed=state.done[state.chapter]||[];
  if(!completed.includes(locationIndex))completed.push(locationIndex);
  state.done[state.chapter]=completed;saveState();
  [...answerRoot.children].forEach((b,i)=>{b.disabled=true;if(i===q.correct)b.classList.add("correct");else if(i===choice)b.classList.add("incorrect");});
  const result=document.createElement("div");
  result.innerHTML=`<div class="result-mark">${ok?"✦":"◌"}</div><h2>${ok?"Bonne réponse !":"Pas tout à fait."}</h2><p>${ok?"Votre analyse est correcte.":"La bonne réponse est indiquée ci-dessus. Chaque erreur est une occasion d’apprendre."}</p><div class="explanation-box"><b>À RETENIR</b><p></p></div><p class="source-row"></p><button class="primary-button" id="result-continue">CONTINUER LA MISSION →</button>`;
  result.querySelector(".explanation-box p").textContent=q.explanation;
  const link=document.createElement("a");link.className="source-link";link.href=q.url;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Consulter la source scientifique ↗";
  result.querySelector(".source-row").append(link);
  result.querySelector("#result-continue").addEventListener("click",()=>{
    closeModal();renderHUD();updateBrief();
    if(chapterDone(state.chapter))showChapterComplete();else toast(ok?"+100 XP — inspection validée":"+25 XP — connaissance ajoutée au codex");
  });
  showModal(ok?"RÉSULTAT · VALIDÉ":"RÉSULTAT · À RETENIR",result);
}
function showChapterComplete(){
  const c=CHAPTERS[state.chapter-1];
  const next=state.chapter+1;
  const box=document.createElement("div");box.className="chapter-complete";
  box.innerHTML=`<div class="medal">🏅</div><h2>Chapitre validé</h2><p>${c.title} — toutes les zones ont été inspectées.</p><div class="summary"><b>${state.xp} XP</b><br>${state.correct} bonnes réponses · ${state.wrong} erreurs<br>Votre codex contient ${state.codex.length} notions.</div>`;
  const b=document.createElement("button");b.className="primary-button";b.textContent=next<=6?"DÉBLOQUER LE CHAPITRE SUIVANT →":"TERMINER LA TRAVERSÉE →";
  b.addEventListener("click",()=>{
    closeModal();
    if(next<=6){state.chapter=next;state.started=true;saveState();updateBrief();renderHUD();toast("Nouveau chapitre débloqué : "+CHAPTERS[next-1].title);}
    else{state.finished=true;saveState();showEnd();}
  });
  box.append(b);showModal("MISSION ACCOMPLIE",box);
}
function showEnd(){
  const box=document.createElement("div");box.className="chapter-complete";
  box.innerHTML=`<div class="medal">⚓</div><h2>Traversée terminée</h2><p>Vous avez parcouru les six chapitres de The Last Voyage.</p><div class="summary"><b>${state.xp} XP · ${grade()}</b><br>${state.correct} bonnes réponses · ${state.wrong} erreurs<br>Précision : ${accuracy()}<br>${state.codex.length} notions dans votre codex scientifique.</div><p>La décarbonation maritime repose sur la combinaison de solutions techniques, opérationnelles et énergétiques, évaluées sur des bases scientifiques solides.</p>`;
  const b=document.createElement("button");b.className="primary-button";b.textContent="REVOIR LE CODEX";b.addEventListener("click",showCodex);box.append(b);
  showModal("FIN DE LA MISSION",box);
}
function showCodex(){
  const box=document.createElement("div");const title=document.createElement("h2");title.textContent="Codex scientifique";box.append(title);
  const list=document.createElement("div");list.className="codex-list";
  const found=questions.filter(q=>state.codex.includes(q.id));
  if(!found.length){const p=document.createElement("p");p.textContent="Aucune notion découverte pour le moment. Inspectez les zones du navire pour remplir votre codex.";list.append(p);}
  found.forEach(q=>{
    const item=document.createElement("article");item.className="codex-item";
    const b=document.createElement("b");b.textContent=q.topic+" · "+q.question;
    const p=document.createElement("p");p.textContent=q.explanation;
    const a=document.createElement("a");a.href=q.url;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Source : "+q.source+" ↗";
    item.append(b,p,a);list.append(item);
  });
  box.append(list);showModal("ARCHIVES DE BORD · "+found.length+" NOTIONS",box);
}
function resetGame(){
  showModal("RÉINITIALISER LA PARTIE",`<h2>Recommencer la traversée ?</h2><p>Cette action effacera votre progression locale, vos points et votre codex sur cet appareil.</p><button class="primary-button" id="confirm-reset">EFFACER ET RECOMMENCER</button>`);
  $("confirm-reset").addEventListener("click",()=>{state={...DEFAULT_STATE};saveState();closeModal();updateBrief();renderHUD();toast("Nouvelle partie prête.");});
}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toast._t);toast._t=setTimeout(()=>el.classList.remove("show"),2400);}
$("brief-action").addEventListener("click",startGame);
$("codex-button").addEventListener("click",showCodex);
$("reset-button").addEventListener("click",resetGame);
$("sound-toggle").addEventListener("click",()=>{soundOn=!soundOn;$("sound-toggle").style.color=soundOn?"var(--gold)":"var(--cyan)";toast(soundOn?"Effets sonores activés (interface)":"Effets sonores désactivés");});
async function init(){
  try{
    const response=await fetch("questions.json");
    if(!response.ok)throw new Error("questions.json introuvable");
    questions=await response.json();
    if(!Array.isArray(questions)||questions.length<18)throw new Error("Banque de questions invalide");
    // Vérification structurelle au chargement : évite une partie avec des réponses incohérentes.
    questions.forEach(q=>{
      if(!q.id||!Number.isInteger(q.chapter)||q.chapter<1||q.chapter>6||!Array.isArray(q.answers)||q.answers.length!==4||!Number.isInteger(q.correct)||q.correct<0||q.correct>3||!q.explanation||!q.url)throw new Error("Question invalide : "+(q.id||"sans identifiant"));
    });
    renderHUD();updateBrief();
    if(state.finished)showEnd();
    else if(!state.started)startGame();
  }catch(error){
    showModal("ERREUR DE CHARGEMENT",`<h2>Impossible de charger la banque de questions.</h2><p>${error.message}. Vérifiez que <b>questions.json</b> est bien présent à la racine du dépôt et ouvrez le jeu via GitHub Pages ou un serveur local.</p>`);
  }
}
init();
