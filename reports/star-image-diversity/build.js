// Build report.pdf from report.html. Captures in ./captures/*.png are inserted into the case grid.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const dir = __dirname;
  const caps = fs.existsSync(path.join(dir, 'captures/captions.json'))
    ? JSON.parse(fs.readFileSync(path.join(dir, 'captures/captions.json'), 'utf8')) : [];
  let html = fs.readFileSync(path.join(dir, 'report.html'), 'utf8');
  const grid = caps.length
    ? caps.map(c => `<figure><img src="captures/${c.file}"><figcaption><b>${c.type}</b> · ${c.topic}<br><span>${c.note || ''}</span></figcaption></figure>`).join('\n')
    : `<div class="placeholder">작업함 썸네일 캡처가 여기에 들어갑니다 (사이트 로그인 후 추가 예정)</div>`;
  html = html.replace('<!--CASES-->', grid);
  fs.writeFileSync(path.join(dir, '.render.html'), html);
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + path.join(dir, '.render.html'), { waitUntil: 'networkidle' });
  await p.pdf({ path: path.join(dir, 'report.pdf'), format: 'A4', printBackground: true,
    margin: { top: '16mm', bottom: '16mm', left: '15mm', right: '15mm' } });
  await b.close();
  fs.unlinkSync(path.join(dir, '.render.html'));
  console.log('ok');
})();
