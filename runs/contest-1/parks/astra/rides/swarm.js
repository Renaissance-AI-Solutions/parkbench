export default function (kit) {
  const parts = [], seats = [], motion = {}, {sin, cos, PI} = Math, tau = 2*PI
  const ink='#25204e', plum='#622e83', jade='#00796f', mint='#61e7bd', coral='#ff5966',
    sun='#ffb338', lemon='#ffeb80', sky='#65ccff', iris='#9272ff'
  const polar = (r,a,h=0) => [r*cos(a),h,r*sin(a)]
  function add(shape,size,at,color,on=null,material='fiberglass',rot=[0,0,0],id='p'+parts.length,wall=.006) {
    parts.push({id,shape,size,at,color,on,material,rot,wall})
    return id
  }
  const ball = (r,...a) => add('sphere',[r],...a)
  const bulb = (r,at,color,on) => ball(r,at,color,on,'light')
  const box = (w,h,d,...a) => add('box',[w,h,d],...a)
  const disk = (r,h,...a) => add('cylinder',[r,r,h],...a)
  const rod = (a,b,r,color,on,mat='steel',wall=.006) =>
    add('beam',[...b.map((v,i)=>v-a[i]),r],a,color,on,mat,undefined,undefined,wall)
  const around = (n, f) => { for(let i=0;i<n;i++) f(i,tau*i/n) }
  const ride = (type,name,blurb,run,load) => ({kind:'machine', type,name,blurb,cycle:{run,load},parts,motion,seats})

  // A radial centrifuge riding a vertical cam. The tip of each arm has
  // its own bearing so the two rows can lean into the turn.
  const run=73, R=14.46
  disk(1.82,47,[0,23.5,0],ink,null,'steel',undefined,undefined,.016)
  around(12,(i,a)=>{
    rod(polar(1.87,a,.42),polar(1.87,a,46.85),.087,i%2?iris:sky)
    bulb(.29,polar(1.98,a,47),mint)
  })
  // The dragonfly at the pinnacle.
  ball(2.23,[0,48,0],jade)
  for(let k of [-1,1]){
    ball(.89,[k*1.28,48.71,1.36],sun)
    for(let j of [-1,1]){
      add('cylinder',[1.44,.26,6],[k*3.62,49,j*1.95],j>0?mint:sky,null,'fabric',[0,-j*k*.54,-k*1.28])
      bulb(.59,[k*6.25,49.8,j*3.43],lemon)
    }
  }
  const base=disk(2.51,2.4,[0,1.91,0],jade,null,'steel',undefined,'engine')
  const wave=t=>kit.swell(t,run,15)
  const radiusAngle=t=>1.334*wave(t)
  motion[base]=t=>({ry:kit.turning(t,run,1.78,15),y:wave(t)*(22+19*sin(t*.522))})
  around(16,(i,a)=>{
    const c=[mint,sun,sky,coral][i%4]
    const arm=box(11.92,.66,.56,polar(8.26,a),jade,base,'steel',[0,-a,0],undefined,.011)
    for(let k of [-1,1]){
      rod([-6,k*.98,0],[5.91,0,0],.142,mint,arm)
      rod([0,0,0],[4,0,k*1.32],.105,sun,arm)
    }
    const cab=box(2.45,.5,3.68,[R-8.26,0,0],c,arm)
    motion[cab]=t=>({rz:radiusAngle(t)})
    seats.push({part:cab,n:6,at:[0,.48,0]})
    for(let k of [-1,1]){
      box(.28,1.36,3.58,[k*.61-.48,.88,0],ink,cab)
      for(let j=-1;j<=1;j++){
        box(.73,.4,.86,[k*.61,.43,1.14*j],plum,cab)
        bulb(.18,[k*.61-.48,1.65,1.14*j],lemon,cab)
      }
      rod([-.98,.72,k*1.85],[1.22,.72,k*1.85],.1,c,cab)
    }
    bulb(.32,[1,0,0],c,cab)
  })
  return ride('flat','Dragonfly Rush','Rise and dip with a swarm of jewel wings. Your seat banks almost flat as the dragonflies gather speed.',run,70)
}
