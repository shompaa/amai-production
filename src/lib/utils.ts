export function formatPeso(n: number): string {
  return `$${n.toLocaleString('es-CL')}`;
}

export function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}
