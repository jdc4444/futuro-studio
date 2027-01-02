import type {Metadata} from 'next';
import {Film} from './film';
import './film.css';

export const dynamic='force-static';
export const metadata:Metadata={
 title:'The Universe — a film by Futuro',
 description:'A five-minute flight from the first ripples of matter to sunset on Earth.',
 alternates:{canonical:'https://futuro.studio/theuniverse/'},
 openGraph:{title:'The Universe by Futuro',images:['https://futuro.studio/instruments/media/the-universe.jpg']},
};

export default function UniverseFilm(){
 return <main className="universe-film">
  <h1 className="sr-only">The Universe by Futuro</h1>
  <Film/>
 </main>;
}
