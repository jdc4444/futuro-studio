// Paper 35: invented scalar responses in the moving frame of Paper 30 gold 174.
// A static target is chosen at launch. The target control recomputes the whole run.
(function(root){
 const TAU=2*Math.PI, A=.02, gamma=3/72, omega=4*Math.PI/72;
 const angle=t=>TAU*t/72;
 const base=t=>[0,.39*Math.sin(2*(angle(t)-TAU/6)),Math.sin(angle(t)-TAU/6)];
 const decay=t=>Math.exp(-gamma*t)*(Math.cos(omega*t)+gamma/omega*Math.sin(omega*t));
 function sample(t,target=0,nudged=true){
  if(!nudged)return {repeat:0,correct:0,target:0,repeatError:0,correctError:0};
  const repeat=A*Math.cos(omega*t),correct=target+(A-target)*decay(t);
  return {repeat,correct,target,repeatError:Math.abs(repeat),correctError:Math.abs(correct-target)};
 }
 const api={A,gamma,omega,angle,base,decay,sample};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 root.LevinModel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
