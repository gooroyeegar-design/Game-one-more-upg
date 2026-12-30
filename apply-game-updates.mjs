import fs from 'node:fs';
const r=p=>fs.readFileSync(p,'utf8'), w=(p,s)=>fs.writeFileSync(p,s);
let h=r('index.html');
h=h.replace('<main id="game-root" aria-label="One More Upgrade game">',[
'<section id="home-screen" aria-label="Welcome to One More Upgrade">',
'  <button id="settings-button" type="button" aria-label="Settings">⚙</button>',
'  <div id="settings-panel" hidden><label><input id="sound-toggle" type="checkbox" checked /> Sound and music</label></div>',
'  <div class="floating-letters" aria-hidden="true">O · N · E · M · O · R · E</div>',
'  <header class="home-brand"><small>YOUR LITTLE STORE ADVENTURE</small><h1>One More <em>Upgrade</em></h1><p>One small shop. One big dream.</p></header>',
'  <div class="home-content"><div class="home-mascot" role="img" aria-label="Delivery girl leaning on the welcome frame"></div>',
'    <section class="welcome-frame"><small>WELCOME, FUTURE STORE OWNER</small><h2 id="home-title">Ready to build your store?</h2><p>Let’s make this little supermarket yours.</p>',
'      <div id="name-questionnaire" hidden><label for="player-name">What should we call you?</label><input id="player-name" maxlength="18" autocomplete="nickname" placeholder="Your name"/><button id="confirm-name" type="button">CONTINUE</button></div>',
'      <div id="welcome-confirmation" hidden><p>Nice to meet you, <strong id="welcome-player-name"></strong>!</p><button id="start-game" type="button">LET’S GO!</button></div>',
'      <button id="play-guest" type="button">PLAY AS GUEST</button></section></div>',
'  <footer class="home-footer">A cozy little world made for big plans</footer><audio id="home-music" src="/audio/music.mp3" loop preload="none"></audio>',
'</section><main id="game-root" aria-label="One More Upgrade game" class="game-hidden">'
].join('\n'));
w('index.html',h);
let m=r('src/movement.js');
m=m.replace('export const BASE_SPEED = 5.8;\nexport const SPEED_PER_LEVEL = 0.72;','export const BASE_SPEED = 5.8;\nexport const SPEED_PER_LEVEL = 0.28;\nexport const MAX_SPEED = 7.2;\nexport const JOYSTICK_DEAD_ZONE = 0.075;');
m=m.replace('  const speed = BASE_SPEED + Math.max(0, speedLevel - 1) * SPEED_PER_LEVEL;\n  return { x: vector.x * speed * 60, y: vector.y * speed * 60 };','  const speed = Math.min(MAX_SPEED, BASE_SPEED + Math.max(0, speedLevel - 1) * SPEED_PER_LEVEL);\n  if (Math.hypot(vector.x, vector.y) < JOYSTICK_DEAD_ZONE) return { x: 0, y: 0 };\n  return { x: vector.x * speed * 60, y: vector.y * speed * 60 };');
w('src/movement.js',m);
let t=r('src/main.js');
t=t.replace("  'customer-boy', 'customer-woman-2', 'customer-elder-woman'\n];", "  'customer-boy', 'customer-woman-2', 'customer-elder-woman'\n];\nconst WORLD_CUSTOMERS = ['world-customer-0','world-customer-1','world-customer-2','world-customer-3','world-customer-4','world-customer-5'];");
t=t.replace("    PORTRAITS.forEach((key) => this.load.image(key, `/assets/customers/${key}.png`));", "    PORTRAITS.forEach((key) => this.load.image(key, `/assets/customers/${key}.png`));\n    WORLD_CUSTOMERS.forEach((key) => this.load.image(key, `/assets/customers/${key}.svg`));");
t=t.replace("    this.customer = this.add.image(CUSTOMER.x, CUSTOMER.y, PORTRAITS[0])\n      .setDisplaySize(164, 164).setOrigin(0.5, 0.86);", "    this.customer = this.add.image(CUSTOMER.x, CUSTOMER.y, WORLD_CUSTOMERS[0])\n      .setDisplaySize(122, 196).setOrigin(0.5, 0.92);");
t=t.replace('    this.cameras.main.setZoom(1.0);','    this.cameras.main.setZoom(0.75);');
t=t.replace('      this.customer.setTexture(PORTRAITS[orderIndex % PORTRAITS.length]);','      this.customer.setTexture(WORLD_CUSTOMERS[orderIndex % WORLD_CUSTOMERS.length]);');
t=t.replace('    const response = move.magnitude > 0.035 ? 12 : 8;','    const response = move.magnitude > 0.075 ? 40 : 60;');
t=t.replace("    this.events.once('shutdown', () => this.player.body.setVelocity(0, 0));", "    this.autoInteractElapsed = 0;\n    this.events.once('shutdown', () => this.player.body.setVelocity(0, 0));");
t=t.replace('    this.handleAction();\n    this.updateActionHint();','    this.handleAction();\n    this.autoInteractElapsed += deltaMs;\n    if (this.autoInteractElapsed >= 140) { this.autoInteractElapsed = 0; this.autoInteract(); }\n    this.updateActionHint();');
const auto = [
'  autoInteract() {',
'    const md = Phaser.Math.Distance.Between(this.player.x, this.player.y, BOX_MACHINE.x, BOX_MACHINE.y);',
'    const cd = Phaser.Math.Distance.Between(this.player.x, this.player.y, CUSTOMER.x, CUSTOMER.y);',
'    if (md <= BOX_MACHINE.radius * 0.72) {',
'      const n = Math.min(carryCapacity(save) - carriedBoxes, machineStock);',
'      if (n > 0) { carriedBoxes += n; machineStock -= n; updateHud(); }',
'      return;',
'    }',
'    if (cd <= CUSTOMER.radius * 0.72 && carriedBoxes >= getOrder().boxes) {',
'      const result = deliverOrder(save, carriedBoxes, getOrder());',
'      if (result.ok) {',
'        save = result.save; carriedBoxes -= result.boxesDelivered; orderIndex += 1;',
'        this.customer.setTexture(WORLD_CUSTOMERS[orderIndex % WORLD_CUSTOMERS.length]);',
'        persistSave(); updateHud(); setMessage("Order delivered! +$" + result.reward, "success");',
'        const coins = this.add.text(CUSTOMER.x, CUSTOMER.y - 150, "+$" + result.reward, {fontFamily:"Nunito",fontSize:"30px",fontStyle:"900",color:"#ffd45d",stroke:"#76501e",strokeThickness:5}).setOrigin(0.5).setDepth(5000);',
'        this.tweens.add({targets:coins,x:this.player.x,y:this.player.y-70,alpha:0,scale:0.55,duration:650,ease:"Cubic.easeIn",onComplete:()=>coins.destroy()});',
'      }',
'    }',
'  }',
'',
'  updateActionHint() {'
].join('\n');
t=t.replace('  updateActionHint() {',auto);
t += [
'',
'const home = document.querySelector("#home-screen");',
'const gameRoot = document.querySelector("#game-root");',
'const guest = document.querySelector("#play-guest");',
'const form = document.querySelector("#name-questionnaire");',
'const confirmation = document.querySelector("#welcome-confirmation");',
'const nameInput = document.querySelector("#player-name");',
'const music = document.querySelector("#home-music");',
'const soundToggle = document.querySelector("#sound-toggle");',
'const settingsPanel = document.querySelector("#settings-panel");',
'document.querySelector("#settings-button").addEventListener("click",()=>{settingsPanel.hidden=!settingsPanel.hidden;});',
'soundToggle.addEventListener("change",()=>{music.muted=!soundToggle.checked;if(soundToggle.checked)music.play().catch(()=>{});});',
'guest.addEventListener("click",()=>{guest.hidden=true;form.hidden=false;nameInput.value=localStorage.getItem(NAME_KEY)||"";nameInput.focus();});',
'document.querySelector("#confirm-name").addEventListener("click",()=>{const n=(nameInput.value||"").trim().slice(0,18)||"Store Owner";localStorage.setItem(NAME_KEY,n);form.hidden=true;document.querySelector("#home-title").textContent="Your store is waiting!";document.querySelector("#welcome-player-name").textContent=n;confirmation.hidden=false;});',
'document.querySelector("#start-game").addEventListener("click",()=>{home.style.display="none";gameRoot.classList.remove("game-hidden");if(soundToggle.checked)music.play().catch(()=>{});});'
].join('\n');
w('src/main.js',t);
let c=r('src/style.css');
c=c.replace('#joystick {\n  position: absolute; left: max(22px, env(safe-area-inset-left)); bottom:','#joystick {\n  position: absolute; right: max(22px, env(safe-area-inset-right)); left: auto; bottom:');
c=c.replace('#controls-hint {\n  position: absolute; left: max(57px, calc(env(safe-area-inset-left) + 57px));','#controls-hint {\n  position: absolute; right: max(57px, calc(env(safe-area-inset-right) + 57px)); left: auto;');
c=c.replace('#action-button {\n  position: absolute; z-index: 8; right: max(26px, env(safe-area-inset-right)); bottom:','#action-button {\n  position: absolute; z-index: 8; left: max(26px, env(safe-area-inset-left)); right: auto; bottom:');
c=c.replace('#order-portrait { width: 88px; height: 88px; flex: 0 0 88px;','#order-portrait { width: 44px; height: 44px; flex: 0 0 44px;');
c=c.replace('.order-card {\n  display: flex; align-items: center; gap: 12px; padding: 10px 12px;','.order-card {\n  display: flex; align-items: center; gap: 8px; padding: 6px 8px;');
c=c.replace('width: min(510px, 48vw);','width: min(390px, 39vw);');
c=c.replace('#joystick { transform: scale(.82); transform-origin: bottom left; }','#joystick { transform: scale(.82); transform-origin: bottom right; }');
c += `
.game-hidden{visibility:hidden;pointer-events:none}
#home-screen{position:fixed;inset:0;z-index:30;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:max(18px,env(safe-area-inset-top)) max(20px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left));color:#235c4e;background:radial-gradient(ellipse at 18% 22%,rgba(255,255,255,.92),transparent 32%),linear-gradient(135deg,#83d8c3,#d5f4d9 48%,#ffe1aa)}
#home-screen:before{content:'';position:absolute;inset:-12%;opacity:.3;background:url('/assets/store-world-source.png') center/cover;filter:blur(7px) saturate(1.15);animation:store-drift 28s ease-in-out infinite alternate}
#home-screen:after{content:'';position:absolute;inset:0;background:rgba(247,255,246,.35);pointer-events:none}
@keyframes store-drift{to{transform:scale(1.12) translate(1%,1%)}}
.home-brand,.home-content,.home-footer,#settings-button,#settings-panel{position:relative;z-index:2}.home-brand{text-align:center;margin:0 0 16px}.home-brand small,.welcome-frame>small{font-size:10px;font-weight:1000;letter-spacing:.15em;color:#d16c4d}.home-brand h1{margin:4px 0;font-size:clamp(30px,5vw,56px);line-height:1;color:#26765f}.home-brand h1 em{color:#f08a54;font-style:normal}.home-brand p,.welcome-frame p{margin:6px 0 14px;color:#547968;font-weight:900}.home-content{display:flex;align-items:center;justify-content:center;width:min(900px,94vw)}
.floating-letters{position:absolute;top:17%;left:50%;transform:translateX(-50%);z-index:1;color:rgba(255,255,255,.78);font-size:clamp(14px,2vw,22px);font-weight:1000;letter-spacing:.55em;animation:letters-float 5s ease-in-out infinite alternate;white-space:nowrap}@keyframes letters-float{to{transform:translate(-50%,-12px) rotate(-2deg);opacity:.45}}\n.home-mascot{width:260px;height:220px;flex:0 0 260px;background:url('/assets/store-world-source.png') no-repeat 0 -720px/1672px 941px;filter:drop-shadow(0 12px 12px rgba(45,103,81,.18))}
.welcome-frame{width:min(430px,57vw);padding:clamp(18px,3vw,30px);border:4px solid white;border-radius:26px;background:rgba(255,255,245,.95);box-shadow:0 9px 0 rgba(57,133,105,.2),0 20px 45px rgba(46,99,79,.16);text-align:center}.welcome-frame h2{margin:8px 0;color:#286f59;font-size:clamp(20px,3vw,30px)}
#name-questionnaire{display:grid;gap:8px;text-align:left;margin:12px 0}#name-questionnaire label{font-size:12px;font-weight:1000}#name-questionnaire input{min-height:44px;border:2px solid #c9e9d7;border-radius:12px;padding:8px 12px;font:inherit;color:#245e50}#play-guest,#confirm-name,#start-game{width:100%;min-height:46px;padding:10px 22px;border:0;border-radius:14px;background:linear-gradient(180deg,#75d87c,#42b965);color:white;box-shadow:0 4px 0 #2f9654;font-weight:1000;letter-spacing:.06em}#settings-button{position:absolute;top:max(14px,env(safe-area-inset-top));right:max(16px,env(safe-area-inset-right));width:46px;height:46px;border:2px solid white;border-radius:50%;background:#fffef0;color:#37775f;font-size:24px}#settings-panel{position:absolute;top:70px;right:16px;padding:12px 16px;border-radius:14px;background:#fffef4;box-shadow:0 5px 18px rgba(38,91,71,.18);font-size:13px;font-weight:900}.home-footer{margin-top:14px;color:#59816e;font-size:11px;font-weight:900;letter-spacing:.08em}
@media(max-width:650px){.home-content{width:96vw}.home-mascot{width:230px;flex-basis:230px;height:185px;background-size:1470px 827px;background-position:0 -633px}.welcome-frame{width:60vw;padding:15px}}
@media(orientation:portrait){.home-content{flex-direction:column}.home-mascot{width:220px;height:150px;flex:none;background-size:1000px 563px;background-position:0 -431px}.welcome-frame{width:min(390px,88vw)}}
`;
w('src/style.css',c);
const colors=[['#167d80','#3a2119','#e7c7a0'],['#e6a52e','#4a251c','#f1d0a8'],['#b58a61','#d8d8d8','#ead0aa'],['#8c69bd','#d9d9d9','#ead0aa'],['#e77c73','#5b321f','#f3d3b1'],['#236b43','#38251e','#e2b990']];
colors.forEach((p,i)=>{const shirt=p[0],hair=p[1],skin=p[2];const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 180"><ellipse cx="50" cy="171" rx="26" ry="5" fill="#385b4b" opacity=".18"/><path d="M36 105L34 158L42 164L47 119L52 164L65 160L61 104Z" fill="#38414a"/><path d="M35 157L30 173Q30 178 45 177L48 165L51 177L68 177L62 158Z" fill="#f4f0e7" stroke="#b9b6ad" stroke-width="2"/><path d="M29 57Q50 45 71 57L67 113Q50 122 33 113Z" fill="'+shirt+'"/><path d="M31 64L18 102L25 111L40 80M69 64L82 102L75 111L60 80" fill="none" stroke="'+shirt+'" stroke-width="11" stroke-linecap="round"/><circle cx="50" cy="33" r="23" fill="'+skin+'"/><path d="M31 29Q30 4 50 5Q72 4 70 29L64 23Q49 12 36 25Z" fill="'+hair+'"/><ellipse cx="42" cy="35" rx="2.5" ry="3.5" fill="#39271f"/><ellipse cx="58" cy="35" rx="2.5" ry="3.5" fill="#39271f"/><path d="M44 45Q50 51 57 45" fill="none" stroke="#a85d52" stroke-width="2"/><path d="M28 26Q50 0 72 25" fill="none" stroke="'+hair+'" stroke-width="7" stroke-linecap="round"/></svg>';fs.writeFileSync('public/assets/customers/world-customer-'+i+'.svg',svg);});
let q=r('test/movement.test.js');
q=q.replace("test('movement speed preserves recovered base value and speed-level increment', () => {\n  assert.equal(movementTarget({ x: 1, y: 0 }, 1).x, 348);\n  assert.equal(movementTarget({ x: 1, y: 0 }, 2).x, 391.2);\n});", "test('movement upgrades stay smaller and cap at a controllable speed', () => {\n  assert.equal(movementTarget({ x: 1, y: 0 }, 1).x, 348);\n  assert.equal(movementTarget({ x: 1, y: 0 }, 2).x, 364.8);\n  assert.equal(movementTarget({ x: 1, y: 0 }, 20).x, 432);\n});\ntest('small joystick inputs inside the dead zone do not move the player', () => {\n  assert.deepEqual(movementTarget({ x: 0.04, y: 0.02 }, 1), { x: 0, y: 0 });\n});");
w('test/movement.test.js',q);

// Web-specific fixes: use a resizable viewport and keep the game playable in portrait.
let responsiveMain = r('src/main.js');
responsiveMain = responsiveMain.replace('Phaser.Scale.FIT', 'Phaser.Scale.RESIZE');
responsiveMain = responsiveMain.replace(
  'this.cameras.main.setZoom(0.75);',
  'this.cameras.main.setZoom(window.innerWidth < window.innerHeight ? 0.58 : 0.75);\n    this.scale.on("resize", ({ width, height }) => this.cameras.main.setZoom(width < height ? 0.58 : 0.75));'
);
w('src/main.js', responsiveMain);

let responsiveCss = r('src/style.css');
responsiveCss += `
@media (orientation: portrait) {
  #game-root:after { display: none !important; }
  #game canvas { width: 100%; height: 100%; max-width: none; max-height: none; }
  #hud { top: max(8px, env(safe-area-inset-top)); left: 10px; width: calc(100% - 20px); gap: 6px; }
  .order-card { gap: 7px; padding: 7px; }
  #order-portrait { width: 52px; height: 52px; flex-basis: 52px; }
  .order-copy { min-width: 0; }
  .order-count { font-size: clamp(12px, 3.4vw, 16px); }
  .order-dialogue { font-size: clamp(10px, 2.8vw, 12px); }
  .order-items { flex-wrap: wrap; gap: 4px; }
  .inventory-row { flex-wrap: wrap; gap: 5px; }
  .inventory-pill, #speed-upgrade { min-height: 34px; padding: 5px 9px; font-size: 10px; }
  #joystick { right: max(14px, env(safe-area-inset-right)); bottom: max(18px, env(safe-area-inset-bottom)); transform: scale(.82); transform-origin: bottom right; }
  #controls-hint { right: max(43px, calc(env(safe-area-inset-right) + 43px)); bottom: max(2px, env(safe-area-inset-bottom)); }
  #action-button { left: max(14px, env(safe-area-inset-left)); bottom: max(18px, env(safe-area-inset-bottom)); min-width: 120px; min-height: 48px; }
  #game-message { max-width: 72vw; }
}
`;
w('src/style.css', responsiveCss);
