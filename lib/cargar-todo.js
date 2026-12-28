// Supabase entrega máximo 1,000 filas por consulta y no avisa que recortó.
// Se avanza por id (no por offset) para no saltar ni repetir filas si entra un
// mensaje o un lead entre bloques. `crearConsulta` devuelve una consulta nueva
// con sus filtros, sin order/limit; el orden final lo aplica quien llama.
export const FILAS_POR_BLOQUE = 1000;

export async function cargarTodo(crearConsulta) {
  const filas = [];
  while (true) {
    let consulta = crearConsulta();
    if (filas.length) consulta = consulta.gt("id", filas[filas.length - 1].id);
    const { data, error } = await consulta.order("id", { ascending: true }).limit(FILAS_POR_BLOQUE);
    // Nunca devolver una lista parcial: un chat faltante se vería "Sin iniciar".
    if (error) return { data: null, error };
    filas.push(...(data || []));
    if (!data || data.length < FILAS_POR_BLOQUE) return { data: filas, error: null };
  }
}

export function masRecientesPrimero(filas, campo) {
  return [...filas].sort((a, b) => new Date(b[campo] || 0) - new Date(a[campo] || 0));
}
