export function createOrderId() {
  const date = new Date().toISOString().slice(0,10).replaceAll('-','');
  const random = Math.random().toString(36).slice(2,6).toUpperCase();
  return `PE-${date}-${random}`;
}
