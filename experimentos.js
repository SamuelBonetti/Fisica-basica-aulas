'use strict';
const PI = Math.PI;
const colors = ['#90e9d5','#ffd68b','#b3c7ff'];
const groups = ['Mecânica','Fluidos e termologia','Ondas e óptica','Eletricidade e magnetismo','Física moderna'];
const param = (key,label,unit,min,max,step,value) => ({key,label,unit,min,max,step,value});
const plot = (x,y,min,max,...series) => ({x,y,min,max,series});
const graph = (label,fn) => ({label,fn});
const reading = (label,value,unit='') => [label,value,unit];
const g = param('g','Gravidade','m/s²',1,25,.01,9.81);
const mass = param('m','Massa','kg',.2,10,.1,2);
const timePlot = (y,max,...series) => plot('Tempo (s)',y,0,max,...series);

const experiments = [
{
 id:'mru',group:0,title:'Movimento uniforme',description:'Acompanhe a posição de um patinho com velocidade constante.',
 params:[param('x','Posição inicial','m',-20,20,1,0),param('v','Velocidade','m/s',-10,10,.1,3),param('T','Duração','s',2,20,1,8)],
 run:({x,v,T},t)=>({readings:[reading('Posição',x+v*t,'m'),reading('Velocidade',v,'m/s')],plots:[timePlot('Posição (m)',T,graph('x',s=>x+v*s))],scene:{positions:[x+v*t],min:Math.min(x,x+v*T)-2,max:Math.max(x,x+v*T)+2}}),
 duration:p=>p.T,activity:'Inverta o sinal da velocidade e compare a inclinação da reta.',equation:'x = x₀ + vt.'
},
{
 id:'mruv',group:0,title:'Movimento uniformemente variado',description:'Veja como uma aceleração constante muda a posição e a velocidade.',
 params:[param('x','Posição inicial','m',-20,20,1,0),param('v','Velocidade inicial','m/s',-12,12,.1,5),param('a','Aceleração','m/s²',-8,8,.1,-2),param('T','Duração','s',2,15,1,6)],
 run:({x,v,a,T},t)=>{const pos=s=>x+v*s+a*s*s/2;const turning=pos(Math.max(0,Math.min(T,a===0?0:-v/a)));return {readings:[reading('Posição',pos(t),'m'),reading('Velocidade',v+a*t,'m/s')],plots:[timePlot('Posição (m)',T,graph('x',pos)),timePlot('Velocidade (m/s)',T,graph('v',s=>v+a*s))],scene:{positions:[pos(t)],min:Math.min(x,pos(T),turning)-2,max:Math.max(x,pos(T),turning)+2}};},
 duration:p=>p.T,activity:'Use velocidade inicial positiva e aceleração negativa. Descubra quando o patinho inverte o sentido.',equation:'x = x₀ + v₀t + at²/2 e v = v₀ + at.'
},
{
 id:'queda',group:0,title:'Queda livre',description:'Acompanhe a altura e a velocidade de um patinho em queda no vácuo.',
 params:[param('h','Altura inicial','m',5,100,1,20),g,mass],
 duration:({h,g})=>Math.sqrt(2*h/g),
 run:({h,g,m},t)=>{const T=Math.sqrt(2*h/g);const height=s=>Math.max(0,h-g*s*s/2);return {readings:[reading('Altura',height(t),'m'),reading('Velocidade vertical',-g*t,'m/s'),reading('Peso',m*g,'N'),reading('Tempo de queda',T,'s')],plots:[timePlot('Altura (m)',T,graph('h',height))],scene:{positions:[height(t)],min:0,max:h,vertical:true}};},
 activity:'Mude a massa e depois a gravidade. Observe qual parâmetro muda o tempo de queda.',equation:'h = h₀ − gt²/2, para um corpo solto do repouso.'
},
{
 id:'circular',group:0,title:'Movimento circular uniforme',description:'Acompanhe o patinho em uma órbita circular com rapidez constante.',
 params:[param('r','Raio','m',.5,8,.1,2),param('w','Velocidade angular','rad/s',.2,5,.1,1.5),mass],
 duration:({w})=>2*PI/w,
 run:({r,w,m},t)=>({readings:[reading('Rapidez',r*w,'m/s'),reading('Aceleração centrípeta',r*w*w,'m/s²'),reading('Força centrípeta',m*r*w*w,'N')],plots:[timePlot('Posição (m)',2*PI/w,graph('x',s=>r*Math.cos(w*s)),graph('y',s=>r*Math.sin(w*s)))],scene:{orbit:w*t}}),
 activity:'Dobre a velocidade angular e veja quanto a aceleração centrípeta aumenta.',equation:'v = ωr e a꜀ = ω²r. A aceleração aponta para o centro.'
},
{
 id:'mola',group:0,title:'Oscilador massa–mola',description:'Observe a troca entre energia cinética e energia potencial elástica.',
 params:[mass,param('k','Constante elástica','N/m',1,80,1,16),param('A','Amplitude','m',.1,3,.1,1)],
 duration:({m,k})=>2*PI*Math.sqrt(m/k),
 run:({m,k,A},t)=>{const w=Math.sqrt(k/m),T=2*PI/w,position=s=>A*Math.cos(w*s),elastic=s=>k*position(s)**2/2;return {readings:[reading('Posição',position(t),'m'),reading('Período',T,'s'),reading('Energia total',k*A*A/2,'J')],plots:[timePlot('Energia (J)',T,graph('Elástica',elastic),graph('Cinética',s=>k*A*A/2-elastic(s)))],scene:{positions:[position(t)],min:-A*1.2,max:A*1.2}};},
 activity:'Aumente a massa mantendo k fixo e compare o período.',equation:'T = 2π√(m/k). O modelo despreza atrito e usa a lei de Hooke.'
},
{
 id:'pendulo',group:0,title:'Pêndulo simples',description:'Explore o período na aproximação de pequenas oscilações.',
 params:[param('L','Comprimento','m',.2,8,.1,2),g,param('A','Ângulo inicial','°',1,15,1,10)],
 duration:({L,g})=>2*PI*Math.sqrt(L/g),
 run:({L,g,A},t)=>{const w=Math.sqrt(g/L);const pos=s=>A*Math.cos(w*s);return {readings:[reading('Ângulo',pos(t),'°'),reading('Período',2*PI/w,'s')],plots:[timePlot('Ângulo (°)',2*PI/w,graph('θ',pos))],scene:{pendulum:pos(t)*PI/180}};},
 activity:'Multiplique o comprimento por quatro e compare os períodos.',equation:'θ(t) ≈ θ₀ cos(√(g/L)t). Aproximação válida para ângulos pequenos.'
},
{
 id:'forca',group:0,title:'Força resultante e atrito',description:'Empurre um patinho sobre uma superfície horizontal.',
 params:[mass,g,param('F','Força aplicada','N',0,100,1,20),param('mus','Atrito estático μₛ','',0,1,.01,.5),param('ratio','Razão μₖ/μₛ','',0,1,.01,.7)],
 run:({m,g,F,mus,ratio})=>{const limit=mus*m*g;const friction=F<=limit?F:ratio*limit;return {readings:[reading('Situação',F<=limit?'Repouso':'Deslizamento'),reading('Atrito',friction,'N'),reading('Aceleração',(F-friction)/m,'m/s²')],plots:[plot('Força aplicada (N)','Atrito (N)',0,Math.max(100,limit*1.1),graph('Atrito',f=>f<=limit?f:ratio*limit))]};},
 activity:'Eleve a força aos poucos até ultrapassar o atrito estático máximo.',equation:'Em repouso, Fₐₜ = F aplicada até μₛmg. No deslizamento, Fₐₜ = μₖmg.'
},
{
 id:'colisao',group:0,title:'Colisões em uma dimensão',description:'Compare o movimento de dois patinhos antes e depois de uma colisão.',
 params:[param('m1','Massa do patinho 1','kg',.2,10,.1,2),param('m2','Massa do patinho 2','kg',.2,10,.1,3),param('v1','Rapidez inicial para a direita','m/s',.5,8,.1,4),param('v2','Rapidez inicial para a esquerda','m/s',0,8,.1,2),param('e','Coeficiente de restituição','',0,1,.01,1)],
 duration:()=>4,
 run:({m1,m2,v1,v2,e},t)=>{const center=(m1*v1-m2*v2)/(m1+m2),relative=e*(v1+v2),u1=center-m2*relative/(m1+m2),u2=center+m1*relative/(m1+m2);return {readings:[reading('Velocidade final 1',u1,'m/s'),reading('Velocidade final 2',u2,'m/s'),reading('Energia dissipada',.5*m1*m2/(m1+m2)*(v1+v2)**2*(1-e*e),'J')],plots:[timePlot('Velocidade (m/s)',4,graph('Patinho 1',s=>s<2?v1:u1),graph('Patinho 2',s=>s<2?-v2:u2))],scene:{positions:[t<2?v1*(t-2)-.55:u1*(t-2)-.55,t<2?-v2*(t-2)+.55:u2*(t-2)+.55],min:Math.min(-2*v1-.55,2*u1-.55,2*u2+.55)-2,max:Math.max(2*v2+.55,2*u1-.55,2*u2+.55)+2}};},
 activity:'Compare e = 1 com e = 0. Verifique como mudam as velocidades finais e a energia dissipada.',equation:'O momento linear total é conservado. A rapidez relativa após a colisão vale e vezes a rapidez relativa de aproximação.'
},
{
 id:'energia',group:0,title:'Conservação da energia mecânica',description:'Compare as energias de um patinho descendo sem dissipação.',
 params:[mass,g,param('H','Altura inicial','m',1,40,1,12),param('v','Rapidez inicial','m/s',0,15,.1,2),param('fraction','Fração da altura inicial','%',0,100,1,40)],
 run:({m,g,H,v,fraction})=>{const total=m*g*H+m*v*v/2,h=H*fraction/100;return {readings:[reading('Energia potencial',m*g*h,'J'),reading('Energia cinética',total-m*g*h,'J'),reading('Rapidez',Math.sqrt(v*v+2*g*(H-h)),'m/s')],plots:[plot('Altura (m)','Energia (J)',0,H,graph('Potencial',y=>m*g*y),graph('Cinética',y=>total-m*g*y),graph('Total',()=>total))],scene:{positions:[h],min:0,max:H,vertical:true}};},
 activity:'Reduza a altura e acompanhe quanto de energia potencial se transforma em cinética.',equation:'E = mgh + mv²/2 é constante na ausência de dissipação.'
},
{
 id:'gravidade',group:0,title:'Gravitação e satélites',description:'Explore a força gravitacional e a velocidade orbital.',
 params:[param('M','Massa do planeta em massas terrestres','',.1,10,.1,1),param('R','Raio do planeta em raios terrestres','',.5,3,.05,1),param('h','Altitude','km',0,30000,100,400),mass],
 run:({M,R,h,m})=>{const mu=3.9860044e14*M,radius=6371000*R,r=radius+h*1000;return {readings:[reading('Gravidade local',mu/r**2,'m/s²'),reading('Força gravitacional',m*mu/r**2,'N'),reading('Rapidez orbital',Math.sqrt(mu/r)/1000,'km/s'),reading('Período',2*PI*Math.sqrt(r**3/mu)/3600,'h')],plots:[plot('Altitude (km)','Gravidade (m/s²)',0,30000,graph('g',z=>mu/(radius+1000*z)**2))]};},
 activity:'Aumente a altitude e compare a gravidade local com o período de uma órbita circular.',equation:'g = GM/r² e v = √(GM/r), com r medido a partir do centro.'
},
{
 id:'torque',group:0,title:'Alavanca e torque',description:'Compare os torques dos dois lados de uma gangorra.',
 params:[g,param('m1','Massa à esquerda','kg',.2,10,.1,2),param('r1','Braço à esquerda','m',.1,4,.1,3),param('m2','Massa à direita','kg',.2,10,.1,3),param('r2','Braço à direita','m',.1,4,.1,2)],
 run:({g,m1,r1,m2,r2})=>({readings:[reading('Torque anti-horário',m1*g*r1,'N·m'),reading('Torque horário',m2*g*r2,'N·m'),reading('Torque resultante',g*(m1*r1-m2*r2),'N·m')],plots:[plot('Braço esquerdo (m)','Torque (N·m)',0,4,graph('Esquerdo',r=>m1*g*r),graph('Direito',()=>m2*g*r2))]}),
 activity:'Encontre duas combinações de massas e braços que equilibrem a gangorra.',equation:'Para forças verticais numa barra horizontal, |τ| = rmg. A barra é ideal e o apoio está no centro.'
},
{
 id:'pressao',group:1,title:'Pressão hidrostática',description:'Explore como a pressão cresce com a profundidade.',
 params:[param('rho','Densidade do líquido','kg/m³',500,1400,10,1000),g,param('h','Profundidade','m',0,20,.1,5),param('p0','Pressão na superfície','kPa',0,150,1,101)],
 run:({rho,g,h,p0})=>({readings:[reading('Pressão hidrostática',rho*g*h/1000,'kPa'),reading('Pressão absoluta',p0+rho*g*h/1000,'kPa')],plots:[plot('Profundidade (m)','Pressão (kPa)',0,20,graph('Absoluta',z=>p0+rho*g*z/1000),graph('Hidrostática',z=>rho*g*z/1000))]}),
 activity:'Compare líquidos de densidades diferentes à mesma profundidade.',equation:'p = p₀ + ρgh para um líquido de densidade constante em repouso.'
},
{
 id:'empuxo',group:1,title:'Empuxo e flutuação',description:'Descubra se o patinho flutua, afunda ou fica em equilíbrio totalmente imerso.',
 params:[mass,g,param('V','Volume do patinho','L',.5,15,.1,4),param('rho','Densidade do líquido','kg/m³',500,1400,10,1000)],
 run:({m,g,V,rho})=>{const maximum=rho*g*V/1000,weight=m*g,fraction=weight/maximum;return {readings:[reading('Peso',weight,'N'),reading('Empuxo em imersão total',maximum,'N'),reading('Situação',Math.abs(fraction-1)<1e-9?'Equilíbrio imerso':fraction<1?'Flutua':'Afunda'),reading('Fração imersa em equilíbrio',fraction<=1+1e-9?Math.min(100,100*fraction):'Sem equilíbrio',fraction<=1+1e-9?'%':'')],plots:[plot('Volume imerso (L)','Força (N)',0,V,graph('Empuxo',v=>rho*g*v/1000),graph('Peso',()=>weight))]};},
 activity:'Mude a gravidade mantendo os demais parâmetros. Observe as forças e a fração imersa.',equation:'E = ρlíquido gVimerso. Na flutuação, o empuxo equilibra o peso.'
},
{
 id:'calor',group:1,title:'Calorimetria e mistura',description:'Encontre a temperatura de equilíbrio de dois corpos.',
 params:[param('m1','Massa do corpo 1','kg',.1,5,.1,1),param('m2','Massa do corpo 2','kg',.1,5,.1,2),param('c1','Calor específico 1','J/(kg·K)',400,4200,10,4180),param('c2','Calor específico 2','J/(kg·K)',400,4200,10,4180),param('T1','Temperatura inicial 1','°C',5,95,1,70),param('T2','Temperatura inicial 2','°C',5,95,1,20)],
 run:({m1,m2,c1,c2,T1,T2})=>{const T=(m1*c1*T1+m2*c2*T2)/(m1*c1+m2*c2);return {readings:[reading('Temperatura de equilíbrio',T,'°C'),reading('Calor recebido pelo corpo 1',m1*c1*(T-T1)/1000,'kJ')],plots:[plot('Temperatura final hipotética (°C)','Calor (kJ)',Math.min(T1,T2)-2,Math.max(T1,T2)+2,graph('Recebido pelo corpo 1',s=>m1*c1*(s-T1)/1000),graph('Cedido pelo corpo 2',s=>m2*c2*(T2-s)/1000))]};},
 activity:'Ajuste as massas para que a temperatura final fique perto da temperatura do corpo mais frio.',equation:'Q₁ + Q₂ = 0 e Q = mcΔT. Sistema isolado, sem mudança de fase.'
},
{
 id:'dilatacao',group:1,title:'Dilatação térmica linear',description:'Meça a variação de comprimento de uma barra aquecida ou resfriada.',
 params:[param('L','Comprimento inicial','m',.1,10,.1,2),param('alpha','Coeficiente α','µm/(m·K)',1,40,.1,12),param('dT','Variação de temperatura','K',-100,200,1,80)],
 run:({L,alpha,dT})=>({readings:[reading('Variação de comprimento',L*alpha*dT/1000,'mm'),reading('Comprimento final',L*(1+alpha*dT/1e6),'m')],plots:[plot('Variação de temperatura (K)','Dilatação (mm)',-100,200,graph('ΔL',dt=>L*alpha*dt/1000))]}),
 activity:'Compare barras com o dobro do comprimento inicial para o mesmo aquecimento.',equation:'ΔL = αL₀ΔT com α constante.'
},
{
 id:'gas',group:1,title:'Gás ideal e diagrama P–V',description:'Compare curvas isotérmicas, isobáricas e isocóricas.',
 params:[param('n','Quantidade de gás','mol',.1,3,.1,1),param('T','Temperatura inicial','K',150,650,5,300),param('V','Volume inicial','L',5,60,.5,25)],
 run:({n,T,V})=>{const P=n*8.314*T/V;return {readings:[reading('Pressão inicial',P,'kPa'),reading('Volume inicial',V,'L'),reading('Temperatura inicial',T,'K')],plots:[plot('Volume (L)','Pressão (kPa)',5,65,graph('Isoterma',v=>n*8.314*T/v),graph('Isóbara',()=>P)),plot('Temperatura (K)','Pressão isocórica (kPa)',100,700,graph('Isócora',temp=>n*8.314*temp/V))]};},
 activity:'Mude a temperatura e veja como a isoterma se desloca.',equation:'PV = nRT. A isócora é mostrada em função da temperatura porque seu volume é constante.'
},
{
 id:'ondas',group:2,title:'Onda progressiva',description:'Observe uma onda senoidal e a oscilação local do patinho.',
 params:[param('A','Amplitude','m',.1,2,.1,.8),param('f','Frequência','Hz',.2,3,.1,1),param('v','Velocidade da onda','m/s',1,12,.1,4),param('x','Posição do patinho','m',0,12,.1,4)],
 duration:({f})=>2/f,
 run:({A,f,v,x},t)=>{const wave=s=>A*Math.sin(2*PI*f*(s/v-t));return {readings:[reading('Comprimento de onda',v/f,'m'),reading('Período',1/f,'s'),reading('Deslocamento do patinho',wave(x),'m')],plots:[plot('Posição (m)','Deslocamento (m)',0,12,graph('Onda',wave))],scene:{positions:[wave(x)],min:-A,max:A,vertical:true}};},
 activity:'Mantenha a velocidade fixa e dobre a frequência. Compare a distância entre cristas.',equation:'λ = v/f e y = A sen[2πf(x/v − t)].'
},
{
 id:'interferencia',group:2,title:'Superposição e interferência',description:'Some duas oscilações de mesma frequência e fases ajustáveis.',
 params:[param('A','Amplitude da primeira onda','m',.1,3,.1,1),param('B','Amplitude da segunda onda','m',.1,3,.1,1),param('f','Frequência','Hz',.2,3,.1,1),param('phase','Diferença de fase','°',0,360,1,90)],
 run:({A,B,f,phase})=>{const d=phase*PI/180,y1=t=>A*Math.sin(2*PI*f*t),y2=t=>B*Math.sin(2*PI*f*t+d);return {readings:[reading('Amplitude resultante',Math.sqrt(Math.max(0,A*A+B*B+2*A*B*Math.cos(d))),'m')],plots:[timePlot('Deslocamento (m)',2/f,graph('Soma',t=>y1(t)+y2(t)),graph('Onda 1',y1),graph('Onda 2',y2))]};},
 activity:'Iguale as amplitudes e compare as fases de 0° e 180°.',equation:'O deslocamento resultante é a soma algébrica dos deslocamentos individuais.'
},
{
 id:'corda',group:2,title:'Ondas estacionárias numa corda',description:'Veja os nós e ventres de uma corda fixa nas duas extremidades.',
 params:[param('L','Comprimento','m',.5,8,.1,3),param('F','Tração','N',1,100,1,25),param('mu','Densidade linear','g/m',1,50,1,10),param('n','Harmônico','',1,8,1,2),param('A','Amplitude','cm',1,30,1,10)],
 duration:({L,F,mu,n})=>2*L/(n*Math.sqrt(1000*F/mu)),
 run:({L,F,mu,n,A},t)=>{const speed=Math.sqrt(1000*F/mu),f=n*speed/(2*L);const shape=x=>A*Math.sin(n*PI*x/L);return {readings:[reading('Velocidade',speed,'m/s'),reading('Frequência',f,'Hz'),reading('Comprimento de onda',2*L/n,'m'),reading('Nós incluindo extremidades',n+1)],plots:[{...plot('Posição (m)','Deslocamento (cm)',0,L,graph('Corda',x=>shape(x)*Math.cos(2*PI*f*t))), bounds:[-A,A]}]};},
 activity:'Aumente o harmônico e conte os nós, que permanecem parados.',equation:'v = √(F/μ), λₙ = 2L/n e fₙ = v/λₙ.'
},
{
 id:'doppler',group:2,title:'Efeito Doppler sonoro',description:'Compare a frequência percebida na aproximação e no afastamento.',
 params:[param('f','Frequência emitida','Hz',100,1200,10,440),param('c','Velocidade do som','m/s',300,370,1,343),param('source','Rapidez da fonte','m/s',0,80,1,25),param('observer','Rapidez do observador','m/s',0,60,1,0)],
 run:({f,c,source,observer})=>({readings:[reading('Quando se aproximam',f*(c+observer)/(c-source),'Hz'),reading('Quando se afastam',f*(c-observer)/(c+source),'Hz')],plots:[plot('Rapidez da fonte (m/s)','Frequência percebida (Hz)',0,80,graph('Aproximação',v=>f*(c+observer)/(c-v)),graph('Afastamento',v=>f*(c-observer)/(c+v)))]}),
 activity:'Compare o efeito de mover somente a fonte com o de mover somente o observador.',equation:'Na aproximação f′ = f(c + vobs)/(c − vfonte). No afastamento, invertem-se os sinais.'
},
{
 id:'luz',group:2,title:'Refração e reflexão total',description:'Veja o que ocorre com um raio ao cruzar a interface de dois meios transparentes.',
 params:[param('n1','Índice do primeiro meio','',1,2.5,.01,1.5),param('n2','Índice do segundo meio','',1,2.5,.01,1),param('angle','Ângulo de incidência','°',0,89,1,30)],
 run:({n1,n2,angle})=>{const critical=n1>n2?Math.asin(n2/n1)*180/PI:null;const ratio=n1/n2*Math.sin(angle*PI/180),refraction=ratio<=1?Math.asin(ratio)*180/PI:null;return {readings:[reading('Ângulo refratado',refraction===null?'Reflexão total':refraction,refraction===null?'':'°'),reading('Ângulo crítico',critical??'Sem ângulo crítico',critical===null?'':'°')],plots:[plot('Incidência (°)','Ângulo (°)',0,89,graph('Refratado',a=>{const s=n1/n2*Math.sin(a*PI/180);return s<=1?Math.asin(s)*180/PI:NaN;}),graph('Refletido',a=>a))],scene:{ray:[angle,refraction]}};},
 activity:'Comece com o primeiro meio mais refringente e aumente o ângulo até desaparecer o raio transmitido.',equation:'n₁ sen θ₁ = n₂ sen θ₂. Os ângulos são medidos a partir da normal à interface.'
},
{
 id:'lente',group:2,title:'Lente delgada',description:'Observe como a distância do objeto altera a posição e a orientação da imagem.',
 params:[param('f','Distância focal em módulo','cm',3,30,1,10),param('type','Tipo (−1 divergente, +1 convergente)','',-1,1,2,1),param('p','Distância do objeto','cm',2,60,1,20),param('H','Altura do objeto','cm',.5,8,.5,3)],
 run:({f,type,p,H})=>{const focal=f*type;const image=d=>Math.abs(d-focal)<.4?NaN:focal*d/(d-focal);const q=image(p);return {readings:[reading('Distância da imagem',Number.isFinite(q)?q:'Imagem no infinito',Number.isFinite(q)?'cm':''),reading('Aumento linear',Number.isFinite(q)?-q/p:'Indefinido'),reading('Altura orientada da imagem',Number.isFinite(q)?-q*H/p:'Indefinida',Number.isFinite(q)?'cm':'')],plots:[{...plot('Distância do objeto (cm)','Distância da imagem (cm)',2,60,graph('q',image)),bounds:[-100,100]}]};},
 activity:'Use uma lente convergente e passe o objeto de fora para dentro do foco. Observe o sinal do aumento.',equation:'1/f = 1/p + 1/q e A = −q/p. O modelo usa raios paraxiais.'
},
{
 id:'coulomb',group:3,title:'Eletrostática e lei de Coulomb',description:'Compare a atração e a repulsão de duas cargas puntiformes.',
 params:[param('q1','Carga 1','µC',-10,10,.1,2),param('q2','Carga 2','µC',-10,10,.1,-3),param('r','Separação','m',.1,2,.01,.5)],
 run:({q1,q2,r})=>{const force=.00898755*q1*q2;return {readings:[reading('Módulo da força',Math.abs(force)/r**2,'N'),reading('Interação',force===0?'Força nula':force<0?'Atração':'Repulsão')],plots:[plot('Separação (m)','Força com sinal (N)',.1,2,graph('F',d=>force/d**2))]};},
 activity:'Dobre a distância e veja quanto diminui o módulo da força. Depois inverta o sinal de uma carga.',equation:'F = kq₁q₂/r² com sinal positivo para repulsão. O modelo usa o vácuo.'
},
{
 id:'campo',group:3,title:'Campo e potencial elétricos',description:'Analise o campo de uma carga e o potencial em torno dela.',
 params:[param('q','Carga fonte','µC',-10,10,.1,3),param('probe','Carga de prova','nC',-10,10,.1,2),param('r','Distância','m',.1,3,.01,1)],
 run:({q,probe,r})=>{const kq=8987.55*q;return {readings:[reading('Campo radial',kq/r**2,'N/C'),reading('Potencial',kq/r,'V'),reading('Força radial na carga de prova',kq*probe/(r*r*1000),'µN')],plots:[plot('Distância (m)','Campo (N/C)',.1,3,graph('E radial',d=>kq/d**2)),plot('Distância (m)','Potencial (V)',.1,3,graph('V',d=>kq/d))]};},
 activity:'Inverta a carga de prova. Observe o que muda na força, no campo e no potencial.',equation:'Eᵣ = kq/r² e V = kq/r. O potencial é zero no infinito.'
},
{
 id:'ohm',group:3,title:'Lei de Ohm e potência',description:'Relacione tensão, corrente e potência em um resistor ôhmico.',
 params:[param('V','Tensão','V',0,24,.1,12),param('R','Resistência','Ω',1,100,1,12)],
 run:({V,R})=>({readings:[reading('Corrente',V/R,'A'),reading('Potência',V*V/R,'W')],plots:[plot('Tensão (V)','Corrente (A)',0,24,graph('I',u=>u/R)),plot('Tensão (V)','Potência (W)',0,24,graph('P',u=>u*u/R))]}),
 activity:'Dobre a tensão e compare os fatores pelos quais aumentam a corrente e a potência.',equation:'I = V/R e P = VI = V²/R.'
},
{
 id:'circuito',group:3,title:'Resistores em série e em paralelo',description:'Compare duas associações com a mesma fonte de tensão.',
 params:[param('V','Tensão da fonte','V',1,24,.1,12),param('R1','Resistor 1','Ω',1,100,1,10),param('R2','Resistor 2','Ω',1,100,1,20)],
 run:({V,R1,R2})=>{const series=R1+R2,parallel=R1*R2/(R1+R2);return {readings:[reading('Resistência em série',series,'Ω'),reading('Resistência em paralelo',parallel,'Ω'),reading('Corrente total em série',V/series,'A'),reading('Corrente total em paralelo',V/parallel,'A')],plots:[plot('Tensão da fonte (V)','Corrente total (A)',0,24,graph('Série',u=>u/series),graph('Paralelo',u=>u/parallel))]};},
 activity:'Iguale os resistores e compare a corrente total nas duas associações.',equation:'Em série Rₑq = R₁ + R₂. Em paralelo 1/Rₑq = 1/R₁ + 1/R₂.'
},
{
 id:'capacitor',group:3,title:'Carga e descarga de capacitor',description:'Observe a evolução da tensão em um circuito RC.',
 params:[param('V','Tensão da fonte','V',1,24,.1,12),param('R','Resistência','kΩ',.1,20,.1,5),param('C','Capacitância','µF',10,1000,10,200)],
 duration:({R,C})=>5*R*C/1000,
 run:({V,R,C},t)=>{const tau=R*C/1000;const falling=s=>V*Math.exp(-s/tau);return {readings:[reading('Constante de tempo',tau,'s'),reading('Tensão durante a carga',V-falling(t),'V'),reading('Tensão durante a descarga',falling(t),'V')],plots:[timePlot('Tensão (V)',5*tau,graph('Carga',s=>V-falling(s)),graph('Descarga',falling))]};},
 activity:'Dobre a capacitância e compare o tempo para chegar à mesma fração da tensão final.',equation:'τ = RC. Na carga, V꜀ = V(1 − e^(−t/τ)). Na descarga, V꜀ = Ve^(−t/τ).'
},
{
 id:'inducao',group:3,title:'Indução eletromagnética',description:'Veja a tensão induzida por uma bobina que gira em um campo magnético uniforme.',
 params:[param('N','Espiras','',1,300,1,100),param('B','Campo magnético','T',.01,1,.01,.2),param('A','Área da espira','cm²',1,300,1,50),param('f','Frequência de rotação','Hz',.2,20,.1,2),param('phase','Fase inicial','°',0,360,1,0)],
 duration:({f})=>2/f,
 run:({N,B,A,f,phase},t)=>{const amp=N*B*A/10000,w=2*PI*f,d=phase*PI/180;const emf=s=>amp*w*Math.sin(w*s+d);return {readings:[reading('Fluxo concatenado',amp*Math.cos(w*t+d),'Wb·espira'),reading('Tensão instantânea',emf(t),'V'),reading('Tensão máxima',amp*w,'V')],plots:[timePlot('Tensão (V)',2/f,graph('Força eletromotriz',emf))]};},
 activity:'Dobre a frequência de rotação e observe o que acontece com o pico da tensão.',equation:'Φ꜀ = NBA cos(ωt + φ) e ε = −dΦ꜀/dt.'
},
{
 id:'fotoeletrico',group:4,title:'Efeito fotoelétrico',description:'Explore o limiar de emissão de elétrons por um metal iluminado.',
 params:[param('lambda','Comprimento de onda','nm',150,900,5,300),param('work','Função trabalho','eV',1,6,.1,2.3),param('power','Potência luminosa incidente','mW',.1,10,.1,2)],
 run:({lambda,work,power})=>{const energy=1239.842/lambda;return {readings:[reading('Energia do fóton',energy,'eV'),reading('Energia cinética máxima',energy>=work?energy-work:'Sem emissão',energy>=work?'eV':''),reading('Fótons incidentes por segundo',power*1e-3/(energy*1.602176634e-19),'s⁻¹'),reading('Comprimento de onda limite',1239.842/work,'nm')],plots:[plot('Energia do fóton (eV)','Energia cinética máxima (eV)',1,9,graph('Elétron',e=>e>=work?e-work:NaN))]};},
 activity:'Aumente a potência com o comprimento de onda acima do limite. Verifique se o metal começa a emitir.',equation:'Kₘₐₓ = hf − Φ, com emissão quando hf ≥ Φ. A potência altera o número de fótons incidentes.'
},
{
 id:'decaimento',timeUnit:'h',group:4,title:'Decaimento radioativo',description:'Acompanhe o número esperado de núcleos que ainda não decaíram.',
 params:[param('N','Número inicial de núcleos','',100,10000,100,1600),param('half','Meia-vida','h',.5,24,.5,4)],
 duration:({half})=>5*half,
 run:({N,half},t)=>{const remaining=s=>N*2**(-s/half);return {readings:[reading('Núcleos restantes esperados',remaining(t)),reading('Fração restante',100*remaining(t)/N,'%'),reading('Atividade esperada',Math.log(2)*remaining(t)/half/3600,'Bq')],plots:[plot('Tempo (h)','Número de núcleos',0,5*half,graph('Restantes',remaining),graph('Decaídos',s=>N-remaining(s)))]};},
 activity:'Pause na segunda meia-vida e confira que resta um quarto da quantidade inicial.',equation:'N(t) = N₀·2^(−t/T½). A curva representa uma média estatística.'
},
{
 id:'relatividade',group:4,title:'Dilatação do tempo e contração do comprimento',description:'Compare medidas entre referenciais inerciais em movimento relativo.',
 params:[param('beta','Velocidade em frações de c','',0,.99,.01,.6),param('tau','Intervalo próprio de tempo','s',1,60,1,10),param('L','Comprimento próprio','m',1,100,1,20)],
 run:({beta,tau,L})=>{const gamma=1/Math.sqrt(1-beta*beta);return {readings:[reading('Fator de Lorentz',gamma),reading('Intervalo no outro referencial',gamma*tau,'s'),reading('Comprimento na direção do movimento',L/gamma,'m')],plots:[plot('Velocidade relativa v/c','Razão entre medidas',0,.99,graph('Δt/Δτ',b=>1/Math.sqrt(1-b*b)),graph('L/L₀',b=>Math.sqrt(1-b*b)))]};},
 activity:'Compare as razões para 0,1c e 0,9c. Veja quando a diferença passa a ser perceptível.',equation:'Δt = γΔτ para dois eventos no mesmo ponto do referencial próprio. L = L₀/γ para extremidades registradas simultaneamente no referencial que mede L.'
}
];
