export default function (kit) {
  const parts = [], seats = [], motion = {}, {sin, cos, PI} = Math, tau = 2*PI
  const ink='#25204e', plum='#622e83', jade='#00796f', mint='#61e7bd', coral='#ff5966',
    sun='#ffb338', lemon='#ffeb80', cream='#fff5d5', sky='#65ccff', iris='#9272ff'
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

  // Paired compressed air towers. The tune has three notes, each
  // shorter than the last. Both banks launch from a standstill.
  const run=49
  const heights=[89,63,46], durations=[13,11,10]
  function note(t,h){
    const a=29,b=13.8
    const v=Math.sqrt(2*h/(1/a+1/b))
    const tA=v/a,tB=v/b
    if(t<0||t>=2*(tA+tB))return 0
    const u=Math.min(t,2*(tA+tB)-t)
    return u<tA?.5*a*u*u:h-.5*b*(tA+tB-u)**2
  }
  for(let k of [-1,1]){
    const X=k*4.48
    disk(1.21,99,[X,49.5,0],ink,null,'steel',undefined,undefined,.018)
    around(4,(i,a)=>{
      rod([X+1.35*cos(a),.4,1.35*sin(a)],[X+1.35*cos(a),98,1.35*sin(a)],.13,sun,null,'steel',.012)
      for(let j=0;j<9;j++)bulb(.23,[X+1.07*cos(a+.6),9+10.6*j,1.07*sin(a+.6)],cream)
    })
    const ring=hoop(2.15,.32,[X,1.46,0],k>0?iris:coral,null,'steel',[PI/2,0,0],undefined,.013)
    motion[ring]=t=>{
      let y=0,delay=k<0?3.5:5.1
      for(let i=0;i<3;i++){
        y+=note(t-delay,heights[i])
        delay+=durations[i]
      }
      return {y}
    }
    around(4,(i,a)=>{
      const spoke=box(1.27,2.95,.43,[2.57*cos(a),2.57*sin(a),0],jade,ring,'steel',[0,0,a])
      const car=box(1.75,.55,3.52,[.48,0,0],k<0?coral:iris,spoke,'fiberglass',[-PI/2,0,0])
      for(let j=0;j<5;j++)for(let row=0;row<2;row++){
        box(.22,1.17,.62,[.86*row-.79,.94,.68*(j-2)],plum,car)
        bulb(.112,[.86*row-.79,1.57,.68*(j-2)],lemon,car)
      }
      seats.push({part:car,n:10,at:[0,.47,0]})
    })
    // Staggered bands mark the three shot heights.
    for(const h of [47.9,64.9,90.9]){
      for(const dy of [-1,0,1])hoop(1.39,.112,[X,h+dy,0],dy?lemon:coral,null,'fiberglass')
    }
    // A cicada perches on each individual resonator.
    disk(2,4,[X,98,0],jade)
    for(let j=0;j<3;j++)hoop(2,.145,[X,96.35+1.19*j,0],k<0?coral:iris,null,'fiberglass')
    ball(2.07,[X,101,0],mint)
    for(let d of [-1,1]){
      disk(1.79,.29,[X+2.38*d,99,0],sky,null,'fabric',[PI/2,0,0])
      bulb(.71,[X+1.34*d,101.67,1.27],lemon)
      ball(.32,[X+1.34*d,101.67,1.87],ink)
      hoop(1.7,.13,[X+2.38*d,99,.1],mint,null,'fiberglass',[0,0,0])
      rod([X+d*.74,102,0],[X+d*2.11,105,0],.109,ink)
      bulb(.34,[X+d*2.11,105,0],sun)
    }
  }
  rod([-4.48,96,0],[4.48,96,0],.32,sun)
  return ride('tower','Cicada Duet','Two cicadas break the evening hush. Three times they leap from the grass, each following the other into the sky.',run,62)
}
