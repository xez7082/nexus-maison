// Maison fictive : 3 étages, 10 pièces, 300 entités. Aucun Home Assistant nécessaire.
window.makeHouse = () => {
  const floors = { rdc: ['Rez-de-chaussée', 0], etage: ['Étage', 1], exterieur: ['Extérieur', null] };
  const rooms = { chambre: ['Chambre', 'etage'], bureau: ['Bureau', 'etage'], sdb: ['Salle de bain', 'etage'], amis: ['Chambre amis', 'etage'], salon: ['Salon', 'rdc'], cuisine: ['Cuisine', 'rdc'], entree: ['Entrée', 'rdc'], buanderie: ['Buanderie', 'rdc'], garage: ['Garage', 'exterieur'], jardin: ['Jardin', 'exterieur'] };
  const h = { states: {}, entities: {}, devices: {}, areas: {}, floors: {}, user: { is_admin: true }, config: { unit_system: { temperature: '°C' } } };
  for (const [k, [name, level]] of Object.entries(floors)) h.floors[k] = { floor_id: k, name, level, icon: null };
  const add = (id, state, attributes = {}, area = null, x = {}) => {
    const dev = x.dev || 'd_' + id; h.devices[dev] = { id: dev, area_id: area };
    h.states[id] = { entity_id: id, state: String(state), attributes }; if (!x.noreg) h.entities[id] = { entity_id: id, device_id: dev, ...x.reg };
  };
  let i = 0;
  for (const [k, [n, f]] of Object.entries(rooms)) {
    i++; h.areas[k] = { area_id: k, name: n, floor_id: f, icon: null };
    add(`light.${k}_plafonnier`, i % 3 ? 'off' : 'on', { friendly_name: `${n} Plafonnier`, supported_color_modes: ['brightness'], brightness: i % 3 ? null : 180 }, k);
    add(`light.${k}_lampe`, i % 4 ? 'off' : 'on', { friendly_name: `${n} Lampe`, supported_color_modes: ['color_temp', 'xy'], brightness: 90 }, k);
    add(`switch.${k}_prise`, 'on', { friendly_name: `${n} Prise` }, k);
    add(`cover.${k}_volet`, 'open', { friendly_name: `${n} Volet`, current_position: 100, supported_features: 15, device_class: k === 'garage' ? 'garage' : 'shutter' }, k);
    add(`climate.${k}`, 'heat', { friendly_name: `${n} Radiateur`, current_temperature: 19.4, temperature: 19.5, target_temp_step: 0.5, min_temp: 7, max_temp: 25, hvac_modes: ['off', 'heat'] }, k);
    add(`sensor.${k}_temperature`, (17 + i / 3).toFixed(1), { friendly_name: `${n} Température`, device_class: 'temperature', unit_of_measurement: '°C' }, k, { dev: 'th_' + k });
    add(`sensor.${k}_humidite`, 40 + i, { friendly_name: `${n} Humidité`, device_class: 'humidity', unit_of_measurement: '%' }, k, { dev: 'th_' + k });
    add(`sensor.${k}_pile`, i * 9, { friendly_name: `${n} Température Batterie`, device_class: 'battery', unit_of_measurement: '%' }, k, { dev: 'th_' + k, reg: { entity_category: 'diagnostic' } });
    add(`binary_sensor.${k}_fenetre`, k === 'cuisine' ? 'on' : 'off', { friendly_name: `${n} Fenêtre`, device_class: 'window' }, k);
    add(`binary_sensor.${k}_mouvement`, 'off', { friendly_name: `${n} Mouvement`, device_class: 'motion' }, k);
    add(`media_player.${k}`, 'paused', { friendly_name: `${n} Enceinte`, volume_level: 0.3, supported_features: 4 }, k);
    add(`sensor.${k}_puissance`, i * 37, { friendly_name: `${n} Puissance`, device_class: 'power', unit_of_measurement: 'W' }, k);
    for (let j = 0; j < 15; j++) add(`sensor.${k}_mesure_${j}`, j * 3, { friendly_name: `${n} Mesure ${j + 1}`, unit_of_measurement: 'lx' }, k);
  }
  h.states['sensor.bureau_mesure_3'].state = 'unavailable';
  add('switch.cuisine_congelateur', 'on', { friendly_name: 'Cuisine Congélateur' }, 'cuisine');
  add('lock.entree', 'locked', { friendly_name: 'Entrée Serrure' }, 'entree');
  add('alarm_control_panel.maison', 'disarmed', { friendly_name: 'Alarme' }, 'entree');
  add('weather.maison', 'cloudy', { friendly_name: 'Météo', temperature: 6, humidity: 81 }, null, { noreg: true });
  add('person.alex', 'home', { friendly_name: 'Alex' }, null, { noreg: true });
  add('person.camille', 'not_home', { friendly_name: 'Camille' }, null, { noreg: true });
  add('sensor.piscine_ph', '7.2', { friendly_name: 'pH de la piscine <b>', unit_of_measurement: 'pH' }, null, { noreg: true });
  add('sensor.toit_production', '2.35', { friendly_name: 'Production du toit', device_class: 'power', unit_of_measurement: 'kW' });
  add('sensor.abri_production', '410', { friendly_name: 'Production abri', device_class: 'power', unit_of_measurement: 'W' });
  add('sensor.reserve', '64', { friendly_name: 'Batterie domestique', device_class: 'battery', unit_of_measurement: '%' });
  add('sensor.cachee', '1', { friendly_name: 'Entité masquée' }, 'salon', { reg: { hidden: true } });
  add('binary_sensor.box', 'on', { friendly_name: 'Box Internet', device_class: 'connectivity' }, null, { noreg: true });
  add('binary_sensor.serveur', 'off', { friendly_name: 'Serveur', device_class: 'connectivity' }, null, { noreg: true });
  for (let q = 1; q < 8; q++) add(`device_tracker.poste_${q}`, q % 3 ? 'home' : 'not_home', { friendly_name: `Poste ${q}`, source_type: 'router', ip: `192.0.2.${q}` }, null, { noreg: true });
  add('sensor.reception', '42.5', { friendly_name: 'Réception', device_class: 'data_rate', unit_of_measurement: 'Mbit/s' }, null, { noreg: true });
  add('sensor.serveur_cpu', '34', { friendly_name: 'Serveur CPU', unit_of_measurement: '%' }, null, { noreg: true }); add('sensor.serveur_disque', '93', { friendly_name: 'Serveur disque', unit_of_measurement: '%' }, null, { noreg: true });
  add('update.pont', 'on', { friendly_name: 'Pont Zigbee', title: 'Pont Zigbee', installed_version: '1.0', latest_version: '1.1' }, null, { noreg: true });
  while (Object.keys(h.states).length < 300) add(`automation.a${Object.keys(h.states).length}`, 'on', { friendly_name: 'Automatisation' });
  h.formatEntityState = (s) => { const u = s.attributes.unit_of_measurement, n = Number(s.state), t = { window: { on: 'Ouvert', off: 'Fermé' }, motion: { on: 'Détecté', off: 'Aucun' } }[s.attributes.device_class]; return t?.[s.state] || { locked: 'Verrouillé', unlocked: 'Déverrouillé', disarmed: 'Désarmée' }[s.state] || (u ? (Number.isFinite(n) ? n.toLocaleString('fr-FR') : s.state) + ' ' + u : s.state); };
  return h;
};
// Imite ce que fait Home Assistant : stratégie -> vues -> carte, services et enregistrement.
window.boot = (settings = {}) => {
  let raw = JSON.parse(sessionStorage.cfg || 'null') || { strategy: { type: 'custom:nexus-maison', ...settings } }, card, views;
  let hass = makeHouse(); window.calls = []; window.others = {};
  const set = (id, state, attrs) => { hass = { ...hass, states: { ...hass.states, [id]: { ...hass.states[id], state: state ?? hass.states[id].state, attributes: { ...hass.states[id].attributes, ...attrs } } } }; card.hass = hass; };
  hass.callService = async (d, s, data, target) => { calls.push([d + '.' + s, data, target.entity_id]); [].concat(target.entity_id).forEach((id) => { if (s === 'turn_on' && d !== 'scene') set(id, 'on', data.brightness_pct ? { brightness: data.brightness_pct * 2.55 } : {}); if (s === 'turn_off') set(id, 'off'); if (s === 'set_temperature') set(id, null, data); }); };
  hass.callWS = async (m) => { if (m.type === 'lovelace/config') return JSON.parse(JSON.stringify(window.others.config || raw)); if (m.type === 'lovelace/config/save') { raw = m.config; sessionStorage.cfg = JSON.stringify(raw); return null; } throw new Error('non configuré'); };
  const mount = async () => {
    const path = location.pathname.split('/')[2] || 'accueil', D = customElements.get('ll-strategy-dashboard-nexus-maison'), V = customElements.get('ll-strategy-view-nexus-maison');
    views = (await D.generate(raw.strategy, hass)).views; const v = views.find((x) => x.path === path) || views[0], c = (await V.generate(v.strategy, hass)).cards[0];
    card?.remove(); card = document.createElement(c.type.slice(7)); card.setConfig(c); card.hass = hass; document.body.append(card); window.card = card; window.views = views;
  };
  window.set = set; window.addEventListener('location-changed', mount); window.addEventListener('popstate', mount); window.addEventListener('hass-more-info', (e) => { window.moreInfo = e.detail.entityId; });
  return mount();
};
