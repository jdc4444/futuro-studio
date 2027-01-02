import type {Metadata} from 'next';
import {SectionNav} from '../section-nav';
import {Loop} from './loop';
import '../pilot/pilot.css';
import './universe.css';

export const dynamic='force-static';
export const metadata:Metadata={
 title:'The Universe by Futuro',
 description:'One space and one clock, from the first moment to the ground under you.',
 openGraph:{title:'The Universe by Futuro',images:['https://futuro.studio/instruments/media/the-universe.jpg']},
};

const film='/theuniverse/';

// Each view is the instrument itself, recorded. The words are its own captions, shortened.
const views=[
 {name:'matter',title:'All the matter around us.',text:'200 million light-years across. Our own neighborhood, grown by gravity from ripples in the first light.'},
 {name:'milky-way',title:'Into the Milky Way.',text:'The nearest stars, each where it was measured, and the real dust between them.'},
 {name:'saturn',title:'Past Saturn.',text:'Every planet is where it was on the last night of 2026. The rings are laid out as Voyager measured them.'},
];

export default function Universe(){
 return <main className="universe">
  <SectionNav current="instruments"/>
  <section className="universe-view universe-opening">
   <Loop name="the-universe" eager/>
   <div className="universe-intro">
    <h1><span>The Universe</span><span>by Futuro</span></h1>
    <a href={film}>Watch the film · 5:19</a>
   </div>
  </section>
  <p className="universe-lead">One space and one clock, from the first moment to the ground under you. You choose where to stand and when.</p>
  {views.map(view=><section key={view.name}>
   <div className="universe-view"><Loop name={view.name}/></div>
   <div className="universe-words"><h2>{view.title}</h2><p>{view.text}</p></div>
  </section>)}
  <footer className="universe-end">
   <p>In the making.</p>
   <p className="universe-credits">Drawn from Gaia, Hipparcos and the HYG catalogue, the 2MASS Redshift Survey, the dust map of Edenhofer and others 2023 (CC BY 4.0), and NASA/JPL data from Voyager and Cassini. Matter between the galaxies is a simulation fitted to them, drawn thicker than it is.</p>
   <a href="/">Futuro LLC © Brooklyn, NY</a>
  </footer>
 </main>;
}
