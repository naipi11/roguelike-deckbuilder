// Emberfall Deck — a complete roguelike deckbuilder.
// Climb the flooded clocktower: branching map, energy/hand combat with
// enemy intents, statuses, relics, shops, rest sites, events and a boss.
import { CARDS, STARTER_DECK, REWARD_POOL, RARITY_PRICE, RARITY_WEIGHT, ENEMIES,
  NORMAL_ENCOUNTERS, ELITE_ENCOUNTERS, RELICS, RELIC_POOL, EVENTS, NODE_META } from './data.js';
import { icon, creature, keeper, backdrop } from './art.js';
import { makeRng, seedFromUrl, shotFromUrl } from './rng.js';
import { sfx, toggleMute, isMuted } from './audio.js';

const $app = document.getElementById('app');
const $fx = document.getElementById('fx');
document.getElementById('bg').innerHTML = backdrop();
const SHOT = shotFromUrl();
if (SHOT) document.body.classList.add('shot');
let rng = makeRng(seedFromUrl());
let seed = seedFromUrl();

const G = {
  screen: 'title', overlay: null, toast: '',
  hp: 75, maxHp: 75, gold: 99, deck: [], relics: [],
  map: [], currentNode: null, visited: new Set(), floor: 0,
  combat: null, reward: null, shop: null, rest: null, event: null, eventResult: '',
  stats: null, removeCount: 0,
};
function freshStats() {
  return { combats: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0, cardsTaken: 0 };
}
G.stats = freshStats();

/* ---------------- helpers ---------------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function cardDef(inst) {
  const base = CARDS[inst.id];
  if (!inst.up) return { ...base, id: inst.id, up: false };
  const up = base.up || {};
  return { ...base, ...up, fx: up.fx || base.fx, id: inst.id, up: true,
    name: base.name + '+', text: up.text || base.text, cost: up.cost !== undefined ? up.cost : base.cost };
}
const hasRelic = (id) => G.relics.includes(id);
function toast(msg) {
  G.toast = msg; render();
  setTimeout(() => { if (G.toast === msg) { G.toast = ''; render(); } }, 2600);
}
function stageScale() {
  const r = document.getElementById('stage').getBoundingClientRect();
  return r.width / 1280;
}
function spawnFloat(fighterKey, text, cls) {
  if (SHOT) return;
  const el = document.querySelector(`[data-fighter="${fighterKey}"]`);
  const stage = document.getElementById('stage').getBoundingClientRect();
  const s = stageScale();
  let x = 640, y = 300;
  if (el) { const r = el.getBoundingClientRect();
    x = (r.left + r.width / 2 - stage.left) / s; y = (r.top - stage.top) / s + 30; }
  const d = document.createElement('div');
  d.className = 'float-num ' + (cls || ''); d.textContent = text;
  d.style.left = x + 'px'; d.style.top = y + 'px';
  $fx.appendChild(d); setTimeout(() => d.remove(), 1100);
  for (let i = 0; i < 12; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const ang = Math.random() * Math.PI * 2, dist = 34 + Math.random() * 74;
    p.style.left = x + 'px'; p.style.top = (y + 46) + 'px';
    p.style.background = cls === 'good' ? '#8df0a8' : cls === 'blockn' ? '#9fd8ff' : '#ffb63c';
    p.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
    p.style.setProperty('--dy', Math.sin(ang) * dist - 26 + 'px');
    $fx.appendChild(p); setTimeout(() => p.remove(), 800);
  }
}
function shake(fighterKey) {
  const el = document.querySelector(`[data-fighter="${fighterKey}"]`);
  if (el) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
}
function logLine(msg) {
  const c = G.combat; if (!c) return;
  c.log.unshift(msg); c.log = c.log.slice(0, 6);
}
function gainGold(n) {
  if (n > 0) G.stats.goldEarned += n;
  G.gold = Math.max(0, G.gold + n);
}
function healPlayer(n, quiet) {
  const before = G.hp;
  G.hp = Math.min(G.maxHp, G.hp + n);
  if (G.hp > before && !quiet) { spawnFloat('player', '+' + (G.hp - before) + ' HP', 'good'); sfx.heal(); }
  return G.hp - before;
}

/* ---------------- map generation ---------------- */
function genMap() {
  const counts = [2, 3, 3, 4, 3, 4, 3, 2];
  const floors = [];
  let id = 0;
  for (let f = 0; f < counts.length; f++) {
    const nodes = [];
    for (let i = 0; i < counts[f]; i++) {
      const x = counts[f] === 1 ? 0.5 : 0.12 + (0.76 * i) / (counts[f] - 1) + (rng.next() - 0.5) * 0.07;
      nodes.push({ id: id++, floor: f, x: Math.max(0.05, Math.min(0.95, x)), type: 'battle', next: [] });
    }
    floors.push(nodes);
  }
  floors.push([{ id: id++, floor: 8, x: 0.5, type: 'boss', next: [] }]);
  const typeFor = (f) => {
    if (f === 0) return 'battle';
    const pool = [['battle', 46], ['event', 16], ['rest', f >= 3 ? 13 : 4],
      ['shop', f >= 2 && f <= 6 ? 11 : 0], ['elite', f >= 3 ? 14 : 0]];
    let total = pool.reduce((s, p) => s + p[1], 0), roll = rng.next() * total;
    for (const [t, w] of pool) { roll -= w; if (roll <= 0) return t; }
    return 'battle';
  };
  for (const nodes of floors.slice(0, 8)) for (const n of nodes) n.type = typeFor(n.floor);
  // guarantee interesting stops on every climb
  const force = (floor, type) => { const n = rng.pick(floors[floor]); n.type = type; };
  force(2, 'shop'); force(4, 'elite'); force(5, 'rest'); force(7, 'rest'); force(6, 'elite');
  if (floors[7].every((n) => n.type === 'rest')) floors[7][0].type = 'battle';
  for (let f = 0; f < floors.length - 1; f++) {
    const cur = floors[f], nxt = floors[f + 1];
    for (const n of cur) {
      const sorted = nxt.slice().sort((a, b) => Math.abs(a.x - n.x) - Math.abs(b.x - n.x));
      n.next = [sorted[0].id];
      if (sorted[1] && rng.chance(0.55)) n.next.push(sorted[1].id);
    }
    for (const m of nxt) {
      if (!cur.some((n) => n.next.includes(m.id))) {
        const nearest = cur.slice().sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
        nearest.next.push(m.id);
      }
    }
  }
  return floors;
}
const allNodes = () => G.map.flat();
const nodeById = (id) => allNodes().find((n) => n.id === id);
function availableNodes() {
  if (G.currentNode === null) return G.map[0].map((n) => n.id);
  const cur = nodeById(G.currentNode);
  return cur ? cur.next : [];
}

function newRun(newSeed) {
  seed = newSeed !== undefined ? newSeed : Math.floor(Math.random() * 1e9);
  rng = makeRng(seed);
  G.hp = 75; G.maxHp = 75; G.gold = 99;
  G.deck = STARTER_DECK.map((id) => ({ id, up: false }));
  G.relics = []; G.map = genMap(); G.currentNode = null;
  G.visited = new Set(); G.floor = 0; G.combat = null; G.reward = null;
  G.shop = null; G.event = null; G.overlay = null; G.removeCount = 0;
  G.stats = freshStats();
  G.screen = 'map';
}

/* ---------------- combat engine ---------------- */
function makeEnemy(id) {
  const def = ENEMIES[id];
  const floorScale = def.boss ? 1 : Math.min(1.14, 0.84 + G.floor * 0.045);
  const hp = Math.round(def.hp * floorScale * (0.92 + rng.next() * 0.16));
  return { id, name: def.name, kind: def.kind, hue: def.hue, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, status: {}, moveIdx: rng.int(0, def.moves.length - 1), intent: null };
}
function pickIntent(e) {
  const moves = ENEMIES[e.id].moves;
  e.intent = moves[e.moveIdx % moves.length];
  e.moveIdx++;
}
function startCombat(kind, encounterIds) {
  let ids = encounterIds;
  if (!ids) {
    if (kind === 'boss') ids = ['hourkeeper'];
    else if (kind === 'elite') ids = rng.pick(ELITE_ENCOUNTERS).slice();
    else {
      const pool = G.floor === 0 ? NORMAL_ENCOUNTERS.filter((e) => e.length === 1) : NORMAL_ENCOUNTERS;
      ids = rng.pick(pool).slice();
      if (G.floor >= 5 && rng.chance(0.4)) ids.push(rng.pick(['gearBat', 'drownedRat']));
    }
  }
  const enemies = ids.map(makeEnemy);
  enemies.forEach(pickIntent);
  G.combat = {
    kind, enemies, turn: 1, energy: 3, maxEnergy: 3, playerBlock: 0,
    pStatus: {}, hand: [], draw: rng.shuffle(G.deck.map((c) => ({ ...c }))),
    discard: [], exhaust: [], selected: -1, busy: false, over: false,
    banner: kind === 'boss' ? 'THE SUNKEN HOURKEEPER' : kind === 'elite' ? 'ELITE ENCOUNTER' : '',
    log: [kind === 'boss' ? 'The Hourkeeper rises from the flood!' :
      kind === 'elite' ? 'A powerful foe blocks the stair!' : 'Enemies emerge from the floodwater!'],
  };
  if (hasRelic('sharpWick')) G.combat.pStatus.strength = 1;
  if (hasRelic('ironLocket')) G.combat.playerBlock = 6;
  if (hasRelic('everflame')) G.combat.energy += 1;
  drawCards(hasRelic('drawstring') ? 6 : 5);
  G.screen = 'combat';
  if (!SHOT) sfx.turn();
}
function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) break;
    if (!c.draw.length) {
      if (!c.discard.length) break;
      c.draw = rng.shuffle(c.discard); c.discard = [];
      logLine('Discard pile shuffled into the draw pile.');
    }
    c.hand.push(c.draw.pop());
  }
}
const aliveEnemies = () => G.combat.enemies.filter((e) => e.hp > 0);
function statusOf(obj, key) { return obj.status[key] || 0; }
function addStatus(target, key, n) {
  target.status[key] = (target.status[key] || 0) + n;
  if (target.status[key] <= 0) delete target.status[key];
}
function damageEnemy(e, raw, opts) {
  opts = opts || {};
  if (e.hp <= 0) return 0;
  let dmg = raw;
  if (!opts.trueDmg) {
    if (G.combat.pStatus.weak) dmg = Math.floor(dmg * 0.75);
    if (statusOf(e, 'vuln')) dmg = Math.floor(dmg * 1.5);
  }
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked;
  const dealt = dmg - blocked;
  e.hp = Math.max(0, e.hp - dealt);
  G.stats.damageDealt += dealt;
  const idx = G.combat.enemies.indexOf(e);
  if (dealt > 0) spawnFloat('enemy' + idx, '-' + dealt, '');
  else if (blocked > 0) spawnFloat('enemy' + idx, 'Blocked', 'blockn');
  shake('enemy' + idx);
  if (e.hp <= 0) { logLine(e.name + ' is defeated!'); sfx.death(); }
  return dealt;
}
function damagePlayer(raw, source) {
  const c = G.combat;
  let dmg = raw;
  if (source && statusOf(source, 'weak')) dmg = Math.floor(dmg * 0.75);
  if (c.pStatus.vuln) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.playerBlock, dmg);
  c.playerBlock -= blocked;
  const dealt = dmg - blocked;
  G.hp = Math.max(0, G.hp - dealt);
  if (dealt > 0) { spawnFloat('player', '-' + dealt, 'hurt'); shake('player'); sfx.hurt(); }
  else if (blocked > 0) { spawnFloat('player', 'Blocked', 'blockn'); sfx.block(); }
  return dealt;
}
function checkCombatEnd() {
  const c = G.combat;
  if (!c || c.over) return false;
  if (G.hp <= 0) {
    c.over = true; c.busy = true;
    setTimeout(() => { G.screen = 'death'; G.combat = null; sfx.defeat(); render(); }, SHOT ? 0 : 900);
    return true;
  }
  if (aliveEnemies().length === 0) {
    c.over = true; c.busy = true;
    setTimeout(() => winCombat(), SHOT ? 0 : 750);
    return true;
  }
  return false;
}
function winCombat() {
  const c = G.combat; if (!c) return;
  G.stats.combats++;
  if (c.kind === 'elite') G.stats.elites++;
  if (hasRelic('salve')) healPlayer(4, true);
  if (c.kind === 'boss') {
    G.combat = null; G.screen = 'victory'; sfx.victory(); render(); return;
  }
  let gold = c.kind === 'elite' ? rng.int(45, 68) : rng.int(17, 31);
  if (hasRelic('coinPurse')) gold = Math.round(gold * 1.3);
  gainGold(gold);
  let relic = null;
  if (c.kind === 'elite') relic = grantRandomRelic();
  G.reward = { cards: rollRewardCards(c.kind === 'elite'), gold, relic, kind: c.kind };
  G.combat = null; G.screen = 'reward';
  sfx.gold(); render();
}
function rollRewardCards(elite) {
  const out = [];
  let guard = 0;
  while (out.length < 3 && guard++ < 80) {
    const weights = elite ? { common: 34, uncommon: 42, rare: 24 } : RARITY_WEIGHT;
    let total = weights.common + weights.uncommon + weights.rare;
    let roll = rng.next() * total, rarity = 'common';
    for (const r of ['common', 'uncommon', 'rare']) { roll -= weights[r]; if (roll <= 0) { rarity = r; break; } }
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !out.includes(id));
    if (pool.length) out.push(rng.pick(pool));
  }
  return out;
}
function grantRandomRelic() {
  const pool = RELIC_POOL.filter((id) => !G.relics.includes(id));
  if (!pool.length) { gainGold(60); return null; }
  const id = rng.pick(pool);
  G.relics.push(id);
  if (id === 'brassHeart') { G.maxHp += 12; healPlayer(12, true); }
  return id;
}
function playCard(handIdx, targetIdx) {
  const c = G.combat;
  if (!c || c.busy || c.over) return;
  const inst = c.hand[handIdx]; if (!inst) return;
  const def = cardDef(inst);
  if (def.cost > c.energy) { sfx.error(); toast('Not enough Energy for ' + def.name + '.'); return; }
  const alive = aliveEnemies();
  if (def.target === 'single' && (targetIdx === undefined || targetIdx === null)) {
    if (alive.length > 1) { c.selected = c.selected === handIdx ? -1 : handIdx; sfx.click(); render(); return; }
    targetIdx = c.enemies.indexOf(alive[0]);
  }
  c.selected = -1;
  c.energy -= def.cost;
  c.hand.splice(handIdx, 1);
  G.stats.cardsPlayed++;
  const fx = def.fx;
  const targets = def.target === 'all' ? aliveEnemies().slice()
    : def.target === 'single' ? [c.enemies[targetIdx]].filter((e) => e && e.hp > 0) : [];
  sfx.play();
  if (fx.block) { c.playerBlock += fx.block; spawnFloat('player', '+' + fx.block + ' Block', 'blockn'); sfx.block(); }
  if (fx.strength) { c.pStatus.strength = (c.pStatus.strength || 0) + fx.strength;
    spawnFloat('player', '+' + fx.strength + ' Strength', 'good'); sfx.power(); }
  if (fx.plated) { c.pStatus.plated = (c.pStatus.plated || 0) + fx.plated; sfx.power(); }
  if (fx.emberHeart) { c.pStatus.emberHeart = (c.pStatus.emberHeart || 0) + fx.emberHeart; sfx.power(); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) healPlayer(fx.heal);
  if (fx.gold) { gainGold(fx.gold); sfx.gold(); }
  const strength = c.pStatus.strength || 0;
  const hitOnce = (e, base) => {
    let dmg = base + strength;
    if (fx.vulnBonus && statusOf(e, 'vuln')) dmg += fx.vulnBonus;
    if (fx.execute && e.hp * 2 < e.maxHp) dmg *= 2;
    damageEnemy(e, dmg);
  };
  if (fx.randomHits) {
    for (let i = 0; i < fx.randomHits; i++) {
      const pool = aliveEnemies(); if (!pool.length) break;
      hitOnce(rng.pick(pool), fx.dmg); sfx.hit();
    }
  } else if (fx.dmg || fx.dmgFromBlock) {
    for (const e of targets) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits; h++) {
        if (e.hp <= 0) break;
        hitOnce(e, fx.dmgFromBlock ? c.playerBlock : fx.dmg);
      }
    }
    if (def.cost >= 2) sfx.bigHit(); else sfx.hit();
  }
  for (const e of targets) {
    if (e.hp <= 0) continue;
    if (fx.vuln) addStatus(e, 'vuln', fx.vuln);
    if (fx.weak) addStatus(e, 'weak', fx.weak);
    if (fx.poison) { addStatus(e, 'poison', fx.poison); sfx.poison(); }
    if (fx.burn) { addStatus(e, 'burn', fx.burn); sfx.burn(); }
  }
  if (fx.draw) { drawCards(fx.draw); sfx.draw(); }
  logLine('Played ' + def.name + (targets.length === 1 ? ' on ' + targets[0].name : '') + '.');
  if (fx.exhaust || def.type === 'power') c.exhaust.push(inst); else c.discard.push(inst);
  render();
  checkCombatEnd();
}
function tickDotsOnEnemies() {
  for (const e of aliveEnemies()) {
    const poison = statusOf(e, 'poison'), burn = statusOf(e, 'burn');
    if (poison) {
      const dmg = poison + (hasRelic('venomVial') ? 2 : 0);
      e.hp = Math.max(0, e.hp - dmg); G.stats.damageDealt += dmg;
      spawnFloat('enemy' + G.combat.enemies.indexOf(e), '-' + dmg + ' poison', 'good');
      addStatus(e, 'poison', -1); sfx.poison();
      if (e.hp <= 0) logLine(e.name + ' succumbs to poison!');
    }
    if (e.hp > 0 && burn) {
      const dmg = burn + (hasRelic('emberCrown') ? 2 : 0);
      e.hp = Math.max(0, e.hp - dmg); G.stats.damageDealt += dmg;
      spawnFloat('enemy' + G.combat.enemies.indexOf(e), '-' + dmg + ' burn', '');
      addStatus(e, 'burn', -1); sfx.burn();
      if (e.hp <= 0) logLine(e.name + ' burns away!');
    }
  }
}
function endTurn() {
  const c = G.combat;
  if (!c || c.busy || c.over) return;
  c.busy = true; c.selected = -1;
  c.discard.push(...c.hand); c.hand = [];
  if (c.pStatus.weak) { c.pStatus.weak--; if (!c.pStatus.weak) delete c.pStatus.weak; }
  if (c.pStatus.vuln) { c.pStatus.vuln--; if (!c.pStatus.vuln) delete c.pStatus.vuln; }
  logLine('— Enemy turn —');
  render();
  const queue = aliveEnemies().slice();
  const step = () => {
    if (!G.combat || checkCombatEnd()) { render(); return; }
    const e = queue.shift();
    if (!e) { startPlayerTurn(); return; }
    if (e.hp > 0) enemyAct(e);
    render();
    if (checkCombatEnd()) { render(); return; }
    setTimeout(step, SHOT ? 0 : 520);
  };
  setTimeout(step, SHOT ? 0 : 420);
}
function enemyAct(e) {
  const c = G.combat, move = e.intent;
  e.block = 0;
  const str = statusOf(e, 'strength');
  if (move.kind === 'atk') {
    const hits = move.hits || 1;
    for (let i = 0; i < hits; i++) { damagePlayer(move.dmg + str, e); sfx.hit(); }
    logLine(e.name + ' uses ' + move.label + '!');
    if (move.poison) { c.pStatus.poison = (c.pStatus.poison || 0) + move.poison; }
  } else if (move.kind === 'block') {
    e.block += move.block; logLine(e.name + ' gains ' + move.block + ' Block (' + move.label + ').'); sfx.block();
  } else if (move.kind === 'buff') {
    addStatus(e, 'strength', move.strength);
    logLine(e.name + ' uses ' + move.label + ': +' + move.strength + ' Strength.'); sfx.power();
  } else if (move.kind === 'debuff') {
    if (move.weak) c.pStatus.weak = (c.pStatus.weak || 0) + move.weak;
    if (move.vuln) c.pStatus.vuln = (c.pStatus.vuln || 0) + move.vuln;
    logLine(e.name + ' uses ' + move.label + ' on you!'); sfx.poison();
  }
  if (statusOf(e, 'vuln')) addStatus(e, 'vuln', -1);
  if (statusOf(e, 'weak')) addStatus(e, 'weak', -1);
  pickIntent(e);
}
function startPlayerTurn() {
  const c = G.combat; if (!c) return;
  c.turn++; G.stats.turns++;
  tickDotsOnEnemies();
  if (checkCombatEnd()) { render(); return; }
  if (c.pStatus.poison) {
    G.hp = Math.max(0, G.hp - c.pStatus.poison);
    spawnFloat('player', '-' + c.pStatus.poison + ' poison', 'hurt');
    c.pStatus.poison--; if (!c.pStatus.poison) delete c.pStatus.poison;
  }
  if (c.pStatus.burn) {
    G.hp = Math.max(0, G.hp - c.pStatus.burn);
    spawnFloat('player', '-' + c.pStatus.burn + ' burn', 'hurt');
    c.pStatus.burn--; if (!c.pStatus.burn) delete c.pStatus.burn;
  }
  if (checkCombatEnd()) { render(); return; }
  c.playerBlock = 0;
  if (c.pStatus.plated) c.playerBlock += c.pStatus.plated;
  if (c.pStatus.emberHeart) for (const e of aliveEnemies()) addStatus(e, 'burn', c.pStatus.emberHeart);
  c.energy = c.maxEnergy + (hasRelic('hourglass') && c.turn % 3 === 0 ? 1 : 0);
  drawCards(5);
  c.busy = false;
  c.banner = 'YOUR TURN';
  logLine('— Turn ' + c.turn + ' —');
  sfx.turn(); sfx.draw();
  render();
  setTimeout(() => { if (G.combat && G.combat.banner === 'YOUR TURN') { G.combat.banner = ''; render(); } }, 1100);
}

/* ---------------- rendering ---------------- */
function statusBadges(status) {
  const meta = { vuln: ['Vulnerable', 'st-vuln'], weak: ['Weak', 'st-weak'], poison: ['Poison', 'st-poison'],
    burn: ['Burn', 'st-burn'], strength: ['Strength', 'st-strength'], plated: ['Plated', 'st-plated'],
    emberHeart: ['Ember Heart', 'st-burn'] };
  return Object.entries(status || {}).filter(([, v]) => v > 0)
    .map(([k, v]) => `<span class="status ${meta[k] ? meta[k][1] : ''}">${meta[k] ? meta[k][0] : k} ${v}</span>`).join('');
}
function cardHTML(inst, opts) {
  opts = opts || {};
  const def = cardDef(inst);
  const classes = ['card', def.rarity === 'rare' ? 'rare' : '', opts.small ? 'small' : '',
    opts.selected ? 'selected' : '', opts.unplayable ? 'unplayable' : ''].join(' ');
  const attrs = opts.act ? `data-act="${opts.act}" data-arg="${opts.arg}"` : '';
  const rot = opts.rot ? `style="--h:${def.hue};transform:rotate(${opts.rot}deg)"` : `style="--h:${def.hue}"`;
  return `<div class="${classes}" ${rot} ${attrs} title="${esc(def.name)}">
    <div class="cost">${def.cost}</div>
    <div class="rarity">${def.rarity}</div>
    <div class="cname">${esc(def.name)}</div>
    <div class="cart">${icon(def.icon, opts.small ? 44 : 60)}</div>
    <div class="ctype">${def.type}</div>
    <div class="ctext">${esc(def.text)}</div>
    ${opts.key ? `<div class="keyhint">${opts.key}</div>` : ''}
  </div>`;
}
function topbarHTML() {
  const hpPct = Math.max(0, Math.round((G.hp / G.maxHp) * 100));
  const relics = G.relics.map((id) => {
    const r = RELICS[id];
    return `<div class="relic" style="--h:${r.hue}" data-tip="${esc(r.name)} — ${esc(r.text)}">${icon(r.icon, 21)}</div>`;
  }).join('');
  return `<div class="topbar">
    <div class="logo">EMBERFALL<small>DECK</small></div>
    <div class="pill hp">${icon('heart', 20)} ${G.hp}/${G.maxHp}
      <div class="hpbar"><div style="width:${hpPct}%"></div></div></div>
    <div class="pill gold">${icon('coin', 20)} ${G.gold} Gold</div>
    <div class="pill floor">${icon('tower', 20)} Floor ${Math.min(9, G.floor + 1)} / 9</div>
    <div class="pill clickable" data-act="show-deck" title="View your deck">${icon('cards', 20)} Deck ${G.deck.length}</div>
    <div class="relics">${relics}
      <button class="icon-btn" data-act="help" title="How to play (H)">?</button>
      <button class="icon-btn" data-act="mute" title="Sound on/off (M)">${isMuted() ? '✕' : '♪'}</button>
    </div>
  </div>`;
}
function embersHTML() {
  const r = makeRng(4242);
  let out = '';
  for (let i = 0; i < 26; i++) {
    const size = 4 + r.next() * 8;
    out += `<div class="ember" style="left:${Math.round(r.next() * 1260)}px;bottom:${Math.round(r.next() * 130)}px;
      width:${size}px;height:${size}px;animation-duration:${7 + r.next() * 9}s;animation-delay:${-r.next() * 12}s"></div>`;
  }
  return out;
}
function intentHTML(e) {
  const move = e.intent; if (!move) return '';
  const c = G.combat;
  if (move.kind === 'atk') {
    let dmg = move.dmg + statusOf(e, 'strength');
    if (statusOf(e, 'weak')) dmg = Math.floor(dmg * 0.75);
    if (c.pStatus.vuln) dmg = Math.floor(dmg * 1.5);
    const hits = move.hits || 1;
    return `<div class="intent atk">${icon('sword', 20)} ${dmg}${hits > 1 ? ' × ' + hits : ''}
      <small>${esc(move.label)}${move.poison ? ' + Poison' : ''}</small></div>`;
  }
  if (move.kind === 'block') return `<div class="intent def">${icon('shield', 20)} ${move.block} <small>${esc(move.label)}</small></div>`;
  if (move.kind === 'buff') return `<div class="intent buff">${icon('bolt', 20)} +${move.strength} STR <small>${esc(move.label)}</small></div>`;
  const parts = [];
  if (move.weak) parts.push(move.weak + ' Weak');
  if (move.vuln) parts.push(move.vuln + ' Vulnerable');
  return `<div class="intent debuff">${icon('eye', 20)} ${parts.join(' · ')} <small>${esc(move.label)}</small></div>`;
}
function fighterHTML(e, idx, left) {
  const size = e.boss ? 252 : e.elite ? 218 : 178;
  const pct = Math.max(0, Math.round((e.hp / e.maxHp) * 100));
  const targetable = G.combat.selected >= 0 && e.hp > 0;
  return `<div class="fighter ${e.hp <= 0 ? 'dead' : ''} ${targetable ? 'targetable' : ''}"
      data-fighter="enemy${idx}" ${targetable ? `data-act="target" data-arg="${idx}"` : ''}
      style="left:${left}px;width:240px;margin-left:-120px">
    ${intentHTML(e)}
    ${creature(e.kind, e.hue, size)}
    <div class="shadow"></div>
    <div class="fname">${esc(e.name)}${e.elite ? ' ★' : ''}</div>
    <div class="fhp"><div class="bar"><div style="width:${pct}%"></div><span>${e.hp} / ${e.maxHp} HP</span></div>
      ${e.block > 0 ? `<span class="block-badge">${icon('shield', 16)} ${e.block}</span>` : ''}</div>
    <div class="statuses">${statusBadges(e.status)}</div>
  </div>`;
}
function combatHTML() {
  const c = G.combat;
  const n = c.enemies.length;
  const centers = n === 1 ? [905] : n === 2 ? [770, 1045] : [660, 905, 1150];
  const enemies = c.enemies.map((e, i) => fighterHTML(e, i, centers[i] || 905)).join('');
  const hpPct = Math.max(0, Math.round((G.hp / G.maxHp) * 100));
  const handScale = Math.min(1, 860 / Math.max(1, c.hand.length * 178));
  const hand = c.hand.map((inst, i) => {
    const def = cardDef(inst);
    const rot = (i - (c.hand.length - 1) / 2) * 2.2;
    return cardHTML(inst, { act: 'play-card', arg: i, key: i + 1, rot: c.selected === i ? 0 : rot,
      selected: c.selected === i, unplayable: def.cost > c.energy || c.busy });
  }).join('');
  const selHint = c.selected >= 0
    ? `<div class="toast">Choose a target for ${esc(cardDef(c.hand[c.selected]).name)} — click an enemy (Esc to cancel)</div>` : '';
  return `${topbarHTML()}${selHint}
  <div class="combat-field">
    <div class="ground"></div>
    ${c.banner ? `<div class="turn-banner">${esc(c.banner)}</div>` : ''}
    <div class="panel combat-log"><h4>BATTLE LOG · TURN ${c.turn}</h4>
      ${c.log.map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    <div class="fighter player" data-fighter="player" style="left:355px;width:240px;margin-left:-120px">
      ${keeper(168)}
      <div class="shadow"></div>
      <div class="fname">Lantern Keeper</div>
      <div class="fhp"><div class="bar"><div style="width:${hpPct}%"></div><span>${G.hp} / ${G.maxHp} HP</span></div>
        ${c.playerBlock > 0 ? `<span class="block-badge">${icon('shield', 16)} ${c.playerBlock}</span>` : ''}</div>
      <div class="statuses">${statusBadges(c.pStatus)}</div>
    </div>
    ${enemies}
  </div>
  <div class="hand-zone">
    <div class="energy-orb"><div class="enum">${c.energy}/${c.maxEnergy}</div><div class="elabel">ENERGY</div></div>
    <div class="pile" style="left:26px;bottom:150px" data-act="show-pile" data-arg="draw">
      <div class="stack">${icon('cards', 42)}<div class="pcount">${c.draw.length}</div></div>
      <div class="plabel">DRAW PILE</div></div>
    <div class="hand" style="left:calc(50% - 34px);transform:translateX(-50%) scale(${handScale})">${hand ||
      '<div style="font-size:19px;font-weight:800;color:#9fc3d8;padding-bottom:90px">No cards in hand — End Turn</div>'}</div>
    <div class="pile" style="right:26px;bottom:150px" data-act="show-pile" data-arg="discard">
      <div class="stack" style="border-color:#c98a5c">${icon('flame', 40)}<div class="pcount">${c.discard.length}</div></div>
      <div class="plabel">DISCARD</div></div>
    <div class="end-turn">
      <button class="btn" data-act="end-turn" ${c.busy || c.over ? 'disabled' : ''}>END TURN ▸</button>
      <div class="hint">Space / E · cards: click or 1–${Math.max(1, c.hand.length)}</div>
    </div>
  </div>`;
}
function mapHTML() {
  const avail = new Set(availableNodes());
  const W = 980, H = 664;
  const pos = (node) => ({ x: 70 + node.x * (W - 140), y: H - 42 - node.floor * ((H - 104) / 8) });
  let lines = '';
  for (const node of allNodes()) {
    const a = pos(node);
    for (const nextId of node.next) {
      const b = pos(nodeById(nextId));
      const traveled = G.visited.has(node.id) && G.visited.has(nextId);
      const open = node.id === G.currentNode && avail.has(nextId) || (G.currentNode === null && node.floor === 0);
      lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        stroke="${traveled ? '#ffca6a' : open ? 'rgba(255,220,140,.95)' : 'rgba(170,205,235,.4)'}"
        stroke-width="${traveled || open ? 4.5 : 2.5}" stroke-dasharray="${traveled ? '0' : '7 7'}" stroke-linecap="round"/>`;
    }
  }
  const nodes = allNodes().map((node) => {
    const p = pos(node), meta = NODE_META[node.type];
    const cls = ['map-node', node.type === 'boss' ? 'boss-node' : '',
      G.visited.has(node.id) ? 'visited' : '', node.id === G.currentNode ? 'current' : '',
      avail.has(node.id) ? 'available' : '', !avail.has(node.id) && !G.visited.has(node.id) ? 'locked' : ''].join(' ');
    return `<div class="${cls}" style="--h:${meta.hue};left:${p.x}px;top:${p.y}px"
      ${avail.has(node.id) ? `data-act="enter-node" data-arg="${node.id}"` : ''}
      title="${meta.label}">${icon(meta.icon, node.type === 'boss' ? 42 : 27)}
      <div class="nlabel">${meta.label}</div></div>`;
  }).join('');
  const floorTags = G.map.map((nodesOnFloor, f) => {
    const y = pos(nodesOnFloor[0]).y;
    return `<div class="floor-tag" style="top:${y}px">F${f + 1}</div>`;
  }).join('');
  const legend = Object.entries(NODE_META).map(([, m]) =>
    `<div><span class="dot" style="--h:${m.hue}">${icon(m.icon, 18)}</span> ${m.label}</div>`).join('');
  return `${topbarHTML()}
  <div class="map-wrap">
    <div class="map-side panel" style="border-radius:0;border-left:none;border-top:none;border-bottom:none">
      <h2>Climb the Flooded Clocktower</h2>
      <p>The tide took the lower city and the great clock stopped at midnight.
        Carry your lantern to the top, build your deck on the way, and relight the hour.</p>
      <p><b style="color:#ffca6a">Choose a glowing room</b> to advance. Every path ends at the Hourkeeper.</p>
      <div class="legend">${legend}</div>
      <p style="margin-top:14px;font-size:13.5px;color:#9fc3d8">Seed ${seed} · Deck ${G.deck.length} cards ·
        ${G.relics.length} relic${G.relics.length === 1 ? '' : 's'} · ${G.stats.combats} battles won</p>
    </div>
    <div class="map-area">
      <svg width="${W}" height="${H}" style="position:absolute;inset:0">${lines}</svg>
      ${floorTags}${nodes}
    </div>
  </div>`;
}
function deckListHTML(title) {
  const counts = new Map();
  for (const inst of G.deck) {
    const def = cardDef(inst);
    const key = def.name;
    if (!counts.has(key)) counts.set(key, { name: def.name, cost: def.cost, n: 0, hue: def.hue });
    counts.get(key).n++;
  }
  const rows = [...counts.values()].sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name))
    .map((r) => `<div class="row"><span><span class="rc">${r.cost}⚡</span> ${esc(r.name)}</span><span>×${r.n}</span></div>`).join('');
  return `<div class="panel deck-list"><h4>${title || 'YOUR DECK'} · ${G.deck.length} CARDS</h4>${rows}</div>`;
}
function rewardHTML() {
  const r = G.reward;
  const cards = r.cards.map((id, i) =>
    `<div class="choice-wrap">${cardHTML({ id, up: false }, { act: 'take-card', arg: i })}
     <div class="price">${CARDS[id].rarity.toUpperCase()}</div></div>`).join('');
  const relic = r.relic ? `<div class="pill gold" style="font-size:18px;padding:10px 22px;max-width:740px;text-align:center">
    ${icon(RELICS[r.relic].icon, 24)} Relic found: ${esc(RELICS[r.relic].name)} — ${esc(RELICS[r.relic].text)}</div>` : '';
  return `${topbarHTML()}
  <div class="screen" style="background:rgba(5,12,24,.5)"><div class="center-col" style="flex-direction:row;gap:44px;padding:18px 40px">
    <div style="display:flex;flex-direction:column;align-items:center;gap:18px">
      <div class="banner">${r.kind === 'elite' ? '★ ELITE SLAIN ★' : 'VICTORY'}</div>
      <div class="pill gold" style="font-size:21px;padding:9px 24px">${icon('coin', 24)} +${r.gold} Gold looted</div>
      ${relic}
      <div class="subtitle" style="font-size:19px">Choose <b style="color:#ffca6a">1 card</b> to add to your deck — or skip to keep it lean.</div>
      <div class="choices">${cards}</div>
      <button class="btn ghost" data-act="skip-card">Skip — take no card</button>
    </div>
    ${deckListHTML()}
  </div></div>`;
}
function shopHTML() {
  const s = G.shop;
  if (s.removing) {
    const grid = G.deck.map((inst, i) =>
      cardHTML(inst, { small: true, act: 'remove-card', arg: i })).join('');
    return `${topbarHTML()}<div class="screen"><div class="center-col">
      <div class="banner" style="font-size:36px">Remove a card for ${s.removePrice} Gold</div>
      <div class="pile-grid" style="max-width:1120px">${grid}</div>
      <button class="btn ghost" data-act="shop-back">← Back to shop</button>
    </div></div>`;
  }
  const cards = s.cards.map((item, i) => item.sold
    ? `<div class="choice-wrap"><div class="card" style="--h:220;filter:grayscale(.9) brightness(.5);cursor:default">
         <div class="cname">SOLD</div><div class="cart">${icon('coin', 56)}</div>
         <div class="ctext">This card found a new keeper.</div></div><div class="price">—</div></div>`
    : `<div class="choice-wrap">${cardHTML({ id: item.id, up: false }, { act: 'buy-card', arg: i })}
       <div class="price">${icon('coin', 18)} ${item.price} Gold</div></div>`).join('');
  const relicBox = s.relic && !s.relic.sold
    ? `<button class="event-choice" style="width:520px" data-act="buy-relic">
         <span style="color:#f3e9d2"><b>${icon(RELICS[s.relic.id].icon, 22)} ${esc(RELICS[s.relic.id].name)}</b>
         <span>${esc(RELICS[s.relic.id].text)}</span></span><b style="color:#ffd76a">${s.relic.price} Gold</b></button>`
    : '';
  return `${topbarHTML()}
  <div class="screen"><div class="center-col" style="gap:15px">
    <div class="banner">The Sunken Shop</div>
    <div class="subtitle">A drowned merchant polishes coins behind a counter of shipwreck oak. You have
      <b style="color:#ffd76a">${G.gold} Gold</b>.</div>
    <div class="choices">${cards}</div>
    ${relicBox}
    <div style="display:flex;gap:16px">
      <button class="btn ghost" data-act="shop-remove" ${G.gold < s.removePrice ? 'disabled' : ''}>
        Remove a card · ${s.removePrice} Gold</button>
      <button class="btn ghost" data-act="shop-heal" ${G.gold < s.healPrice || G.hp >= G.maxHp ? 'disabled' : ''}>
        Hot meal: heal 25 HP · ${s.healPrice} Gold</button>
      <button class="btn" data-act="leave-room">Leave shop ▸</button>
    </div>
  </div></div>`;
}
function restHTML() {
  const healAmt = Math.round(G.maxHp * 0.3);
  if (G.rest.mode === 'upgrade') {
    const grid = G.deck.map((inst, i) => inst.up ? '' :
      cardHTML(inst, { small: true, act: 'upgrade-card', arg: i })).join('');
    return `${topbarHTML()}<div class="screen"><div class="center-col">
      <div class="banner" style="font-size:36px">Choose a card to upgrade</div>
      <div class="subtitle">Upgraded cards gain a <b style="color:#ffca6a">+</b> and stronger numbers, forever.</div>
      <div class="pile-grid" style="max-width:1120px">${grid || '<div class="subtitle">Every card is already upgraded.</div>'}</div>
      <button class="btn ghost" data-act="rest-back">← Back</button>
    </div></div>`;
  }
  return `${topbarHTML()}
  <div class="screen"><div class="center-col">
    <div style="color:#ffca6a">${icon('flame', 74)}</div>
    <div class="banner">Rest Site</div>
    <div class="subtitle" style="max-width:640px">A dry ledge above the flood, a brazier of driftwood,
      and a moment to breathe. The clock above ticks once, hopefully.</div>
    <div style="display:flex;gap:22px">
      <button class="btn big" data-act="rest-heal">${icon('heart', 26)} Rest · heal ${healAmt} HP</button>
      <button class="btn big ghost" data-act="rest-upgrade">${icon('bolt', 26)} Smith · upgrade a card</button>
    </div>
    <div class="subtitle" style="font-size:15px">Current HP ${G.hp}/${G.maxHp} · Deck ${G.deck.length} cards</div>
  </div></div>`;
}
function eventHTML() {
  const ev = G.event;
  if (G.eventResult) {
    return `${topbarHTML()}<div class="screen"><div class="center-col">
      <div style="color:#c9a8ff">${icon(ev.art, 72)}</div>
      <div class="banner" style="font-size:38px">${esc(ev.title)}</div>
      <div class="subtitle" style="max-width:680px">${esc(G.eventResult)}</div>
      <button class="btn big" data-act="leave-room">Continue climbing ▸</button>
    </div></div>`;
  }
  const choices = ev.choices.map((ch, i) => {
    const cantAfford = ch.fx.gold && ch.fx.gold < 0 && G.gold < -ch.fx.gold;
    return `<button class="event-choice" data-act="event-choice" data-arg="${i}" ${cantAfford ? 'disabled' : ''}>
      <span style="color:#f3e9d2"><b>${esc(ch.label)}</b><span>${esc(ch.sub)}${cantAfford ? ' (not enough Gold)' : ''}</span></span>
      <span style="font-size:24px;color:#ffca6a">▸</span></button>`;
  }).join('');
  return `${topbarHTML()}
  <div class="screen"><div class="center-col" style="gap:14px">
    <div style="color:#c9a8ff">${icon(ev.art, 78)}</div>
    <div class="banner" style="font-size:40px">${esc(ev.title)}</div>
    <div class="subtitle" style="max-width:720px">${esc(ev.body)}</div>
    <div>${choices}</div>
  </div></div>`;
}
function statsHTML() {
  const s = G.stats;
  const score = s.combats * 100 + s.elites * 250 + G.floor * 60 + G.gold + (G.screen === 'victory' ? 1000 + G.hp * 5 : 0);
  const box = (v, k) => `<div class="panel stat-box"><div class="v">${v}</div><div class="k">${k}</div></div>`;
  return `<div class="stats-grid">
    ${box(score, 'SCORE')}${box(s.combats, 'BATTLES WON')}${box(s.cardsPlayed, 'CARDS PLAYED')}${box(s.damageDealt, 'DAMAGE DEALT')}
    ${box(G.deck.length, 'DECK SIZE')}${box(G.relics.length, 'RELICS')}${box(s.goldEarned, 'GOLD EARNED')}${box(Math.min(9, G.floor + 1) + ' / 9', 'FLOOR REACHED')}
  </div>`;
}
function endHTML(won) {
  return `${topbarHTML()}
  <div class="screen"><div class="center-col" style="gap:16px">
    <div>${won ? keeper(150) : creature('boss', 35, 190)}</div>
    <div class="banner" style="font-size:56px">${won ? '☀ THE HOUR IS RELIT ☀' : 'THE LANTERN GOES OUT'}</div>
    <div class="subtitle" style="max-width:760px">${won
      ? 'The Sunken Hourkeeper bows and winds the great clock with his own hands. Dawn pours down the tower as the flood begins, slowly, to recede. You did it, Keeper.'
      : 'The flood closes over the stair and the embers hiss out one by one. But every keeper who falls lights the way for the next climb.'}</div>
    ${statsHTML()}
    <button class="btn big" data-act="new-run">↻ New Run</button>
  </div></div>`;
}
function titleHTML() {
  const fan = ['phoenixSigil', 'aegisGlow', 'cinderSlash'].map((id, i) =>
    cardHTML({ id, up: i === 2 }, { rot: (i - 1) * 7, small: true })).join('');
  return `<div class="screen" style="inset:0"><div class="center-col" style="gap:14px">
    <div style="display:flex;align-items:center;gap:36px">
      <div>${keeper(196)}</div>
      <div style="text-align:center">
        <div style="font-size:16px;font-weight:900;letter-spacing:6px;color:#9fc3d8">A ROGUELIKE DECKBUILDER</div>
        <h1 class="title">EMBERFALL<br>DECK</h1>
        <div class="subtitle" style="max-width:560px;margin-top:12px">Climb the flooded clocktower.
          Build your deck battle by battle, read every enemy intent, and relight the sunken hour.</div>
      </div>
      <div style="display:flex;gap:8px">${fan}</div>
    </div>
    <div style="display:flex;gap:18px;margin-top:8px">
      <button class="btn big" data-act="new-run">▶ Start the Climb</button>
      <button class="btn big ghost" data-act="help">How to Play</button>
    </div>
    <div class="subtitle" style="font-size:15px">9 floors · 30 cards · 10 relics · elites, shops, rest sites &amp; mysteries ·
      mouse + keyboard · seed ${seed}</div>
  </div></div>`;
}
function overlayHTML() {
  if (!G.overlay) return '';
  if (G.overlay.kind === 'help') {
    return `<div class="overlay" data-act="close-overlay"><div class="panel" style="width:880px">
      <h2>How to Play Emberfall Deck</h2>
      <div class="help-grid">
        <div><b>Goal.</b> Climb 9 floors of the flooded clocktower and defeat the Sunken Hourkeeper.</div>
        <div><b>Map.</b> Click a glowing room: battle, elite, rest, shop or mystery. Paths branch — plan ahead.</div>
        <div><b>Combat.</b> Each turn: 3 Energy, draw 5 cards. Click a card (or press 1–9), then click a target if asked.</div>
        <div><b>Intents.</b> The badge above each enemy shows exactly what it will do next turn. Block the big hits!</div>
        <div><b>Block</b> absorbs damage but resets each turn. <b>Vulnerable</b> = +50% damage taken.
          <b>Weak</b> = −25% damage dealt. <b>Poison/Burn</b> tick every turn. <b>Strength</b> adds damage per hit.</div>
        <div><b>Deckbuilding.</b> After battles pick 1 of 3 cards (or skip). Shops sell cards/relics and remove cards.
          Rest sites heal or upgrade. Elites drop relics — permanent powers.</div>
        <div><b>Keys.</b> 1–9 play card · Space/E end turn · D view deck · H help · M mute · Esc cancel/close.</div>
        <div><b>HP persists</b> between fights. A lean, upgraded deck beats a bloated one. Good climbing, Keeper.</div>
      </div>
      <div style="text-align:center;margin-top:20px"><button class="btn" data-act="close-overlay">Close</button></div>
    </div></div>`;
  }
  const cards = G.overlay.cards.map((inst) => cardHTML(inst, { small: true })).join('');
  return `<div class="overlay" data-act="close-overlay"><div class="panel" style="width:1080px">
    <h2>${esc(G.overlay.title)} · ${G.overlay.cards.length} cards</h2>
    <div class="pile-grid">${cards || '<div class="subtitle">Empty.</div>'}</div>
    <div style="text-align:center;margin-top:16px"><button class="btn" data-act="close-overlay">Close (Esc)</button></div>
  </div></div>`;
}
function render() {
  let html = embersHTML();
  if (G.screen === 'title') html += titleHTML();
  else if (G.screen === 'map') html += mapHTML();
  else if (G.screen === 'combat' && G.combat) html += combatHTML();
  else if (G.screen === 'reward') html += rewardHTML();
  else if (G.screen === 'shop') html += shopHTML();
  else if (G.screen === 'rest') html += restHTML();
  else if (G.screen === 'event') html += eventHTML();
  else if (G.screen === 'victory') html += endHTML(true);
  else if (G.screen === 'death') html += endHTML(false);
  if (G.toast) html += `<div class="toast">${esc(G.toast)}</div>`;
  html += overlayHTML();
  $app.innerHTML = html;
}

/* ---------------- rooms & actions ---------------- */
function enterNode(id) {
  const node = nodeById(id);
  if (!node || !availableNodes().includes(id)) return;
  G.currentNode = id; G.visited.add(id); G.floor = node.floor;
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(node.type);
  } else if (node.type === 'shop') {
    const ids = rollRewardCards(false);
    G.shop = {
      cards: ids.map((cid) => ({ id: cid, sold: false,
        price: Math.round(RARITY_PRICE[CARDS[cid].rarity] * (0.9 + rng.next() * 0.25)) })),
      relic: null, removePrice: 50 + G.removeCount * 25, healPrice: 35, removing: false,
    };
    const pool = RELIC_POOL.filter((r) => !G.relics.includes(r));
    if (pool.length) G.shop.relic = { id: rng.pick(pool), price: rng.int(140, 180), sold: false };
    G.screen = 'shop';
  } else if (node.type === 'rest') {
    G.rest = { mode: 'choose' }; G.screen = 'rest';
  } else if (node.type === 'event') {
    G.event = rng.pick(EVENTS); G.eventResult = ''; G.screen = 'event';
  }
  render();
}
function leaveRoom() { G.screen = 'map'; G.reward = null; G.shop = null; G.event = null; G.eventResult = ''; render(); }
function applyEventChoice(ch) {
  const fx = ch.fx, notes = [];
  if (fx.gold) { gainGold(fx.gold); notes.push((fx.gold > 0 ? 'Gained ' : 'Paid ') + Math.abs(fx.gold) + ' Gold.'); if (fx.gold > 0) sfx.gold(); }
  if (fx.heal) notes.push('Healed ' + healPlayer(fx.heal, true) + ' HP.');
  if (fx.hp) { G.hp = Math.max(1, G.hp + fx.hp); notes.push('Lost ' + Math.abs(fx.hp) + ' HP.'); }
  if (fx.maxHp) { G.maxHp += fx.maxHp; G.hp += fx.maxHp; notes.push('Max HP rose by ' + fx.maxHp + '.'); }
  if (fx.relic) { const id = grantRandomRelic();
    notes.push(id ? 'Relic gained: ' + RELICS[id].name + ' — ' + RELICS[id].text : 'No relics remain; took 60 Gold instead.'); }
  if (fx.rareCard) {
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === 'rare');
    const id = rng.pick(pool); G.deck.push({ id, up: false }); G.stats.cardsTaken++;
    notes.push('Added ' + CARDS[id].name + ' to your deck.');
  }
  if (fx.upgradeRandom) {
    const pool = G.deck.filter((c) => !c.up);
    if (pool.length) { const c = rng.pick(pool); c.up = true; notes.push(CARDS[c.id].name + ' was upgraded to ' + CARDS[c.id].name + '+.'); }
    else notes.push('Every card is already upgraded.');
  }
  if (fx.removeStarter) {
    const idx = G.deck.findIndex((c) => CARDS[c.id].rarity === 'starter');
    if (idx >= 0) { notes.push('Removed ' + CARDS[G.deck[idx].id].name + ' from your deck.'); G.deck.splice(idx, 1); }
    else notes.push('No starter cards remain to remove.');
  }
  if (!notes.length) notes.push('You climb on, dripping but unharmed.');
  G.eventResult = notes.join(' ');
  sfx.power(); render();
}
const ACTIONS = {
  'new-run': () => { newRun(SHOT ? seed : undefined); sfx.turn(); render(); },
  'help': () => { G.overlay = { kind: 'help' }; render(); },
  'mute': () => { toggleMute(); render(); },
  'close-overlay': () => { G.overlay = null; render(); },
  'show-deck': () => { G.overlay = { kind: 'pile', title: 'Your Deck', cards: G.deck.slice() }; render(); },
  'show-pile': (arg) => {
    if (!G.combat) return;
    const cards = arg === 'draw' ? G.combat.draw.slice() : G.combat.discard.slice();
    G.overlay = { kind: 'pile', title: arg === 'draw' ? 'Draw Pile' : 'Discard Pile', cards };
    render();
  },
  'enter-node': (arg) => enterNode(parseInt(arg, 10)),
  'play-card': (arg) => playCard(parseInt(arg, 10)),
  'target': (arg) => { if (G.combat && G.combat.selected >= 0) playCard(G.combat.selected, parseInt(arg, 10)); },
  'end-turn': () => endTurn(),
  'take-card': (arg) => {
    const id = G.reward.cards[parseInt(arg, 10)];
    G.deck.push({ id, up: false }); G.stats.cardsTaken++;
    sfx.power(); leaveRoom();
    toast(CARDS[id].name + ' added to your deck (' + G.deck.length + ' cards).');
  },
  'skip-card': () => { sfx.click(); leaveRoom(); },
  'buy-card': (arg) => {
    const item = G.shop.cards[parseInt(arg, 10)];
    if (!item || item.sold) return;
    if (G.gold < item.price) { sfx.error(); toast('Not enough Gold — need ' + item.price + '.'); return; }
    gainGold(-item.price); item.sold = true;
    G.deck.push({ id: item.id, up: false }); G.stats.cardsTaken++;
    sfx.gold(); render(); toast(CARDS[item.id].name + ' bought and added to your deck.');
  },
  'buy-relic': () => {
    const item = G.shop.relic;
    if (!item || item.sold) return;
    if (G.gold < item.price) { sfx.error(); toast('Not enough Gold — need ' + item.price + '.'); return; }
    gainGold(-item.price); item.sold = true; G.relics.push(item.id);
    if (item.id === 'brassHeart') { G.maxHp += 12; healPlayer(12, true); }
    sfx.power(); render(); toast('Relic gained: ' + RELICS[item.id].name + '.');
  },
  'shop-remove': () => { G.shop.removing = true; render(); },
  'shop-back': () => { G.shop.removing = false; render(); },
  'remove-card': (arg) => {
    const idx = parseInt(arg, 10);
    if (G.gold < G.shop.removePrice || !G.deck[idx]) return;
    gainGold(-G.shop.removePrice); G.removeCount++;
    const removed = G.deck.splice(idx, 1)[0];
    G.shop.removePrice = 50 + G.removeCount * 25;
    G.shop.removing = false; sfx.gold(); render();
    toast(CARDS[removed.id].name + ' removed from your deck.');
  },
  'shop-heal': () => {
    if (G.gold < G.shop.healPrice) return;
    gainGold(-G.shop.healPrice); healPlayer(25, true);
    G.shop.healPrice += 20; sfx.heal(); render();
    toast('A hot meal restores you to ' + G.hp + '/' + G.maxHp + ' HP.');
  },
  'rest-heal': () => {
    const healed = healPlayer(Math.round(G.maxHp * 0.3), true);
    leaveRoom(); toast('Rested by the brazier: healed ' + healed + ' HP (' + G.hp + '/' + G.maxHp + ').');
  },
  'rest-upgrade': () => { G.rest.mode = 'upgrade'; render(); },
  'rest-back': () => { G.rest.mode = 'choose'; render(); },
  'upgrade-card': (arg) => {
    const inst = G.deck[parseInt(arg, 10)];
    if (!inst || inst.up) return;
    inst.up = true; sfx.power(); leaveRoom();
    toast(CARDS[inst.id].name + ' upgraded to ' + CARDS[inst.id].name + '+!');
  },
  'event-choice': (arg) => applyEventChoice(G.event.choices[parseInt(arg, 10)]),
  'leave-room': () => { sfx.click(); leaveRoom(); },
};
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const act = el.getAttribute('data-act');
  if (act === 'close-overlay' && ev.target !== el && !ev.target.closest('button')) return;
  if (ACTIONS[act]) ACTIONS[act](el.getAttribute('data-arg'));
});
document.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'escape') {
    if (G.overlay) { G.overlay = null; render(); }
    else if (G.combat && G.combat.selected >= 0) { G.combat.selected = -1; render(); }
    return;
  }
  if (k === 'm') { toggleMute(); render(); return; }
  if (k === 'h') { G.overlay = G.overlay ? null : { kind: 'help' }; render(); return; }
  if (k === 'd' && G.screen !== 'title') { ACTIONS['show-deck'](); return; }
  if (G.screen === 'title' && (k === 'enter' || k === ' ')) { ev.preventDefault(); ACTIONS['new-run'](); return; }
  if (G.screen !== 'combat' || !G.combat || G.overlay) return;
  if (k === ' ' || k === 'e') { ev.preventDefault(); endTurn(); return; }
  const num = parseInt(k, 10);
  if (num >= 1 && num <= 9 && G.combat.hand[num - 1]) playCard(num - 1);
});

/* ---------------- deterministic screenshot staging ---------------- */
function stageShot(name) {
  newRun(seed);
  // a believable mid-run keeper
  G.maxHp = 87; G.hp = 58; G.gold = 137;
  G.deck = [
    { id: 'strike', up: true }, { id: 'strike', up: false }, { id: 'strike', up: false },
    { id: 'guard', up: true }, { id: 'guard', up: false }, { id: 'guard', up: false },
    { id: 'lanternFlare', up: true }, { id: 'cinderSlash', up: true }, { id: 'twinSparks', up: false },
    { id: 'ironShutter', up: false }, { id: 'oilFlask', up: false }, { id: 'piercingLight', up: false },
    { id: 'sweepingFlame', up: false }, { id: 'kindle', up: false }, { id: 'battleHymn', up: false },
    { id: 'aegisGlow', up: false },
  ];
  G.relics = ['brassHeart', 'everflame', 'ironLocket'];
  G.stats = { combats: 5, elites: 1, cardsPlayed: 41, damageDealt: 386, goldEarned: 214, turns: 17, cardsTaken: 6 };
  // walk a path to floor 4 for the map shot
  const findPath = (node, path) => {
    if (node.floor === 3) return node.next.length >= 2 ? path : null;
    for (const nid of node.next) {
      const found = findPath(nodeById(nid), path.concat(nid));
      if (found) return found;
    }
    return null;
  };
  let path = null;
  for (const start of G.map[0]) { path = findPath(start, [start.id]); if (path) break; }
  if (!path) { let n = G.map[0][0]; path = [n.id];
    while (n.floor < 3) { n = nodeById(n.next[0]); path.push(n.id); } }
  for (const nid of path) { G.visited.add(nid); G.currentNode = nid; }
  const node = nodeById(G.currentNode);
  G.floor = node.floor;
  if (name === 'map') { G.screen = 'map'; return; }
  if (name === 'combat') {
    startCombat('battle', ['floodHound', 'bellWraith', 'gearBat']);
    const c = G.combat;
    c.turn = 3; c.energy = 3; c.playerBlock = 9; c.pStatus = { strength: 1 };
    c.hand = [{ id: 'cinderSlash', up: true }, { id: 'aegisGlow', up: false },
      { id: 'twinSparks', up: false }, { id: 'oilFlask', up: false }, { id: 'guard', up: true }];
    c.draw = G.deck.slice(0, 7).map((x) => ({ ...x }));
    c.discard = G.deck.slice(7, 11).map((x) => ({ ...x }));
    const [hound, wraith, bat] = c.enemies;
    hound.hp = 27; hound.maxHp = 42; hound.status = { burn: 3 }; hound.intent = ENEMIES.floodHound.moves[1];
    wraith.hp = 38; wraith.maxHp = 46; wraith.status = { vuln: 1 }; wraith.intent = ENEMIES.bellWraith.moves[0];
    bat.hp = 19; bat.maxHp = 26; bat.status = { poison: 2 }; bat.intent = ENEMIES.gearBat.moves[0];
    c.banner = '';
    c.log = ['Played Lantern Flare+ on Flood Hound.', 'Bell Wraith uses Mourn on you!',
      'Gear Bat takes 2 poison damage.', '— Turn 3 —', 'Enemies emerge from the floodwater!'];
    return;
  }
  if (name === 'reward') {
    G.relics = ['brassHeart', 'everflame', 'ironLocket', 'emberCrown'];
    G.reward = { cards: ['infernoArc', 'battleHymn', 'phoenixSigil'], gold: 58, relic: 'emberCrown', kind: 'elite' };
    G.screen = 'reward'; return;
  }
  if (name === 'boss') {
    G.floor = 8; G.hp = 44; G.gold = 86;
    G.relics = ['brassHeart', 'everflame', 'ironLocket', 'emberCrown', 'sharpWick'];
    G.stats = { combats: 9, elites: 2, cardsPlayed: 78, damageDealt: 742, goldEarned: 431, turns: 34, cardsTaken: 9 };
    startCombat('boss', ['hourkeeper']);
    const c = G.combat;
    c.turn = 6; c.energy = 3; c.playerBlock = 12; c.pStatus = { strength: 3, plated: 3 };
    c.hand = [{ id: 'infernoArc', up: false }, { id: 'strike', up: true },
      { id: 'aegisGlow', up: false }, { id: 'shatter', up: false }, { id: 'kindle', up: false }];
    c.draw = G.deck.slice(0, 6).map((x) => ({ ...x }));
    c.discard = G.deck.slice(6, 12).map((x) => ({ ...x }));
    const boss = c.enemies[0];
    boss.hp = 96; boss.maxHp = 158; boss.block = 0;
    boss.status = { burn: 4, vuln: 1, strength: 3 };
    boss.intent = ENEMIES.hourkeeper.moves[4]; // Midnight Toll 22
    c.banner = '';
    c.log = ['The Hourkeeper winds his heart: +3 Strength.', 'Played Battle Hymn: +2 Strength.',
      'Run so far: 9 battles won · 2 elites · 742 damage dealt.', '— Turn 6 —',
      'The Sunken Hourkeeper rises from the flood!'];
    return;
  }
  G.screen = 'title';
}

/* ---------------- boot ---------------- */
function fitStage() {
  const s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  document.getElementById('stage').style.transform = `translate(-50%,-50%) scale(${s})`;
}
window.addEventListener('resize', fitStage);
fitStage();
if (SHOT) stageShot(SHOT);
render();
// exposed for automated playtests (read-only convenience)
window.__game = { G, playCard, endTurn, enterNode, newRun, availableNodes };
