/** Minúsculas y sin tildes, para buscar. */
export function normalize(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** Link de WhatsApp a un cliente; un número local (099 123 456) se completa con el 598 de Uruguay. */
export function whatsappUrl(phone, message) {
  let digits = phone.replace(/\D/g, "");
  if (phone.trim().startsWith("+") || digits.startsWith("00")) digits = digits.replace(/^00/, "");
  else if (digits.startsWith("0")) digits = `598${digits.slice(1)}`;
  else if (digits.length === 8) digits = `598${digits}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** "/images/MixPower.png" → "MixPower" */
export const baseName = (path) => path.split("/").pop().replace(/\.[^.]+$/, "");
