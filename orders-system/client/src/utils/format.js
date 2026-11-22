export const money = (value) =>
  Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const STATUS_LABELS = {
  PENDING: 'Pendente',
  CONFIRMED: 'Confirmado',
  DELIVERED: 'Entregue',
  CANCELLED: 'Cancelado',
};

export const statusLabel = (status) => STATUS_LABELS[status] || status;

export const formatDate = (value) =>
  new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });