import {selectedProjects} from './resume-selection';

export type Section='moving-image'|'instruments';

// What a full-screen tile needs. Films open in place (their entry in resume-projects.json); instruments open their own page.
export type Tile={
  route:string;title:string;
  media:{src:string;poster:string;scale?:number|null};
  href?:string;
  veil?:number;    // how far the footage is faded, to white or black, behind the title, 0 to 1
  tone?:'light';   // pale footage: dark type and corner labels
};

const loop=(name:string)=>({src:`/instruments/media/${name}.mp4`,poster:`/instruments/media/${name}.jpg`});

// The software side, in order. Names follow futuro-brand/AGENTS.md: apps are signed "by Futuro".
export const instruments:Tile[]=[
  {route:'/the-world',title:'The World — by Futuro',media:loop('the-world'),href:'https://world.futuro.studio/',tone:'light'},
  {route:'/the-universe',title:'The Universe — by Futuro',media:loop('the-universe'),href:'/universe/',veil:.42},
  {route:'/supermodal',title:'SuperModal',media:loop('supermodal'),href:'/supermodal/',tone:'light',veil:.86},
];

export const tilesOf=(section?:Section):readonly Tile[]=>section==='instruments'?instruments:selectedProjects as readonly Tile[];
