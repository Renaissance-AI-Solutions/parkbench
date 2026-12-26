export default function (kit) {
  const parts = [], seats = [], motion = {}, {sin, cos, PI} = Math, tau = 2*PI
  const ink='#25204e', plum='#622e83', jade='#00796f', mint='#61e7bd', coral='#ff5966',
    pink='#ff9fbe', sun='#ffb338', lemon='#ffeb80', cream='#fff5d5'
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

  // An opening night flower. Its outer petals lift the boxes while a
  // second, taller corolla unfolds around the clock at its centre.
  const run=98
  const stage=disk(5.7,.46,[0,.46,0],jade,null,'steel',undefined,'calyx')
  motion[stage]=t=>({ry:kit.turning(t,run,.17,12)})
  const open=t=>kit.swell(t,run,23)
  disk(2.58,20,[0,10,0],jade,stage,'steel')
  hoop(5.7,.23,[0,.24,0],sun,stage)
  // Gold filaments hold a moon orb inside a crown of light.
  ball(4.7,[0,21,0],sun,stage)
  // A sleeping moon emerges from the hollow heart of the flower.
  const moon=ball(3.39,[0,21.23,0],cream,stage,'light',undefined,'moon')
  motion[moon]=t=>({y:10.24*open(t)})
  disk(.31,10,[0,-6.4,0],sun,moon,'steel')
  for(const side of [-1,1]){
    // Draw the two faces along the rounded surface of the lantern.
    const surface=(x,y)=>[x,y,side*Math.sqrt(3.39**2-x*x-y*y)]
    for(const k of [-1,1]){
      ball(.43,surface(1.94*k,-.54),pink,moon)
      for(let j=-2;j<=2;j++){
        const eye=u=>surface(k*1.22+.19*u,.32+.047*u*u)
        rod(eye(j-.5),eye(j+.5),.126,ink,moon,'fiberglass')
      }
    }
    for(let j=-2;j<=2;j++){
      const mouth=u=>surface(.22*u,-1.13+.052*u*u)
      rod(mouth(j-.5),mouth(j+.5),.095,plum,moon,'fiberglass')
    }
    const star=ball(.34,surface(0,2.04),sun,moon)
    around(5,(i,a)=>add('cone',[.23,.63],[-.44*sin(a),.44*cos(a),0],sun,star,'fiberglass',[0,0,a]))
  }
  around(12,(i,a)=>{
    const hinge=disk(.45,1.65,polar(5,a,.47),sun,stage,'steel',[0,-a,0])
    box(12.5,.63,1.4,[6.25,0,0],jade,hinge,'steel')
    const angle=t=>kit.swell(t,run,16)*(.58+.37*sin(t*.246+a))
    motion[hinge]=t=>({rz:angle(t)})
    // Teardrop petals with a raised, gilded rim.
    for(let j=0;j<6;j++){
      const w=.93+j*.55
      box(2.1,.18,w,[1+j*1.83,.38,0],i%2?coral:pink,hinge,'fabric')
    }
    for (let j=0;j<5;j++){
      box(.92,.18,5.12-j,[14.6+j*.85,0,0],i%2?pink:coral,hinge,'fabric')
    }
    bulb(.58,[18.4,0,0],lemon,hinge)
    disk(.24,4.9,[12.25,.12,0],sun,hinge,'steel',[PI/2,0,0])
    const cabin=box(3.55,1.06,4.75,[12.25,.21,0],i%2?plum:coral,hinge)
    motion[cabin]=t=>({rz:-angle(t)})
    disk(3.03,.32,[0,-.39,0],i%2?coral:pink,cabin)
    for(let row=-1;row<=1;row++) {
      box(.61,.21,4.23,[1.04*row,.63,0],plum,cabin)
      box(.14,.68,4.23,[1.04*row+.34,.87,0],coral,cabin)
    }
    seats.push({part:cabin,at:[0,.74,0],n:12})
    for(const k of [-1,1]){
      box(.13,.64,4.85,[1.64*k,.72,0],sun,cabin)
      box(3.42,.68,.14,[0,.69,2.35*k],ink,cabin)
      for(let j=-1;j<=1;j++)bulb(.18,[k*1.73,.74,j*1.48],cream,cabin)
    }
    // Upper blossom.
    const b=a+PI/12, pivot2=ball(.48,polar(2.56,b,12),mint,stage,'steel',[0,-b,0])
    motion[pivot2]=t=>({rz:-.43-open(t)*(.52+.16*cos(t*.22+a))})
    add('cylinder',[1.8,.33,10],[0,4.5,0],i%2?coral:pink,pivot2,'fabric')
    add('cone',[1.81,5.43],[0,12,0],i%2?coral:pink,pivot2,'fabric')
    rod([.88,0,0],[1.6,9.5,0],.098,sun,pivot2)
    bulb(.52,[0,14.68,0],cream,pivot2)
    rod(polar(1.8,a,19),polar(4.32,a,27),.13,sun,stage)
    bulb(.61,polar(4.32,a,27),i%2?mint:lemon,stage)
  })
  return ride('show','Midnight Bloom','At midnight the garden opens. Ride in one of twelve petal boxes as the moon rises and the whole blossom turns.',run,95)
}
