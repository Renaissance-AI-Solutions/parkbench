export default function (kit) {
  const parts = [], seats = [], motion = {}, {sin, cos, PI} = Math, tau = 2*PI
  const ink='#25204e', plum='#622e83', jade='#00796f', mint='#61e7bd', coral='#ff5966',
    sun='#ffb338', lemon='#ffeb80', cream='#fff5d5', sky='#65ccff'
  const polar = (r,a,h=0) => [r*cos(a),h,r*sin(a)]
  function add(shape,size,at,color,on=null,material='fiberglass',rot=[0,0,0],id='p'+parts.length,wall=.006) {
    parts.push({id,shape,size,at,color,on,material,rot,wall})
    return id
  }
  const ball = (r,...a) => add('sphere',[r],...a)
  const bulb = (r,at,color,on) => ball(r,at,color,on,'light')
  const box = (w,h,d,...a) => add('box',[w,h,d],...a)
  const disk = (r,h,...a) => add('cylinder',[r,r,h],...a)
  const hoop = (r,d,at,color,on,mat='steel',rot=[PI/2,0,0],...a) => add('ring',[r,d],at,color,on,mat,rot,...a)
  const rod = (a,b,r,color,on,mat='steel',wall=.006) =>
    add('beam',[...b.map((v,i)=>v-a[i]),r],a,color,on,mat,undefined,undefined,wall)
  const around = (n, f) => { for(let i=0;i<n;i++) f(i,tau*i/n) }
  const ride = (type,name,blurb,run,load) => ({kind:'machine', type,name,blurb,cycle:{run,load},parts,motion,seats})

  // An observation tower like a dandelion clock. A transom turns
  // continuously while two independent cables lift the viewing ring.
  const run=142,H=103
  disk(2.05,110,[0,55,0],jade,null,'steel',undefined,'stem',.015)
  for(let i=0;i<15;i++){
    hoop(2.1,.103,[0,6.9*i+1,0],i%2?mint:sun,null,'fiberglass')
  }
  disk(3.45,4,[0,109,0],sun,null,'steel')
  ball(3.4,[0,112,0],lemon)
  // A spherical seed head with individual radial filaments.
  for(let i=0;i<47;i++){
    const a=2.4*i,u=-.51+i*1.5/47,c=Math.sqrt(1-u*u)
    const q=[14*c*cos(a),112+14*u,14*c*sin(a)]
    rod([0,112,0],q,.083,cream)
    bulb(.69,q,i%3?cream:lemon)
    for(let k=0;k<3;k++){
      const b=tau*k/3
      rod(q,[q[0]+1.32*cos(b)+1.6*c*cos(a),q[1]+1.9*u,q[2]+1.32*sin(b)+1.6*c*sin(a)],.083,lemon,null,'fiberglass')
    }
  }
  const car=disk(3.23,2.56,[0,2,0],mint,null,'steel',undefined,'carriage')
  motion[car]=t=>({y:H*kit.swell(t,run,54),ry:kit.turning(t,run,.237,21)})
  for(const h of [-1,1.56])hoop(7.82,.26,[0,h,0],jade,car)
  around(16,(i,a)=>{
    const pod=box(4.4,.56,2.32,polar(6.42,a,-.88),plum,car,'fiberglass',[0,-a,0])
    seats.push({part:pod,n:10,at:[0,.75,0]})
    rod([-3.47,0,0],[2.19,0,0],.21,ink,pod,'steel',.012)
    box(.103,1.79,2.42,[2.11,1.22,0],sky,pod,'glass')
    box(5.61,.26,2.89,[-.19,2.52,0],i%2?mint:cream,pod)
    for(let k of [-1,1]){
      rod([1.94,0,k*1.18],[1.94,2.52,k*1.18],.082,sun,pod)
      box(4,.13,.52,[0,.77,k*.71],coral,pod)
    }
    bulb(.29,[2.42,2.43,0],lemon,pod)
  })
  return ride('tower','Dandelion Clock','Rise a hundred metres in a ring of glass bays. Make a wish as the first seeds float by and count the moths from above.',run,102)
}
