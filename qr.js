// QR 코드 SVG 생성 (qrcode-generator, 전역 `qrcode` 사용)
export function qrSvg(text) {
  if (typeof window.qrcode !== 'function') return '<div class="qr-missing">QR 라이브러리를 불러오지 못했습니다</div>';
  const q = window.qrcode(0, 'M');
  q.addData(text);
  q.make();
  return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true, alt: '참석자 페이지 QR 코드' });
}

export const shortUrl = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');
