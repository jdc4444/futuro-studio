import type {Metadata} from 'next';
import {SectionNav} from '../section-nav';
import {Loop} from '../universe/loop';
import '../pilot/pilot.css';
import './world.css';

export const dynamic='force-static';
const app='https://world.futuro.studio/';
export const metadata:Metadata={
 title:'The World by Futuro',
 description:'Explore events and weather together on a globe. Pick a place or follow a date around the world.',
 alternates:{canonical:'https://futuro.studio/theworld/'},
 openGraph:{title:'The World by Futuro',images:['https://futuro.studio/instruments/media/the-world.jpg']},
};

export default function World(){
 return <main className="world-study">
  <SectionNav current="instruments"/>
  <header>
   <Loop name="the-world" eager/>
   <h1>The World <span>by Futuro</span></h1>
   <a href={app}>Open The World ↗</a>
  </header>
  <section>
   <h2>Where would you go if you could start with the weather?</h2>
   <div>
    <p>Most trips start with a destination. The World lets you start with a day. Turn the globe to see where events are happening, then switch to weather to see what it might feel like to be there.</p>
    <p>The globe stays in place as you change views. You can follow a patch of good weather across borders, look for an event nearby, or search for a city and see what’s coming up.</p>
    <a href={app}>Explore the globe ↗</a>
   </div>
  </section>
  <footer><a href="/">Futuro LLC © Brooklyn, NY</a><a href="/instruments/">All instruments</a></footer>
 </main>;
}
