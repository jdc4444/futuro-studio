// vinext cannot pre-render routes other than / while trailingSlash is on (it answers itself with a 308), so the Pages build
// runs without it and this puts NAME.html at NAME/index.html, where GitHub Pages serves /NAME/ from.
import {access,mkdir,rename} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

if(process.env.GITHUB_ACTIONS==='true'){
 const out=fileURLToPath(new URL('../dist/client/',import.meta.url));
 for(const name of ['moving-image','instruments','universe','theworld']){
  await access(`${out}${name}.html`);   // a missing page fails the build
  await mkdir(out+name,{recursive:true});
  await rename(`${out}${name}.html`,`${out}${name}/index.html`);
 }
}
