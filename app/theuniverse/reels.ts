// Each chapter has 128 frames of flight and a 52-frame Light Turn at 24 fps.
// Change the destination at the middle of the fold, including the last fold home.
export const reels=[
 {file:'stars',start:0,count:2},
 {file:'worlds',start:2,count:3}
];
export type Reel=typeof reels[number];
export const chapter=180/24;
export const clearShot=128/24;
export const reelFor=(scene:number)=>reels.find(r=>scene>=r.start&&scene<r.start+r.count)!;
export const sceneAt=(reel:Reel,time:number)=>
 reel.start+Math.floor((time+26/24)/chapter)%reel.count;
export const shotStart=(scene:number)=>(scene-reelFor(scene).start)*chapter;
