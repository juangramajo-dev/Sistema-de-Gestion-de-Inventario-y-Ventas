/**
 * Formatea un número como moneda (USD)
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

/**
 * Formatea una fecha en formato legible
 */
export function formatDate(dateString) {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

/**
 * Formatea una fecha corta
 */
export function formatDateShort(dateString) {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('es-MX', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/**
 * Retorna el color CSS para un estado de pedido
 */
export function getStatusColor(estado) {
  const colors = {
    pendiente: 'var(--status-pending)',
    enviado: 'var(--status-shipped)',
    entregado: 'var(--status-delivered)',
    cancelado: 'var(--status-cancelled)',
  };
  return colors[estado] || 'var(--text-secondary)';
}

/**
 * Retorna el label en español para un estado
 */
export function getStatusLabel(estado) {
  const labels = {
    pendiente: 'Pendiente',
    enviado: 'Enviado',
    entregado: 'Entregado',
    cancelado: 'Cancelado',
  };
  return labels[estado] || estado;
}

/**
 * Genera un ID secuencial
 */
export function generateId(prefix, currentMax) {
  const num = currentMax + 1;
  return `${prefix}${String(num).padStart(3, '0')}`;
}
