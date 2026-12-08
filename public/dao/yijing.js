import {drawCarryEdges} from './counters.js';
import {hexagrams} from './changes.js';
import {hexagramShells} from './spheres.js';

const wings=['Great Treatise I','Great Treatise II','Discussion of the trigrams','Sequence','Miscellaneous hexagrams'];
// Editorial reading aids. Chinese punctuation and all source characters are preserved.
const glosses={
  元亨:'great success',元吉:'great good fortune',吉:'favorable outcome',凶:'adverse outcome',悔亡:'regret passes',无咎:'no blame',無咎:'no blame',吝:'distress',悔:'regret',
  潛龍:'hidden dragon',飛龍:'flying dragon',見龍:'appearing dragon',亢龍:'dragon at its limit',群龍:'many dragons',君子:'the exemplary person',大人:'the great person',
  十朋之龜:'a tortoise worth ten peng',利涉大川:'favorable to cross the great river',利見大人:'favorable to see the great person',利貞:'favorable to persevere',
  勿用:'do not act',有攸往:'have somewhere to go',无攸利:'nothing advantageous',有孚:'there is sincerity',終日:'all day',不利:'unfavorable',
  天:'heaven',地:'earth',田:'field',淵:'depths',龍:'dragon',馬:'horse',霜:'frost',冰:'ice',往:'go',來:'come',進:'advance',退:'withdraw',復:'return',動:'move',靜:'rest',
  陰:'yin',陽:'yang',剛:'firm',柔:'yielding',貞:'constancy',利:'favorable',亨:'success',元:'origin / great',和:'harmony'
};
const outcomes=new Set(['元吉','吉','凶','悔亡','无咎','無咎','吝','悔']);
const actions=new Set(['勿用','有攸往','往','來','進','退','復','動','利涉大川','利見大人']);
const terms=Object.keys(glosses).sort((a,b)=>b.length-a.length);
const lineHeaders=/^(初[九六]|[九六][二三四五]|上[九六]|用[九六])(?=[：，、])/u;
const $$=id=>document.getElementById(id);
function tokenize(text,formal,trackFigures){
  const tokens=[];
  const header=formal&&text.match(lineHeaders)?.[0];
  let figure=null;
  for(let i=0;i<text.length;){
    const ch=String.fromCodePoint(text.codePointAt(i));
    if(!/\p{Script=Han}/u.test(ch)&&tokens.length){tokens.at(-1).tail+=ch;i+=ch.length;continue}
    const head=header&&i<header.length;
    // Only an explicitly quoted title can select a figure in a general treatise.
    const named=trackFigures && text[i-1]==='《' && hexagrams.find(h=>text.startsWith(h.name+'》',i));
    if(named)figure=named;
    const word=named?named.name:head?ch:(terms.find(t=>text.startsWith(t,i))||ch);
    tokens.push({word,tail:'',head,figure});i+=word.length;
  }
  return tokens;
}

export function createBook(chapters,seek,pause){
  const sections=[],offsets=[],names=[];
  for(const [index,chapter] of chapters.entries()){
    offsets.push(sections.length);
    names.push(index<64?(index+1)+' · '+chapter.title+' · '+hexagrams[index].gloss:chapter.title+' · '+wings[index-64]);
    for(const [part,row] of chapter.rows.entries())sections.push({...row,index,part});
  }
  const chapterSelect=$$('book-chapter'),passageSelect=$$('book-passage'),text=$$('book-zh');
  chapterSelect.replaceChildren(...names.map((name,i)=>new Option(name,i)));
  let shown=-1,active=-1,changed=false,cachedSection=null,cachedTokens=[];
  function tokens(row){
    if(row!==cachedSection){cachedSection=row;cachedTokens=tokenize(row.zh,row.role==='Line'||row.role==='All lines',row.index>=64)}
    return cachedTokens;
  }
  function partName(row){
    if(row.role==='Line')return 'Line '+row.line;
    if(row.role==='Line image')return row.line===7?'Image · all lines':'Image · line '+row.line;
    if(row.role==='Wenyan'||row.role==='Treatise')return row.role+' · '+(1+row.part-chapters[row.index].rows.findIndex(r=>r.role===row.role));
    return row.role;
  }
  let carryView=false;
  function address(p){
    carryView=p.get('view')==='carry';
    const index=Math.max(0,Math.min(chapters.length-1,(Number(p.get('hex'))||1)-1));
    if(!Number.isInteger(index))return 0;
    const rows=chapters[index].rows;
    const line=Number(p.get('line'));
    const part=line?rows.findIndex(r=>r.line===line&&(r.role==='Line'||r.role==='All lines')):Number(p.get('part')||1)-1;
    return offsets[index]+(Number.isInteger(part)&&part>=0&&part<rows.length?part:0);
  }
  function setPassage(n){
    changed=false;
    seek(n,0);
  }
  chapterSelect.onchange=()=>setPassage(offsets[Number(chapterSelect.value)]);
  passageSelect.onchange=()=>setPassage(offsets[Number(chapterSelect.value)]+Number(passageSelect.value));
  text.onclick=e=>{const button=e.target.closest('[data-token]');if(button)seek(shown,(Number(button.dataset.token)+.001)/tokens(sections[shown]).length)};
  $$('book-flip').onclick=()=>{pause();changed=!changed;seek(shown,(active+.001)/tokens(sections[shown]).length)};
  function mask(row){return row.line===7?63:row.line?1<<(row.line-1):0}
  function word(n){
    const row=sections[n],f=hexagrams[row.index]||(n===shown&&tokens(row)[active]?.figure);
    if(!f)return '';
    return ((parseInt(f.word,2)^((changed&&n===shown)?mask(row):0))).toString(2).padStart(6,'0');
  }
  function note(row,token){
    const {word,head}=token;
    if(head){
      if(word==='九'||word==='六')return word==='九'?'●  Nine names a solid line.':'○  Six names a broken line.';
      if(word==='用')return 'Use · all six places are addressed.';
      return 'Position '+row.line+' of six, counted from the bottom.';
    }
    const gloss=glosses[word];
    if(gloss)return (outcomes.has(word)?'Outcome · ':actions.has(word)?'Action in the text · ':'')+gloss;
    if(token.figure)return token.figure.name+' · '+token.figure.gloss;
    return row.index>=64?'Commentary':row.line===7?'All six places':row.line?'Line '+row.line+' · '+(hexagrams[row.index].word[6-row.line]==='1'?'● solid':'○ broken'):'Whole figure';
  }
  function render(n,phase){
    const row=sections[n],pieces=tokens(row);
    if(n!==shown){
      const chapter=chapters[row.index],url=new URL(location.href);
      if(url.searchParams.get('reading')==='yijing'&&address(url.searchParams)!==n){
        url.searchParams.set('hex',row.index+1);url.searchParams.set('part',row.part+1);url.searchParams.delete('line');
        history.replaceState(null,'',url);
      }
      if(shown<0||sections[shown].index!==row.index){
        chapterSelect.value=String(row.index);
        passageSelect.replaceChildren(...chapter.rows.map((r,i)=>new Option(partName({...r,index:row.index,part:i}),i)));
      }
      passageSelect.value=String(row.part);
      $$('book-source').href='https://ctext.org/book-of-changes/'+chapter.slug+'#n'+row.anchor;
      $$('book-en').textContent=row.en;
      text.replaceChildren(...pieces.map(({word,tail},i)=>{
        const b=document.createElement('button');b.type='button';b.dataset.token=String(i);b.textContent=word+tail;return b;
      }));
      $$('book-prose').scrollTop=0;
      $$('book-flip').hidden=!mask(row);
      shown=n;active=-1;changed=false;
    }
    const idx=Math.min(pieces.length-1,Math.floor(phase*pieces.length));
    if(idx!==active){
      text.children[active]?.removeAttribute('aria-current');const el=text.children[idx];el.setAttribute('aria-current','true');
      if(idx>0 && el.offsetTop>text.parentElement.scrollTop+text.parentElement.clientHeight-el.offsetHeight)text.parentElement.scrollTop=el.offsetTop-el.offsetHeight;
      active=idx;
      const lookup=$$('book-lookup');lookup.textContent=pieces[idx].word+' ↗';
      lookup.href='https://ctext.org/dictionary.pl?if=en&char='+encodeURIComponent(pieces[idx].word);
    }
    const w=word(n),dest=changed?hexagrams.find(h=>h.word===w):null;
    $$('book-note').textContent=changed?'Changed figure · '+dest.number+' '+dest.name:note(row,pieces[idx]);
    $$('book-flip').textContent=changed?'↶': '⇄';
    $$('book-flip').setAttribute('aria-label',changed?'Restore source figure':'Change '+(row.line===7?'all lines':'line '+row.line));
    return w;
  }
  const study={
    id:'nested-spheres-carry',title:'周易 · I Ching',period:sections.length,previewTurn:0,startPaused:true,
    source:'Chinese Text Project · The I Ching',sourceUrl:'https://ctext.org/book-of-changes',
    details:'Received figure order. Chinese with the English rendering of James Legge. The six axes read bottom line first; a ring identifies the line being read. Select a Chinese word to pause there. ⇄ previews a line change. In the general treatises an explicitly quoted hexagram title can call up its figure. Word groupings, short glosses and rings are editorial.',
    turnDuration:n=>Math.max(2200,tokens(sections[n]).length*540),
    wordAt:word,bitsAt:n=>Array.from(word(n),Number),
    draw(a){
      const row=sections[a.turn],bits=word(a.turn);if(!bits)return;
      const value=parseInt(bits,2);
      if(carryView){
        const from=changed?value^mask(row):value;
        drawCarryEdges(a,from,value);
        const fmt=v=>v.toString(2).padStart(6,'0').match(/../g).join(' ');
        a.caption(changed?fmt(from)+' → '+fmt(value):fmt(value)+(mask(row)?' · ⇄ to flip':''));
        return;
      }
      const entering=row.part===0&&row.index>0&&row.index<64&&a.turnPhase<.3;
      const delta=entering?value^parseInt(hexagrams[row.index-1].word,2):0;
      hexagramShells(a,value,delta,row.role==='Judgment'?63:mask(row));
    }
  };
  return {study,address,render,tokensAt:n=>tokens(sections[n])};
}
