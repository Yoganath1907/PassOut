const crypto = require('crypto');
const QRCode = require('qrcode');
require('dotenv').config();


function generateHash(request) {
  const privateKey = process.env.PRIVATE_KEY || '';

  const dataToHash = {
    email: request.email,
    date: new Date(request.date).toISOString().split('T')[0],
    reason: request.reason
  };

  const rawInput = JSON.stringify(dataToHash) + privateKey;
  return crypto.createHash('sha256').update(rawInput).digest('hex');
}

async function generateQrCode(request) {
  const hash = generateHash(request);
  const qrDataUrl = await QRCode.toDataURL(hash);
  return { hash, qrDataUrl };
}

module.exports = { generateHash, generateQrCode };
