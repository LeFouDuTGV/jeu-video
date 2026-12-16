const $ = id => document.getElementById(id);
const KEY = 'lastVoyage';
const fresh = () => ({xp:0,good:0,bad:0,time:0,started:false,done:[],seen:[],codex:[]});
let S = fresh(), Q = [], near = null;
try { S = {...S, ...JSON.parse(localStorage.getItem(KEY))}; } catch(e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e) {} hud(); };
const grade = () => S.xp >= 100 ? 'Marin expérimenté' : 'Marin débutant';
const SPOTS = [
  {id:'cdt',name:'Commandant',zone:'Quartiers',x:120,y:120,c:0xffffff},
  {id:'radar',name:'Passerelle',zone:'Passerelle',x:830,y:110,c:0x39a0ed,cat:'Émissions mondiales'},
  {id:'moteur',name:'Moteur',zone:'Salle des machines',x:140,y:420,c:0xd7263d,cat:'Moteurs et énergie'},
  {id:'cargo',name:'Cargaison',zone:'Zone de cargaison',x:800,y:420,c:0xf2a541,cat:'Décarbonation'}
];
function hud(){
  $('stats').textContent = `${grade()}, ${S.xp} XP (${S.good} justes, ${S.bad} fausses)`;
  $('goal').textContent = !S.started ? 'Allez voir le commandant' : S.done.length < 3 ? `Inspectez le navire : ${S.done.length}/3` : 'Chapitre 1 terminé';
}
function show(html, buttons=[]){
  const b = $('box'); b.innerHTML = html; $('ui').hidden = false;
  buttons.forEach(([label, fn]) => { const e = document.createElement('button'); e.textContent = label; e.onclick = fn; b.append(e); });
}
const close = () => $('ui').hidden = true;
function menu(){
  const go = () => S.started ? close() : show('<h2>Le départ</h2><p>Jeune officier, vous embarquez pour votre première traversée. Déplacez-vous avec les flèches ou en touchant le pont, puis trouvez le commandant.</p><p><small>Fiction pédagogique : ces missions ne sont pas des procédures officielles de CMA CGM.</small></p>', [['Monter à bord', close]]);
  show('<h1>The Last Voyage</h1><p>Mission décarbonation</p>', [
    [S.started ? 'Continuer la traversée' : 'Commencer', go],
    ...(S.started ? [['Nouvelle partie', () => { S = fresh(); save(); menu(); }]] : [])
  ]);
}
function interact(){
  if (!near || !$('ui').hidden) return;
  const s = near;
  if (s.id === 'cdt') {
    const end = S.done.length >= 3;
    const avg = S.good + S.bad ? (S.time / (S.good + S.bad)).toFixed(1) : 0;
    show(end ? `<h2>Mission accomplie</h2><p>Grade : ${grade()}. Temps moyen de réponse : ${avg} s. La suite se passera en salle des machines.</p>`
      : '<h2>Commandant</h2><p>« Avant de réduire nos émissions, il faut les comprendre. Inspectez la passerelle, le moteur et la cargaison. »</p>',
      [['À vos ordres', () => { S.started = true; save(); close(); }]]);
  } else if (!S.started) show('<p>Présentez-vous d’abord au commandant.</p>', [['Compris', close]]);
  else if (S.done.includes(s.id)) show('<p>Zone déjà inspectée.</p>', [['Fermer', close]]);
  else {
    const pool = Phaser.Utils.Array.Shuffle(Q.filter(q => q.categorie === s.cat));
    pool.sort((a,b) => S.seen.includes(a.id) - S.seen.includes(b.id));
    ask(pool.slice(0,3), s, 0);
  }
}
function ask(list, spot, i){
  if (i >= list.length) { S.done.push(spot.id); save(); return show(`<h2>${spot.zone} inspectée</h2>`, [['Poursuivre', close]]); }
  const q = list[i], start = Date.now();
  let left = {facile:30, intermediaire:25, expert:20}[q.difficulte];
  const answer = n => {
    clearInterval(timer);
    const ok = n === q.bonne_reponse;
    ok ? (S.good++, S.xp += 20) : (S.bad++, S.xp += 5);
    S.time += (Date.now() - start) / 1000;
    S.seen.push(q.id); if (!S.codex.includes(q.id)) S.codex.push(q.id);
    save();
    show(`<h3 class="${ok?'ok':'ko'}">${ok ? 'Correct' : n < 0 ? 'Temps écoulé' : 'Incorrect'}</h3><p><b>${q.reponses[q.bonne_reponse]}</b></p><p>${q.explication}</p><p><small>Source : ${q.source}</small></p>`,
      [['Continuer', () => ask(list, spot, i+1)]]);
  };
  show(`<p id="t">${left} s</p><h3>${q.question}</h3>`, q.reponses.map((r,n) => [r, () => answer(n)]));
  const timer = setInterval(() => { $('t').textContent = --left + ' s'; if (left <= 0) answer(-1); }, 1000);
}
$('act').onclick = interact;
$('codex').onclick = e => {
  e.preventDefault();
  if (!$('ui').hidden) return;
  const items = Q.filter(q => S.codex.includes(q.id)).map(q => `<li>${q.explication} <small>(${q.source})</small></li>`).join('');
  show(`<h2>Codex</h2><ul>${items || '<li>Aucune connaissance découverte.</li>'}</ul>`, [['Fermer', close]]);
};
let player, keys, target;
function create(){
  const g = this.add.graphics();
  g.fillStyle(0x0b4f8a).fillRect(0,0,960,540);
  g.fillStyle(0x8c99a6).fillRoundedRect(30,40,900,460,{tl:40,bl:40,tr:220,br:220});
  [0xd7263d,0x1d6fb8,0xf2a541,0xffffff].forEach((c,i) => { for (let k=0;k<6;k++) g.fillStyle(c).fillRect(270+k*70, 170+i*50, 62, 40); });
  SPOTS.forEach(s => {
    this.add.rectangle(s.x,s.y,90,60,s.c).setStrokeStyle(3,0x06233d);
    this.add.text(s.x,s.y+45,s.name,{fontSize:'18px',color:'#06233d',backgroundColor:'#fff'}).setOrigin(.5);
  });
  player = this.add.container(220,120,[this.add.rectangle(0,6,22,26,0x06233d), this.add.circle(0,-14,10,0xf1c7a5), this.add.rectangle(0,-23,22,6,0xffffff)]);
  keys = this.input.keyboard.createCursorKeys();
  this.input.keyboard.on('keydown-E', interact);
  this.input.on('pointerdown', p => target = {x:p.worldX, y:p.worldY});
}
function update(_, dt){
  if (!$('ui').hidden) { target = null; return; }
  let dx = keys.right.isDown - keys.left.isDown, dy = keys.down.isDown - keys.up.isDown;
  if (dx || dy) target = null;
  else if (target) {
    const x = target.x - player.x, y = target.y - player.y, d = Math.hypot(x,y);
    if (d < 5) target = null; else { dx = x/d; dy = y/d; }
  }
  player.x = Phaser.Math.Clamp(player.x + dx*dt*.25, 50, 870);
  player.y = Phaser.Math.Clamp(player.y + dy*dt*.25, 70, 470);
  near = SPOTS.find(s => Math.hypot(s.x-player.x, s.y-player.y) < 80) || null;
  $('act').hidden = !near;
  if (near) { $('act').textContent = `Interagir : ${near.name} (E)`; $('zone').textContent = near.zone; }
  else $('zone').textContent = 'Pont principal';
}
fetch('questions.json').then(r => r.json()).then(data => {
  Q = data;
  new Phaser.Game({type:Phaser.AUTO, parent:'game', width:960, height:540, scale:{mode:Phaser.Scale.FIT}, scene:{create,update}});
  hud(); menu();
}).catch(() => show('<p>Impossible de charger questions.json. Ouvrez le jeu via GitHub Pages ou un serveur local.</p>'));
