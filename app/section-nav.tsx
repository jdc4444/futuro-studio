import type {Section} from './instruments';

export function SectionNav({current}:{current?:Section}){
 return <nav className="futuro-sections" aria-label="Sections">
  <a href="/moving-image/" aria-current={current==='moving-image'?'page':undefined}>Moving Image</a>
  <a href="/instruments/" aria-current={current==='instruments'?'page':undefined}>Instruments</a>
 </nav>;
}
