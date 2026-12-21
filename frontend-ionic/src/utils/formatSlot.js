// Formato compacto para franjas: "fecha hora-hora" (p. ej. "1/12/2026 9:00-10:00").
// Evita repetir la fecha completa de inicio y fin y los segundos.
export function formatSlotRange(slot) {
  if (!slot || !slot.fecha_hora_inicio) return '';
  const start = new Date(slot.fecha_hora_inicio);
  if (Number.isNaN(start.getTime())) return '';
  const date = start.toLocaleDateString('es-ES');
  const time = (d) => `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  const end = slot.fecha_hora_fin ? new Date(slot.fecha_hora_fin) : null;
  if (!end || Number.isNaN(end.getTime())) return `${date} ${time(start)}`;
  return `${date} ${time(start)}-${time(end)}`;
}
