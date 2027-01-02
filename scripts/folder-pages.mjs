// vinext cannot pre-render routes other than / while trailingSlash is on (it answers itself with a 308), so the Pages build
// runs without it and this puts NAME.html at NAME/index.html, where GitHub Pages serves /NAME/ from.
import {access,mkdir,rename} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

if(process.env.GITHUB_ACTIONS==='true'){
 const out=fileURLToPath(new URL('../dist/client/',import.meta.url));
 for(const name of ['moving-image','instruments','universe','theuniverse','theworld']){
  await access(`${out}${name}.html`);   // a missing page fails the build
  await mkdir(out+name,{recursive:true});
  await rename(`${out}${name}.html`,`${out}${name}/index.html`);
 }
}

// Use only public film tiles. Private and unselected archive entries stay out.
// Pages serves a static document per film, with the same hydrated player.
if(process.env.GITHUB_ACTIONS==='true'){
 const {readFile,writeFile}=await import('node:fs/promises');
 const out=fileURLToPath(new URL('../dist/client/moving-image/',import.meta.url));
 const page=await readFile(out+'index.html','utf8');
 const films=[...page.matchAll(/data-project-route="\/([a-z0-9-]+)"[^>]*aria-label="([^"]+)"/g)];
 if(!films.length||films.length!==page.split('data-project-route=').length-1)throw Error('Check public film markup before publishing');
 for(const [,slug,title] of films){
  await mkdir(out+slug,{recursive:true});
  await writeFile(out+slug+'/index.html',page.replace(/<title>[^<]*<\/title>/,()=>'<title>'+title+' · Futuro</title>'));
 }
}
