export function formatRupiah(amount) {
  const num = Number(amount || 0);
  return `Rp ${num.toLocaleString('id-ID')}`;
}

export function formatDateTime(value) {
  if (!value) return '-';
  const normalized = value.includes('T') ? value : value.replace(' ', 'T');
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateShort(value) {
  if (!value) return '-';
  const normalized = value.includes('T') ? value : value.replace(' ', 'T');
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export const ORDER_STATUS_META = {
  'Menunggu Pembayaran': { variant: 'warning', label: 'Menunggu Pembayaran' },
  Diproses: { variant: 'info', label: 'Diproses' },
  Dikirim: { variant: 'primary', label: 'Dikirim' },
  Selesai: { variant: 'success', label: 'Selesai' },
  Dibatalkan: { variant: 'danger', label: 'Dibatalkan' },
};
