import QRCode from 'qrcode';

function sanitizeAscii(text: string, maxLen: number): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9 .,-]/g, '')
    .trim()
    .slice(0, maxLen);
}

function tlv(id: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${id}${len}${value}`;
}

export function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export interface PixPayloadParams {
  pixKey: string;
  merchantName: string;
  merchantCity: string;
  amount: number;
  txid?: string;
}

export function generatePixPayload({
  pixKey,
  merchantName,
  merchantCity,
  amount,
  txid = 'CLIMADIAG',
}: PixPayloadParams): string {
  const cleanKey = pixKey.trim();
  if (!cleanKey) return '';

  const name = sanitizeAscii(merchantName || 'CLIMADIAG PRO', 25) || 'CLIMADIAG PRO';
  const city = sanitizeAscii(merchantCity || 'SAO PAULO', 15) || 'SAO PAULO';
  const cleanTxid =
    txid
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9]/g, '')
      .slice(0, 25) || 'CLIMADIAG';

  const merchantAccountInfo =
    tlv('00', 'br.gov.bcb.pix') + tlv('01', cleanKey);

  const parts = [
    tlv('00', '01'),
    tlv('26', merchantAccountInfo),
    tlv('52', '0000'),
    tlv('53', '986'),
    amount > 0 ? tlv('54', amount.toFixed(2)) : '',
    tlv('58', 'BR'),
    tlv('59', name),
    tlv('60', city),
    tlv('62', tlv('05', cleanTxid)),
  ].join('');

  const payloadWithCrcTag = `${parts}6304`;
  return `${payloadWithCrcTag}${crc16Ccitt(payloadWithCrcTag)}`;
}

export async function generatePixQrDataUrl(payload: string): Promise<string> {
  if (!payload) return '';
  return QRCode.toDataURL(payload, {
    width: 240,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#091426',
      light: '#ffffff',
    },
  });
}
