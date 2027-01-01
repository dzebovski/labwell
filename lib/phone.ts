/** The number without spaces and brackets: "+38 (067) 405-71-25" → "+380674057125". */
export function phoneDigits(phone: string): string {
  return phone.replace(/[^\d+]/g, "");
}

export function telHref(phone: string): string {
  return `tel:${phoneDigits(phone)}`;
}
