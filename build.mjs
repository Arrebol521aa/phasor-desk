import {readFileSync,writeFileSync} from 'node:fs';
const read=n=>readFileSync(new URL(n,import.meta.url),'utf8');
const core=read('phasor.mjs').replace(/^export /gm,'');
const ui=read('ui.mjs').replace(/^import .*\n/,'');
writeFileSync(new URL('index.html',import.meta.url),read('template.html').replace('<!--SCRIPT-->',()=>`<script>\n(()=>{\n${core}\n${ui}\n})();\n</script>`));
