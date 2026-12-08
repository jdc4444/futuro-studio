// Utterances end at punctuation so the highlight follows at least the phrase
// even on engines that omit word boundaries. Only Chinese source text is queued.
export function createMandarin(){
  const engine=window.speechSynthesis;
  let current=null;
  function stop(){
    if(!current)return;
    current=null;
    engine.cancel();
  }
  function speak(tokens,start,onWord,onEnd,onError){
    stop();
    if(!engine||!window.SpeechSynthesisUtterance){onError();return}
    const voices=engine.getVoices();
    const voice=voices.find(v=>/^zh[-_]CN$/i.test(v.lang))||
      voices.find(v=>/^(cmn\b|zh(?:$|[-_](?:Hans|Hant|TW|SG|CN)\b))/i.test(v.lang));
    function phrase(first){
      let next=first,chars='',ends=[];
      do{
        const {word,tail}=tokens[next++];
        chars+=word+tail;ends.push(chars.length);
        if(/[，。；：！？、]/u.test(tail))break;
      }while(next<tokens.length&&chars.length<80);
      const u=new SpeechSynthesisUtterance(chars);
      u.lang=voice?.lang||'zh-CN';if(voice)u.voice=voice;
      u.rate=.88;current=u;
      u.onstart=()=>{if(current===u)onWord(first)};
      u.onboundary=e=>{
        if(current!==u)return;
        const i=ends.findIndex(end=>e.charIndex<end);
        if(i>=0)onWord(first+i);
      };
      u.onend=()=>{
        if(current!==u)return;
        current=null;
        if(next<tokens.length)phrase(next);else onEnd();
      };
      u.onerror=()=>{if(current===u){current=null;onError()}};
      engine.speak(u);
    }
    phrase(start);
  }
  engine?.getVoices();
  return {speak,stop};
}
