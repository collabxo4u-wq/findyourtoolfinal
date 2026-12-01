import { StoreSettings, ToolGroup, ToolProduct } from '../types/store';

export const BACKEND_WHATSAPP_NUMBER = '923413101636';

export function formatPkr(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function buildWhatsAppOrderText(
  product: ToolProduct,
  group: ToolGroup | undefined,
  settings: StoreSettings
): string {
  const lines: string[] = [];

  if (settings.whatsappGreeting.trim()) {
    lines.push(settings.whatsappGreeting.trim());
    lines.push('');
  }

  if (group?.name) {
    lines.push(`*Tool:* ${group.name}`);
  }
  lines.push(`*Title:* ${product.title}`);
  if (product.planLabel && product.planLabel.trim()) {
    lines.push(`*Plan:* ${product.planLabel.trim()}`);
  }
  lines.push(`*Price:* ${formatPkr(product.pricePkr)}`);
  lines.push('');
  lines.push('*Description:*');
  lines.push(product.description.trim());

  if (product.highlights && product.highlights.length > 0) {
    const cleanHighlights = product.highlights.map((h) => h.trim()).filter(Boolean);
    if (cleanHighlights.length > 0) {
      lines.push('');
      lines.push('*Highlights:*');
      for (const item of cleanHighlights) {
        lines.push(`- ${item}`);
      }
    }
  }

  if (product.deliveryNote && product.deliveryNote.trim()) {
    lines.push('');
    lines.push(product.deliveryNote.trim());
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(
  whatsappNumber: string,
  messageText: string
): string {
  const cleanDigits = whatsappNumber.replace(/[^0-9]/g, '');
  const targetNumber =
    cleanDigits.length >= 7 ? cleanDigits : BACKEND_WHATSAPP_NUMBER;
  return `https://wa.me/${targetNumber}?text=${encodeURIComponent(messageText)}`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
