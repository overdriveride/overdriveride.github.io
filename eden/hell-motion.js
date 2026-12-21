// The figures are single, unrigged meshes. Paint up to four soft joint
// weights per vertex once, then send only the joint transforms each frame.
function createHellMotion(T, comp, smooth) {
  const poses = [];
  const {sin, cos, PI, exp} = Math;
  const turn = 2*PI;
  const beat = 0.72;
  const falloff = (v, radius) => smooth(radius, radius*0.55, Math.abs(v));
  const region = (x,y,cx,cy,w,h) => falloff(x-cx,w)*falloff(y-cy,h);
  const pulse = (t, start, peak, end) => smooth(start,peak,t)*(1-smooth(peak,end,t));
  const breath = t => 0.5 - 0.5*cos(1.64*t+0.28*sin(0.86*t));

  // The mallet nearly touches the membrane. Follow connected triangles from
  // its tip back to the fist, welding the duplicated vertices at UV seams.
  function drumstick(geo, vertex) {
    const index = geo.index.array, count = geo.attributes.position.count;
    const parent = new Int32Array(count).fill(-1), seams = new Map();
    let tip = -1, best = Infinity;
    for (let i=0;i<count;i++) {
      const {x,y,z} = vertex(i);
      if (x < .212 || y < .36 || y > .7 || z < .58) continue;
      const key = x+','+y+','+z;
      if (!seams.has(key)) seams.set(key,i);
      parent[i] = seams.get(key);
      const d = (x-.395)**2+(y-.475)**2+(z-.959)**2;
      if (d < best) { best = d; tip = i; }
    }
    function root(i) {
      while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; }
      return i;
    }
    for (let i=0;i<index.length;i+=3) {
      const a=index[i], b=index[i+1], c=index[i+2];
      if (parent[a]<0 || parent[b]<0 || parent[c]<0) continue;
      parent[root(b)] = root(a); parent[root(c)] = root(a);
    }
    return (x,y,z,i) => parent[i]>=0 && root(i)===root(tip) ? smooth(.212,.25,x) : 0;
  }

  // Pivots and masks use fractions of each mesh's local bounding box.
  // Joint arguments are XYZ angles, followed by travel in model lengths.
  const rigs = {
    gurdy(joint) {
      const beggar = joint(.64,.865,.5,(x,y) => smooth(.85,.9,y)*smooth(.36,.56,x));
      const other = joint(.26,.86,.5,(x,y) => smooth(.85,.91,y)*smooth(.53,.33,x));
      const player = joint(.43,.61,.67,(x,y,z) => region(x,y,.43,.6,.115,.079)*smooth(.45,.65,z));
      const triangle = joint(.88,.56,.65,(x,y,z) => smooth(.7,.83,x)*falloff(y-.51,.089)*smooth(.48,.72,z));
      return t => {
        const bar = t*turn/(beat*4);
        beggar(.18*sin(bar),.22*cos(bar),.12*sin(bar+.6),0,.008*sin(bar),0);
        other(-.23*sin(bar+.4),0,-.15*cos(bar));
        player(.2*cos(bar*2),.24*sin(bar),0,.009*sin(bar*2));
        triangle(0,0,.22*sin(bar*4),0,-.009*cos(bar*4));
      };
    },
    drum(joint,geo,vertex) {
      const stick = joint(.212,.568,.787,drumstick(geo,vertex));
      const membrane = joint(.28,.5,.8,(x,y,z) => region(x,y,.31,.465,.23,.31)*smooth(.54,.67,z));
      const captive = joint(.6,.9,.48,(x,y,z) => smooth(.895,.982,y)*falloff(x-.59,.155)*falloff(z-.5,.31));
      return t => {
        const f = (t/beat)%1, strong = Math.floor(t/beat)%4 === 0;
        const lift = pulse(f,.19,.82,1)*(strong ? 1 : .72);
        const hit = exp(-15*f)*sin(25*f);
        stick(-.12*lift,-.62*lift,.39*lift);
        membrane(0,0,0,.012*hit,0,-.018*hit);
        captive(.12*sin(3*t),0,0,0,.031*(1-lift));
      };
    },
    choir(joint) {
      const voices = [[.49,.89,.16,.135],[.78,.905,.225,.135],[.58,.53,.16,.17],[.253,.345,.21,.15]]
        .map(([x,y,w,h]) => joint(x,y-.083,.59,(u,v) => region(u,v,x,y,w,h)));
      return t => {
        for (let i=0; i<voices.length; i++) {
          const phrase = turn*(t/(beat*4)-i*.087);
          const note = .5-.5*cos(phrase*2+.45*sin(phrase*3));
          voices[i](-.24*note,.16*sin(phrase),.085*cos(phrase),0,.023*note,.011*note);
        }
      };
    },
    singer(joint) {
      const sway = joint(.5,.16,.5,(x,y) => smooth(.08,.68,y));
      const head = joint(.46,.74,.59,(x,y) => smooth(.66,.86,y));
      const jaw = joint(.43,.84,.82,(x,y,z) => region(x,y,.37,.79,.148,.077)*smooth(.58,.78,z));
      const arm = joint(.49,.58,.66,(x,y,z) => region(x,y,.43,.35,.19,.29)*smooth(.44,.74,z));
      return t => {
        const f = turn*t/(beat*4), syllable = .5-.5*cos(4*f+.48*sin(2*f));
        sway(0,.08*sin(f),.097*cos(f));
        head(-.19*syllable,.22*cos(f),.11*sin(f));
        jaw(.12*syllable,0,0,0,-.025*syllable);
        arm(.12*sin(2*f),0,.13*cos(2*f));
      };
    },
    notesman(joint) {
      const shin = joint(.49,.22,.5,(x,y) => smooth(.4,.63,x));
      const heels = joint(.817,.69,.5,(x,y) => smooth(.75,.9,x));
      const hips = joint(.37,.36,.5,x => smooth(.47,.13,x));
      return t => {
        const f = t%(beat*4);
        const kick = pulse(f,.15,.47,1.2)+.69*pulse(f,1.24,1.49,2.26);
        shin(.06*sin(t*5),0,.42*kick);
        heels(0,.24*sin(t*5),-.46*kick+.11*sin(t*7));
        hips(.085*sin(t*3),0,-.08*kick);
      };
    },
    songbook(joint) {
      // Curl the outer corners while the spine and boards stay on the ground.
      const right = joint(.52,.61,.5,(x,y,z) => smooth(.53,.99,x)*smooth(.28,.43,y+.45*z));
      const left = joint(.46,.58,.5,(x,y,z) => smooth(.46,.02,x)*smooth(.29,.49,y+.43*z));
      const corner = joint(.81,.56,.38,(x,y,z) => smooth(.73,.96,x)*smooth(.47,.92,z)*smooth(.19,.39,y));
      return t => {
        const f=t%5.4, gust=pulse(f,.6,1.32,3.53);
        right(0,0, (.39+.06*sin(14*t))*gust+.048*(1+sin(4*t)));
        left(0,0,-.26*pulse(f,2.18,2.88,4.94));
        corner(-.23*gust*sin(9*t));
      };
    },
    mirrorpair(joint) {
      const mirror = joint(.302,.65,.731,(x,y,z) => smooth(.58,.48,x)*smooth(.32,.59,y)*smooth(.16,.44,z));
      const woman = joint(.82,.61,.62,(x,y,z) => smooth(.665,.775,x)*smooth(.49,.72,y)*smooth(.17,.44,z));
      const imp = joint(.636,.69,.31,(x,y,z) => region(x,y,.632,.81,.132,.33)*smooth(.79,.54,z));
      return t => {
        const glance = pulse(t%6.4,.52,1.76,4.89);
        mirror(.12*sin(2*t),.17*sin(1.32*t),-.14*glance);
        woman(.13*glance,-.28*glance,.12*glance,0,.01*sin(2.5*t));
        imp(-.09*sin(2.1*t),.12*cos(t*1.45),.11*cos(2*t));
      };
    },
    knightdog(joint) {
      const muzzle = joint(.735,.4,.48,(x,y) => region(x,y,.84,.34,.203,.2));
      const shoulders = joint(.42,.52,.5,(x,y) => region(x,y,.57,.564,.285,.228));
      const tail = joint(.357,.63,.48,(x,y) => region(x,y,.26,.835,.206,.26));
      const victim = joint(.64,.13,.52,(x,y) => smooth(.6,.89,x)*smooth(.33,.17,y));
      return t => {
        const f=t%3.86, tug=pulse(f,.12,.44,1.39)+.85*pulse(f,1.62,1.88,2.76);
        muzzle(.12*tug,.16*sin(t*17)*tug,.125*tug,-.022*tug,.031*tug);
        shoulders(0,0,.07*tug,-.019*tug,.025*tug);
        tail(.3*sin(6*t),.18*sin(6*t+.6),.11*cos(4*t));
        victim(0,0,.086*tug,-.02*tug,.026*tug);
      };
    },
    nun(joint) {
      const snout = joint(.734,.709,.5,(x,y) => smooth(.55,.65,y)*smooth(.492,.58,x));
      const face = joint(.492,.693,.53,(x,y) => smooth(.57,.742,y)*smooth(.62,.51,x));
      const contract = joint(.57,.46,.77,(x,y,z) => region(x,y,.605,.36,.12,.146)*smooth(.57,.79,z));
      const foot = joint(.43,.303,.4,(x,y) => smooth(.465,.285,x)*smooth(.48,.28,y));
      return t => {
        const f=t%5.4, press=pulse(f,.38,1.23,2.45)+.78*pulse(f,2.67,3.2,4.33);
        snout(.1*press,.13*sin(t*3),.1*press,-.016*press,-.02*press);
        face(.13*press,-.22*press,.105*press,-.022*press,-.026*press);
        contract(-.18*sin(t*4),0,.04*sin(t*6));
        foot(0,.095*sin(2*t),-.16*press);
      };
    },
    beetle(joint) {
      const helm = joint(.706,.49,.5,(x,y) => smooth(.42,.62,y)*smooth(.34,.55,x));
      const tail = joint(.404,.19,.5,(x,y) => smooth(.44,.22,x)*smooth(.39,.26,y));
      const body = joint(.59,.18,.5,(x,y) => smooth(.06,.48,y));
      return t => {
        const f=t%4.9, snap=pulse(f,.32,.55,1.17)+.7*pulse(f,1.28,1.47,2.14);
        helm(.08*sin(3*t),.39*sin(1.52*t),-.26*snap+.07*sin(t*3));
        tail(.14*cos(t*4),.47*sin(5*t),-.21*(.5+.5*sin(3*t)));
        body(0,0,.056*sin(2*t),0,-.058*snap);
      };
    },
    hare(joint) {
      const ear = joint(.416,.817,.5,(x,y) => smooth(.795,.894,y)*smooth(.56,.32,x));
      const head = joint(.45,.684,.52,(x,y) => smooth(.61,.736,y)*smooth(.828,.681,x));
      const hand = joint(.36,.45,.63,(x,y,z) => region(x,y,.62,.524,.23,.144)*smooth(.38,.65,z));
      const horn = joint(.756,.494,.57,(x,y) => smooth(.694,.886,x)*smooth(.451,.61,y));
      return t => {
        const f=t%3.63, twitch=pulse(f,.23,.44,.82)+pulse(f,.87,1.01,1.3);
        const chew=.5-.5*cos(t*8);
        ear(.29*sin(9*t)*twitch,0,-.44*twitch+.07*sin(4*t));
        head(.096*chew,.16*sin(2*t),-.092*chew);
        hand(0,.09*cos(t*4),.1*chew);
        horn(0,.18*sin(t*3),.14*cos(t*3));
      };
    },
    dice(joint) {
      const head = joint(.39,.612,.57,(x,y) => smooth(.57,.681,y));
      const die = joint(.375,.847,.5,(x,y) => smooth(.836,.86,y));
      const deal = joint(.165,.414,.6,(x,y) => region(x,y,.29,.331,.285,.149));
      const wrist = joint(.775,.28,.64,(x,y) => smooth(.597,.79,x)*smooth(.43,.24,y));
      return t => {
        const f=t%4.15, toss=pulse(f,.39,.86,1.74);
        head(.13*sin(t*2),.18*cos(t*2),.095*sin(t*2.7));
        die(0,.23*sin(t*5),.11*sin(t*6.5));
        deal(0,-.15*toss,.31*toss,.06*toss);
        wrist(.2*sin(t*2),0,-.26*toss);
      };
    },
    sleeper(joint) {
      const chest = joint(.206,.2,.45,(x,y) => smooth(.14,.52,x)*smooth(.13,.43,y));
      const head = joint(.243,.57,.53,(x,y) => smooth(.45,.65,y)*smooth(.586,.374,x));
      return t => {
        const b=breath(t), nod=pulse(t%7.7,2.41,4.84,5.58);
        chest(-.1*b,0,.058*b,0,.024*b,.037*b);
        head(.146*nod,.1*sin(1.34*t),.087*nod,0,.01*b-.027*nod);
      };
    },
    quilt(joint) {
      const cover = joint(.17,.5,.5,(x,y,z) => falloff(z-.5,.49)*smooth(.813,.14,x));
      return t => cover(0,0,0,0,.024*breath(t));
    },
    treeman(joint) {
      // These last three models face along X in their original GLBs.
      const crown = joint(.54,.64,.44,(x,y) => smooth(.588,.696,y));
      const pipes = joint(.46,.651,.36,(x,y) => smooth(.68,.785,y));
      const face = joint(.534,.555,.324,(x,y,z) => smooth(.46,.642,y)*smooth(.412,.289,z)*smooth(.81,.66,y));
      const walker = joint(.575,.13,.44,(x,y) => smooth(.14,.42,y));
      return t => {
        const sway = sin(.94*t);
        crown(.079*sway,.134*sin(.68*t),.045*cos(t));
        pipes(.125*cos(2.2*t),.105*sin(2*t),.081*sin(1.82*t));
        face(.125*sin(1.25*t),.21*cos(.91*t),0,0,.012*sin(1.75*t));
        walker(.027*sway,0,.032*cos(.94*t),0,.008*sin(1.88*t));
      };
    },
    harp(joint) {
      const player = joint(.49,.512,.523,(x,y,z) => region(1-z,y,.646,.589,.143,.252)*smooth(.265,.52,x));
      const strings = joint(.5,.62,.37,(x,y,z) => region(1-z,y,.722,.68,.161,.23));
      const hand = joint(.41,.273,.49,(x,y,z) => region(1-z,y,.424,.27,.126,.116));
      return t => {
        const f=t/beat, note=f%1;
        player(.16*sin(f*PI),.078*cos(f*PI),.09*sin(f*turn));
        strings(0,0,0,.018*sin(37*note)*exp(-3.8*note),0,.009*sin(f*turn));
        hand(.19*sin(f*turn),0,.13*sin(f*turn));
      };
    },
    ears(joint) {
      const blade = joint(.51,.51,.66,(x,y,z) => smooth(.652,.487,z));
      const left = joint(.265,.29,.78,(x,y,z) => smooth(.52,.27,x)*smooth(.46,.79,z)*smooth(.04,.45,y));
      const right = joint(.748,.29,.78,(x,y,z) => smooth(.46,.74,x)*smooth(.48,.81,z)*smooth(.06,.47,y));
      return t => {
        const f=t%4.7, thrust=pulse(f,.34,.68,2.12)+.67*pulse(f,2.39,2.66,3.93);
        const recoil=sin(8*t)*thrust;
        blade(.122*thrust-.049,.038*recoil,0,0,.021*thrust,-.12*thrust);
        left(.055*sin(3*t),0,.125*thrust+.042*recoil);
        right(-.049*cos(3*t),0,-.145*thrust+.047*recoil);
      };
    }
  };

  function bind(key, mesh) {
    const geo=mesh.geometry, positions=geo.attributes.position;
    const bounds=new T.Box3(), point=new T.Vector3();
    function vertex(i) {
      return point.set(comp(positions,i,0),comp(positions,i,1),comp(positions,i,2));
    }
    for(let i=0;i<positions.count;i++) bounds.expandByPoint(vertex(i));
    const size=bounds.getSize(new T.Vector3()), length=Math.max(size.x,size.y,size.z);
    const masks=[], transforms=Array.from({length:4},()=>new T.Matrix4().multiplyScalar(0));
    function joint(x,y,z,mask) {
      const pivot=new T.Vector3(x,y,z).multiply(size).add(bounds.min);
      const m=transforms[masks.length], rotation=new T.Euler(), shift=new T.Vector3();
      masks.push(mask);
      return (pitch=0,yaw=0,roll=0,dx=0,dy=0,dz=0) => {
        m.makeRotationFromEuler(rotation.set(pitch,yaw,roll));
        // Store only the difference from rest, allowing overlapping gestures.
        const e=m.elements;
        e[0]--; e[5]--; e[10]--;
        shift.copy(pivot).applyMatrix4(m).negate();
        shift.x+=dx*length; shift.y+=dy*length; shift.z+=dz*length;
        m.setPosition(shift);
      };
    }
    const normalized = i => vertex(i).sub(bounds.min).divide(size);
    const pose=rigs[key](joint,geo,normalized);
    const packed=new Uint8Array(positions.count*4);
    for(let i=0;i<positions.count;i++) {
      const {x,y,z}=normalized(i);
      for(let j=0;j<masks.length;j++) packed[i*4+j]=Math.round(255*masks[j](x,y,z,i));
    }
    geo.setAttribute('jointWeight',new T.BufferAttribute(packed,4,true));
    mesh.material.onBeforeCompile=shader=>{
      shader.uniforms.gesture={value:transforms};
      shader.vertexShader='attribute vec4 jointWeight; uniform mat4 gesture[4];\n'+shader.vertexShader
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
          mat4 change = gesture[0]*jointWeight.x + gesture[1]*jointWeight.y
                      + gesture[2]*jointWeight.z + gesture[3]*jointWeight.w;
          objectNormal += mat3(change)*objectNormal;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          transformed += (change*vec4(position,1.)).xyz;`);
    };
    pose(0);
    poses.push(pose);
  }
  return {bind, pose(t) { for(const pose of poses) pose(t); }};
}
