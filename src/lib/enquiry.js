export const STATUS = { new: 'New', quoted: 'Quoted', won: 'Won', closed: 'Closed' };
export const num = (v) => Number(v).toLocaleString('en');
// 0300 1234567 becomes 923001234567, the form WhatsApp links need.
export function waNumber(p) { let d = String(p).replace(/\D/g, '').replace(/^00/, ''); if (d.startsWith('0')) d = '92' + d.slice(1); return d; }
export function message(e) {
  return [
    'Carton quote request (Foldline concept site)', '',
    `Product: ${e.product}`, `Inside size: ${e.length_mm} × ${e.width_mm} × ${e.height_mm} mm`, `Board: ${e.ply} ply`,
    `Quantity: ${num(e.quantity)}`, `Print: ${e.colours ? `${e.colours} colour${e.colours > 1 ? 's' : ''}` : 'plain'}`,
    e.notes && `Notes: ${e.notes}`, '', `Name: ${e.name}`, e.company && `Company: ${e.company}`, `Phone: ${e.phone}`, e.city && `Deliver to: ${e.city}`,
  ].filter((l) => l !== null && l !== undefined && l !== false).join('\n');
}
