"""Anaxágoras Buen Fin 10%: 3 anuncios EN PAUSA en el conjunto "12.11.2026 Buen fin" (52531581357929), copiando la
configuración del anuncio de Daniela (creative 1528771575748164). Uso: python3 crmanax/ads_buenfin/crear_bf10.py (OK Harold 13-nov)."""
import json, base64, urllib.request, urllib.parse, sys
T = [l.split('=',1)[1].strip() for l in open('crmanax/tokenMeta.txt') if l.strip().startswith('TOKEN=')][0]
V = 'https://graph.facebook.com/v23.0/'; ACT = 'act_879893154950899'; ADSET = '52531581357929'; SRC = '1528771575748164'
def call(method, path, **p):
    p['access_token'] = T
    data = urllib.parse.urlencode({k: (json.dumps(v, ensure_ascii=False) if isinstance(v, (dict, list)) else v) for k, v in p.items()}).encode()
    try:
        r = urllib.request.urlopen(V + path + '?' + data.decode()) if method == 'GET' else urllib.request.urlopen(urllib.request.Request(V + path, data=data, method='POST'))
        return json.load(r)
    except urllib.error.HTTPError as e:
        print('ERROR', path, e.read().decode()[:900]); sys.exit(1)
src = call('GET', SRC, fields='object_story_spec')['object_story_spec']
BODIES = [
"🏙️✨ ¡Este Buen Fin reserva y ahorra 10%!\n\nReserva hoy tu estancia en Anaxágoras 41 para febrero, marzo, agosto o septiembre y obtén 10% de descuento. 🗓️💙\n\n🏡 Un espacio cómodo, práctico y acogedor para sentirte como en casa en CDMX.\n\n📍 Col. Narvarte, Ciudad de México.\n📲 Escríbenos por WhatsApp, consulta disponibilidad y aparta tus fechas.\n\n✨ Reserva hoy, hospédate después y paga 10% menos.\n\n#BuenFin2026 #Anaxagoras41 #HospedajeCDMX #Narvarte #ViajaACDMX",
"🛍️🏡 ¡El mejor descuento de este Buen Fin es para tu próximo viaje!\n\n¿Vienes a CDMX en febrero, marzo, agosto o septiembre? Reserva ahora y obtén 10% de descuento en tu estancia. ✨\n\nYa sea por trabajo, descanso o una escapada, en Anaxágoras 41 tenemos un espacio listo para recibirte. 🛏️\n\n📍 Ubicados en la colonia Narvarte, CDMX.\n📲 Envíanos un WhatsApp y cotiza tu estancia con descuento.\n\n#BuenFin2026 #Anaxagoras41 #HospedajeCDMX #Narvarte",
"🧳💙 Planea hoy, viaja después y ahorra 10%.\n\nEste Buen Fin, reserva tu estancia en Anaxágoras 41 para febrero, marzo, agosto o septiembre y obtén 10% de descuento. 🗓️\n\n🛏️ Descansa a tu ritmo.\n🍳 Cocina equipada y WiFi.\n📍 Colonia Narvarte, CDMX.\n\n📲 Escríbenos por WhatsApp y aparta tus fechas antes de que se llenen.\n\n#BuenFin2026 #Anaxagoras41 #HospedajeCDMX #ViajaACDMX",
]
TITLES = ["10% de descuento este Buen Fin", "Reserva hoy, hospédate después", "Aparta tu loft con 10% menos"]
res = []
for n in (1, 2, 3):
    img = call('POST', f'{ACT}/adimages', bytes=base64.b64encode(open(f'crmanax/ads_buenfin/bf10_imagen{n}.jpg', 'rb').read()).decode())
    h = list(img['images'].values())[0]['hash']
    oss = json.loads(json.dumps(src)); oss['link_data']['image_hash'] = h
    cr = call('POST', f'{ACT}/adcreatives', name=f'(13.11.26) Buen Fin 10% - imagen {n}', object_story_spec=oss,
              asset_feed_spec={'optimization_type': 'DEGREES_OF_FREEDOM', 'bodies': [{'text': b} for b in BODIES], 'titles': [{'text': t} for t in TITLES]})
    ad = call('POST', f'{ACT}/ads', name=f'(13.11.26) Buen Fin 10% - imagen {n}', adset_id=ADSET, creative={'creative_id': cr['id']}, status='PAUSED')
    res.append({'n': n, 'image_hash': h, 'creative': cr['id'], 'ad': ad['id']}); print(res[-1])
json.dump(res, open('crmanax/ads_buenfin/creados_13nov.json', 'w'), indent=1)
