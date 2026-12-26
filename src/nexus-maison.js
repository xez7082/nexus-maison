/*! Nexus Maison - stratégie de tableau de bord Home Assistant - licence MIT */
const VERSION = '2.1.0';
const TYPE = 'nexus-maison';
const FONTS = /*__FONTS__*/ {};

/* ------------------------------------------------------------------ outils */
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const norm = (v) => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const nb = (v, d = 1) => Number(v).toLocaleString('fr-FR', { maximumFractionDigits: d });
const isNum = (v) => v !== '' && v !== null && v !== undefined && Number.isFinite(Number(v));
const plural = (n, un, des) => `${n} ${n > 1 ? des : un}`;
const icon = (name, size = 28) => `<ha-icon icon="${esc(name)}" style="--mdc-icon-size:${size}px" aria-hidden="true"></ha-icon>`;
const dead = (s) => !s || s.state === 'unavailable' || s.state === 'unknown';
const clone = (o) => JSON.parse(JSON.stringify(o ?? {}));

/* -------------------------------------------------------------- vocabulaire */
const THEMES = { sobre: 'Sobre', nexus: 'Nexus HUD', steampunk: 'Steampunk', verre: 'Verre néon' };
const MENU = [
  ['accueil', 'Accueil', 'mdi:home'], ['etages', 'Étages', 'mdi:layers'], ['pieces', 'Pièces', 'mdi:door'], ['lumieres', 'Éclairage', 'mdi:lightbulb-group'], ['climat', 'Climat', 'mdi:thermometer'],
  ['energie', 'Énergie', 'mdi:lightning-bolt'], ['securite', 'Sécurité', 'mdi:shield-check'], ['cameras', 'Caméras', 'mdi:cctv'], ['medias', 'Multimédia', 'mdi:speaker'],
  ['reseau', 'Réseau', 'mdi:lan'], ['systemes', 'Systèmes', 'mdi:server'], ['batteries', 'Batteries', 'mdi:battery'], ['maintenance', 'Maintenance', 'mdi:wrench'], ['reglages', 'Réglages', 'mdi:cog'],
];
const KINDS = {
  lights: 'Lumières', plugs: 'Interrupteurs et prises', covers: 'Volets', climate: 'Chauffage et clim',
  th: 'Température et humidité', openings: 'Ouvrants', motion: 'Mouvement', media: 'Multimédia',
  security: 'Serrures et alarme', controls: 'Commandes', sensors: 'Autres capteurs',
};
const ENERGY = [
  ['solar', 'Production solaire', 'mdi:solar-power', 'power'], ['house', 'Consommation de la maison', 'mdi:home-lightning-bolt', 'power'],
  ['grid', 'Réseau électrique', 'mdi:transmission-tower', 'power'], ['battery_power', 'Puissance des batteries', 'mdi:battery-charging', 'power'],
  ['battery_level', 'Charge des batteries domestiques', 'mdi:home-battery', 'percent'],
];
const ICONS = {
  'mdi:home': 'Maison', 'mdi:sofa': 'Salon', 'mdi:bed': 'Chambre', 'mdi:countertop': 'Cuisine', 'mdi:shower': 'Salle de bain', 'mdi:toilet': 'Toilettes',
  'mdi:desk': 'Bureau', 'mdi:door': 'Porte', 'mdi:stairs': 'Escalier', 'mdi:washing-machine': 'Buanderie', 'mdi:garage': 'Garage', 'mdi:tree': 'Jardin',
  'mdi:pool': 'Piscine', 'mdi:hot-tub': 'Spa', 'mdi:layers': 'Étages', 'mdi:lightning-bolt': 'Énergie', 'mdi:solar-power': 'Solaire', 'mdi:battery': 'Batterie',
  'mdi:water': 'Eau', 'mdi:thermometer': 'Température', 'mdi:lightbulb': 'Lampe', 'mdi:power-socket-fr': 'Prise', 'mdi:window-shutter': 'Volet', 'mdi:radiator': 'Radiateur',
  'mdi:fridge': 'Réfrigérateur', 'mdi:television': 'Télévision', 'mdi:speaker': 'Enceinte', 'mdi:server': 'Serveur', 'mdi:car': 'Voiture', 'mdi:trash-can': 'Poubelles',
  'mdi:shield-check': 'Sécurité', 'mdi:cctv': 'Caméra', 'mdi:robot-vacuum': 'Robot', 'mdi:gauge': 'Compteur', 'mdi:star': 'Favori', 'mdi:cog': 'Réglages', 'mdi:hanger': 'Dressing', 'mdi:saw-blade': 'Atelier', 'mdi:printer-3d': 'Imprimante 3D', 'mdi:silverware-fork-knife': 'Repas', 'mdi:table-furniture': 'Terrasse',
};
const WEATHER = {
  'clear-night': ['Nuit claire', 'mdi:weather-night'], cloudy: ['Couvert', 'mdi:weather-cloudy'], fog: ['Brouillard', 'mdi:weather-fog'], hail: ['Grêle', 'mdi:weather-hail'],
  lightning: ['Orage', 'mdi:weather-lightning'], 'lightning-rainy': ['Orage et pluie', 'mdi:weather-lightning-rainy'], partlycloudy: ['Nuageux', 'mdi:weather-partly-cloudy'],
  pouring: ['Forte pluie', 'mdi:weather-pouring'], rainy: ['Pluie', 'mdi:weather-rainy'], snowy: ['Neige', 'mdi:weather-snowy'], 'snowy-rainy': ['Neige fondue', 'mdi:weather-snowy-rainy'],
  sunny: ['Ensoleillé', 'mdi:weather-sunny'], windy: ['Venteux', 'mdi:weather-windy'], 'windy-variant': ['Venteux', 'mdi:weather-windy-variant'], exceptional: ['Exceptionnel', 'mdi:alert'],
};
const HVAC = { off: 'Arrêt', heat: 'Chauffage', cool: 'Climatisation', heat_cool: 'Chaud / froid', auto: 'Automatique', dry: 'Déshumidifier', fan_only: 'Ventilation' };
/* Un interrupteur mural pilote souvent une lampe : on le range avec les lumières. */
const LAMP = /interrupteur|eclairage|lumiere|\blampe|\bled\b|plafonnier|applique|\bspots?\b|guirlande/, NOTLAMP = /indicat|disturb|temoin|verrou|child|permit/;
/* Icône d'après le nom, quand Home Assistant n'en donne pas. */
const LOOK = [[/refrig|frigo|fridge/, 'fridge'], [/congel|freezer/, 'snowflake'], [/lave.?linge|washing/, 'washing-machine'], [/seche.?linge|dryer/, 'tumble-dryer'], [/lave.?vaisselle|dishwash/, 'dishwasher'], [/micro.?onde/, 'microwave'], [/four\b|oven|air.?fryer/, 'stove'], [/cafe|delonghi|coffee/, 'coffee-maker'], [/tele|\btv\b/, 'television'], [/barre.?(de.)?son|enceinte|alexa|speaker/, 'speaker'], [/serveur|server|\bnas\b/, 'server'], [/ordinateur|\bpc\b|ecran/, 'monitor'], [/imprimante/, 'printer-3d'], [/chauffe.?eau|boiler/, 'water-boiler'], [/pompe|pump/, 'water-pump'], [/aspirateur|vacuum|l10s/, 'robot-vacuum'], [/tondeuse|mower/, 'robot-mower'], [/camera/, 'cctv'], [/sapin/, 'pine-tree'], [/\bvins?\b/, 'glass-wine'], [/scie|perceuse|etabli/, 'saw-blade'], [/chargeur/, 'battery-charging'], [/chevet|reveil/, 'bed'], [/radiateur|chauffage/, 'radiator'], [/ventil|\bfan\b/, 'fan'], [/\bspa\b|jacuzzi/, 'hot-tub'], [/solaire|beem|panneau/, 'solar-power'], [/cuve|\bibc\b/, 'water'], [/\bled\b/, 'led-strip-variant'], [/jardin|exterieur|terrasse|carport|carsport/, 'outdoor-lamp'], [/routeur|router|\bbox\b/, 'router-wireless']];
const ROOMS = [['Salle à manger', 'silverware-fork-knife'], ['Salle de bain', 'shower'], ['Chambre', 'bed'], ['Salon', 'sofa'], ['Séjour', 'sofa'], ['Cuisine', 'countertop'], ['Entrée', 'door'], ['Couloir', 'door'], ['Bureau', 'desk'], ['Dressing', 'hanger'], ['WC', 'toilet'], ['Toilettes', 'toilet'], ['Buanderie', 'washing-machine'], ['Garage', 'garage'], ['Atelier', 'saw-blade'], ['Cave', 'glass-wine'], ['Jardin', 'tree', 1], ['Terrasse', 'table-furniture', 1], ['Piscine', 'pool', 1], ['Spa', 'hot-tub', 1], ['Carport', 'car', 1]];
const roomIcon = (n) => { const x = ROOMS.find((q) => norm(n).includes(norm(q[0]))); return x ? 'mdi:' + x[1] : 'mdi:door'; };
const watt = (w) => (Math.abs(w) >= 1000 ? nb(w / 1000, 1) + ' kW' : nb(w, 0) + ' W');
const DANGER = ['smoke', 'gas', 'carbon_monoxide', 'moisture', 'safety', 'problem', 'tamper'];
const OPENING = ['door', 'window', 'garage_door', 'opening'];
const MOTION = ['motion', 'occupancy', 'presence', 'moving'];
/* Couper ces appareils par erreur coûte cher : confirmation d'office, modifiable dans les réglages. */
const IMPORTANT = /congel|frigo|refrig|freezer|fridge|serveur|server|\bnas\b|\bbox\b|routeur|router|modem|chaudiere|boiler|aquarium|medical/;

const kindOf = (domain, dc) => {
  switch (domain) {
    case 'light': return 'lights';
    case 'switch': case 'input_boolean': return 'plugs';
    case 'cover': case 'valve': return 'covers';
    case 'climate': case 'water_heater': case 'humidifier': return 'climate';
    case 'media_player': return 'media';
    case 'lock': case 'alarm_control_panel': return 'security';
    case 'fan': case 'vacuum': case 'lawn_mower': case 'scene': case 'script': case 'button': case 'input_button': return 'controls';
    case 'binary_sensor': return OPENING.includes(dc) ? 'openings' : MOTION.includes(dc) ? 'motion' : 'sensors';
    case 'sensor': return dc === 'temperature' || dc === 'humidity' ? 'th' : 'sensors';
    case 'number': case 'select': case 'input_number': case 'input_select': case 'input_text': case 'input_datetime':
    case 'counter': case 'timer': case 'camera': case 'siren': return 'sensors';
    default: return null;
  }
};

/* ------------------------------------------------- lecture de la maison */
function readHouse(hass, cfg) {
  const states = hass.states || {}, reg = hass.entities || {}, devices = hass.devices || {};
  const hidden = new Set(arr(cfg.hidden_entities)), noKind = new Set(arr(cfg.hidden_types)), noArea = new Set(arr(cfg.hidden_areas));
  const items = {}, byArea = {}, batteries = [], dangers = [], placed = new Set();
  const over = cfg.areas || {};
  const cameras = [], links = [], hosts = [], rates = [], systems = [], updates = [];
  for (const id of Object.keys(states)) {
    const r = reg[id];
    if (hidden.has(id) || r?.hidden) continue;
    const domain = id.split('.')[0], dc = states[id].attributes?.device_class;
    const at = states[id].attributes || {}, unit = at.unit_of_measurement;
    if (domain === 'camera') cameras.push(id);
    else if (domain === 'update') updates.push(id);
    else if (domain === 'binary_sensor' && dc === 'connectivity') links.push(id);
    else if (domain === 'device_tracker' && at.source_type === 'router') hosts.push(id);
    else if (domain === 'sensor' && dc === 'data_rate') rates.push(id);
    else if (domain === 'sensor' && unit === '%' && dc !== 'battery' && /\b(cpu|processeur|processor|ram|memoire|memory|disque|disk|swap|stockage|storage|hdd|ssd)\b/.test(norm((at.friendly_name || '') + ' ' + id).replace(/[_.]/g, ' '))) systems.push(id);
    const label = norm((states[id].attributes?.friendly_name || '') + ' ' + id).replace(/[_.]/g, ' '), kind = cfg.entities?.[id]?.kind || ((domain === 'switch' || domain === 'input_boolean') && LAMP.test(label) && !NOTLAMP.test(label) && !IMPORTANT.test(label) ? 'lights' : kindOf(domain, dc));
    const it = { id, domain, dc, kind, label, area: r?.area_id || devices[r?.device_id]?.area_id || null, cat: r?.entity_category || null, device: r?.device_id || null };
    items[id] = it;
    /* Les piles sont souvent classées « diagnostic » : on les garde pour la page Batteries. */
    if (dc === 'battery' && (domain === 'sensor' || domain === 'binary_sensor')) batteries.push(id);
    if (domain === 'binary_sensor' && DANGER.includes(dc)) dangers.push(id);
  }
  /* Pièces créées dans Nexus Maison : fusionnées avec celles de Home Assistant si elles portent le même nom. */
  const real = Object.values(hass.areas || {}), extra = [];
  for (const m of arr(cfg.my_rooms)) {
    const same = real.find((a) => norm(a.name) === norm(m.name)), id = same ? same.area_id : m.id;
    if (!same) extra.push({ area_id: id, name: m.name, icon: m.icon || roomIcon(m.name), floor_id: m.floor || null, mine: true });
    byArea[id] = [...(byArea[id] || []), ...arr(m.entities).filter((e) => states[e] && !hidden.has(e) && !placed.has(e))];
    byArea[id].forEach((e) => placed.add(e));
  }
  for (const a of Object.keys(over)) {
    byArea[a] = [...new Set([...(byArea[a] || []), ...arr(over[a]?.add).filter((id) => states[id] && !hidden.has(id))])];
    byArea[a].forEach((id) => placed.add(id));
  }
  for (const it of Object.values(items)) {
    if (!it.area || placed.has(it.id) || it.cat || !it.kind || noKind.has(it.kind) || it.dc === 'battery') continue;
    const list = (byArea[it.area] ||= []);
    if (!list.includes(it.id)) list.push(it.id);
  }
  const rank = new Map(arr(cfg.area_order).map((a, i) => [a, i]));
  const all = [...real, ...extra].map((a, i) => ({
    id: a.area_id, name: over[a.area_id]?.name || a.name, icon: over[a.area_id]?.icon || a.icon || roomIcon(a.name), floor: a.floor_id || null, mine: a.mine, hidden: noArea.has(a.area_id), i, ha: a,
  })).sort((x, y) => (rank.get(x.id) ?? 1000 + x.i) - (rank.get(y.id) ?? 1000 + y.i));
  const areas = all.filter((a) => !a.hidden);
  for (const a of all) {
    const list = byArea[a.id] || [], first = (dc) => list.find((id) => items[id]?.domain === 'sensor' && items[id].dc === dc);
    const pick = (mine, ha, dc) => [mine, ha].find((id) => id && states[id]) || first(dc);
    a.temp = pick(over[a.id]?.temperature, a.ha.temperature_entity_id, 'temperature');
    a.hum = pick(over[a.id]?.humidity, a.ha.humidity_entity_id, 'humidity');
    a.ids = list;
  }
  const live = areas.filter((a) => a.ids.length || !real.length || !arr(cfg.my_rooms).length);
  const floors = [...Object.values(hass.floors || {}), ...arr(cfg.my_floors).map((f) => ({ floor_id: f.id, name: f.name, level: f.level }))].map((f, i) => ({ id: f.floor_id, name: f.name, level: f.level, i }))
    .sort((x, y) => (y.level ?? -99) - (x.level ?? -99) || x.i - y.i)
    .map((f) => ({ ...f, areas: live.filter((a) => a.floor === f.id) })).filter((f) => f.areas.length);
  const known = new Set(floors.map((f) => f.id)), loose = live.filter((a) => !known.has(a.floor));
  if (loose.length) floors.push({ id: '_autres', name: floors.length ? 'Autres pièces' : 'Pièces', areas: loose });
  const unsorted = Object.values(items).filter((it) => !it.area && !it.cat && it.kind && !noKind.has(it.kind) && it.dc !== 'battery' && !placed.has(it.id) && !['scene', 'script'].includes(it.domain)).map((it) => it.id);
  return { items, all, areas: live, floors, batteries, dangers, unsorted, cameras, links, hosts, rates, systems, updates };
}
/* Range les entités sans pièce d'après leur nom, et propose les capteurs d'énergie. */
function autoSetup(hass, cfg) {
  const c = clone(cfg), h = readHouse(hass, c), word = (l, n) => (' ' + l + ' ').includes(' ' + n + ' '), done = { rooms: 0, placed: 0, energy: 0 };
  const alias = (n) => [norm(n), ...({ 'salle de bain': ['sdb', 'salle de bains'], wc: ['toilettes'], garage: ['carport'] }[norm(n)] || []), norm(n).replace(/^chambre /, 'ch ')];
  const homes = h.all.map((a) => ({ id: a.id, names: alias(a.name) }));
  const best = (l) => homes.flatMap((a) => a.names.filter((n) => word(l, n)).map((n) => [n.length, a])).sort((x, y) => y[0] - x[0])[0]?.[1];
  for (const id of h.unsorted) {
    const l = h.items[id].label;
    let a = best(l);
    if (!a) {
      const k = ROOMS.find((x) => word(l, norm(x[0])));
      if (!k) continue;
      const rid = 'my-' + norm(k[0]).replace(/[^a-z0-9]+/g, '-');
      if (k[2] && !arr(c.my_floors).some((f) => f.id === 'my-exterieur')) c.my_floors = [...arr(c.my_floors), { id: 'my-exterieur', name: 'Extérieur', level: -9 }];
      c.my_rooms = [...arr(c.my_rooms), { id: rid, name: k[0], icon: 'mdi:' + k[1], ...(k[2] ? { floor: 'my-exterieur' } : {}), entities: [] }];
      a = { id: rid, names: alias(k[0]) }; homes.push(a); done.rooms++;
    }
    const mine = arr(c.my_rooms).find((m) => m.id === a.id);
    if (mine) mine.entities = [...arr(mine.entities), id]; else { c.areas ||= {}; c.areas[a.id] = { ...c.areas[a.id], add: [...arr(c.areas[a.id]?.add), id] }; }
    done.placed++;
  }
  const S = hass.states, I = Object.values(h.items).filter((i) => i.domain === 'sensor' && !dead(S[i.id])), W = I.filter((i) => ['W', 'kW'].includes(S[i.id].attributes.unit_of_measurement)), P = I.filter((i) => S[i.id].attributes.unit_of_measurement === '%');
  const part = /ndeg|entree|phase|string|canal|channel|mppt|\bdc\b|\bpv\d|max|crete|prevision|forecast|surplus|export|objectif|taux|rendement/;
  const pick = (list, yes, no, many) => { const m = list.filter((i) => yes.test(i.label) && !part.test(i.label) && !no.test(i.label)), t = m.find((i) => /total/.test(i.label)); return t ? [t.id] : m.slice(0, many).map((i) => i.id); };
  const bat = /batter|marstek|storcube|powerwall|\bsoc\b/, none = /(?!)/;
  const found = {
    solar: pick(W, /solaire|solar|photovolt|\bpv\b|onduleur|inverter|beem/, bat, 6), house: pick(W, /(conso|consommation).*(maison|totale?|temps reel|instant)|(home|house).*(power|consumption|load)/, /nuit|jour|reseau/, 1),
    grid: pick(W, /reseau|\bgrid\b|linky|soutir/, bat, 1), battery_power: pick(W, bat, /solaire|solar|grid/, 3), battery_level: pick(P, /state of charge|\bsoc\b|(marstek|storcube|powerwall).*(niveau|level|batter)|niveau batterie (total|storcube|domest)|batterie domest/, none, 4),
  };
  for (const k of Object.keys(found)) if (!arr(c.energy?.[k]).length && found[k].length) { c.energy ||= {}; c.energy[k] = found[k]; done.energy += found[k].length; }
  return [c, done];
}
function menuOf(cfg) {
  const pages = arr(cfg.pages).map((p) => [`page-${p.id}`, p.name || 'Ma page', p.icon || 'mdi:star']);
  const base = [...MENU.slice(0, 3), ...pages, ...MENU.slice(3)], order = arr(cfg.menu_order), over = cfg.menu || {};
  return base.map(([id, name, ic], i) => ({ id, name: over[id]?.name || name, icon: over[id]?.icon || ic, hidden: !!over[id]?.hidden && !['reglages', 'accueil'].includes(id), i }))
    .sort((a, b) => (order.includes(a.id) ? order.indexOf(a.id) : 100 + a.i) - (order.includes(b.id) ? order.indexOf(b.id) : 100 + b.i));
}

/* ------------------------------------------------------------------ style */
const CSS = `
:host{display:block;--bgx:radial-gradient(circle at 70% 0,#263040,transparent 60%);--bg:#131518;--p:#23272c;--ink:#fff;--sub:#cdd2d8;--a:#9cc4ff;--aink:#0b1a30;--line:#6b7580;--lit:#ffe08a;--r:16px;--roof:#343a41;--hd:'NM Atkinson',Verdana,sans-serif;--tex:none}
:host([theme=nexus]){--bgx:linear-gradient(#0d2a38 1px,transparent 1px) 0 0/100% 44px,linear-gradient(90deg,#0d2a38 1px,transparent 1px) 0 0/44px 100%;--bg:#06121a;--p:#0c2331;--ink:#effaff;--sub:#b0d3df;--a:#55e0ff;--aink:#04161e;--line:#3f7a90;--lit:#ffd84f;--r:4px;--roof:#12384b;--hd:'NM Chakra','NM Atkinson',sans-serif;--tex:linear-gradient(var(--a),var(--a)) 0 0/22px 3px no-repeat,linear-gradient(var(--a),var(--a)) 0 0/3px 22px no-repeat}
:host([theme=steampunk]){--bgx:radial-gradient(circle at 75% 10%,#4a2d16,transparent 55%),repeating-linear-gradient(90deg,#20140c 0 118px,#130b06 118px 120px);--bg:#1a100a;--p:#352213;--ink:#fff3dc;--sub:#e6cba2;--a:#eeb261;--aink:#241405;--line:#a87238;--lit:#ffdc7d;--r:12px;--roof:#7c4a22;--hd:'NM Zilla','NM Atkinson',serif;--tex:radial-gradient(circle at 9px 9px,#e6b36c 3px,transparent 4px),radial-gradient(circle at calc(100% - 9px) 9px,#e6b36c 3px,transparent 4px),radial-gradient(circle at 9px calc(100% - 9px),#e6b36c 3px,transparent 4px),radial-gradient(circle at calc(100% - 9px) calc(100% - 9px),#e6b36c 3px,transparent 4px)}
*{box-sizing:border-box;min-width:0}
:host([theme=verre]){--bg:#06121c;--trk:rgba(255,255,255,.22);--dim:.12;--p:rgba(6,32,48,.66);--ink:#fff;--sub:#c9e6f2;--a:#5fe0ff;--aink:#04161e;--line:#37b9e0;--lit:#ffd84f;--r:12px;--roof:rgba(55,185,224,.55);--hd:'NM Chakra','NM Atkinson',sans-serif;--tex:linear-gradient(rgba(255,255,255,.07),transparent 40%);--bgx:var(--photo,radial-gradient(ellipse at 82% 78%,rgba(28,104,240,.95),transparent 42%),radial-gradient(ellipse at 28% 18%,rgba(196,134,78,.8),transparent 40%),radial-gradient(ellipse at 55% 45%,rgba(128,160,182,.85),transparent 48%),linear-gradient(90deg,transparent 0 33%,rgba(255,255,255,.07) 33% 34%,transparent 34% 62%,rgba(255,255,255,.06) 62% 63%,transparent 63%))}
:host([theme=verre]) .p,:host([theme=verre]) button,:host([theme=verre]) select,:host([theme=verre]) .house{border-color:var(--line);box-shadow:0 0 9px rgba(55,200,245,.5),inset 0 0 10px rgba(55,200,245,.16)}
:host([theme=verre]) h1,:host([theme=verre]) h2,:host([theme=verre]) .ttl b{letter-spacing:.04em}:host([theme=verre]) h2{color:#fff}
:host([theme=verre]) .menu button.on,:host([theme=verre]) .dock button.on,:host([theme=verre]) .tabs button.on{background:rgba(20,110,145,.9);color:#fff;border:3px solid #a5f0ff;box-shadow:0 0 18px #48d8ff}
:host([theme=verre]) .line,:host([theme=verre]) button.line{box-shadow:none}:host([theme=verre]) .room.lit,:host([theme=verre]) button.room.lit{background:rgba(92,70,8,.88);color:#fff;border-color:var(--lit);box-shadow:0 0 13px rgba(255,216,79,.65)}:host([theme=verre]) .room.lit .ic{background:var(--lit);color:#1c1400}:host([theme=verre]) .t.lamp{box-shadow:0 0 13px rgba(255,216,79,.6)}:host([theme=verre]) .warn{box-shadow:0 0 13px rgba(255,216,79,.6)}:host([theme=verre]) .ic{background:rgba(3,14,22,.8)}:host([theme=verre]) .ic.on{background:var(--lit)}:host([theme=verre]) .ic.act{background:var(--a)}
:host([theme=verre]) header{background:rgba(4,20,31,.8)}:host([theme=verre]) .menu{background:rgba(4,20,31,.45)}:host([theme=verre]) h1,:host([theme=verre]) h2,:host([theme=verre]) .flow>p{text-shadow:0 0 6px #000,0 1px 3px #000,0 0 14px #000}:host([theme=verre]) .bar{background:rgba(255,255,255,.15)}
:host([theme=verre]) .veil .p,:host([theme=verre]) select option{background:#0a2433}
.nm{background:var(--bg);color:var(--ink);font:18px/1.3 'NM Atkinson',Verdana,sans-serif;font-variant-numeric:lining-nums;color-scheme:dark;overflow-wrap:break-word}
h1,h2,h3,p{margin:0}h1,h2,h3,.hd{font-family:var(--hd);font-weight:700;line-height:1.1;font-variant-numeric:lining-nums}
h1{font-size:32px;flex:1 1 220px;padding-left:8px}h2,h3{font-size:20px;color:var(--a)}
.p{background:var(--tex),var(--p);border:1px solid var(--line);border-radius:var(--r);padding:12px 16px}
button,select,input[type=text],input[type=search],input[type=file]{font:700 18px/1.2 'NM Atkinson',Verdana,sans-serif;color:var(--ink);background:var(--p);border:2px solid var(--line);border-radius:var(--r);min-height:48px;padding:6px 12px;margin:0;max-width:100%}
button{cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
button.big,select.big{min-height:60px}button.on{background:var(--a);color:var(--aink);border-color:var(--a)}button.lit{background:var(--lit);color:#1c1400;border-color:var(--lit)}
button:disabled{cursor:not-allowed;border-style:dashed;color:var(--sub)}
:focus-visible{outline:4px solid #fff;outline-offset:2px}
input[type=range]{width:100%;height:48px;margin:0;accent-color:var(--a);cursor:pointer}
.s{color:var(--sub)}.row{display:flex;align-items:center;gap:10px}.row>.g{flex:1}.col{display:flex;flex-direction:column;gap:10px}
.line{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;min-height:52px;padding:6px 2px;background:none;border:0;border-bottom:1px solid var(--line);border-radius:0;text-align:left;font-weight:400}
.line strong{text-align:right}.sec>div:last-child>.line,.sec>.line:last-child{border-bottom:0}
.line .g{flex:1}.ic{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;flex:none;background:var(--bg);border:2px solid var(--line);color:var(--sub)}.ic.on{background:var(--lit);color:#1c1400;border-color:var(--lit);box-shadow:0 0 18px var(--lit)}.ic.act{background:var(--a);color:var(--aink);border-color:var(--a);box-shadow:0 0 16px var(--a)}.ic.al{border-color:#ff9d5c;color:#ffb688;box-shadow:0 0 14px #ff9d5c}
.bad{flex:none;border:2px dashed var(--lit);border-radius:4px;padding:3px 8px;font-weight:700;white-space:nowrap}
.three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.three button{padding:4px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,190px),1fr));gap:10px}
`;
const CARD_CSS = `
:host{--z:1;--vh:600px;overflow:hidden}
.nm{background:var(--bgx),var(--bg);zoom:var(--z);height:var(--vh);display:grid;grid-template:'h h' auto 'm b' minmax(0,1fr)/206px minmax(0,1fr);overflow:hidden;position:relative}:host([theme=verre]) .nm{background:linear-gradient(rgba(4,14,22,var(--dim)),rgba(4,14,22,var(--dim))),var(--bgx) center/cover,var(--bg)}
.menu{grid-area:m;min-height:0;overflow:hidden;padding:4px 10px 10px 16px}.brand{display:flex;align-items:center;gap:10px;flex:0 0 190px;line-height:1.05}.brand b{display:block;font:700 22px/1.05 var(--hd);color:var(--a);text-transform:uppercase;overflow-wrap:break-word}.brand small{display:block;font-size:15px;margin-top:3px;color:var(--sub)}.brand .ic{width:46px;height:46px;border:2px dotted var(--a);color:var(--a)}
.menu .l{display:grid;gap:8px}
.menu button{height:52px;display:flex;align-items:center;gap:12px;text-align:left;font-size:19px}.menu .tool,.sheet .tool{border-style:dashed}:host([format=large]) .menu .tool{display:none}.menu [hidden],.pager[hidden]{display:none!important}
.dock{display:none}.sheet{display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:8px}.sheet button{min-height:56px;display:flex;align-items:center;gap:8px;text-align:left}
main{grid-area:b;min-height:0;padding:0 16px 14px;display:flex;flex-direction:column;gap:10px;position:relative}
header{grid-area:h;display:flex;align-items:center;gap:10px;padding:10px 16px 8px;min-height:72px;margin-bottom:6px;border-bottom:1px solid var(--line)}header .clk{text-align:right;white-space:nowrap;line-height:1.1}header .clk .live{display:block;font-size:16px;font-weight:700;margin-top:2px;color:var(--sub)}header .tl{width:76px;padding:4px 2px!important;display:grid;place-items:center;font-size:16px!important;line-height:1}header button{min-height:60px;font-size:20px;padding:6px 18px;flex:none}header h1{flex:1;font-size:clamp(22px,3vw,32px);max-height:2.2em;overflow:hidden}header .clock{font-size:28px;white-space:nowrap}:host(:not([format=large])) .brand,:host(:not([format=large])) header .tl,:host(:not([format=large])) header .live{display:none}:host([format=large]) .horl{display:none}:host(:not([format=large])) header .clk.hm{display:none}
header .choix{display:none;flex:1;min-height:52px;font-size:20px}
/* Les pages : le contenu coule en colonnes, on tourne les pages au lieu de défiler. */
.body{flex:1;min-height:0;overflow:hidden;touch-action:pan-y pinch-zoom}.flow{height:100%;column-gap:14px}
.flow>*{margin:0 0 10px}.flow h2,.flow h3{break-after:avoid;margin-bottom:8px}.flow section.p:not(.sec),.flow .line,.flow .row,.flow button,.flow .floor,.flow p{break-inside:avoid}.flow .floor{margin-bottom:12px}
.flow .p{-webkit-box-decoration-break:clone;box-decoration-break:clone}.flow .full{width:100%;display:block;margin-bottom:10px}.flow .full.row{display:flex}:host([format=large]) .flow .wide,:host([format=moyen]:not([bas])) .flow .wide{column-span:all}.flow .wide{margin-bottom:10px}:host([bas]) .flow .flux svg{max-height:120px}
.pager{display:flex;align-items:center;gap:6px;flex:none}.pager button{width:72px;min-height:60px;font-size:24px;padding:0}.pager strong{min-width:64px;text-align:center;font-size:20px;white-space:nowrap}
.pager button:not(:disabled){background:var(--a);color:var(--aink);border-color:var(--a)}
.col{display:flex;flex-direction:column;gap:10px}
.home{display:flex;flex-wrap:wrap;gap:14px}.home>*{margin:0}.home>.l{flex:1 1 240px}.home>.r{flex:3.4 1 540px}.home .p,.home h2{margin:0}
.roof{height:40px;background:var(--roof);clip-path:polygon(9% 0,91% 0,100% 100%,0 100%)}
.house{flex:1;display:flex;flex-direction:column;gap:8px;border:3px solid var(--roof);padding:8px}
.floor{flex:1;display:flex;flex-wrap:wrap;gap:8px}.house .floor{margin:0!important}.floor>.n{flex:0 1 132px;display:flex;flex-direction:column;justify-content:space-between;gap:6px}.floor .n h2{margin:0}
.floor .n button{padding:6px 4px}.rooms{flex:5 1 280px;display:grid;grid-template-columns:repeat(auto-fit,minmax(112px,1fr));gap:8px}
.rooms>div{display:grid}.tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:12px}.tiles>div{display:grid;break-inside:avoid}
.t{text-align:left;display:grid;grid-template-columns:auto 1fr;align-items:center;gap:6px 8px;min-height:116px;padding:10px;background:var(--tex),var(--p);width:100%}
.t .tn{grid-column:1/-1;font-size:18px;overflow-wrap:break-word}.t .ts{font-weight:700;font-size:17px;text-align:right;color:var(--sub)}.t.lamp{border-color:var(--lit)}.t.lamp .ts{color:var(--lit)}.t.act{border-color:var(--a)}.t.act .ts{color:var(--a)}.t.open{border-color:#ff9d5c}.t.open .ts{color:#ffb688}.t .bad{grid-column:1/-1;font-size:16px;justify-self:start}
.gz{display:block;text-align:center;min-height:116px;padding:8px}.gz svg{width:100%;max-width:120px;display:block;margin:0 auto}.gz b{font:700 24px/1 var(--hd);display:block;margin-top:-22px}.gz span{display:block;font-size:17px;margin-top:6px}
.st{display:flex;gap:6px;align-items:center;font-weight:700;font-size:17px;min-height:24px}.st i{font-style:normal;display:inline-flex;align-items:center;gap:2px}
.chips{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px}.chips>div{display:grid}.chips button{display:flex;align-items:center;gap:10px;min-height:60px;text-align:left;padding:4px 12px}.chips span{line-height:1.15}.chips small{display:block;font-size:16px;font-weight:400;color:var(--sub);max-height:19px;overflow:hidden}
.flux{padding:6px 10px!important}.flux svg{display:block;width:100%;height:auto;max-height:170px}.flux text{font-family:'NM Atkinson',Verdana,sans-serif;fill:var(--ink)}.flux .v{font:700 24px var(--hd)}.flux .l{font-size:17px;fill:var(--sub)}.flux .w2{display:none}:host([format=tel]) .flux .w1{display:none}:host([format=tel]) .flux .w2{display:block;max-height:none}
.home[data-m=pages] .flux .w1{display:none}.home[data-m=pages] .flux .w2{display:block;max-height:230px}
.flux path.f{fill:none;stroke:var(--line);stroke-width:5}.flux path.m{fill:none;stroke-width:6;stroke-linecap:round;stroke-dasharray:1 18;animation:run linear infinite}@keyframes run{to{stroke-dashoffset:-190}}
:host([calme]) .flux path.m{animation:none}@media(prefers-reduced-motion:reduce){.flux path.m{animation:none}}
.row.fit{flex-wrap:wrap}.row.fit .line{flex:1 1 0;min-width:min-content;width:auto}
.cam{display:block;width:100%;padding:0;overflow:hidden;margin-bottom:12px;break-inside:avoid}.cam img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#000}.cam span{display:block;padding:10px;text-align:left}
.dial{display:flex;align-items:center;gap:12px;margin:4px 0}.dial svg{width:132px;flex:none}.dial .k{display:grid;gap:8px;flex:1}
.room{min-height:88px;text-align:left;display:flex;flex-direction:column;justify-content:space-between;gap:2px;padding:8px}
.room .n1{line-height:1.1}.room .ic{width:32px;height:32px;box-shadow:none}.room .n2{display:flex;align-items:center;gap:2px 6px;flex-wrap:wrap}.room .st{margin-left:auto}.room b{font:700 23px/1.1 var(--hd);white-space:nowrap}.room.lit .ic{background:#fff3;border-color:#1c1400;color:#1c1400}
.sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}.sum>div{display:grid}.sum button{text-align:left;font-weight:400;padding:12px 16px;display:flex;flex-direction:column;justify-content:flex-start}.sum strong{font-size:21px;display:block;margin:4px 0}
.sum .s{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.home[data-m=serre] .roof{height:20px}.home[data-m=serre] .grand{font-size:52px}.home[data-m=serre] .room{min-height:66px;padding:4px 8px}.home[data-m=serre] .room .ic{display:none}.home[data-m=serre] .flux svg{max-height:112px}.home[data-m=serre] .flux{padding:2px 8px!important}.home[data-m=serre] .rooms{grid-template-columns:repeat(auto-fit,minmax(104px,1fr))}.home[data-m=serre] .chips button{min-height:50px}.home[data-m=serre] .chips small{display:none}.home[data-m=serre] .floor>.n{gap:1px;flex-basis:150px}.home[data-m=serre] .floor h2{font-size:17px;white-space:nowrap}.home[data-m=serre] .room .n1,.home[data-m=serre] .room .n2 b{font-size:18px}.home[data-m=serre] .room .n2{flex-wrap:nowrap;gap:2px}.home[data-m=serre] .room{padding:4px 6px}.home[data-m=serre] .st{gap:1px}.home[data-m=serre] .st i span{display:none}.home[data-m=serre] .st i.x{display:none}.home[data-m=serre] .st ha-icon{--mdc-icon-size:18px!important}.home[data-m=serre] .floor{gap:6px}.home[data-m=serre] .p{padding:8px 12px!important}.home[data-m=serre] .col{gap:8px}.home[data-m=serre] .sum .s{-webkit-line-clamp:1}.home[data-m=serre] .sum button{padding:8px 14px}.home[data-m=serre] .line{min-height:48px}.home[data-m=serre] .house{gap:5px;padding:6px}
.home[data-m=pages]{display:block}.home[data-m=pages] .col,.home[data-m=pages] .house,.home[data-m=pages] .plan{display:block!important}.home[data-m=pages] .roof{display:none}.home[data-m=pages] .house{border:0;padding:0}
.home[data-m=pages] .col>*,.home[data-m=pages] .floor{margin:0 0 12px!important;break-inside:avoid}.home[data-m=pages] .chips{grid-template-columns:1fr}.home[data-m=pages] .grand{font-size:60px!important}.home[data-m=pages] .plan{break-inside:auto!important}.home[data-m=pages] .floor{border:2px solid var(--roof);border-radius:var(--r);padding:8px}
.home[data-m=pages] .n{flex:1 1 100%;flex-direction:row;align-items:center}.home[data-m=pages] .n button{padding:6px 14px}.home[data-m=pages] .rooms{flex-basis:100%}
.warn{border:3px solid var(--lit)!important}
.tabs{display:flex;gap:8px}.tabs button{flex:1 1 0;min-height:52px}
.sw{width:124px;min-height:60px;flex:none}.bar{height:22px;border:2px solid var(--line);border-radius:6px;overflow:hidden;background:var(--bg)}.bar i{display:block;height:100%;background:var(--a)}
.swatch{display:grid;grid-template-columns:repeat(auto-fit,minmax(58px,1fr));gap:8px}.swatch button{color:#111;padding:4px 0;min-height:52px;font-size:16px}
.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);width:max-content;max-width:90%;background:#fff;color:#111;font-size:21px;font-weight:700;padding:16px 24px;border-radius:10px;z-index:9}
.veil{position:fixed;inset:0;background:rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;padding:12px;z-index:10}.veil .p{width:640px;max-width:100%;padding:24px;max-height:96%;overflow:auto}
.veil .ok button{flex:1 1 180px;min-height:68px;font-size:21px}
.night{position:absolute;inset:0;background:rgba(10,4,0,.5);pointer-events:none;z-index:8;display:none}:host([nuit]) .night{display:block}
.sleep{position:fixed;inset:0;background:#000;color:#d9e6ec;z-index:20;border:0!important;border-radius:0!important;box-shadow:none!important;width:100%;max-width:none;display:grid;place-content:center;text-align:center;gap:10px}.sleep .clock{font:700 clamp(90px,24vmin,260px)/1 var(--hd)}.sleep p{font-size:clamp(22px,4vmin,44px);font-weight:400}
.port{display:grid;justify-items:center;text-align:center;gap:4px;min-height:150px;padding:10px 6px;width:100%;background:var(--tex),var(--p)}.port svg{width:62px}.port b{font-size:18px;overflow-wrap:break-word;max-width:100%}.port span{font-weight:400;font-size:16px;color:var(--sub);max-width:100%;overflow-wrap:anywhere}.port .okk{color:#8dff9f;font-weight:700}.port .ko{color:#ffd45e;font-weight:700}
.grand{font-size:80px}.save-bar{padding:8px 12px}
/* Format moyen : petites tablettes et téléphones couchés, menu étroit */
:host([format=moyen]) .nm{grid-template:'m h' auto 'm b' minmax(0,1fr)/120px minmax(0,1fr)}:host([format=moyen]) .menu{padding:10px 8px;border-right:1px solid var(--line);background:var(--p)}:host([format=moyen]) .menu .l{gap:7px}
:host([format=moyen]) .menu button{flex-direction:column;justify-content:center;text-align:center;gap:2px;font-size:16px;padding:4px 0;height:62px;border-width:1px}
:host([format=moyen]) .floor>.n{flex:1 1 100%;flex-direction:row;align-items:center}:host([format=moyen]) .floor>.n button{padding:6px 14px}:host([format=moyen]) .rooms{flex-basis:100%}
:host([format=moyen][etroit]) .home:not([data-m=pages])>.l{flex-basis:100%;display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr))}
/* Écran bas : téléphone couché */
:host([bas]) main{gap:4px;padding-bottom:6px}:host([bas]) header{padding:4px 16px;min-height:58px;margin-bottom:4px}:host([bas]) header button{min-height:52px;font-size:18px;padding:4px 12px}:host([bas]) header .clk,:host([bas]) header .et{display:none}:host([bas]) header h1{font-size:22px}
:host([bas]) .menu{padding:6px 8px}:host([bas]) .menu button{height:56px}:host([bas]) .pager button{min-height:52px;width:64px}
:host([bas]) .flow .p{padding-block:8px}:host([bas]) .save-bar{padding:2px 10px}:host([bas]) .save-bar button{min-height:48px}
/* Téléphone debout : barre en bas, à portée de pouce */
:host([format=tel]) .nm{grid-template:'h' auto 'b' minmax(0,1fr)/minmax(0,1fr)}:host([format=tel]) .menu{display:none}:host([format=tel][tourne]) main{padding-bottom:calc(146px + env(safe-area-inset-bottom,0px))!important}:host([format=tel]) main{padding:0 12px calc(86px + env(safe-area-inset-bottom,0px));gap:8px}
:host([format=tel]) header{padding:6px 12px!important;min-height:60px}:host([format=tel]) header button{font-size:18px;padding:6px 14px;min-height:52px}:host([format=tel]) header .et{display:none}:host([format=tel]) header h1{font-size:23px;padding:0}:host([format=tel]) header .clock{font-size:24px}
:host([format=tel]) .dock{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;position:absolute;left:0;right:0;bottom:0;z-index:5;padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px));background:var(--p);border-top:2px solid var(--line)}
.dock button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:60px;padding:4px 2px;font-size:16px}
:host([format=tel]) .pager{position:absolute;left:12px;right:12px;bottom:calc(86px + env(safe-area-inset-bottom,0px));justify-content:space-between;z-index:5}:host([format=tel]) .pager button{flex:1;min-height:52px}:host([format=tel]) .pager strong{flex:1}
:host([format=tel]) .toast{bottom:calc(100px + env(safe-area-inset-bottom,0px));font-size:19px}:host([format=tel]) .p{padding-inline:12px}:host([format=tel]) .rooms{grid-template-columns:repeat(auto-fit,minmax(128px,1fr))}
:host([format=tel]) .floor>.n{flex:1 1 100%;flex-direction:row;align-items:center}:host([format=tel]) .floor>.n button{padding:6px 14px}:host([format=tel]) .rooms{flex-basis:100%}
/* Beaucoup de pièces ou peu de hauteur : liste déroulante à la place des onglets */
:host([format=tel]) .tabs,:host([bas]) .tabs,.tabs.trop{display:none}:host([format=tel]) header .choix,:host([bas]) header .choix,header .choix.trop{display:block}:host([format=tel]) header .choix+h1,:host([bas]) header .choix+h1,header .choix.trop+h1{display:none}
/* Clavier ouvert sur petit écran : on laisse la place à la recherche */
:host([saisie][format=tel]) header,:host([saisie][format=tel]) .dock,:host([saisie][bas]) header{display:none}:host([saisie][format=tel]) .pager{bottom:8px}:host([saisie][format=tel]) main{padding:8px 12px!important}:host([saisie][format=tel][tourne]) main{padding-bottom:70px!important}:host([saisie][bas]) main{padding-top:6px}
`;

function loadFonts() {
  if (document.getElementById('nexus-maison-fonts')) return;
  const el = document.createElement('style');
  el.id = 'nexus-maison-fonts';
  el.textContent = Object.entries(FONTS).map(([k, src]) => { const [family, weight] = k.split('|'); return `@font-face{font-family:'${family}';font-weight:${weight};font-display:swap;src:url(${src}) format('woff2')}`; }).join('');
  document.head.append(el);
}

/* ------------------------------------------------------------------ carte */
class NexusMaisonCard extends HTMLElement {
  setConfig(c) {
    this.page = c.page || 'accueil';
    this.cfg = c.settings || {};
    if (this._hass) this.render();
  }
  getCardSize() { return 12; }
  set hass(h) {
    const old = this._hass;
    this._hass = h;
    if (!this.root) { this.render(); return; }
    if (old?.connected !== h.connected) this.tick();
    if (this.editor) this.editor.hass = h;
    if (old && ['entities', 'devices', 'areas', 'floors'].some((k) => old[k] !== h[k])) { this.later(true); return; }
    if (old?.states !== h.states) this.later(false);
  }
  get hass() { return this._hass; }
  connectedCallback() {
    loadFonts();
    this.clock = setInterval(() => this.tick(), 5000);
    this.sizer = new ResizeObserver(() => this.fit());
    this.sizer.observe(this);
    this.onSize = () => this.fit();
    window.addEventListener('resize', this.onSize);
    this.fit();
    document.fonts?.ready.then(() => this.isConnected && this.paginate());
  }
  disconnectedCallback() { this.sizer?.disconnect(); window.removeEventListener('resize', this.onSize); clearInterval(this.eye); clearInterval(this.clock); clearTimeout(this.wait); clearTimeout(this.tt); this.wait = null; }
  /* La place réellement disponible compte, pas le type d'appareil : le menu latéral de Home Assistant est déduit. */
  fit() {
    const w = this.clientWidth || window.innerWidth, h = window.innerHeight, low = h < 500;
    const f = w < 640 && !(low && w >= 480) ? 'tel' : w < 1100 || low ? 'moyen' : 'large';
    const z = w >= 1800 && h >= 950 ? Math.min(2.5, w / 1536, h / 864) : 1;
    /* Hauteur exacte sous la barre de Home Assistant, qu'elle soit affichée ou masquée (mode kiosque). */
    const top = Math.max(0, this.getBoundingClientRect().top + window.scrollY), key = [w, h, top].join();
    if (this.getAttribute('format') !== f) this.setAttribute('format', f);
    this.toggleAttribute('bas', low);
    this.toggleAttribute('etroit', w >= 520 && w < 930);
    this.style.setProperty('--z', z.toFixed(3));
    this.style.setProperty('--vh', Math.max(240, Math.floor((h - top) / z)) + 'px');
    if (this.isConnected && key !== this.key) { this.key = key; this.paginate(); }
  }
  paginate() {
    const b = this.root?.querySelector('.body'), f = b?.firstElementChild;
    if (!f || !this.isConnected) return;
    const gap = 14, home = f.classList.contains('home'), pager = this.root.querySelector('.pager'), tel = this.getAttribute('format') === 'tel';
    this.fitMenu();
    f.style.transform = '';
    const measure = () => {
      const W = b.clientWidth;
      f.style.columnCount = Math.max(1, Math.floor((W + gap) / (Math.min(W, Number(f.dataset.min) || 290) + gap)));
      f.style.columnFill = 'balance';
      const n = () => Math.max(1, Math.ceil((f.scrollWidth + gap) / (W + gap) - 0.02));
      if (n() > 1 || f.scrollHeight > b.clientHeight + 1) f.style.columnFill = 'auto';
      return n();
    };
    pager.hidden = true;
    this.removeAttribute('tourne');
    let n = 1, fixed = false;
    if (home) {
      f.style.columnCount = 'auto';
      fixed = !tel && ['ample', 'serre'].some((m) => { f.dataset.m = m; return f.scrollHeight <= b.clientHeight + 1; });
      if (!fixed) f.dataset.m = 'pages';
    }
    if (!fixed) {
      n = measure();
      if (n > 1) { pager.hidden = false; this.toggleAttribute('tourne', true); n = measure(); }
    }
    this.pages = n;
    this.turn(Math.min(this.pg || 0, n - 1));
  }
  turn(i) {
    const b = this.root.querySelector('.body'), f = b.firstElementChild, pager = this.root.querySelector('.pager'), [prev, next] = pager.querySelectorAll('button');
    this.pg = Math.max(0, Math.min(this.pages - 1, i));
    b.scrollLeft = 0; b.scrollTop = 0;
    f.style.transform = this.pg ? `translateX(${-this.pg * (b.clientWidth + 14)}px)` : '';
    prev.disabled = !this.pg; next.disabled = this.pg >= this.pages - 1;
    pager.querySelector('strong').textContent = `${this.pg + 1} / ${this.pages}`;
  }
  /* Affiche la page qui contient un élément (clavier, recherche). */
  reveal(el) {
    const b = this.root.querySelector('.body'), r = b.getBoundingClientRect(), x = el.getBoundingClientRect().left - r.left + b.scrollLeft;
    this.turn(this.pg + Math.floor((x + 2) / (r.width * (b.clientWidth + 14) / b.clientWidth)));
  }
  /* Le menu ne défile pas non plus : ce qui dépasse va dans « Plus ». */
  fitMenu() {
    const m = this.root.querySelector('.menu'), l = m.querySelector('.l'), all = [...l.children], more = all.pop();
    all.forEach((x) => { x.hidden = false; }); more.hidden = true;
    if (!m.clientHeight) return;
    const room = () => l.getBoundingClientRect().bottom <= m.getBoundingClientRect().bottom - 4;
    if (room()) return;
    more.hidden = false;
    for (let k = all.length - 1; k > 0 && !room(); k--) all[k].hidden = true;
  }
  /* Au plus 4 mises à jour par seconde, et seulement des blocs dont une entité a changé. */
  later(full) {
    this.full ||= full;
    this.wait ||= setTimeout(() => {
      this.wait = null;
      const n = Object.keys(this._hass.states).length;
      if (this.page === 'reglages' && this.editor) { this.full = false; return; }
      if (this.full || n !== this.count) this.render(); else this.update();
    }, 250);
  }
  st(id) { return this._hass.states[id]; }
  name(id, area) {
    if (area === '*') return this.longName(id);
    const mine = this.cfg.entities?.[id]?.name;
    if (mine) return mine;
    const n = this.st(id)?.attributes?.friendly_name || id;
    if (!area) return n;
    const a = norm(area), m = norm(n);
    let out = n;
    if (n.length === m.length && a.length === area.length) {
      if (m.startsWith(a + ' ')) out = n.slice(area.length + 1); else if (m.endsWith(' ' + a)) out = n.slice(0, -area.length - 1);
    }
    out = out.replace(/^[\s\-–:]+|[\s\-–:]+$/g, '').replace(/\s+(de la|du|de|des)$/i, '');
    return out ? out[0].toUpperCase() + out.slice(1) : n;
  }
  /* Nom avec sa pièce, pour les listes qui mélangent toute la maison. */
  longName(id) { const n = this.name(id), a = this.house.areas.find((x) => x.ids.includes(id)); return a && !norm(n).includes(norm(a.name)) ? `${a.name} · ${n}` : n; }
  val(id) {
    const s = this.st(id);
    if (!s) return 'Introuvable';
    if (s.state === 'unavailable') return 'Indisponible';
    if (s.state === 'unknown') return 'Inconnu';
    try { if (this._hass.formatEntityState) return this._hass.formatEntityState(s); } catch (e) { /* on passe au format simple */ }
    const u = s.attributes?.unit_of_measurement;
    return isNum(s.state) ? nb(s.state) + (u ? ' ' + u : '') : s.state;
  }
  show(id) { return dead(this.st(id)) ? `<span class="bad">✕ ${esc(this.val(id))}</span>` : `<strong>${esc(this.val(id))}</strong>`; }
  needAsk(id) { const c = this.cfg.entities?.[id]?.confirm; return c ?? IMPORTANT.test(norm(this.name(id) + ' ' + id)); }

  /* Un bloc = un morceau de page qui se redessine seul quand une de ses entités change. */
  iconOf(id) {
    const s = this.st(id), it = this.house.items[id], on = s?.state === 'on', a = s?.attributes || {}, mine = this.cfg.entities?.[id]?.icon || this._hass.entities?.[id]?.icon || a.icon;
    if (mine) return mine;
    const l = norm(this.name(id) + ' ' + id).replace(/[_.]/g, ' '), k = it?.kind;
    if (k === 'openings') return a.device_class === 'window' || /fenetre|window/.test(l) ? (on ? 'mdi:window-open-variant' : 'mdi:window-closed-variant') : a.device_class === 'garage_door' ? (on ? 'mdi:garage-open' : 'mdi:garage') : on ? 'mdi:door-open' : 'mdi:door-closed';
    if (k === 'motion') return on ? 'mdi:run' : 'mdi:motion-sensor';
    const by = { smoke: 'smoke-detector', moisture: 'water-alert', gas: 'gas-cylinder', power: 'flash', energy: 'lightning-bolt', battery: 'battery', illuminance: 'brightness-5', pressure: 'gauge', carbon_dioxide: 'molecule-co2', temperature: 'thermometer', humidity: 'water-percent', voltage: 'sine-wave', current: 'current-ac' }[a.device_class];
    if (by) return 'mdi:' + by;
    const hit = LOOK.find(([re]) => re.test(l));
    if (hit) return 'mdi:' + hit[1];
    return { lights: on ? 'mdi:lightbulb-on' : 'mdi:lightbulb', plugs: 'mdi:power-socket-fr', covers: 'mdi:window-shutter', climate: 'mdi:radiator', media: 'mdi:speaker', security: 'mdi:lock', controls: 'mdi:play-circle' }[k] || 'mdi:gauge';
  }
  /* Tuile à icône : un appui commande, un appui long ouvre le détail. */
  T(id, area, { cls = '', ring = '', state, act, html }) {
    const s = this.st(id), off = !s || s.state === 'unavailable';
    return `<button class="t ${off ? '' : cls}" data-${off ? 'more' : act}="${esc(id)}" data-long="${esc(id)}" data-k="t"${act === 'tog' && !off ? ` aria-pressed="${s.state === 'on'}"` : ''}><span class="ic ${off ? '' : ring}">${icon(this.iconOf(id), 30)}</span><span class="ts">${off ? '' : esc(state)}</span><span class="tn">${esc(this.name(id, area))}</span>${off ? '<span class="bad">✕ Indisponible</span>' : html || ''}</button>`;
  }
  arc(v, lo, hi, col) { const L = 126, p = Math.max(0, Math.min(1, (v - lo) / (hi - lo))); return `<svg viewBox="0 0 100 56" aria-hidden="true"><path d="M10 50a40 40 0 0 1 80 0" fill="none" stroke="var(--trk,var(--line))" stroke-width="9" stroke-linecap="round"/><path d="M10 50a40 40 0 0 1 80 0" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(L * p).toFixed(1)} 200"/></svg>`; }
  heat(t) { return t < 5 ? '#7fb8ff' : t < 17 ? '#7fe0ff' : t < 23 ? '#8ce99a' : t < 27 ? '#ffd45e' : '#ff8f5c'; }
  B(ids, fn, cls = '') {
    const k = this.blocks.length, html = fn();
    this.blocks.push({ ids, fn, html, seen: ids.map((i) => this.st(i)) });
    return `<div data-b="${k}" class="${cls}">${html}</div>`;
  }
  update() {
    let again = false, moved = false;
    this.blocks.forEach((b, k) => {
      if (!b.force && b.ids.every((id, i) => this.st(id) === b.seen[i])) return;
      const el = this.root.querySelector(`[data-b="${k}"]`);
      if (!el) return;
      if (this.held && Date.now() < this.heldUntil && el.contains(this.held)) { again = true; return; }
      b.force = false;
      b.seen = b.ids.map((i) => this.st(i));
      const html = b.fn();
      if (html === b.html) return;
      b.html = html;
      const f = this.shadowRoot.activeElement, key = f && el.contains(f) ? f.dataset.k : null, open = !!el.querySelector('details[open]');
      el.innerHTML = html;
      moved = true;
      if (open) el.querySelector('details')?.setAttribute('open', '');
      if (key) el.querySelector(`[data-k="${CSS_escape(key)}"]`)?.focus({ preventScroll: true });
    });
    if (moved) this.paginate();
    if (again) this.later(false);
  }
  touch(id) { this.blocks.forEach((b) => { if (b.ids.includes(id)) b.force = true; }); this.update(); }
  /* Écran de veille : grande heure, un appui réveille. L'heure se décale pour ménager l'écran. */
  sleep() {
    const o = this.root.querySelector('.over'), w = Object.keys(this._hass.states).find((id) => id.startsWith('weather.')), t = this.st(this.cfg.home?.weather || w)?.attributes?.temperature, n = this.alerts().length;
    o.innerHTML = `<button class="sleep" aria-label="Écran de veille, toucher pour réveiller"><span class="clock"></span><p class="date"></p><p>${isNum(t) ? `Dehors ${nb(t)} °C` : ''}${n ? ` · ⚠ ${plural(n, 'alerte', 'alertes')}` : ''}</p><p class="s" style="font-size:20px">Toucher pour réveiller</p></button>`;
    o.firstChild.onclick = (e) => { e.stopPropagation(); o.innerHTML = ''; };
    o.firstChild.focus();
    this.tick();
  }
  tick() {
    const live = this.root?.querySelector('.live'), on = this._hass?.connected !== false, nap = this.root?.querySelector('.sleep');
    if (live) { live.textContent = on ? '● En direct' : '✕ Hors ligne'; live.style.color = on ? '#8dff9f' : '#ffd45e'; }
    if (nap) { const m = new Date().getMinutes(); nap.style.padding = `${(m % 5) * 3}vh ${(m % 7) * 2}vw 0 0`; }
    const d = new Date(), t = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    this.root?.querySelectorAll('.clock').forEach((e) => { if (e.textContent !== t) e.textContent = t; });
    this.root?.querySelectorAll('.date').forEach((j) => { j.textContent = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); });
  }

  /* ------------------------------------------------------------ navigation */
  go(page) {
    const base = location.pathname.split('/')[1];
    history.pushState(null, '', `/${base}/${page}${location.search}`);
    window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
  }
  parent() {
    if (this.page.startsWith('piece-')) { const a = this.house.areas.find((x) => 'piece-' + x.id === this.page), f = this.house.floors.find((x) => x.areas.includes(a)); return f ? 'etage-' + f.id : 'pieces'; }
    if (this.page.startsWith('etage-')) return 'etages';
    if (this.page === 'non-classes') return 'pieces';
    return 'accueil';
  }
  render() {
    this.full = false;
    this.count = Object.keys(this._hass.states).length;
    this.house = readHouse(this._hass, this.cfg);
    this.blocks = [];
    this.editor = null;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' }).innerHTML = `<style>${CSS}${CARD_CSS}</style><div class="nm"></div>`;
      this.root = this.shadowRoot.querySelector('.nm');
      this.listen();
    }
    this.setAttribute('theme', THEMES[this.cfg.theme] ? this.cfg.theme : 'sobre');
    const [title, body, top, pick] = this.content(), menu = menuOf(this.cfg).filter((m) => !m.hidden && this.has(m.id));
    this.toggleAttribute('calme', this.cfg.motion === false);
    const cur = this.page.startsWith('piece-') || this.page === 'non-classes' ? 'pieces' : this.page.startsWith('etage-') ? 'etages' : this.page;
    const item = (m, size) => `<button data-go="${esc(m.id)}" class="${m.id === cur ? 'on' : ''}"${m.id === cur ? ' aria-current="page"' : ''}>${icon(m.icon, size)}<span>${esc(m.name)}</span></button>`;
    /* Sur téléphone : Accueil, deux raccourcis (les premiers du menu), puis le menu complet. */
    const dock = [menuOf(this.cfg).find((m) => m.id === 'accueil'), ...(arr(this.cfg.menu_order).length ? menu.filter((m) => !['accueil', 'reglages'].includes(m.id)) : [...['pieces', 'energie'].map((k) => menu.find((m) => m.id === k)).filter(Boolean), ...menu.filter((m) => !['accueil', 'etages', 'reglages', 'pieces', 'energie'].includes(m.id))]).slice(0, 2)];
    this.openMenu = () => {
      const o = this.root.querySelector('.over'), back = this.shadowRoot.activeElement, end = () => { o.innerHTML = ''; back?.focus?.({ preventScroll: true }); };
      o.innerHTML = `<div class="veil"><div class="p" role="dialog" aria-modal="true" aria-label="Menu" style="padding:18px"><div class="sheet">${menu.map((m) => item(m, 28)).join('')}${tools}</div><button class="big end" style="width:100%;margin-top:14px">✕ Fermer</button></div></div>`;
      o.querySelector('.end').onclick = end;
      o.firstChild.onclick = (e) => { if (e.target === o.firstChild) end(); };
      o.firstChild.onkeydown = (e) => { if (e.key === 'Escape') end(); };
      o.querySelector('.sheet button').focus({ preventScroll: true });
    };
    const pgr = '<div class="pager" hidden><button data-pg="-1" aria-label="Page précédente">◀</button><strong role="status"></strong><button data-pg="1" aria-label="Page suivante">▶</button></div>';
    const tools = `<button class="tool" data-night="1">${icon('mdi:weather-night', 28)}<span>Nuit</span></button><button class="tool" data-sleep="1">${icon('mdi:monitor-off', 28)}<span>Veille</span></button>`;
    this.tools = tools;
    const photo = /^\/[\w\-./%]+$/.test(this.cfg.photo || '') ? this.cfg.photo : '';
    if (photo) { this.style.setProperty('--photo', `url("${photo}")`); this.style.setProperty('--dim', '.6'); } else { this.style.removeProperty('--photo'); this.style.removeProperty('--dim'); }
    this.root.innerHTML = `
<header><div class="brand"><span class="ic">${icon('mdi:home-outline', 26)}</span><span><b>${esc(this.cfg.title || 'Nexus Maison')}</b><small>Centre de commande</small></span></div><button data-go="${esc(this.parent())}">← Retour</button>${pick || ''}<h1>${title.includes(' › ') ? `<span class="et">${esc(title.split(' › ')[0])} › </span>${esc(title.split(' › ').slice(1).join(' › '))}` : esc(title)}</h1>${pgr}<div class="clk ${this.page === 'accueil' ? 'hm' : ''}"><span class="hd clock"></span><span class="live"></span></div><button class="tl" data-night="1">${icon('mdi:weather-night', 26)}Nuit</button><button class="tl" data-sleep="1">${icon('mdi:monitor-off', 26)}Veille</button></header>
<nav class="menu" aria-label="Menu principal"><div class="l">${menu.map((m) => item(m, 28)).join('')}${tools}<button data-menu="1" hidden>${icon('mdi:menu', 28)}<span>Plus</span></button></div></nav>
<main>${top || ''}<div class="body">${body}</div></main><nav class="dock" aria-label="Raccourcis">${dock.map((m) => item(m, 28)).join('')}<button data-menu="1" class="${dock.some((m) => m.id === cur) ? '' : 'on'}">${icon('mdi:menu', 28)}<span>Menu</span></button></nav><div class="night"></div><div class="over"></div>`;
    try { this.toggleAttribute('nuit', localStorage.getItem('nexus-maison-nuit') === '1'); } catch (e) { /* stockage indisponible */ }
    this.tick();
    if (this.page === 'reglages') this.mountEditor();
    if (this.page === 'energie' || this.page === 'accueil') this.loadEnergy();
    if (this.page === 'cameras') this.shots();
    this.key = null;
    this.fit();
  }
  /* Une rubrique n'apparaît que si la maison a de quoi la remplir. */
  has(id) {
    const h = this.house, k = (x) => Object.values(h.items).some((i) => i.kind === x && !i.cat);
    return { cameras: () => h.cameras.length, lumieres: () => k('lights'), climat: () => k('climate') || k('th'), medias: () => k('media'), reseau: () => h.links.length || h.hosts.length || h.rates.length, systemes: () => h.systems.length }[id]?.() ?? true;
  }
  /* Tous les appareils d'un type, étage par étage. */
  every(kinds) {
    const h = this.house, seen = new Set(), out = [];
    h.floors.forEach((f) => {
      const ids = f.areas.flatMap((a) => a.ids).filter((id) => kinds.includes(h.items[id]?.kind) && !seen.has(id));
      ids.forEach((id) => seen.add(id));
      if (ids.length) out.push([f.name, ids]);
    });
    const rest = Object.values(h.items).filter((i) => kinds.includes(i.kind) && !i.cat && !seen.has(i.id) && h.unsorted.includes(i.id)).map((i) => i.id);
    if (rest.length) out.push(['Sans pièce', rest]);
    return out;
  }
  pageKind(kinds, extra = '') {
    const html = this.every(kinds).map(([n, ids]) => { const t = this.tiles(ids, '*').replace(/<h2>[^<]*<\/h2>/g, ''); return `<h2>${esc(n)}</h2>${t}`; }).join('');
    return this.flow(extra + (html || this.empty('Rien à afficher ici pour le moment.')));
  }
  /* Prise réseau dessinée : voyants allumés seulement si l'appareil est connecté. */
  port(id) {
    return this.B([id], () => {
      const s = this.st(id), a = s?.attributes || {}, off = dead(s), up = s?.state === 'on' || s?.state === 'home', c = up ? '#8dff9f' : '#55646c';
      return `<button class="port" data-more="${esc(id)}" data-k="t"><b>${esc(this.name(id))}</b><svg viewBox="0 0 62 54" aria-hidden="true"><rect x="3" y="3" width="56" height="38" rx="3" fill="#0a0f13" stroke="#c4d2d9" stroke-width="3"/><rect x="22" y="4" width="18" height="8" fill="#66757d"/>${[...Array(8)].map((_, i) => `<rect x="${13 + i * 4.8}" y="20" width="2.6" height="13" fill="#e8c35a"/>`).join('')}<rect x="8" y="46" width="20" height="6" rx="3" fill="${c}"/><rect x="34" y="46" width="20" height="6" rx="3" fill="${up ? '#5aa8ff' : '#55646c'}"/></svg><span class="${up ? 'okk' : 'ko'}">${off ? '✕ Indisponible' : up ? '● Connecté' : '○ Déconnecté'}</span>${a.ip || a.ip_address ? `<span>${esc(a.ip || a.ip_address)}</span>` : ''}</button>`;
    });
  }
  pageNet() {
    const h = this.house, sort = (l) => [...l].sort((a, b) => ['on', 'home'].includes(this.st(b)?.state) - ['on', 'home'].includes(this.st(a)?.state) || this.name(a).localeCompare(this.name(b), 'fr')), grid = (t, l) => (l.length ? `<h2>${t}</h2><div class="tiles">${sort(l).map((id) => this.port(id)).join('')}</div>` : '');
    return this.flow(`${h.rates.length ? `<h2>Débits</h2><section class="p sec">${h.rates.map((id) => this.line(id)).join('')}</section>` : ''}${grid('Liaisons', h.links)}${grid('Appareils du réseau', h.hosts)}`);
  }
  pageSystems() {
    return this.flow(`<div class="tiles">${this.house.systems.map((id) => this.B([id], () => { const s = this.st(id), v = Number(s?.state); return dead(s) || !isNum(s.state) ? this.T(id, null, { act: 'more', state: this.val(id) }) : `<button class="t gz" data-more="${esc(id)}" data-k="t">${this.arc(v, 0, 100, v >= 90 ? '#ff8f5c' : v >= 75 ? '#ffd45e' : '#8ce99a')}<b>${v >= 90 ? '⚠ ' : ''}${nb(v, 0)} %</b><span>${esc(this.name(id))}</span></button>`; })).join('')}</div>`);
  }
  pageCare() {
    const h = this.house, row = (id, t) => `<button class="line" data-more="${esc(id)}"><span class="g">${esc(this.longName(id))}</span><span class="bad">⚠ ${esc(t)}</span></button>`;
    const sec = (t, ids, fn, none) => `<h2>${t}</h2><section class="p sec">${this.B(ids, () => fn() || `<p style="padding:12px 0">✓ ${none}</p>`)}</section>`, all = Object.keys(h.items);
    return this.flow(sec('Mises à jour', h.updates, () => h.updates.filter((id) => this.st(id)?.state === 'on').map((id) => { const a = this.st(id).attributes || {}; return `<button class="line" data-more="${esc(id)}"><span class="g">${esc(a.title || this.name(id))}</span><strong>${esc([a.installed_version, a.latest_version].filter(Boolean).join(' → ') || 'Disponible')}</strong></button>`; }).join(''), 'Tout est à jour')
      + sec('Appareils muets', all, () => this.alerts().filter((x) => x[1] === 'Indisponible').map((x) => row(x[0], x[1])).join(''), 'Tous les appareils répondent') + sec('Piles à changer', all, () => this.alerts().filter((x) => /^Pile/.test(x[1])).map((x) => row(x[0], x[1])).join(''), 'Aucune pile faible'));
  }
  content() {
    const h = this.house, p = this.page;
    const area = h.areas.find((a) => 'piece-' + a.id === p), floor = h.floors.find((f) => 'etage-' + f.id === p), mine = arr(this.cfg.pages).find((x) => 'page-' + x.id === p);
    const label = (id) => menuOf(this.cfg).find((m) => m.id === id)?.name;
    if (area) return this.pageRoom(area);
    if (floor) return this.pageFloor(floor);
    if (mine) return [mine.name || 'Ma page', arr(mine.entities).length ? this.flow(this.tiles(arr(mine.entities))) : this.flow(this.empty('Cette page est vide.', 'Ajouter mes capteurs'), 9999)];
    if (p === 'etages') return [label(p), h.floors.length ? this.flow(h.floors.map((f) => this.floorRow(f, true)).join(''), 520) : this.flow(this.noArea(), 9999)];
    if (p === 'pieces') return [label(p), this.flow((h.areas.length ? h.areas.map((a) => this.room(a)).join('') : this.noArea()) + (h.unsorted.length ? `<button class="big full" data-go="non-classes">Non classés : ${plural(h.unsorted.length, 'entité sans pièce', 'entités sans pièce')}</button>` : ''), 180)];
    if (p === 'energie') return [label(p), this.pageEnergy()];
    if (p === 'securite') return [label(p), this.pageSecurity()];
    if (p === 'lumieres') return [label(p), this.pageKind(['lights'], '<button class="big full" data-off="*">Éteindre toutes les lumières</button>')];
    if (p === 'climat') return [label(p), this.pageKind(['climate', 'th'])];
    if (p === 'medias') return [label(p), this.pageKind(['media'])];
    if (p === 'reseau') return [label(p), h.links.length + h.hosts.length + h.rates.length ? this.pageNet() : this.flow(this.empty('Aucun appareil réseau trouvé. Ajoutez votre box, votre routeur ou des tests « Ping » dans Home Assistant.'), 9999)];
    if (p === 'systemes') return [label(p), h.systems.length ? this.pageSystems() : this.flow(this.empty('Aucune mesure de serveur trouvée.'), 9999)];
    if (p === 'maintenance') return [label(p), this.pageCare()];
    if (p === 'cameras') return [label(p), this.pageCameras()];
    if (p === 'batteries') return [label(p), this.pageBatteries()];
    if (p === 'reglages') return [label(p), '<div class="flow editor" data-min="9999"></div>', '<div class="p row save-bar"><strong class="g info" role="status">Aucune modification</strong><button class="big save" disabled>Enregistrer</button></div>'];
    if (p === 'non-classes') return ['Non classés', this.flow(`<p>Ces entités n’ont pas de pièce. Rattachez-les dans Home Assistant (Paramètres &gt; Appareils et services), ou ajoutez-les à une pièce dans <button data-go="reglages">Réglages</button></p>${this.tiles(h.unsorted)}`)];
    return ['Ma maison', this.pageHome()];
  }
  flow(html, min = 290) { return `<div class="flow" data-min="${min}">${html}</div>`; }
  /* Onglets, plus la liste déroulante qui les remplace quand la place manque. */
  tabs(label, items, cur) {
    const many = items.length > 6 ? 'trop' : '';
    if (items.length < 2) return ['', ''];
    return [`<nav class="tabs ${many}" aria-label="${label}">${items.map(([id, n]) => `<button data-go="${esc(id)}" class="${id === cur ? 'on' : ''}">${esc(n)}</button>`).join('')}</nav>`, `<select class="choix ${many}" data-nav="1" aria-label="${label}">${items.map(([id, n]) => `<option value="${esc(id)}"${id === cur ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`];
  }
  empty(text, btn) { return `<section class="p col" style="padding:24px"><p style="font-size:21px">${esc(text)}</p>${btn ? `<div><button class="big on" data-go="reglages">${esc(btn)}</button></div>` : ''}</section>`; }
  noArea() { return this.empty('Aucune pièce n’est déclarée. Créez vos étages et vos pièces dans Paramètres > Pièces, étiquettes et zones, puis rattachez-y vos appareils.'); }

  /* ----------------------------------------------------------------- pages */
  lightsOn(ids) { return ids.filter((id) => this.house.items[id]?.kind === 'lights' && this.st(id)?.state === 'on'); }
  room(a) {
    const of = (k) => a.ids.filter((id) => this.house.items[id]?.kind === k), L = of('lights'), O = of('openings'), M = of('motion'), P = of('plugs');
    return this.B([...L, ...O, ...M, ...P, a.temp].filter(Boolean), () => {
      const on = (l) => l.filter((id) => this.st(id)?.state === 'on').length, n = on(L), o = on(O), m = on(M), p = on(P), t = a.temp && this.st(a.temp);
      const bit = (v, ic, txt, x = '') => (v ? `<i class="${x}" title="${txt}" aria-label="${txt}">${icon(ic, 22)}<span>${v}</span></i>` : '');
      return `<button data-go="piece-${esc(a.id)}" data-k="r" class="room ${n ? 'lit' : ''}" style="width:100%"><span class="n1">${esc(a.name)}</span><span class="n2"><span class="ic">${icon(a.icon, 20)}</span>${a.temp ? `<b>${dead(t) ? '✕' : esc(this.val(a.temp))}</b>` : ''}<span class="st">${bit(n, 'mdi:lightbulb-on', plural(n, 'lampe allumée', 'lampes allumées'))}${bit(o, 'mdi:window-open-variant', plural(o, 'ouvrant ouvert', 'ouvrants ouverts'))}${bit(m, 'mdi:run', 'mouvement', 'x')}${bit(p, 'mdi:power-plug', plural(p, 'prise en marche', 'prises en marche'), 'x')}</span></span></button>`;
    });
  }
  floorRow(f, link) {
    return `<div class="floor"><div class="n">${link ? `<button data-go="etage-${esc(f.id)}">${esc(f.name)} ›</button>` : `<h2>${esc(f.name)}</h2>`}<button data-off="${esc(f.id)}">Tout éteindre</button></div><div class="rooms">${f.areas.map((a) => this.room(a)).join('')}</div></div>`;
  }
  alerts() {
    const h = this.house, out = [], skip = new Set(arr(this.cfg.energy?.battery_level));
    h.dangers.forEach((id) => { if (this.st(id)?.state === 'on') out.push([id, this.val(id)]); });
    h.batteries.forEach((id) => { const s = this.st(id); if (skip.has(id) || dead(s)) return; if (s.state === 'on' || (isNum(s.state) && Number(s.state) <= 15)) out.push([id, isNum(s.state) ? 'Pile ' + nb(s.state, 0) + ' %' : 'Pile faible']); });
    const dev = {};
    Object.values(h.items).forEach((it) => { if (it.device && it.kind && it.kind !== 'controls' && !it.cat) (dev[it.device] ||= []).push(it.id); });
    Object.values(dev).forEach((ids) => { if (ids.every((id) => this.st(id)?.state === 'unavailable')) out.push([ids[0], 'Indisponible']); });
    return out;
  }
  pageHome() {
    const h = this.house, c = this.cfg.home || {}, all = Object.keys(this._hass.states);
    const w = c.weather && this.st(c.weather) ? c.weather : all.find((id) => id.startsWith('weather.'));
    const people = arr(c.persons).length ? arr(c.persons) : all.filter((id) => id.startsWith('person.')), mine = arr(c.sensors);
    const lights = h.areas.flatMap((a) => a.ids).filter((id) => h.items[id]?.kind === 'lights');
    const opens = Object.values(h.items).filter((i) => i.kind === 'openings' && !i.cat).map((i) => i.id);
    const list = (ids) => { const n = ids.slice(0, 3).map((id) => esc(this.longName(id))).join(', '); return ids.length > 3 ? `${n}…` : n; };
    return `<div class="flow home"><div class="l col">
<section class="p horl" style="text-align:center;padding:16px 12px"><div class="hd clock grand" style="line-height:1"></div><p class="date" style="font-size:21px;margin-top:6px"></p></section>
${w ? this.B([w], () => { const s = this.st(w), k = WEATHER[s?.state] || [this.val(w), 'mdi:weather-partly-cloudy'], a = s?.attributes || {}; return `<button data-more="${esc(w)}" class="p row" style="width:100%;text-align:left;font-weight:400">${icon(k[1], 64)}<span class="g"><b class="hd" style="font-size:38px;display:block">${isNum(a.temperature) ? nb(a.temperature) + ' ' + esc(a.temperature_unit || '°C') : '–'}</b>${esc(k[0])}${isNum(a.humidity) ? `<br><span class="s">Humidité : ${nb(a.humidity, 0)} %</span>` : ''}</span></button>`; }) : ''}
${people.length ? `<section class="p sec"><h2>Présence</h2>${people.map((id) => this.B([id], () => { const s = this.st(id)?.state; return `<button class="line" data-more="${esc(id)}"><strong style="text-align:left;flex:0 1 auto;min-width:min-content">${esc(this.name(id))}</strong><span style="text-align:right">${s === 'home' ? '● À la maison' : s === 'not_home' ? '○ Hors de la maison' : dead(this.st(id)) ? '✕ Inconnu' : '○ ' + esc(s)}</span></button>`; })).join('')}</section>` : ''}
${mine.length ? `<section class="p sec"><h2>Mes capteurs</h2>${mine.map((id) => this.line(id)).join('')}</section>` : this._hass.user?.is_admin ? '<button class="big" data-go="reglages">+ Ajouter mes capteurs</button>' : ''}
</div><div class="r col">${this.flux()}<section class="chips" aria-label="Résumé">
${this.B(lights, () => { const n = this.lightsOn(lights); return `<button data-go="pieces" data-k="l"><span class="ic ${n.length ? 'on' : ''}">${icon('mdi:lightbulb-group', 28)}</span><span>${n.length ? plural(n.length, 'allumée', 'allumées') : 'Tout est éteint'}<small>${list(n)}</small></span></button>`; })}
${this.B(opens, () => { const n = opens.filter((id) => this.st(id)?.state === 'on'); return `<button data-go="securite" data-k="o"><span class="ic ${n.length ? 'al' : ''}">${icon(n.length ? 'mdi:window-open-variant' : 'mdi:window-closed-variant', 28)}</span><span>${n.length ? plural(n.length, 'ouvert', 'ouverts') : opens.length ? 'Tout est fermé' : 'Aucun ouvrant'}<small>${list(n)}</small></span></button>`; })}
${this.B(Object.keys(h.items), () => { const n = this.alerts(); return `<button data-go="securite" data-k="a" class="${n.length ? 'warn' : ''}"><span class="ic ${n.length ? 'al' : ''}">${icon(n.length ? 'mdi:alert' : 'mdi:shield-check', 28)}</span><span>${n.length ? plural(n.length, 'alerte', 'alertes') : '✓ Rien à signaler'}<small>${n.slice(0, 2).map((x) => esc(this.longName(x[0]))).join(', ')}</small></span></button>`; })}
</section>${h.floors.length ? `<section class="plan" aria-label="Plan de la maison" style="flex:1;display:flex;flex-direction:column"><div class="roof" aria-hidden="true"></div><div class="house">${h.floors.map((f) => this.floorRow(f)).join('')}</div></section>` : this.noArea()}</div></div>`;
  }
  pageFloor(f) {
    const cards = f.areas.map((a) => {
      const of = (k) => a.ids.filter((id) => this.house.items[id]?.kind === k), op = of('openings'), pl = of('plugs');
      return `<section class="p">${this.room(a)}${this.B([a.hum, ...op, ...pl].filter(Boolean), () => {
        const o = op.filter((id) => this.st(id)?.state === 'on').length, n = pl.filter((id) => this.st(id)?.state === 'on').length;
        return `<p style="margin-top:8px">${[a.hum && !dead(this.st(a.hum)) ? 'Humidité ' + esc(this.val(a.hum)) : '', op.length ? (o ? plural(o, 'ouvrant ouvert', 'ouvrants ouverts') : 'Tout est fermé') : '', pl.length ? (n ? plural(n, 'prise en marche', 'prises en marche') : 'Prises à l’arrêt') : ''].filter(Boolean).join('<br>') || '<span class="s">Pas d’autre mesure</span>'}</p>`;
      })}</section>`;
    }).join('');
    return [f.name, this.flow(`<button class="big full" data-off="${esc(f.id)}">Éteindre toutes les lumières</button>${cards}`), ...this.tabs('Étages', this.house.floors.map((x) => ['etage-' + x.id, x.name]), 'etage-' + f.id)];
  }
  pageRoom(a) {
    const f = this.house.floors.find((x) => x.areas.includes(a));
    return [f && f.id !== '_autres' ? `${f.name} › ${a.name}` : a.name, a.ids.length ? this.flow(this.tiles(a.ids, a.name)) : this.flow(this.empty('Aucun appareil dans cette pièce.', 'Ajouter mes capteurs'), 9999), ...this.tabs('Pièces de l’étage', (f?.areas || []).map((x) => ['piece-' + x.id, x.name]), 'piece-' + a.id)];
  }
  tiles(ids, area) {
    const by = {};
    ids.forEach((id) => { const d = id.split('.')[0], k = this.house.items[id]?.kind || kindOf(d, this.st(id)?.attributes?.device_class) || 'sensors'; (by[k] ||= []).push(id); });
    const small = (id, k) => ['plugs', 'openings', 'motion', 'th'].includes(k) || (k === 'lights' && (area === '*' || !arr(this.st(id)?.attributes?.supported_color_modes).some((m) => m !== 'onoff'))) || (k === 'controls' && !/^(vacuum|lawn_mower)/.test(id));
    return Object.keys(KINDS).filter((k) => by[k]).map((k) => {
      const big = by[k].filter((id) => !small(id, k)).map((id) => this.tile(id, k, area)).join(''), lil = by[k].filter((id) => small(id, k)).map((id) => this.tile(id, k, area)).join('');
      return `<h2>${KINDS[k]}</h2>${big ? (['lights', 'covers', 'climate', 'media'].includes(k) ? big : `<section class="p sec" style="padding-block:6px">${big}</section>`) : ''}${lil ? `<div class="tiles">${lil}</div>` : ''}`;
    }).join('');
  }
  line(id, area, text) { return this.B([id], () => `<button class="line" data-more="${esc(id)}" data-k="m">${icon(this.iconOf(id), 26)}<span class="g">${esc(this.name(id, area))}</span>${text && !dead(this.st(id)) ? `<strong>${esc(text())}</strong>` : this.show(id)}</button>`); }

  /* --------------------------------------------------------------- tuiles */
  tile(id, kind, area) {
    const d = id.split('.')[0], T = { lights: 'tLight', plugs: 'tSwitch', covers: 'tCover', climate: 'tClimate', media: 'tMedia', security: 'tSecurity', controls: 'tControl' }[kind];
    if (!this.st(id)) return this.line(id, area);
    const lit = () => this.st(id)?.state === 'on';
    if (kind === 'th') return this.B([id], () => {
      const s = this.st(id), v = Number(s?.state), hum = s?.attributes?.device_class === 'humidity';
      if (dead(s) || !isNum(s.state)) return this.T(id, area, { act: 'more', state: this.val(id) });
      const c = /F/.test(s.attributes.unit_of_measurement || '') ? (v - 32) / 1.8 : v;
      return `<button class="t gz" data-more="${esc(id)}" data-k="t">${hum ? this.arc(v, 0, 100, '#7fb8ff') : this.arc(c, -10, 40, this.heat(c))}<b>${esc(this.val(id))}</b><span>${esc(this.name(id, area))}</span></button>`;
    });
    if (kind === 'openings') return this.B([id], () => this.T(id, area, { act: 'more', cls: lit() ? 'open' : '', ring: lit() ? 'al' : '', state: this.val(id) }));
    if (kind === 'motion') return this.B([id], () => this.T(id, area, { act: 'more', cls: lit() ? 'act' : '', ring: lit() ? 'act' : '', state: this.val(id) }));
    if (kind === 'plugs' || d === 'fan') return this.B([id], () => this.T(id, area, { act: 'tog', cls: lit() ? 'act' : '', ring: lit() ? 'act' : '', state: lit() ? '● Marche' : '○ Arrêt' }));
    if (kind === 'lights' && (area === '*' || !arr(this.st(id).attributes.supported_color_modes).some((m) => m !== 'onoff'))) return this.B([id], () => this.T(id, area, { act: 'tog', cls: lit() ? 'lamp' : '', ring: lit() ? 'on' : '', state: lit() ? '● Allumé' : '○ Éteint' }));
    if (kind === 'controls' && !/^(vacuum|lawn_mower)/.test(id)) return this.B([id], () => this.T(id, area, { act: 'go1', state: '▶ Lancer' }));
    if (!T) return this.line(id, area);
    return this.B([id], () => {
      const s = this.st(id), n = `<button data-more="${esc(id)}" data-k="n" class="line g" style="border:0;font-size:20px"><strong style="text-align:left">${esc(this.name(id, area))}</strong></button>`;
      if (!s || s.state === 'unavailable') return `<div class="${['tLight', 'tCover', 'tClimate', 'tMedia'].includes(T) ? 'p ' : ''}row">${n}<span class="bad">✕ Indisponible</span></div>`;
      return this[T](id, s, n, d);
    });
  }
  sw(id, s, on = '● Marche', off = '○ Arrêt', cls = 'on') { return `<button class="sw ${s.state === 'on' ? cls : ''}" data-tog="${esc(id)}" data-k="t" aria-pressed="${s.state === 'on'}">${s.state === 'on' ? on : s.state === 'off' ? off : 'Inconnu'}</button>`; }
  tSwitch(id, s, n) { return `<div class="row" style="padding:4px 0">${n}${this.sw(id, s)}</div>`; }
  tLight(id, s, n) {
    const m = arr(s.attributes.supported_color_modes), dim = m.some((x) => x !== 'onoff'), ct = m.includes('color_temp'), rgb = m.some((x) => ['hs', 'rgb', 'xy', 'rgbw', 'rgbww'].includes(x));
    const v = s.state === 'on' && isNum(s.attributes.brightness) ? Math.max(1, Math.round(s.attributes.brightness / 2.55)) : 0;
    const sws = [...(ct || rgb ? [['chaud', 'Chaud', '#ffd9a0'], ['froid', 'Froid', '#e6f2ff']] : []), ...(rgb ? [['orange', 'Orange', '#ff9d3c'], ['bleu', 'Bleu', '#7fb2ff']] : [])];
    return `<section class="p"><div class="row fit"><span class="ic ${s.state === 'on' ? 'on' : ''}">${icon(this.iconOf(id), 30)}</span>${n}${this.sw(id, s, '● Allumé', '○ Éteint', 'lit')}</div>
${dim ? `<label style="display:block;margin-top:6px">Luminosité : <strong class="v">${v ? v + ' %' : 'éteinte'}</strong><input type="range" min="1" max="100" value="${v || 1}" data-rng="light" data-e="${esc(id)}" data-k="b"></label>` : ''}
${sws.length ? `<div class="swatch">${sws.map(([k, t, c]) => `<button data-col="${k}" data-e="${esc(id)}" data-k="${k}" style="background:${c}">${t}</button>`).join('')}</div>` : ''}</section>`;
  }
  tCover(id, s, n, d) {
    const f = s.attributes.supported_features ?? 15, pos = s.attributes.current_position, stop = d === 'valve' ? 8 : 8, set = 4;
    const txt = { open: 'Ouvert', closed: 'Fermé', opening: 'Ouverture…', closing: 'Fermeture…' }[s.state] || this.val(id);
    const b = (act, t) => `<button class="big" data-cov="${act}" data-e="${esc(id)}" data-k="${act}">${t}</button>`;
    const shut = isNum(pos) ? 100 - Number(pos) : s.state === 'closed' ? 100 : 0;
    return `<section class="p"><div class="row"><svg width="58" height="58" viewBox="0 0 58 58" aria-hidden="true" style="flex:none"><rect x="4" y="4" width="50" height="50" rx="4" fill="#8fd0ff"/><path d="M29 4v50M4 29h50" stroke="#fff" stroke-width="3"/>${Array.from({ length: Math.round(shut / 12.5) }, (_, i) => `<rect x="4" y="${4 + i * 6.25}" width="50" height="5" fill="#59636e"/>`).join('')}<rect x="3" y="3" width="52" height="52" rx="5" fill="none" stroke="var(--a)" stroke-width="3"/></svg>${n}<strong>${esc(txt)}${isNum(pos) ? ` <span class="v">${nb(pos, 0)} %</span>` : ''}</strong></div><div class="three">${b('open', '▲ Ouvrir')}${f & stop ? b('stop', '■ Stop') : '<span></span>'}${b('close', '▼ Fermer')}</div>
${f & set && isNum(pos) ? `<label>Position<input type="range" min="0" max="100" value="${Number(pos)}" data-rng="${d}" data-e="${esc(id)}" data-k="p"></label>` : ''}</section>`;
  }
  tClimate(id, s, n, d) {
    const a = s.attributes, cur = a.current_temperature ?? a.current_humidity, key = d === 'humidifier' ? 'humidity' : 'temperature', u = key === 'humidity' ? '%' : this._hass.config?.unit_system?.temperature || '°C';
    const t = this.pend?.[id]?.v ?? a[key], modes = arr(a.hvac_modes);
    const lo = Number(a.min_temp ?? a.min_humidity ?? 5), hi = Number(a.max_temp ?? a.max_humidity ?? 35), heat = ['heating', 'cooling'].includes(a.hvac_action);
    return `<section class="p"><div class="row"><span class="ic ${heat ? 'on' : ''}">${icon(this.iconOf(id), 30)}</span>${n}</div>
<div class="dial"><div style="position:relative;flex:none">${isNum(t) ? this.arc(Number(t), lo, hi, 'var(--lit)') : this.arc(Number(cur) || 0, lo, hi, 'var(--a)')}<div style="text-align:center;margin-top:-34px"><b class="hd" style="font-size:28px">${isNum(cur) ? nb(cur) + ' ' + u : '–'}</b><br><span class="s">${isNum(t) ? `Consigne ${nb(t)} ${u}` : 'Mesurée'}</span></div></div>
<div class="k">${isNum(t) ? `<button class="big" style="font-size:30px" data-step="1" data-e="${esc(id)}" data-k="+" aria-label="Monter la consigne">+</button><button class="big" style="font-size:30px" data-step="-1" data-e="${esc(id)}" data-k="-" aria-label="Baisser la consigne">−</button>` : `<button class="big" data-more="${esc(id)}">Régler</button>`}</div></div>
${modes.length ? `<select class="big" data-mode="${esc(id)}" data-k="s" aria-label="Mode" style="width:100%">${modes.map((m) => `<option value="${esc(m)}"${m === s.state ? ' selected' : ''}>${esc(HVAC[m] || m)}</option>`).join('')}</select>` : d === 'humidifier' ? this.sw(id, s) : ''}</section>`;
  }
  tMedia(id, s, n) {
    const a = s.attributes, play = s.state === 'playing', off = s.state === 'off' || s.state === 'standby', v = isNum(a.volume_level) ? Math.round(a.volume_level * 100) : null;
    return `<section class="p"><div class="row">${n}<button class="sw ${play ? 'on' : ''}" data-play="${esc(id)}" data-k="p">${off ? 'Allumer' : play ? '❚❚ Pause' : '▶ Lecture'}</button></div><p class="s">${esc(play || s.state === 'paused' ? [a.media_title, a.media_artist].filter(Boolean).join(' – ') || this.val(id) : this.val(id))}</p>
${v !== null && a.supported_features & 4 ? `<label>Volume : <strong class="v">${v} %</strong><input type="range" min="0" max="100" value="${v}" data-rng="media_player" data-e="${esc(id)}" data-k="v"></label>` : ''}</section>`;
  }
  tSecurity(id, s, n, d) {
    if (d === 'lock') return `<div class="row" style="padding:4px 0;flex-wrap:wrap"><div style="flex:1 1 100%">${n}</div><strong class="g">${esc(this.val(id))}</strong><button class="sw" data-lock="${esc(id)}" data-k="t">${s.state === 'locked' ? 'Ouvrir' : 'Fermer'}</button></div>`;
    return `<div class="row" style="padding:4px 0;flex-wrap:wrap"><div style="flex:1 1 100%">${n}</div><strong class="g">${esc(this.val(id))}</strong><button class="sw" data-more="${esc(id)}" data-k="t">Régler</button></div>`;
  }
  tControl(id, s, n, d) {
    if (d === 'fan') return this.tSwitch(id, s, n);
    const b = (act, t) => `<button class="big" data-run="${act}" data-e="${esc(id)}" data-k="${act}">${t}</button>`;
    if (d === 'vacuum') return `<div class="row" style="padding:4px 0;flex-wrap:wrap"><div style="flex:1 1 100%">${n}</div><span class="g">${esc(this.val(id))}</span>${b('start', 'Démarrer')}${b('return_to_base', 'Base')}</div>`;
    if (d === 'lawn_mower') return `<div class="row" style="padding:4px 0;flex-wrap:wrap"><div style="flex:1 1 100%">${n}</div><span class="g">${esc(this.val(id))}</span>${b('start_mowing', 'Démarrer')}${b('dock', 'Base')}</div>`;
    return `<div class="row" style="padding:4px 0">${n}${b(d === 'button' || d === 'input_button' ? 'press' : 'turn_on', 'Lancer')}</div>`;
  }

  /* --------------------------------------------- énergie, sécurité, piles */
  watts(id) { const s = this.st(id), u = s?.attributes?.unit_of_measurement; if (dead(s) || !isNum(s.state)) return null; const k = { mW: 0.001, W: 1, kW: 1000, MW: 1e6 }[u]; return k ? Number(s.state) * k : null; }
  slot(k) { const mine = arr(this.cfg.energy?.[k]); return mine.length ? mine : arr(this.auto?.[k]); }
  async loadEnergy() {
    if (this.auto) return;
    this.auto = {};
    try {
      const p = await this._hass.callWS({ type: 'energy/get_prefs' });
      arr(p?.energy_sources).forEach((e) => {
        const k = { solar: 'solar', grid: 'grid', battery: 'battery_power' }[e.type], id = [e.stat_rate, e.stat_energy_from].find((x) => x && this.st(x));
        if (k && id) (this.auto[k] ||= []).push(id);
      });
    } catch (e) { /* tableau Énergie non configuré : les capteurs se choisissent dans les réglages */ }
    if (Object.keys(this.auto).length && ['energie', 'accueil'].includes(this.page)) this.render();
  }
  sum(k) { const w = this.slot(k).map((id) => this.watts(id)).filter((x) => x !== null); return w.length ? w.reduce((a, b) => a + b, 0) : null; }
  flux() {
    const E = this.cfg.energy || {}, ids = ENERGY.flatMap(([k]) => this.slot(k));
    if (!ids.length) return '';
    return this.B(ids, () => {
      const sol = this.sum('solar'), net = this.sum('grid'), grid = net === null ? null : net * (E.grid_flip ? -1 : 1), bp = this.sum('battery_power'), bat = bp === null ? null : bp * (E.battery_flip ? -1 : 1);
      /* Conventions : réseau positif = achat, batterie positive = charge. */
      const know = this.sum('house'), home = know ?? (grid !== null ? Math.max(0, (sol || 0) + grid - (bat || 0)) : null);
      const lv = this.slot('battery_level').map((id) => this.st(id)).filter((s) => !dead(s) && isNum(s.state)).map((s) => Number(s.state)), pct = lv.length ? lv.slice(0, 3).map((x) => nb(x, 0)).join(' / ') + ' %' : null;
      const N = [];
      if (this.slot('solar').length) N.push({ k: 's', t: 'Solaire', v: sol, ic: 'mdi:solar-power', c: '#ffd45e', to: sol > 5 ? 1 : 0 });
      if (this.slot('grid').length) N.push({ k: 'g', t: grid < -5 ? 'Injection réseau' : 'Réseau', v: grid === null ? null : Math.abs(grid), ic: 'mdi:transmission-tower', c: '#8fc2ff', to: grid > 5 ? 1 : grid < -5 ? -1 : 0 });
      if (this.slot('battery_power').length || pct !== null) N.push({ k: 'b', t: (bat > 5 ? 'En charge' : bat < -5 ? 'Se décharge' : 'Batterie') + (bp !== null && pct ? ' · ' + pct : ''), v: bat === null ? null : Math.abs(bat), pct, ic: 'mdi:home-battery', c: '#8ce99a', to: bat > 5 ? -1 : bat < -5 ? 1 : 0 });
      const speed = (v) => (Math.max(1.2, 7 - Math.log10(Math.max(10, v)) * 1.6)).toFixed(1);
      const node = (x, y, q, r = 30) => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--bg)" stroke="${q.c}" stroke-width="4"/><foreignObject x="${x - 18}" y="${y - 18}" width="36" height="36" style="color:${q.c}">${icon(q.ic, 36)}</foreignObject>`;
      const link = (d, q) => `<path class="f" d="${d}"/>${q.to ? `<path class="m" d="${d}" stroke="${q.c}" style="animation-duration:${speed(q.v)}s${q.to < 0 ? ';animation-direction:reverse' : ''}"/>` : ''}`;
      const val = (q) => (q.v !== null ? watt(q.v) : q.pct || 'Indisponible');
      const H = { c: 'var(--a)', ic: 'mdi:home', t: 'Maison' }, find = (k) => N.find((q) => q.k === k), s = find('s'), g = find('g'), b = find('b');
      const label = `Énergie : ${N.map((q) => q.t + ' ' + val(q)).join(', ')}, maison ${home === null ? 'inconnue' : watt(home)}`;
      const homeTxt = home === null ? '–' : watt(home);
      return `<section class="p flux"><svg class="w1" viewBox="0 0 760 128" role="img" aria-label="${esc(label)}">
${s ? link('M62 32H270Q330 32 362 46', s) : ''}${g ? link('M62 98H270Q330 98 368 68', g) : ''}${b ? link('M638 50H430', b) : ''}
${s ? node(32, 32, s, 28) + `<text class="v" x="70" y="22">${esc(val(s))}</text><text class="l" x="70" y="56">${s.t}</text>` : ''}${g ? node(32, 98, g, 28) + `<text class="v" x="70" y="88">${esc(val(g))}</text><text class="l" x="70" y="122">${g.t}</text>` : ''}
${node(396, 46, H, 34)}<text class="v" x="396" y="112" text-anchor="middle">${homeTxt}</text>
${b ? node(666, 50, b, 28) + `<text class="v" x="628" y="38" text-anchor="end">${esc(val(b))}</text><text class="l" x="628" y="78" text-anchor="end">${b.t}</text>` : ''}</svg>
<svg class="w2" viewBox="0 0 340 252" aria-hidden="true">${s ? link('M170 62V130', s) : ''}${g ? link('M70 170H130', g) : ''}${b ? link('M270 170H210', b) : ''}
${s ? node(170, 34, s) + `<text class="v" x="210" y="32">${esc(val(s))}</text><text class="l" x="210" y="54">Solaire</text>` : ''}${node(170, 170, H, 38)}<text class="v" x="170" y="234" text-anchor="middle">${homeTxt}</text>
${g ? node(40, 170, g) + `<text class="v" x="4" y="226" style="font-size:20px">${esc(val(g))}</text><text class="l" x="4" y="246">${g.to < 0 ? 'Injection' : 'Réseau'}</text>` : ''}${b ? node(300, 170, b) + `<text class="v" x="336" y="226" text-anchor="end" style="font-size:20px">${esc(q2(b))}</text><text class="l" x="336" y="246" text-anchor="end">${b.pct && b.v !== null ? b.pct : 'Batterie'}</text>` : ''}</svg></section>`;
      function q2(q) { return q.v === null ? val(q) : watt(q.v); }
    });
  }
  pageEnergy() {
    const tiles = ENERGY.filter(([k]) => this.slot(k).length).map(([k, t, ic]) => {
      const ids = this.slot(k), lvl = k === 'battery_level';
      return `<section class="p"><div class="row">${icon(ic, 34)}<h2>${t}</h2></div>${this.B(ids, () => {
        const w = lvl ? ids.map((id) => (dead(this.st(id)) || !isNum(this.st(id).state) ? null : Number(this.st(id).state))) : ids.map((id) => this.watts(id)), ok = w.filter((x) => x !== null), sum = ok.reduce((a, b) => a + b, 0);
        const lost = ok.length < ids.length && ok.length ? '<p class="s">⚠ Total partiel : un capteur ne donne pas de mesure</p>' : '';
        if (lvl) return ids.map((id, i) => `<div style="margin-top:8px"><div class="row"><span class="g">${esc(this.name(id))}</span>${this.show(id)}</div>${w[i] !== null ? `<div class="bar"><i style="width:${Math.max(0, Math.min(100, w[i]))}%"></i></div>` : ''}</div>`).join('');
        return `${ok.length ? `<div class="hd" style="font-size:44px;margin:8px 0">${nb(sum, 0)} W</div>${lost}` : ''}${ids.length > 1 || !ok.length ? ids.map((id) => `<div class="row" style="min-height:40px"><span class="g">${esc(this.name(id))}</span>${this.show(id)}</div>`).join('') : ''}`;
      })}</section>`;
    });
    const used = new Set(ENERGY.flatMap(([k]) => this.slot(k)));
    const pow = Object.values(this.house.items).filter((i) => i.domain === 'sensor' && i.dc === 'power' && !used.has(i.id)).map((i) => i.id);
    return this.flow(`${tiles.length ? `<div class="wide">${this.flux()}</div>${tiles.join('')}` : this.empty('Choisissez vos capteurs de production, de consommation et de batterie : ils s’afficheront ici.', 'Choisir mes capteurs')}
${pow.length ? `<h2>Puissances les plus élevées</h2><section class="p sec">${this.B(pow, () => pow.map((id) => [id, this.watts(id)]).filter((x) => x[1] !== null).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([id, w]) => `<button class="line" data-more="${esc(id)}"><span class="g">${esc(this.name(id))}</span><strong>${nb(w, 0)} W</strong></button>`).join('') || '<p>Aucune mesure disponible.</p>')}</section>` : ''}`);
  }
  camUrl(id) { const p = this.st(id)?.attributes?.entity_picture; return p ? p + (p.includes('?') ? '&' : '?') + 't=' + Date.now() : ''; }
  pageCameras() {
    const c = this.house.cameras;
    if (!c.length) return this.flow(this.empty('Aucune caméra trouvée dans Home Assistant.'), 9999);
    return this.flow(c.map((id) => `<button class="cam" data-more="${esc(id)}">${dead(this.st(id)) || !this.camUrl(id) ? '<span class="bad" style="margin:40px 10px">✕ Indisponible</span>' : `<img alt="" data-cam="${esc(id)}" src="${esc(this.camUrl(id))}">`}<span>${esc(this.name(id))} · toucher pour voir en direct</span></button>`).join(''), 330);
  }
  /* Une image toutes les 10 secondes : assez pour surveiller, sans fatiguer la tablette. */
  shots() { clearInterval(this.eye); this.eye = setInterval(() => { if (!document.hidden) this.root.querySelectorAll('img[data-cam]').forEach((i) => { const u = this.camUrl(i.dataset.cam); if (u) i.src = u; }); }, 10000); }
  pageSecurity() {
    const h = this.house, L = Object.values(h.items).filter((i) => !i.cat), ids = (k) => L.filter((i) => i.kind === k).map((i) => i.id);
    const sec = ids('security'), op = ids('openings'), mo = ids('motion'), D = h.dangers;
    const list = (t, l, fn) => (l.length ? `<h2>${t}</h2><section class="p sec">${this.B(l, fn)}</section>` : '');
    const rows = (l) => [...l].sort((a, b) => (this.st(b)?.state === 'on') - (this.st(a)?.state === 'on')).map((id) => `<button class="line" data-more="${esc(id)}"><span class="g">${esc(this.longName(id))}</span>${this.show(id)}</button>`).join('');
    return this.flow(`<h2>Alertes</h2><section class="p sec">${this.B(Object.keys(h.items), () => this.alerts().map(([id, t]) => `<button class="line" data-more="${esc(id)}"><span class="g">${esc(this.longName(id))}</span><span class="bad">⚠ ${esc(t)}</span></button>`).join('') || '<p style="padding:12px 0">✓ Rien à signaler</p>')}</section>
${sec.length ? `<h2>Serrures et alarme</h2><section class="p sec">${sec.map((id) => this.tile(id, 'security')).join('')}</section>` : ''}${list('Ouvrants', op, () => rows(op)) || '<h2>Ouvrants</h2><p class="s">Aucun capteur d’ouverture.</p>'}${list('Mouvement', mo, () => rows(mo))}${list('Détecteurs', D, () => rows(D))}`);
  }
  pageBatteries() {
    const skip = new Set(arr(this.cfg.energy?.battery_level)), ids = this.house.batteries.filter((id) => !skip.has(id));
    if (!ids.length) return this.flow(this.empty('Aucune pile détectée.'), 9999);
    return this.flow(this.B(ids, () => {
      const v = (id) => { const s = this.st(id); return dead(s) ? 1000 : isNum(s.state) ? Number(s.state) : s.state === 'on' ? 0 : 200; };
      return `${[...ids].sort((a, b) => v(a) - v(b)).map((id) => {
        const n = v(id), low = n <= 15;
        return `<button data-more="${esc(id)}" class="full ${low ? 'warn' : ''}" style="text-align:left;font-weight:400;padding:12px"><span class="row"><span class="g">${esc(this.longName(id).replace(/\s*(battery|batterie)$/i, ''))}</span>${n === 1000 ? this.show(id) : `<strong style="font-size:22px">${low ? '⚠ ' : ''}${n <= 100 && isNum(this.st(id).state) ? nb(n, 0) + ' %' : low ? 'Faible' : 'Correcte'}</strong>`}</span>${n <= 100 && isNum(this.st(id).state) ? `<span class="bar" style="display:block;margin-top:8px"><i style="width:${n}%"></i></span>` : ''}</button>`;
      }).join('')}`;
    }));
  }

  /* --------------------------------------------------------------- actions */
  say(t) { const o = this.root.querySelector('.over'); clearTimeout(this.tt); o.innerHTML = `<div class="toast" role="status">${esc(t)}</div>`; this.tt = setTimeout(() => { if (o.querySelector('.toast')) o.innerHTML = ''; }, 3500); }
  ask(title, text, yes, fn) {
    const o = this.root.querySelector('.over'), back = this.shadowRoot.activeElement;
    clearTimeout(this.tt);
    o.innerHTML = `<div class="veil"><div class="p" role="alertdialog" aria-modal="true" aria-label="${esc(title)}"><p class="hd" style="font-size:28px;margin-bottom:10px">${esc(title)}</p><p style="font-size:20px;margin-bottom:22px">${esc(text)}</p><div class="row ok" style="flex-wrap:wrap"><button class="no">Annuler</button><button class="yes lit">${esc(yes)}</button></div></div></div>`;
    const end = () => { o.innerHTML = ''; back?.focus?.({ preventScroll: true }); };
    const veil = o.firstChild, no = o.querySelector('.no'), ok = o.querySelector('.yes');
    no.onclick = end;
    ok.onclick = () => { end(); fn(); };
    veil.onkeydown = (e) => { if (e.key === 'Escape') end(); if (e.key === 'Tab') { e.preventDefault(); (this.shadowRoot.activeElement === no ? ok : no).focus(); } };
    no.focus();
  }
  async call(domain, service, data, id) {
    try { await this._hass.callService(domain, service, data || {}, { entity_id: id }); return true; } catch (e) { this.say('Commande refusée : ' + (e?.message || 'erreur inconnue')); return false; }
  }
  more(id) { this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: id }, bubbles: true, composed: true })); }
  listen() {
    this.root.addEventListener('click', (ev) => {
      const b = ev.composedPath().find((e) => e.tagName === 'BUTTON');
      if (!b || !this.root.contains(b)) return;
      const d = b.dataset, id = d.e;
      if (d.pg) this.turn(this.pg + Number(d.pg));
      else if (d.menu) this.openMenu();
      else if (d.night) { const on = this.toggleAttribute('nuit'); try { localStorage.setItem('nexus-maison-nuit', on ? '1' : '0'); } catch (e) { /* sans mémoire */ } }
      else if (d.sleep) this.sleep();
      else if (d.go) this.go(d.go);
      else if (this.longed) this.longed = false;
      else if (d.more) this.more(d.more);
      else if (d.go1) { const k = d.go1.split('.')[0]; this.run(d.go1, k === 'button' || k === 'input_button' ? 'press' : 'turn_on'); }
      else if (d.off) this.allOff(d.off);
      else if (d.tog) this.toggle(d.tog);
      else if (d.col) this.color(id, d.col);
      else if (d.cov) this.cover(id, d.cov);
      else if (d.step) this.step(id, Number(d.step));
      else if (d.play) { const s = this.st(d.play)?.state; this.call('media_player', s === 'off' || s === 'standby' ? 'turn_on' : 'media_play_pause', {}, d.play); }
      else if (d.lock) this.lock(d.lock);
      else if (d.run) this.run(id, d.run);
    });
    /* Appui long sur une tuile : fiche détaillée de Home Assistant. */
    const lift = () => clearTimeout(this.press);
    this.root.addEventListener('pointerdown', (ev) => { this.longed = false; lift(); const b = ev.target.closest?.('[data-long]'); if (b) this.press = setTimeout(() => { this.longed = true; this.more(b.dataset.long); }, 650); });
    ['pointerup', 'pointercancel', 'pointermove'].forEach((t) => this.root.addEventListener(t, (ev) => { if (t !== 'pointermove' || Math.abs(ev.movementX) + Math.abs(ev.movementY) > 6) lift(); }));
    this.root.addEventListener('contextmenu', (ev) => { if (ev.target.closest?.('[data-long]')) ev.preventDefault(); });
    /* Glisser le doigt tourne la page, sauf sur un curseur. */
    let from = null;
    this.root.addEventListener('touchstart', (ev) => { const t = ev.composedPath()[0]; from = ev.touches.length === 1 && t.closest && !t.closest('input,select,.veil') ? [ev.touches[0].clientX, ev.touches[0].clientY] : null; }, { passive: true });
    this.root.addEventListener('touchend', (ev) => { if (!from) return; const x = ev.changedTouches[0].clientX - from[0], y = ev.changedTouches[0].clientY - from[1]; from = null; if (Math.abs(x) > 60 && Math.abs(x) > 2 * Math.abs(y)) this.turn(this.pg + (x < 0 ? 1 : -1)); }, { passive: true });
    this.root.addEventListener('focusin', (ev) => {
      const el = ev.composedPath()[0], b = this.root.querySelector('.body');
      if (!ev.composedPath().includes(b)) return;
      clearTimeout(this.typing);
      if (el.matches('input[type=text],input[type=search]')) { this.setAttribute('saisie', ''); this.key = null; this.fit(); }
      this.reveal(el);
    });
    this.root.addEventListener('focusout', () => { this.typing = setTimeout(() => { if (this.hasAttribute('saisie')) { this.removeAttribute('saisie'); this.key = null; this.fit(); } }, 400); });
    this.root.addEventListener('input', (ev) => {
      const r = ev.target;
      if (!r.dataset?.rng) return;
      this.held = r; this.heldUntil = Date.now() + 4000;
      const v = r.closest('[data-b]')?.querySelector('.v');
      if (v) v.textContent = r.value + ' %';
    });
    this.root.addEventListener('change', (ev) => {
      const r = ev.target, v = Number(r.value), id = r.dataset?.e;
      if (r.dataset?.nav) { this.go(r.value); return; }
      if (r.dataset?.mode) { this.call('climate', 'set_hvac_mode', { hvac_mode: r.value }, r.dataset.mode); return; }
      if (!r.dataset?.rng) return;
      this.heldUntil = Date.now() + 1500;
      const k = r.dataset.rng, go = () => (k === 'light' ? this.call('light', 'turn_on', { brightness_pct: v }, id) : k === 'cover' ? this.call('cover', 'set_cover_position', { position: v }, id) : k === 'valve' ? this.call('valve', 'set_valve_position', { position: v }, id) : this.call('media_player', 'volume_set', { volume_level: v / 100 }, id));
      if (k === 'cover' && this.gate(id)) { this.heldUntil = 0; this.touch(id); this.ask(`Bouger « ${this.name(id)} » ?`, 'Cette commande déplace une porte ou un portail.', 'Oui, bouger', go); } else go();
    });
  }
  allOff(fid) {
    const f = fid === '*' ? { name: 'Maison', areas: this.house.areas } : this.house.floors.find((x) => x.id === fid), on = this.lightsOn(f ? f.areas.flatMap((a) => a.ids) : []);
    if (!on.length) { this.say('Toutes les lumières sont déjà éteintes'); return; }
    const by = {};
    on.forEach((id) => (by[id.split('.')[0]] ||= []).push(id));
    Promise.all(Object.entries(by).map(([d, l]) => this.call(d, 'turn_off', {}, l))).then((ok) => ok.every(Boolean) && this.say(`${f.name} : extinction de ${plural(on.length, 'lumière', 'lumières')}`));
  }
  toggle(id) {
    const s = this.st(id), d = id.split('.')[0], off = s?.state === 'on', lamp = this.house.items[id]?.kind === 'lights', go = () => this.call(d, off ? 'turn_off' : 'turn_on', {}, id);
    if (off && (!lamp || this.cfg.entities?.[id]?.confirm) && this.needAsk(id)) this.ask(`Couper « ${this.name(id)} » ?`, 'Cet appareil est marqué comme important.', 'Oui, couper', go); else go();
  }
  color(id, k) {
    const ct = arr(this.st(id)?.attributes?.supported_color_modes).includes('color_temp');
    const data = { chaud: ct ? { color_temp_kelvin: 2700 } : { rgb_color: [255, 200, 130] }, froid: ct ? { color_temp_kelvin: 5500 } : { rgb_color: [225, 238, 255] }, orange: { rgb_color: [255, 120, 20] }, bleu: { rgb_color: [40, 110, 255] } }[k];
    this.call('light', 'turn_on', data, id);
  }
  gate(id) { return id.startsWith('cover.') && ['garage', 'gate', 'door'].includes(this.st(id)?.attributes?.device_class); }
  cover(id, act) {
    const d = id.split('.')[0], go = () => this.call(d, `${act}_${d}`, {}, id);
    if (act !== 'stop' && (this.gate(id) || d === 'valve' || this.cfg.entities?.[id]?.confirm)) this.ask(`${act === 'open' ? 'Ouvrir' : 'Fermer'} « ${this.name(id)} » ?`, 'Vérifiez que rien ne gêne avant de confirmer.', act === 'open' ? 'Oui, ouvrir' : 'Oui, fermer', go); else go();
  }
  lock(id) {
    const s = this.st(id);
    if (s?.attributes?.code_format) { this.more(id); return; }
    const open = s?.state === 'locked';
    this.ask(`${open ? 'Déverrouiller' : 'Verrouiller'} « ${this.name(id)} » ?`, open ? 'La porte pourra être ouverte.' : 'La serrure va se fermer.', open ? 'Oui, déverrouiller' : 'Oui, verrouiller', () => this.call('lock', open ? 'unlock' : 'lock', {}, id));
  }
  run(id, act) {
    const go = () => this.call(id.split('.')[0], act, {}, id).then((ok) => ok && this.say('Commande envoyée'));
    if (this.cfg.entities?.[id]?.confirm || ['restart', 'update'].includes(this.st(id)?.attributes?.device_class)) this.ask(`Lancer « ${this.name(id)} » ?`, 'Confirmez la commande.', 'Oui, lancer', go); else go();
  }
  step(id, dir) {
    const a = this.st(id).attributes, d = id.split('.')[0], key = d === 'humidifier' ? 'humidity' : 'temperature', st = Number(a.target_temp_step) || (key === 'humidity' ? 5 : 0.5);
    const lo = Number(a.min_temp ?? a.min_humidity ?? -50), hi = Number(a.max_temp ?? a.max_humidity ?? 100);
    this.pend ||= {};
    const p = (this.pend[id] ||= { v: Number(a[key]) });
    p.v = Math.min(hi, Math.max(lo, Math.round((p.v + dir * st) * 100) / 100));
    clearTimeout(p.t);
    p.t = setTimeout(async () => { await this.call(d, key === 'humidity' ? 'set_humidity' : 'set_temperature', { [key]: p.v }, id); p.t = setTimeout(() => { delete this.pend[id]; this.touch(id); }, 2500); }, 800);
    this.touch(id);
  }

  /* -------------------------------------------------------------- réglages */
  mountEditor() {
    const box = this.root.querySelector('.editor');
    if (!this._hass.user?.is_admin) { this.root.querySelector('.save-bar').remove(); box.innerHTML = this.empty('Seul un administrateur de Home Assistant peut modifier les réglages.'); return; }
    const ed = document.createElement('nexus-maison-editor'), save = this.root.querySelector('.save'), info = this.root.querySelector('.info');
    ed.addEventListener('nm-draw', () => { this.paginate(); const k = ed.shadowRoot.querySelector('.pick'); if (k) this.reveal(k); });
    ed.setConfig({ type: 'custom:' + TYPE, ...this.cfg });
    ed.hass = this._hass;
    ed.addEventListener('config-changed', (e) => {
      e.stopPropagation();
      this.draft = e.detail.config;
      this.setAttribute('theme', THEMES[this.draft.theme] ? this.draft.theme : 'sobre');
      save.disabled = false; save.classList.add('on'); info.textContent = '● Modifications non enregistrées';
    });
    save.onclick = async () => {
      save.disabled = true; info.textContent = 'Enregistrement…';
      try { await this.save(this.draft); info.textContent = '✓ Enregistré'; location.reload(); } catch (e) { save.disabled = false; info.textContent = '⚠ Enregistrement impossible : ' + (e?.message || 'erreur inconnue'); }
    };
    box.append(ed);
    this.editor = ed;
  }
  async save(strategy) {
    const seg = location.pathname.split('/')[1], url_path = !seg || seg === 'lovelace' ? null : seg;
    const now = await this._hass.callWS({ type: 'lovelace/config', url_path, force: true });
    /* Garde-fou : ne jamais écraser un tableau de bord qui n'est pas Nexus Maison. */
    if (now?.strategy?.type !== 'custom:' + TYPE) throw new Error('ce tableau de bord n’est pas géré par Nexus Maison');
    await this._hass.callWS({ type: 'lovelace/config/save', url_path, config: { ...now, strategy } });
  }
}
const CSS_escape = (v) => (window.CSS?.escape ? window.CSS.escape(v) : v);

/* --------------------------------------------------------- éditeur visuel */
const EDIT_CSS = `
.nm{background:none}details.p{margin-bottom:10px;padding:4px 16px}details details{border:0;border-top:1px solid var(--line);background:none}
summary{min-height:60px;display:flex;align-items:center;gap:12px;cursor:pointer;font:700 21px/1.2 var(--hd)}summary::before{content:'▸';color:var(--a);font-size:24px}details[open]>summary::before{content:'▾'}
details details>summary{font-size:19px;min-height:54px}.in{padding:4px 0 10px}.in>*{margin-bottom:12px}h3,summary{break-after:avoid}summary,label.f,.chk,.it,p,button{break-inside:avoid}.pick{break-before:column}details.p{-webkit-box-decoration-break:clone;box-decoration-break:clone}
label.f{display:block}label.f input,label.f select{display:block;width:100%;margin-top:4px}
.it{display:flex;align-items:center;gap:8px;flex-wrap:wrap;border:1px solid var(--line);border-radius:8px;padding:8px 10px;margin-top:6px}.it .g{flex:1 1 180px}.it small{display:block;font-size:15px;color:var(--sub);overflow-wrap:anywhere}
.it button{min-width:48px}.pick{border:3px solid var(--a);border-radius:10px;padding:12px;margin-top:8px}.res{margin-top:8px}.res button{display:block;width:100%;text-align:left;margin-top:6px}.res small{display:block;font-size:15px;font-weight:400;color:var(--sub);overflow-wrap:anywhere}
.chk{display:flex;align-items:center;gap:12px;min-height:48px;cursor:pointer}.chk input{width:30px;height:30px;accent-color:var(--a);flex:none;margin:0}
`;
const FILTERS = {
  all: () => true,
  weather: (id) => id.startsWith('weather.'),
  person: (id) => id.startsWith('person.'),
  power: (id, a) => id.startsWith('sensor.') && (a.device_class === 'power' || ['W', 'kW', 'mW', 'MW'].includes(a.unit_of_measurement)),
  percent: (id, a) => id.startsWith('sensor.') && a.unit_of_measurement === '%',
  temperature: (id, a) => id.startsWith('sensor.') && a.device_class === 'temperature',
  humidity: (id, a) => id.startsWith('sensor.') && a.device_class === 'humidity',
};
class NexusMaisonEditor extends HTMLElement {
  constructor() { super(); this.open = new Set(['auto']); this.reg = []; }
  setConfig(c) { const same = this.c && JSON.stringify(this.c) === JSON.stringify(c); this.c = clone(c); if (!same) this.draw(); }
  set hass(h) { const first = !this.h; this.h = h; if (first) this.draw(); }
  get hass() { return this.h; }
  connectedCallback() { loadFonts(); this.draw(); }
  get(path) { return path.reduce((o, k) => o?.[k], this.c); }
  put(path, v) {
    let o = this.c;
    path.slice(0, -1).forEach((k) => { o = o[k] ??= {}; });
    const k = path[path.length - 1], blank = v === undefined || v === '' || v === null || (Array.isArray(v) && !v.length);
    if (blank) delete o[k]; else o[k] = v;
    this.fire();
  }
  fire() { this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: clone(this.c) }, bubbles: true, composed: true })); }
  nm(id) { return this.c.entities?.[id]?.name || this.h.states[id]?.attributes?.friendly_name || id; }
  where(id) { const r = this.h.entities?.[id], a = r?.area_id || this.h.devices?.[r?.device_id]?.area_id; return this.h.areas?.[a]?.name || 'sans pièce'; }
  val(id) { const s = this.h.states[id]; if (!s) return 'introuvable'; if (dead(s)) return 'indisponible'; try { if (this.h.formatEntityState) return this.h.formatEntityState(s); } catch (e) { /* format simple */ } return s.state + (s.attributes.unit_of_measurement ? ' ' + s.attributes.unit_of_measurement : ''); }
  A(fn) { this.reg.push(fn); return `data-i="${this.reg.length - 1}"`; }
  sec(key, title, body) { return `<details class="p" data-d="${esc(key)}"${this.open.has(key) ? ' open' : ''}><summary>${title}</summary><div class="in">${this.open.has(key) ? body() : ''}</div></details>`; }
  text(label, path, hint = '') { return `<label class="f">${label}<input type="text" value="${esc(this.get(path))}" placeholder="${esc(hint)}" ${this.A((e) => this.put(path, e.target.value.trim()))}></label>`; }
  icons(path, def) {
    const v = this.get(path) || '', opts = { ...(v && !ICONS[v] ? { [v]: v } : {}), ...ICONS };
    return `<label class="f">Icône<select ${this.A((e) => { this.put(path, e.target.value); })}><option value="">Par défaut${ICONS[def] ? ` (${ICONS[def]})` : ''}</option>${Object.entries(opts).map(([k, t]) => `<option value="${esc(k)}"${k === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  }
  check(label, on, fn) { return `<label class="chk"><input type="checkbox"${on ? ' checked' : ''} ${this.A((e) => fn(e.target.checked))}><span>${label}</span></label>`; }
  btn(label, fn, extra = '') { return `<button type="button" ${this.A(() => fn())} ${extra}>${label}</button>`; }
  async load(file) {
    this.err = '';
    try {
      const { nexus_maison: v, type, ...x } = JSON.parse(await file.text());
      if (v !== 1) throw new Error('ce n’est pas un fichier de réglages Nexus Maison');
      this.c = { type: this.c.type, ...x };
      const ids = [...arr(x.my_rooms).flatMap((m) => arr(m.entities)), ...Object.values(x.energy || {}).filter(Array.isArray).flat()], miss = ids.filter((i) => !this.h.states[i]);
      this.found = `Fichier lu : ${ids.length - miss.length} entités sur ${ids.length} existent chez vous.`;
      if (miss.length) this.found += ` Introuvables : ${esc(miss.slice(0, 8).join(', '))}${miss.length > 8 ? '…' : ''}`;
      this.fire();
    } catch (e) { this.err = 'Import impossible : ' + e.message; }
    this.draw();
  }
  toggleIn(path, id, on) { const l = arr(this.get(path)).filter((x) => x !== id); if (on) l.push(id); this.put(path, l); }
  move(list, i, by) { const l = [...list], [x] = l.splice(i, 1); l.splice(i + by, 0, x); return l; }
  floorPick(id) {
    const i = arr(this.c.my_rooms).findIndex((m) => m.id === id), v = this.c.my_rooms[i]?.floor || '', l = [...Object.values(this.h.floors || {}).map((f) => [f.floor_id, f.name]), ...arr(this.c.my_floors).map((f) => [f.id, f.name])];
    return l.length ? `<label class="f">Étage<select ${this.A((e) => { this.c.my_rooms[i].floor = e.target.value || undefined; this.fire(); this.draw(); })}><option value="">Aucun</option>${l.map(([k, n]) => `<option value="${esc(k)}"${k === v ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>` : '';
  }
  arrows(list, i, save, name) { return this.btn('▲', () => { save(this.move(list, i, -1)); this.draw(); }, `aria-label="Monter ${esc(name)}"${i ? '' : ' disabled'}`) + this.btn('▼', () => { save(this.move(list, i, 1)); this.draw(); }, `aria-label="Descendre ${esc(name)}"${i < list.length - 1 ? '' : ' disabled'}`); }
  /* Liste d'entités choisies par l'utilisateur, avec recherche. */
  list(label, path, filter = 'all', { single = false, help = '', add = 'Ajouter un capteur' } = {}) {
    const ids = arr(this.get(path)), key = path.join('/'), save = (l) => this.put(path, single ? l[0] : l);
    return `<div><h3>${label}</h3>${help ? `<p class="s">${help}</p>` : ''}${ids.map((id, i) => `<div class="it"><span class="g"><strong>${esc(this.nm(id))}</strong><small>${esc(id)} · ${esc(this.val(id))}</small></span>${single || ids.length < 2 ? '' : this.arrows(ids, i, save, this.nm(id))}${this.btn('✕ Retirer', () => { save(ids.filter((x) => x !== id)); this.draw(); }, `aria-label="Retirer ${esc(this.nm(id))}"`)}</div>`).join('')}
${this.picking === key ? this.picker(filter, ids, (id) => { save(single ? [id] : [...ids, id]); if (single) this.picking = null; this.draw(); }) : `<div style="margin-top:8px">${this.btn(single && ids.length ? 'Changer' : '+ ' + add, () => { this.picking = key; this.q = ''; this.wide = false; this.draw(); this.shadowRoot.querySelector('.q')?.focus(); })}</div>`}</div>`;
  }
  picker(filter, taken, done) {
    this.pickFilter = filter; this.pickTaken = taken; this.pickDone = done;
    return `<div class="pick"><label class="f">Rechercher par nom, pièce ou identifiant<input type="search" class="q" value="${esc(this.q)}" ${this.A((e) => { this.q = e.target.value; })}></label>${filter === 'all' ? '' : this.check('Voir toutes les entités', this.wide, (v) => { this.wide = v; this.results(); })}<div class="res"></div><div style="margin-top:8px">${this.btn('Terminer', () => { this.picking = null; this.draw(); })}</div></div>`;
  }
  results() {
    const box = this.shadowRoot.querySelector('.res');
    if (!box) return;
    const w = norm(this.q).split(/\s+/).filter(Boolean), f = this.wide ? FILTERS.all : FILTERS[this.pickFilter];
    const hit = Object.keys(this.h.states).filter((id) => !this.pickTaken.includes(id) && f(id, this.h.states[id].attributes || {})).filter((id) => { const t = norm(`${this.nm(id)} ${id} ${this.where(id)}`); return w.every((x) => t.includes(x)); }).sort((a, b) => this.nm(a).localeCompare(this.nm(b), 'fr'));
    box.innerHTML = hit.slice(0, 40).map((id) => `<button type="button" data-pick="${esc(id)}">${esc(this.nm(id))} : ${esc(this.val(id))}<small>${esc(this.where(id))} · ${esc(id)}</small></button>`).join('') + (hit.length > 40 ? `<p style="padding:10px 0">${hit.length - 40} autres : précisez la recherche.</p>` : hit.length ? '' : '<p style="padding:10px 0">Aucun résultat.</p>');
    this.dispatchEvent(new Event('nm-draw'));
  }
  draw() {
    if (!this.h || !this.c || !this.isConnected) return;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' }).innerHTML = `<style>${CSS}${EDIT_CSS}</style><div class="nm"></div>`;
      this.root = this.shadowRoot.querySelector('.nm');
      this.root.addEventListener('click', (e) => { const b = e.target.closest?.('button'); if (!b) return; if (b.dataset.pick) this.pickDone(b.dataset.pick); else if (b.dataset.i) this.reg[b.dataset.i](e); });
      this.root.addEventListener('change', (e) => { const i = e.target.dataset?.i; if (i && !e.target.classList.contains('q')) this.reg[i](e); });
      this.root.addEventListener('input', (e) => { if (e.target.classList.contains('q')) { this.q = e.target.value; this.results(); } });
      this.root.addEventListener('keydown', (e) => e.stopPropagation());
      this.root.addEventListener('toggle', (e) => { const k = e.target.dataset?.d; if (!k || e.target.open === this.open.has(k)) return; if (e.target.open) { this.open.add(k); this.draw(); } else { this.open.delete(k); this.dispatchEvent(new Event('nm-draw')); } }, true);
    }
    this.reg = [];
    const c = this.c, house = readHouse(this.h, c), theme = THEMES[c.theme] ? c.theme : 'sobre';
    this.setAttribute('theme', theme);
    this.root.innerHTML = [
      this.sec('auto', 'Trouver mes capteurs', () => `<p>Nexus Maison range vos entités dans les pièces d’après leur nom, crée les pièces qui manquent et propose vos capteurs d’énergie. Vérifiez, corrigez si besoin, puis enregistrez.</p>${this.btn('Trouver et ranger mes capteurs', () => { const [n, d] = autoSetup(this.h, this.c); this.c = n; this.found = d.placed + d.energy ? `${plural(d.placed, 'entité rangée', 'entités rangées')}, ${plural(d.rooms, 'pièce créée', 'pièces créées')}, ${plural(d.energy, 'capteur d’énergie trouvé', 'capteurs d’énergie trouvés')}.` : 'Rien de nouveau à ranger.'; if (d.placed + d.energy) this.fire(); this.draw(); }, 'class="big on"')}${this.found ? `<p role="status" style="margin-top:12px"><strong>✓ ${this.found}</strong></p>` : ''}<h3 style="margin-top:16px">Fichier de réglages</h3><p class="s">Pour reprendre une configuration préparée ou la copier sur un autre tableau.</p><label class="f">Importer un fichier<input type="file" accept=".json,application/json" ${this.A((e) => this.load(e.target.files[0]))}></label>${this.err ? `<p role="alert"><strong>⚠ ${esc(this.err)}</strong></p>` : ''}${this.btn('Enregistrer mes réglages dans un fichier', () => { const a = document.createElement('a'), { type, ...x } = this.c; a.href = URL.createObjectURL(new Blob([JSON.stringify({ nexus_maison: 1, ...x }, null, 2)], { type: 'application/json' })); a.download = 'nexus-maison-reglages.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); })}`),
      this.sec('mes', 'Mes capteurs sur l’accueil', () => this.list('Capteurs affichés sous la présence', ['home', 'sensors']) + this.list('Météo', ['home', 'weather'], 'weather', { single: true, add: 'Choisir la météo', help: 'Sans choix, la première météo trouvée est utilisée.' }) + this.list('Personnes', ['home', 'persons'], 'person', { add: 'Choisir une personne', help: 'Sans choix, toutes les personnes sont affichées.' })),
      this.sec('nrj', 'Mes capteurs d’énergie', () => '<p class="s">Choisissez un ou plusieurs capteurs par ligne : leurs puissances sont additionnées. Sans choix, Nexus Maison reprend ceux du tableau Énergie de Home Assistant.</p>' + ENERGY.map(([k, t, , f]) => this.list(t, ['energy', k], f)).join('') + this.check('Mon capteur réseau est positif quand je vends', !!c.energy?.grid_flip, (v) => this.put(['energy', 'grid_flip'], v || undefined)) + this.check('Mon capteur de batterie est positif quand elle se décharge', !!c.energy?.battery_flip, (v) => this.put(['energy', 'battery_flip'], v || undefined))),
      this.sec('pages', 'Mes pages', () => arr(c.pages).map((p, i) => this.sec('pg-' + p.id, esc(p.name || 'Ma page'), () => this.text('Nom de la page', ['pages', i, 'name']) + this.icons(['pages', i, 'icon'], 'mdi:star') + this.list('Contenu', ['pages', i, 'entities'], 'all', { add: 'Ajouter un capteur ou un appareil' }) + this.btn('Supprimer cette page', () => { this.put(['pages'], c.pages.filter((x) => x.id !== p.id)); this.draw(); }))).join('') + this.btn('+ Créer une page', () => { const id = Date.now().toString(36); this.put(['pages'], [...arr(c.pages), { id, name: 'Ma page', icon: 'mdi:star', entities: [] }]); this.open.add('pg-' + id); this.draw(); })),
      this.sec('rooms', 'Pièces', () => house.all.map((a, i) => this.sec('a-' + a.id, `${esc(a.name)}${a.hidden ? ' <span class="s">(masquée)</span>' : ''}`, () => {
        const order = house.all.map((x) => x.id), auto = Object.values(house.items).filter((it) => (it.area === a.id || a.ids.includes(it.id)) && !it.cat && it.kind).map((it) => it.id), hid = arr(c.hidden_entities).filter((id) => this.h.states[id] && this.where(id) === a.ha.name);
        return `<div class="it"><span class="g">Position dans les listes</span>${this.arrows(order, i, (l) => this.put(['area_order'], l), a.name)}</div>${this.check('Afficher cette pièce', !a.hidden, (v) => { this.toggleIn(['hidden_areas'], a.id, !v); this.draw(); })}${this.text('Nom affiché', ['areas', a.id, 'name'], a.ha.name)}${this.icons(['areas', a.id, 'icon'], a.ha.icon)}`
          + this.list('Capteurs ajoutés par moi', ['areas', a.id, 'add'], 'all', { help: 'Pour montrer ici une entité qui n’est pas rattachée à cette pièce.' })
          + this.list('Température principale', ['areas', a.id, 'temperature'], 'temperature', { single: true, add: 'Choisir', help: house.all[i].temp ? 'Actuelle : ' + esc(this.nm(a.temp)) : '' })
          + this.list('Humidité principale', ['areas', a.id, 'humidity'], 'humidity', { single: true, add: 'Choisir', help: a.hum ? 'Actuelle : ' + esc(this.nm(a.hum)) : '' })
          + `<div><h3>Trouvés automatiquement</h3>${[...auto, ...hid].map((id) => this.check(`${esc(this.nm(id))} <span class="s">· ${esc(this.val(id))}</span>`, !hid.includes(id), (v) => { this.toggleIn(['hidden_entities'], id, !v); this.draw(); })).join('') || '<p class="s">Rien pour le moment.</p>'}</div>${a.mine ? this.floorPick(a.id) + this.btn('Supprimer cette pièce', () => { this.put(['my_rooms'], c.my_rooms.filter((m) => m.id !== a.id)); this.draw(); }) : ''}`;
      })).join('') + this.btn('+ Créer une pièce', () => { const id = 'my-' + Date.now().toString(36); this.put(['my_rooms'], [...arr(c.my_rooms), { id, name: 'Ma pièce', entities: [] }]); this.open.add('a-' + id); this.draw(); })),
      this.sec('ent', 'Renommer ou protéger un appareil', () => `${this.picking === 'ent' ? this.picker('all', Object.keys(c.entities || {}), (id) => { this.c.entities = { ...this.c.entities, [id]: this.c.entities?.[id] || {} }; this.picking = null; this.open.add('e-' + id); this.draw(); }) : this.btn('+ Choisir un appareil', () => { this.picking = 'ent'; this.q = ''; this.wide = false; this.draw(); })}${Object.keys(c.entities || {}).map((id) => this.sec('e-' + id, esc(this.nm(id)), () => `<p class="s">${esc(id)}</p>` + this.text('Nom affiché', ['entities', id, 'name'], this.h.states[id]?.attributes?.friendly_name || '') + this.check('Demander confirmation avant de couper ou de lancer', c.entities[id].confirm ?? IMPORTANT.test(norm(this.nm(id) + ' ' + id)), (v) => { this.c.entities[id].confirm = v; this.fire(); }) + (/^(switch|input_boolean)/.test(id) ? this.check('C’est une lumière', (c.entities[id].kind || house.items[id]?.kind) === 'lights', (v) => { this.c.entities[id].kind = v ? 'lights' : 'plugs'; this.fire(); }) : '') + this.icons(['entities', id, 'icon'], '') + this.btn('Revenir aux valeurs d’origine', () => { delete this.c.entities[id]; this.fire(); this.draw(); }))).join('')}`),
      this.sec('hide', 'Masquer', () => `<h3>Types d’appareils affichés</h3>${Object.entries(KINDS).map(([k, t]) => this.check(t, !arr(c.hidden_types).includes(k), (v) => this.toggleIn(['hidden_types'], k, !v))).join('')}` + this.list('Entités masquées partout', ['hidden_entities'], 'all', { add: 'Masquer une entité' })),
      this.sec('menu', 'Menu', () => { const m = menuOf(c), order = m.map((x) => x.id); return this.text('Titre du tableau', ['title'], 'Nexus Maison') + m.map((x, i) => `<div class="it"><strong class="g">${esc(x.name)}</strong>${this.arrows(order, i, (l) => this.put(['menu_order'], l), x.name)}</div>${this.sec('m-' + x.id, 'Modifier « ' + esc(x.name) + ' »', () => (['reglages', 'accueil'].includes(x.id) ? '' : this.check('Afficher dans le menu', !x.hidden, (v) => this.put(['menu', x.id, 'hidden'], v ? undefined : true))) + this.text('Nom affiché', ['menu', x.id, 'name'], x.name) + this.icons(['menu', x.id, 'icon'], x.icon))}`).join(''); }),
      this.sec('style', 'Style', () => `<div class="grid">${Object.entries(THEMES).map(([k, t]) => this.btn((k === theme ? '✓ ' : '') + t, () => { this.put(['theme'], k); this.draw(); }, `class="big ${k === theme ? 'on' : ''}" aria-pressed="${k === theme}"`)).join('')}</div>${theme === 'verre' ? this.text('Photo de fond (facultatif)', ['photo'], '/local/ma-maison.jpg') + '<p class="s">Déposez l’image dans le dossier /config/www, puis écrivez son adresse ici.</p>' : ''}${this.check('Animer les flux d’énergie', c.motion !== false, (v) => this.put(['motion'], v ? undefined : false))}`),
    ].join('');
    this.results();
    this.dispatchEvent(new Event('nm-draw'));
  }
}

/* -------------------------------------------------------------- stratégies */
class NexusMaisonDashboard extends HTMLElement {
  static registryDependencies = ['areas', 'floors'];
  static getCreateSuggestions() { return { title: 'Nexus Maison', icon: 'mdi:home-heart' }; }
  static getConfigElement() { return document.createElement('nexus-maison-editor'); }
  static async generate(config, hass) {
    const { type, ...settings } = config, h = readHouse(hass, settings);
    const view = (path, title, sub = true) => ({ path, title, ...(sub ? { subview: true } : {}), strategy: { type: 'custom:' + TYPE, page: path, settings } });
    const menu = menuOf(settings);
    return {
      title: settings.title || 'Nexus Maison',
      views: [
        view('accueil', menu.find((m) => m.id === 'accueil').name, false),
        ...menu.filter((m) => m.id !== 'accueil').map((m) => view(m.id, m.name)),
        ...h.floors.map((f) => view('etage-' + f.id, f.name)), ...h.areas.map((a) => view('piece-' + a.id, a.name)), view('non-classes', 'Non classés'),
      ],
    };
  }
}
class NexusMaisonView extends HTMLElement {
  static registryDependencies = [];
  static async generate(config) { return { type: 'panel', cards: [{ type: 'custom:nexus-maison-card', page: config.page, settings: config.settings }] }; }
}
const define = (n, c) => { if (!customElements.get(n)) customElements.define(n, c); };
define('nexus-maison-card', NexusMaisonCard);
define('nexus-maison-editor', NexusMaisonEditor);
define('ll-strategy-dashboard-' + TYPE, NexusMaisonDashboard);
define('ll-strategy-view-' + TYPE, NexusMaisonView);
window.customStrategies = window.customStrategies || [];
if (!window.customStrategies.some((s) => s.type === TYPE)) window.customStrategies.push({ type: TYPE, strategyType: 'dashboard', name: 'Nexus Maison', description: 'Toute la maison, étage par étage, avec vos propres capteurs.', documentationURL: 'https://github.com/xez7082/nexus-maison' });
console.info(`Nexus Maison ${VERSION}`);
