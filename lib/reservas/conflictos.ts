import { ventanaIcal, type TipoEventoAirbnb } from './ical'

export type TipoConflicto = 'doble_reserva_riesgo' | 'traslape_excel' | 'solo_airbnb'
export type Conflicto = { loft_id: string; tipo: TipoConflicto; fecha_inicio: string; fecha_fin: string; detalle: string }
export type ReservaComparada = {
  loft_id: string; origen: string; fecha_checkin: string; fecha_checkout: string; tipo_airbnb?: TipoEventoAirbnb | null
}
export const ACCION_CONFLICTO: Record<TipoConflicto, string> = {
  doble_reserva_riesgo: 'Bloquear en Airbnb',
  traslape_excel: 'Revisar Excel: dos reservas encimadas',
  solo_airbnb: 'Consultar el tipo de evento en el calendario de Airbnb.',
}

export function nochesDelAviso(inicio: string, fin: string) {
  const noches = (Date.parse(fin) - Date.parse(inicio)) / 86_400_000
  return noches === 1 ? '1 noche' : `${noches} noches`
}

function detalleSoloAirbnb(aviso: Conflicto, evento: ReservaComparada, excel: ReservaComparada[], airbnb: ReservaComparada[], limite: string) {
  const { fecha_inicio: inicio, fecha_fin: fin } = aviso
  const sale = excel.find(r => r.fecha_checkout === inicio)
  const entra = excel.find(r => r.fecha_checkin === fin)
  const juntoAExcel = [
    sale && `Una reserva del Excel termina el ${inicio}.`,
    entra && `Una reserva del Excel empieza el ${fin}.`,
  ].filter(Boolean).join(' ')

  if (evento.tipo_airbnb === 'reservada') {
    if (sale && evento.fecha_checkin < inicio && evento.fecha_checkout < limite) {
      return `Reserva de Airbnb. La reserva del Excel termina el ${inicio} y la de Airbnb el ${evento.fecha_checkout}. Revisar la fecha de salida.`
    }
    return ['Reserva de Airbnb.', juntoAExcel, 'Verificar si faltan esas noches en el Excel.'].filter(Boolean).join(' ')
  }

  if (evento.tipo_airbnb === 'bloqueo') {
    const juntoAReserva = (sale && evento.fecha_checkin === inicio) || (entra && evento.fecha_checkout === fin)
      || airbnb.some(r => r.tipo_airbnb === 'reservada' && (r.fecha_checkout === evento.fecha_checkin || r.fecha_checkin === evento.fecha_checkout))
    const accion = juntoAReserva ? 'Posible preparación. Confirmar el motivo en Airbnb.' : 'Consultar el motivo en Airbnb.'
    return ['Bloqueo de Airbnb.', juntoAExcel, accion].filter(Boolean).join(' ')
  }

  return ['Evento de Airbnb con tipo pendiente.', juntoAExcel, ACCION_CONFLICTO.solo_airbnb].filter(Boolean).join(' ')
}

const PRIORIDAD_AIRBNB = { reservada: 0, bloqueo: 1, desconocido: 2 }

// Solo evaluar lofts cuyo feed se guardó correctamente EN ESTE sync.
export function detectarConflictos(reservas: ReservaComparada[], loftsOk: string[], now = new Date()): Conflicto[] {
  const { hoy, limite } = ventanaIcal(now)
  const result: Conflicto[] = []
  for (const loft_id of new Set(loftsOk)) {
    const rows = reservas.filter(r => r.loft_id === loft_id && r.fecha_checkin <= limite && r.fecha_checkout >= hoy)
    const excel = rows.filter(r => r.origen === 'excel')
    const airbnb = rows.filter(r => r.origen === 'airbnb_ical').sort((a, b) =>
      PRIORIDAD_AIRBNB[a.tipo_airbnb ?? 'desconocido'] - PRIORIDAD_AIRBNB[b.tipo_airbnb ?? 'desconocido']
      || a.fecha_checkin.localeCompare(b.fecha_checkin) || b.fecha_checkout.localeCompare(a.fecha_checkout))
    const edges = Array.from(new Set([hoy, limite, ...rows.flatMap(r => [r.fecha_checkin < hoy ? hoy : r.fecha_checkin, r.fecha_checkout > limite ? limite : r.fecha_checkout])])).sort()
    const anteriores = new Map<TipoConflicto, Conflicto>()
    const soloAirbnb = new Map<Conflicto, ReservaComparada>()

    for (let i = 0; i < edges.length - 1; i++) {
      const start = edges[i], end = edges[i + 1]
      const ocupa = (r: ReservaComparada) => r.fecha_checkin <= start && r.fecha_checkout > start
      const ocupadasExcel = excel.filter(ocupa).length
      const evento = airbnb.find(ocupa)
      const tipos: TipoConflicto[] = []
      if (ocupadasExcel > 0 && !evento) tipos.push('doble_reserva_riesgo')
      if (ocupadasExcel > 1) tipos.push('traslape_excel')
      if (evento && ocupadasExcel === 0) tipos.push('solo_airbnb')

      for (const tipo of tipos) {
        const anterior = anteriores.get(tipo)
        if (anterior?.fecha_fin === start && (tipo !== 'solo_airbnb' || soloAirbnb.get(anterior) === evento)) {
          anterior.fecha_fin = end
          continue
        }
        const conflicto = { loft_id, tipo, fecha_inicio: start, fecha_fin: end, detalle: ACCION_CONFLICTO[tipo] }
        anteriores.set(tipo, conflicto)
        if (tipo === 'solo_airbnb' && evento) soloAirbnb.set(conflicto, evento)
        result.push(conflicto)
      }
    }
    for (const [aviso, evento] of soloAirbnb) aviso.detalle = detalleSoloAirbnb(aviso, evento, excel, airbnb, limite)
  }
  return result.sort((a, b) => Number(a.tipo === 'solo_airbnb') - Number(b.tipo === 'solo_airbnb') || a.loft_id.localeCompare(b.loft_id) || a.fecha_inicio.localeCompare(b.fecha_inicio))
}

export type EstadoFuente = { fuente_key: string; origen: string; loft_id: string | null; ultimo_exito_at: string | null; ultimo_intento_ok?: boolean; ultimo_intento_at?: string | null }
export function fuenteVieja(exito: string | null | undefined, now = new Date()) {
  const time = exito ? Date.parse(exito) : NaN
  return !Number.isFinite(time) || now.getTime() - time > 2 * 60 * 60 * 1000
}
export function resumenFrescura(estados: EstadoFuente[], loftIds: string[], now = new Date()) {
  const excel = estados.find(s => s.fuente_key === 'excel')
  const feeds = loftIds.map(id => estados.find(s => s.origen === 'airbnb_ical' && s.loft_id === id))
  return { vieja: fuenteVieja(excel?.ultimo_exito_at, now) || feeds.some(s => fuenteVieja(s?.ultimo_exito_at, now)), excel, feeds }
}
