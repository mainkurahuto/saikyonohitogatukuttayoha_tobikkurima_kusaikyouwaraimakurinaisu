// lessons/ の .md（1ファイル = 1ステップ）から、アプリが読む dtm.js を作る
// 使い方：node tools/build-lessons.js
// GitHub に .md をプッシュすると、.github/workflows/build-lessons.yml が自動でこれを実行する
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const dir = path.join(root, 'lessons');
// 「01-はじめに.md」みたいに、数字で始まる .md だけ。名前の順（数字の順）に並べる
const files = fs.readdirSync(dir).filter((f) => /^\d.*\.md$/.test(f)).sort((a, b) => a.localeCompare(b, 'ja', { numeric: true }));
let out = '// このファイルは tools/build-lessons.js が lessons/ の .md から自動で作ります。直接書き換えないでね\n' +
          '// 説明を変えるときは lessons/ の .md を書き換える（書き方は lessons/README.md）\n';
for (const f of files) {
  const text = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n?/g, '\n');
  out += '\n// ' + f + '\nlesson(' + JSON.stringify(text) + ');\n';
}
fs.writeFileSync(path.join(root, 'dtm.js'), out);
console.log('dtm.js：' + files.length + ' ステップ');
