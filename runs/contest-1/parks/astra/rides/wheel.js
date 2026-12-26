export default function (kit) {
  const parts = [], seats = [], motion = {}, {sin, cos, PI} = Math, tau = 2*PI
  const ink='#25204e', jade='#00796f', mint='#61e7bd', coral='#ff5966', pink='#ff9fbe',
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

  const run=181, R=34, Y=38.5
  // Twin A frames and service axle. The outside hoop turns inside the frames.
  for(const k of [-1,1]){
    for(let s of [-1,1]){
      const foot=[s*17,.37,k*10]
      rod(foot,[0,Y,k*4.8],.62,jade,null,'steel',.014)
      disk(1.65,.6,foot,ink,null,'concrete')
      rod([s*7,23,k*6.9],[0,Y,k*4.8],.33,sun)
    }
    rod([-12,11,k*8.5],[12,11,k*8.5],.27,mint)
    rod([-17,.65,k*10],[17,.65,k*10],.22,jade)
  }
  const rotor=disk(1.7,12,[0,Y,0],ink,null,'steel',[PI/2,0,0],'orbit',.018)
  // The decorative wheel lies in XY, so turn the axle about local y.
  motion[rotor]=t=>({ry:kit.turning(t,run,.037,13)})
  const frame=disk(2.5,6,[0,0,0],sun,rotor,'steel',[-PI/2,0,0],'corona')
  const xy=(r,a,z)=>[r*cos(a),r*sin(a),z]
  for(const k of [-1,1]){
    around(28,(i,a)=>rod(xy(R,a,k*2.6),xy(R,a+PI/14,k*2.6),.32,sun,frame,'steel',.009))
    hoop(13,.45,[0,0,k*2.52],sun,frame,'steel',[0,0,0])
    disk(3.4,1,[0,0,k*6.1],sun,frame,'fiberglass',[PI/2,0,0])
    bulb(2.52,[0,0,k*6.6],lemon,frame)
    around(14,(i,a)=>{
      let b=a+PI/14
      // The points of an open star in tensioned wire.
      for(let s of [-1,1]){
        rod(xy(3,a,k*2.6),xy(R,a+s*PI/14,k*2.6),.09,cream,frame)
        rod(xy(13,a,k*2.6),xy(26,a+s*PI/14,k*2.6),.26,i%2?pink:mint,frame,'fiberglass')
        rod(xy(3,a,k*2.6),xy(11,a+s*.17,k*2.6),.46,lemon,frame,'fabric')
      }
      bulb(.66,xy(26,b,k*2.6),lemon,frame)
      bulb(.72,xy(13,a,k*2.6),i%2?mint:cream,frame)
    })
    around(28,(i,a)=>bulb(.29,xy(R,a,k*2.94),i%2?lemon:cream,frame))
  }
  around(28,(i,a)=>{
    const color=[coral,sun,iris,jade][i%4]
    rod(xy(R,a,-2.57),xy(R,a,2.57),.2,ink,frame)
    const cabin=disk(.24,4.8,xy(R,a,0),color,frame,'steel',[PI/2,0,0],'lantern'+i)
    motion[cabin]=t=>({ry:-kit.turning(t,run,.037,13)})
    const cradle=box(3.6,.9,3.45,[0,0,2.25],color,cabin,'fiberglass',[-PI/2,0,0])
    seats.push({part:cradle,n:8,at:[0,.48,0]})
    box(3.44,.78,.08,[0,.8,1.66],sky,cradle,'glass')
    box(3.79,.25,3.67,[0,1.7,0],sun,cradle)
    for(let k of [-1,1])rod([0,.1,k*1.81],[0,2.25,k*1.81],.09,ink,cradle)
    bulb(.26,[0,.01,1.73],cream,cradle)
  })
  return ride('wheel','Daykeeper','A wheel of twenty-eight lanterns saves the last gold of sunset. Watch the light pass from petal to petal, high above the lilies.',run,132)
}
