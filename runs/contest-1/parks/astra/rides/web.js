export default function (kit) {
  const parts = [], seats = [], motion = {}, {sin, cos, PI} = Math, tau = 2*PI
  const ink='#25204e', plum='#622e83', jade='#00796f', mint='#61e7bd', coral='#ff5966',
    sun='#ffb338', lemon='#ffeb80', cream='#fff5d5', iris='#9272ff'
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

  const run=73
  disk(1.42,13,[0,6.55,0],jade,null,'steel')
  const spindle=disk(2.12,2.68,[0,5.85,0],iris,null,'steel',undefined,'loom')
  motion[spindle]=t=>({ry:kit.turning(t,run,.77,13),y:kit.swell(t,run,13)*5.26})
  // Spider silk strung in five concentric octagons.
  for(let j=0;j<5;j++)
    around(8,(i,a)=>rod(polar(3+j,a,.5),polar(3+j,a+PI/4,.5),.074,cream,spindle))
  for(let k of [-1,1])hoop(7.24,.19,[0,.36*k,0],mint,spindle)
  around(8,(i,a)=>{
    rod(polar(1.64,a,0),polar(7.26,a,0),.15,sun,spindle)
    rod(polar(1.64,a,1.1),polar(7.26,a,0),.13,sun,spindle)
    bulb(.3,polar(7.24,a,.47),lemon,spindle)
  })
  // A spider wearing a little gold crown.
  ball(2.7,[0,14,0],ink)
  ball(2,[0,14,2.36],plum)
  for(let s of [-1,1]){
    for(let j=0;j<4;j++){
      const tip=[s*(3.7+j*.64),15.87,3-1.98*j]
      rod([s,13.73,0],tip,.21,plum)
      rod(tip,[s*(4.53+j*.6),13.25,3-1.98*j],.16,ink)
      bulb(.32,tip,mint)
    }
    ball(.86,[s*.87,14.45,3.88],cream)
    ball(.46,[s*.86,14.47,4.46],ink)
    bulb(.14,[s*.86+.19,14.61,4.89],cream)
  }
  disk(1.35,.72,[0,16.76,0],sun)
  around(6,(i,a)=>add('cone',[.54,1.59],polar(1,a,17.77),lemon))
  around(20,(i,a)=>{
    const arm=box(.43,.42,1.37,polar(7.26,a,-.26),jade,spindle,'steel',[0,-a,0])
    motion[arm]=t=>({rz:.54*kit.swell(t,run,13)**2})
    for(let k of [-1,1])for(let d of [-1,1])
      rod([k*.12,0,d*.56],[k*.6,-4.41,d*.74],.041,cream,arm)
    const bench=box(1.55,.42,1.73,[0,-4.51,0],i%2?coral:sun,arm)
    box(1.54,.88,.15,[0,.56,.82],plum,bench)
    box(1.54,.88,.15,[0,.56,0],plum,bench)
    seats.push({part:bench,at:[0,.47,0],n:4})
    bulb(.153,[0,.88,.92],lemon,bench)
  })
  return ride('family','Silk Swing','Queen Spinner has woven a carousel of silk. Pick a golden thread and whirl beneath her web.',run,61)
}
