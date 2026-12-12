import crypto from 'crypto';
export function verifySignature(
rawBody: Buffer,
secret: string,
header: string | undefined,
): boolean {
if (!header || !header.startsWith('sha256=')) {
return false;
}
const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
const received = Buffer.from(header);
const wanted = Buffer.from(expected);
// timingSafeEqual needs equal lengths, and compares in constant time
return received.length === wanted.length &&
crypto.timingSafeEqual(received, wanted);
}