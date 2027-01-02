import type {Metadata} from 'next';
import {Film} from './film';
import './film.css';

export const dynamic='force-static';
export const metadata:Metadata={
 title:'The Universe by Futuro',
 description:'Explore the Milky Way, the Carina Nebula, Mars, Jupiter and Saturn’s rings. Watch the film while the interactive Universe is in development.',
 alternates:{canonical:'https://futuro.studio/theuniverse/'},
 openGraph:{title:'The Universe by Futuro',images:['https://futuro.studio/instruments/media/milky-way.jpg']},
};

export default function Universe(){
 return <main className="universe-film">
  <Film/>
 </main>;
}
