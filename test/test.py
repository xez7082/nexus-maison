"""python3 test/test.py : teste dist/nexus-maison.js avec la maison fictive (Playwright)."""
import pathlib, sys
from playwright.sync_api import sync_playwright, Locator
_click = Locator.click
def click(self, **k):
    # comme une personne : tourner la page jusqu'à l'élément avant d'appuyer
    self.evaluate("e=>{let n=e;while(n){if(n.classList?.contains('body')){card.reveal(e);break}n=n.parentNode||n.host}}"); _click(self, **{'timeout': 5000, **k})
Locator.click = click
R = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
HTML = '''<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><style>body{margin:0;--header-height:0px}</style>
<script src=/m.js></script><script src=/i.js></script><script type=module>import "/n.js"; await boot(); window.ready=1</script>'''
bad = 0
def ok(name, cond, info=''):
    global bad; bad += not cond; print(('OK   ' if cond else 'ECHEC'), name, info if not cond else '')
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 720}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    ext = []
    def route(r):
        u = r.request.url
        if not u.startswith('http://ha.test'): ext.append(u); return r.abort()
        if u.endswith('/n.js'): r.fulfill(content_type='text/javascript', body=(R/'dist/nexus-maison.js').read_text())
        elif u.endswith('/i.js'): r.fulfill(content_type='text/javascript', body=(R/'test/icones.js').read_text())
        elif u.endswith('/m.js'): r.fulfill(content_type='text/javascript', body=(R/'test/maison.js').read_text())
        else: r.fulfill(content_type='text/html', body=HTML)
    pg.route('**/*', route)
    def go(path): pg.goto('http://ha.test/ma-maison/' + path); pg.wait_for_function('window.ready'); pg.evaluate('document.fonts.ready')
    def shot(n):
        if OUT: OUT.mkdir(exist_ok=True); pg.wait_for_timeout(150); pg.screenshot(path=str(OUT / (n + '.png')))
    wait = lambda: pg.wait_for_timeout(400)
    calls = lambda: pg.evaluate('calls')
    B = lambda t, **k: pg.get_by_role('button', name=t, **k)
    go('accueil'); shot('accueil')
    ok('300 entités', pg.evaluate('Object.keys(card.hass.states).length') == 300, pg.evaluate('Object.keys(card.hass.states).length'))
    ok('déclarée dans Community dashboards', pg.evaluate("customStrategies.some(s=>s.type=='nexus-maison'&&s.strategyType=='dashboard')"))
    ok('accueil sans défilement en 1280x720', pg.evaluate('document.documentElement.scrollHeight') <= 720, pg.evaluate('document.documentElement.scrollHeight'))
    pages = pg.evaluate('views.map(v=>v.path)'); ok('3 étages, 10 pièces', sum(x.startswith('piece-') for x in pages) == 10 and sum(x.startswith('etage-') for x in pages) == 3)
    AUD = '''()=>{const o={small:[],btn:[],wide:document.documentElement.scrollWidth>innerWidth,ph:0};const w=(r)=>{for(const e of r.querySelectorAll('*')){if(e.shadowRoot)w(e.shadowRoot);const b=e.getBoundingClientRect();if(!b.width)continue;if([...e.childNodes].some(n=>n.nodeType==3&&n.data.trim())&&parseFloat(getComputedStyle(e).fontSize)<15)o.small.push(e.outerHTML.slice(0,80));if(['BUTTON','SELECT','SUMMARY'].includes(e.tagName)&&b.height<47.5)o.btn.push([b.height,e.outerHTML.slice(0,90)]);for(const n of e.childNodes)if(n.nodeType==3&&n.data.trim()&&e.closest('button')){for(const m of n.data.matchAll(/[\\p{L}]{3,12}/gu)){const g=document.createRange();g.setStart(n,m.index);g.setEnd(n,m.index+m[0].length);if(new Set([...g.getClientRects()].map(q=>Math.round(q.top))).size>1)o.btn.push(['mot coupé',m[0]])}}if(e.tagName=='BUTTON'&&e.scrollWidth>e.clientWidth+1)o.btn.push(['déborde',e.outerHTML.slice(0,120)])}};w(document);return o}'''
    SCR = '''()=>{const c=card,R=c.shadowRoot,out=[],seen=new Set();const d=document.documentElement;if(d.scrollHeight>innerHeight+1)out.push('page '+d.scrollHeight+'>'+innerHeight);
const all=(r)=>[...r.querySelectorAll('*')].flatMap(e=>[e,...(e.shadowRoot?all(e.shadowRoot):[])]);
const b=R.querySelector('.body'),box=b.getBoundingClientRect();for(const e of all(R))if(['auto','scroll'].includes(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+1&&e.tagName!='SELECT')out.push('défile '+e.className);
const m=R.querySelector('.menu'),mb=m.getBoundingClientRect();for(const e of m.querySelectorAll('button')){const q=e.getBoundingClientRect();if(q.height&&q.bottom>mb.bottom+1)out.push('menu coupé')}
const els=all(b).filter(e=>['BUTTON','SELECT','INPUT','SUMMARY'].includes(e.tagName)||e.matches('section.p:not(.sec)'));
for(let i=0;i<c.pages;i++){c.turn(i);for(const e of els){const q=e.getBoundingClientRect();if(!q.width){seen.add(e);continue}const x=q.left+q.width/2;if(x<box.left||x>box.right)continue;seen.add(e);if(q.top<box.top-2||q.bottom>box.bottom+2||q.left<box.left-2||q.right>box.right+2)out.push('coupé p'+(i+1)+' '+Math.round(q.bottom-box.bottom)+' '+e.outerHTML.slice(0,70))}}
if(seen.size<els.length)out.push('jamais visible '+(els.length-seen.size));c.turn(0);return out.slice(0,4)}'''
    slow = 0; count = {}
    for size in ((1280, 720), (390, 844), (320, 568), (360, 800), (844, 390), (600, 960), (768, 1024), (800, 1280), (1024, 600), (1280, 800), (1920, 1080), (2560, 1440), (3840, 2160)):
        pg.set_viewport_size({'width': size[0], 'height': size[1]})
        for x in (pages if size[0] in (1280, 390) else ['accueil', 'lumieres', 'climat', 'reseau', 'maintenance', 'etages', 'etage-etage', 'piece-chambre', 'piece-entree', 'energie', 'securite', 'batteries', 'reglages']):
            go(x); a = pg.evaluate(AUD); ok(f'{size[0]}px {x}', not a['small'] and not a['btn'] and not a['wide'], a) if (a['small'] or a['btn'] or a['wide']) else None
            z = pg.evaluate(SCR); ok(f'{size[0]}x{size[1]} {x} sans défilement', not z, z) if z else None
            count.setdefault(size, []).append(pg.evaluate('card.pages'))
            slow = max(slow, pg.evaluate('(()=>{const t=performance.now();card.render();return performance.now()-t})()'))
            if x in ('accueil', 'piece-chambre', 'reglages'): shot(f'{size[0]}x{size[1]}-{x}')
            if x == 'accueil': ok(f'{size[0]}x{size[1]} : accès au menu et à l’accueil', pg.evaluate("[...card.shadowRoot.querySelectorAll('[data-go=accueil]')].some(b=>{const r=b.getBoundingClientRect();return r.width&&r.top>=0&&r.bottom<=innerHeight})"))
    ok('toutes les pages : texte >= 15 px, boutons >= 48 px, rien ne déborde', bad == 0); print('pages :', {f'{k[0]}x{k[1]}': v[:9] for k, v in count.items()}); ok('page construite en moins de 100 ms', slow < 100, slow)
    pg.set_viewport_size({'width': 1280, 'height': 720})
    for x in ('piece-chambre', 'etage-etage', 'etages', 'pieces', 'energie', 'securite', 'batteries', 'non-classes'): go(x); shot(x)
    # téléphone : barre du bas, menu, rotation
    pg.set_viewport_size({'width': 390, 'height': 844}); go('piece-chambre'); B('Page suivante').click(); ok('page suivante', pg.evaluate('card.pg') == 1)
    ok('barre du bas et Retour toujours visibles', pg.locator('.dock').bounding_box()['y'] > 700 and pg.locator('header').bounding_box()['y'] >= 0); shot('tel-bas')
    B('Menu', exact=True).click(); shot('tel-menu'); pg.locator('.sheet').get_by_role('button', name='Sécurité').click(); wait(); ok('menu du téléphone', pg.url.endswith('/securite'))
    pg.set_viewport_size({'width': 844, 'height': 390}); wait(); ok('rotation', pg.evaluate("card.getAttribute('format')") == 'moyen' and pg.locator('.menu').is_visible() and not pg.locator('.dock').is_visible())
    pg.set_viewport_size({'width': 1280, 'height': 720}); wait()
    # nuit, veille, état de la liaison
    go('accueil'); B('Veille').first.click(); ok('écran de veille', pg.locator('.sleep .clock').inner_text() != ''); pg.locator('.sleep').click(); ok('réveil', pg.locator('.sleep').count() == 0)
    B('Nuit').first.click(); go('accueil'); ok('mode nuit mémorisé', pg.locator('nexus-maison-card').get_attribute('nuit') is not None); B('Nuit').first.click()
    pg.evaluate("card.hass={...card.hass,connected:false}"); ok('coupure signalée', 'Hors ligne' in pg.locator('.live').inner_text())
    # commandes
    go('piece-chambre'); t = pg.locator('[data-tog="light.chambre_plafonnier"]'); t.click(); wait()
    ok('allumer une lampe', calls()[0][0] == 'light.turn_on' and 'Allumé' in t.inner_text())
    ok('le focus reste sur le bouton', pg.evaluate("card.shadowRoot.activeElement?.dataset.tog") == 'light.chambre_plafonnier')
    pg.locator('[data-rng=light][data-e="light.chambre_plafonnier"]').fill('40'); wait(); ok('luminosité', calls()[-1][1] == {'brightness_pct': 40}, calls()[-1])
    pg.locator('[data-col=bleu][data-e="light.chambre_lampe"]').click(); ok('couleur', 'rgb_color' in calls()[-1][1])
    for _ in range(3): pg.locator('[data-step="1"][data-e="climate.chambre"]').click()
    pg.wait_for_timeout(1000); s = [c for c in calls() if 'set_temperature' in c[0]]; ok('consigne : 3 appuis, 1 seule commande', len(s) == 1 and s[0][1]['temperature'] == 21, s)
    pg.evaluate("set('light.chambre_lampe','unavailable')"); wait(); ok('indisponible signalé', pg.get_by_text('✕ Indisponible').count() >= 1); shot('indisponible')
    n = len(calls()); pg.evaluate("set('sensor.salon_mesure_1','55')"); wait()
    go('piece-cuisine'); pg.locator('[data-tog="switch.cuisine_congelateur"]').click(); ok('confirmation avant de couper le congélateur', calls() == [] and pg.locator('[role=alertdialog]').count() == 1); shot('confirmation')
    B('Annuler').click(); ok('annuler ne coupe rien', calls() == []); pg.locator('[data-tog="switch.cuisine_congelateur"]').click(); B('Oui, couper').click(); ok('confirmer coupe', calls()[0][0] == 'switch.turn_off')
    go('piece-garage'); pg.locator('[data-cov=open]').click(); ok('confirmation porte de garage', calls() == [] and pg.locator('[role=alertdialog]').count() == 1)
    go('piece-entree'); pg.locator('[data-lock]').click(); ok('confirmation serrure', calls() == [] and pg.locator('[role=alertdialog]').count() == 1)
    go('etage-etage'); on = pg.evaluate("card.lightsOn(card.house.floors.find(f=>f.id=='etage').areas.flatMap(a=>a.ids)).length"); B('Éteindre toutes les lumières').click(); ok('tout éteindre = lumières seules', on > 0 and calls()[0][0] == 'light.turn_off' and len(calls()[0][2]) == on and all(x.startswith('light.') for x in calls()[0][2]))
    B('← Retour').click(); wait(); ok('retour', pg.url.endswith('/etages'))
    go('piece-salon'); ok('entité masquée ignorée', pg.get_by_text('Entité masquée').count() == 0)
    # mes propres capteurs
    go('reglages'); shot('reglages')
    S = lambda t: pg.locator('summary', has_text=t).first
    S('Trouver mes capteurs').click(); S('Mes capteurs sur').click(); wait(); B('+ Ajouter un capteur').first.click(); pg.locator('.q').fill('salon temp'); shot('reglages-recherche'); pg.locator('.q').fill('piscine ph'); pg.locator('[data-pick="sensor.piscine_ph"]').click()
    S = lambda t: pg.locator('summary', has_text=t).first
    S('Mes capteurs sur').click(); S('Mes capteurs d’énergie').click(); B('+ Ajouter un capteur').first.click()
    pg.locator('.q').fill('production'); pg.locator('[data-pick="sensor.toit_production"]').click(); pg.locator('[data-pick="sensor.abri_production"]').click(); B('Terminer').click(); shot('reglages-energie')
    S('Mes capteurs d’énergie').click(); S('Mes pages').click(); B('+ Créer une page').click(); wait(); pg.get_by_label('Nom de la page').fill('Piscine'); pg.get_by_label('Nom de la page').press('Tab')
    B('+ Ajouter un capteur ou un appareil').click(); pg.locator('.q').fill('ph piscine'); pg.locator('[data-pick="sensor.piscine_ph"]').click(); B('Terminer').click(); S('Mes pages').click()
    S('Pièces').click(); wait(); S('Jardin').click(); wait(); B('+ Ajouter un capteur').click(); pg.locator('.q').fill('piscine'); pg.locator('[data-pick="sensor.piscine_ph"]').click(); B('Terminer').click(); S('Pièces').click()
    S('Style').click(); wait(); B('Steampunk').click(); shot('reglages-style')
    with pg.expect_navigation(): B('Enregistrer').click()
    pg.wait_for_function('window.ready')
    cfg = pg.evaluate("JSON.parse(sessionStorage.cfg).strategy"); print(cfg)
    ok('réglages enregistrés', cfg['home']['sensors'] == ['sensor.piscine_ph'] and len(cfg['energy']['solar']) == 2 and cfg['pages'][0]['name'] == 'Piscine' and cfg['areas']['jardin']['add'] == ['sensor.piscine_ph'] and cfg['theme'] == 'steampunk')
    go('accueil'); shot('perso-accueil'); ok('mon capteur sur l’accueil, texte neutralisé', pg.get_by_text('pH de la piscine <b>').count() == 1); ok('accueil personnalisé sans défilement', pg.evaluate('document.documentElement.scrollHeight') <= 720, pg.evaluate('document.documentElement.scrollHeight'))
    B('Piscine', exact=True).click(); wait(); ok('ma page dans le menu', pg.get_by_role('heading', name='Piscine').count() >= 1 and pg.get_by_text('7,2 pH').count() == 1)
    go('energie'); shot('perso-energie'); ok('addition kW + W', pg.get_by_text('2 760 W').count() == 1 or '2\u202f760 W' in pg.evaluate('card.shadowRoot.textContent'))
    go('piece-jardin'); ok('capteur ajouté à une pièce', pg.get_by_text('7,2 pH').count() == 1)
    # rangement automatique, import, tuiles
    pg.evaluate("sessionStorage.clear()"); go('reglages')
    pg.evaluate("(()=>{const h=card._hass,s={...h.states};const a=(i,st,x)=>s[i]={entity_id:i,state:st,attributes:x};a('switch.interrupteur_salon_mur','on',{friendly_name:'Interrupteur salon mur'});a('sensor.atelier_temp','15',{friendly_name:'Température atelier',device_class:'temperature',unit_of_measurement:'°C'});a('sensor.conso_maison_totale','800',{friendly_name:'Consommation maison totale',unit_of_measurement:'W'});card.hass={...h,states:s}})()"); wait()
    B('Trouver et ranger mes capteurs').click(); wait(); B('Enregistrer', exact=True)
    d = pg.evaluate('card.draft'); print(d)
    ok('range dans une pièce existante', 'switch.interrupteur_salon_mur' in d['areas']['salon']['add']); ok('crée la pièce manquante', any(m['name'] == 'Atelier' and 'sensor.atelier_temp' in m['entities'] for m in d['my_rooms'])); ok('trouve l’énergie', d['energy']['house'] == ['sensor.conso_maison_totale'] and 'sensor.toit_production' not in d['energy'].get('grid', []))
    ok('un interrupteur mural compte comme lumière', pg.evaluate("(()=>{card.cfg=card.draft;card.page='piece-salon';card.render();return card.lightsOn(card.house.areas.find(a=>a.id=='salon').ids).includes('switch.interrupteur_salon_mur')})()"))
    go('reglages'); pg.locator('input[type=file]').set_input_files({'name': 'x.json', 'mimeType': 'application/json', 'buffer': b'{"nexus_maison":1,"theme":"nexus","my_rooms":[{"id":"my-x","name":"Cellier","entities":["light.salon_lampe","sensor.absente"]}]}'}); wait()
    ok('import d’un fichier', pg.evaluate("card.draft.my_rooms[0].name") == 'Cellier' and pg.get_by_text('sensor.absente').count() == 1); pg.locator('input[type=file]').set_input_files({'name': 'y.json', 'mimeType': 'application/json', 'buffer': b'{"a":1}'}); wait(); ok('refuse un mauvais fichier', pg.get_by_text('Import impossible').count() == 1)
    # style Verre néon et nouvelles rubriques
    pg.evaluate("sessionStorage.cfg=JSON.stringify({strategy:{type:'custom:nexus-maison',theme:'verre'}})"); go('accueil'); shot('verre-accueil')
    go('reseau'); shot('verre-reseau'); ok('réseau : état écrit', pg.get_by_text('● Connecté').count() >= 5 and pg.get_by_text('○ Déconnecté').count() >= 2)
    go('maintenance'); ok('maintenance : mise à jour', pg.get_by_text('1.0 → 1.1').count() == 1)
    # garde-fous
    go('reglages'); ok('refuse d’écraser un autre tableau', pg.evaluate("(others.config={views:[]},card.save({}).then(()=>'écrit',e=>e.message))") != 'écrit')
    pg.evaluate("card._hass.user.is_admin=false;card.render()"); ok('réglages réservés aux administrateurs', pg.get_by_text('Seul un administrateur').count() == 1)
    pg.evaluate("sessionStorage.cfg=JSON.stringify({strategy:{type:'custom:nexus-maison',theme:'nexus'}})"); go('accueil'); shot('nexus-accueil')
    ok('maison vide', pg.evaluate("(()=>{const h={...card._hass,areas:{},floors:{},devices:{},entities:{},states:{}};card.hass=h;card.render();return card.shadowRoot.textContent.includes('Aucune pièce')})()"))
    ok('aucune adresse extérieure', not ext, ext); ok('aucune erreur JavaScript', not errs, errs[:5]); b.close()
print('Échecs :', bad); sys.exit(bool(bad))
