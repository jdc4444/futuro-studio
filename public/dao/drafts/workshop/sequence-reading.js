// Short interpretive captions in received order. These paraphrase the judgments,
// selected lines and Xugua rather than purporting to translate an entire oracle.
export const readings = [
  'The dragon is still hidden. Strength can wait.',
  'Frost underfoot is the first sign of ice.',
  'Thunder stirs beneath water. Growth begins in difficulty.',
  'A learner asks. The oracle answers the first inquiry.',
  'Waiting moves from the outskirts to the sand and the mud.',
  'What people depend on can become an object of dispute.',
  'A crowd mobilizes. The army needs discipline.',
  'What holds people together? Who arrives too late?',
  'Clouds gather in the west. Rain has yet to fall.',
  'Someone treads on a tiger’s tail. How one steps matters.',
  'Earth above heaven. The two can meet.',
  'Heaven above earth. Passage closes.',
  'People meet in the open country.',
  'Fellowship makes great possessions possible.',
  'With much in hand, make room for others.',
  'Thunder rises from earth. Music gathers people.',
  'Joy draws a following.',
  'What earlier generations left undone calls for repair.',
  'Approaching others brings one into their sight.',
  'From the other side of approach comes a view.',
  'Bite through what keeps the jaws apart.',
  'After things join, their appearance takes on weight.',
  'A single firm line remains at the top.',
  'The surviving line returns at the bottom.',
  'Return makes room to act without contrivance.',
  'What is cultivated can be gathered and kept.',
  'The mouth opens. What goes in, and whom does it feed?',
  'The ridgepole bends under the load.',
  'Water over water. The danger repeats.',
  'Fire over fire. What does the flame cling to?',
  'Influence is first felt in the body.',
  'Can an answering movement endure?',
  'To endure, one may have to withdraw.',
  'Strength returns. How will it be used?',
  'The sun rises above the earth.',
  'The light goes beneath the earth. It can be wounded.',
  'The wounded person returns home.',
  'People under one roof can see things differently.',
  'Diverging paths become an obstruction.',
  'The obstruction loosens. A closed grip can open.',
  'A gift of a tortoise appears at the fifth line.',
  'The tortoise phrase has arrived at the second line.',
  'One yielding line rides above five firm lines.',
  'The yielding line is now the first one encountered.',
  'Those who meet can gather.',
  'What has gathered rises.',
  'Ascent reaches a place of exhaustion.',
  'The town can move. The well remains.',
  'An old arrangement sheds its skin.',
  'The cauldron holds what is being transformed.',
  'Thunder follows thunder. The shock travels.',
  'Mountain against mountain. Movement comes to rest.',
  'The wild goose advances by stages.',
  'Arrival in a new household brings obligations.',
  'At noon the sun is already poised to decline.',
  'The traveler seeks a place to stay.',
  'The traveler finds a way in.',
  'An approach meets a welcome.',
  'What was gathered can disperse.',
  'A boundary can hold things together. Bitter limits wear thin.',
  'A crane calls from concealment. Its young answers.',
  'Small undertakings can carry trust into action.',
  'Already across. Disorder is still possible.',
  'A young fox nearly crosses. Its tail gets wet.'
];

export function sequenceNotes(figures){
  const shapes=new Set();
  return figures.map((figure,i)=>{
    if(i===30)shapes.clear();
    const reverse=[...figure.word].reverse().join('');
    shapes.add(reverse<figure.word?reverse:figure.word);
    const canon=i<30?'Upper':'Lower';
    const place=canon+' canon · Form '+shapes.size+' of 18';
    if(i===63)return place+'\n'+readings[i]+'\nSixty-fourth figure · Step or play to return to the first';
    const next=figures[i+1];
    const changed=[...figure.word].flatMap((v,r)=>v===next.word[r]?[]:[6-r]).reverse();
    let action;
    if(i%2===0){
      action=reverse===figure.word?'Flip all six lines':'Turn upside down';
      if(i===62)action='Half-turn and full flip coincide';
    }else if(figure.number===40||figure.number===42){
      action='Seam · Turn upper trigram, compare halves';
    }else{
      const hand=i===29?'Lower canon opens':'Received seam';
      action=hand+' · '+(changed.length===6?'flip all six':'flip '+(changed.length===1?'line ':'lines ')+changed.join(', '));
    }
    return place+'\n'+readings[i]+'\n'+figure.number+' → '+next.number+' · '+action;
  });
}
