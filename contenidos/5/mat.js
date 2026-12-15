/* Pizarra Lumi · contenidos de 5° grado · Matemática
   Fuente: Diseño Curricular PBA 2018 (segundo ciclo, 5° año) y NAP Segundo Ciclo. */
LUMI.contenido(5,'mat',({R,pick,mix,fmt,mc,near})=>{
 const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a*b/gcd(a,b);
 const dec=(v,d=2)=>v.toFixed(d).replace('.',',');
 return {
 habilidades:[
  ['5-MAT-01','Números grandes: millones',['4-MAT-01']],
  ['5-MAT-02','Operaciones combinadas y problemas de varios pasos',['4-MAT-05']],
  ['5-MAT-03','Múltiplos, divisores y criterios de divisibilidad',['4-MAT-06']],
  ['5-MAT-04','Fracciones equivalentes y comparación',['4-MAT-07']],
  ['5-MAT-05','Suma y resta de fracciones',['5-MAT-04']],
  ['5-MAT-06','Números decimales: comparar, sumar y restar',['4-MAT-08']],
  ['5-MAT-07','Proporcionalidad directa',['5-MAT-02']],
  ['5-MAT-08','Ángulos y triángulos',['4-MAT-09']],
  ['5-MAT-09','Perímetro y área del rectángulo',['5-MAT-02']],
  ['5-MAT-10','Medidas: longitud, peso y capacidad (SIMELA)',['4-MAT-10']]],
 diag:['5-MAT-01','5-MAT-02','5-MAT-04','5-MAT-06'],
 gen:{
  '5-MAT-01':()=>{const m=R(1,99),k=R(1,999),n=m*1e6+k*1000;
   if(Math.random()<.5)return mc(`¿Cuál es el número "${m} millones ${k} mil"?`,fmt(n),[fmt(m*1e5+k*1000),fmt(m*1e6+k*100),fmt(m*1e7+k*1000),fmt(m*1e6+k)],['Un millón tiene 6 ceros: 1.000.000.','Después de los millones vienen 3 cifras de miles y 3 de unidades.','Completá con ceros los lugares vacíos.']);
   const a=n,b=n+pick([1,10,1000,100000])*pick([1,-1]);return mc(`¿Cuál de estos números es el mayor?`,fmt(Math.max(a,b,a-1e6>0?a-1e6:a-1)),[fmt(Math.min(a,b)),fmt(a-1e6>0?a-1e6:a-1)],['Compará primero la cantidad de cifras.','Si tienen las mismas cifras, compará de izquierda a derecha.','La primera cifra distinta decide.'])},
  '5-MAT-02':()=>{const a=R(2,30),b=R(2,9),c=R(2,9),v=R(0,1);
   if(v)return mc(`Resolvé: ${a} + ${b} × ${c}`,a+b*c,[(a+b)*c,a*b+c,a+b+c],['Primero se resuelven las multiplicaciones y divisiones.',`Hacé ${b} × ${c} primero.`,'Después sumá.']);
   const p=R(3,9)*10,q=R(2,6),k=R(1,5)*100,t=p*q;return mc(pick([`Ana compra ${q} remeras de $${p} cada una y paga con $${fmt(t+k)}. ¿Cuánto vuelto recibe?`,`Un club compra ${q} pelotas a $${p} cada una. Tenía $${fmt(t+k)}. ¿Cuánto le queda?`]),'$'+fmt(k),['$'+fmt(t),'$'+fmt(k+p),'$'+fmt(t+k-p)],['Son dos pasos: primero cuánto gasta, después cuánto queda.',`Gasta ${q} × ${p}.`,'Restá lo gastado a lo que tenía.'])},
  '5-MAT-03':()=>{const v=R(0,2);
   if(v===0){const a=R(2,10),b=R(2,12);if(a===b)return mc(`¿Cuál es el múltiplo común menor de ${a} y ${a*2}?`,a*2,[a,a*4,a*3],['Un múltiplo común está en las dos tablas.',`Escribí la tabla del ${a} y la del ${a*2}.`,'Buscá el primero que aparece en las dos.']);const m=lcm(a,b);return mc(`Un colectivo pasa cada ${a} minutos y otro cada ${b}. Si salieron juntos, ¿en cuántos minutos vuelven a coincidir por primera vez?`,m,[a*b===m?m+a:a*b,a+b,Math.max(a,b)],['Buscá un número que esté en la tabla de los dos.',`Escribí los múltiplos de ${Math.max(a,b)} y fijate cuál es múltiplo de ${Math.min(a,b)}.`,'Es el múltiplo común más chico.'])}
   const d=pick([2,3,5,9,10]),n=d*R(12,111),no=n+R(1,d-1)||n+1;const crit={2:'termina en cifra par',3:'la suma de sus cifras es múltiplo de 3',5:'termina en 0 o en 5',9:'la suma de sus cifras es múltiplo de 9',10:'termina en 0'};
   return mc(`¿Cuál de estos números es divisible por ${d}?`,fmt(n),[fmt(no),fmt(n+1===no?n+2:n+1),fmt(n-1)].filter(x=>+x.replace(/\./g,'')%d),[`Un número es divisible por ${d} si ${crit[d]}.`,'Probá el criterio con cada opción.','Si al dividir sobra algo, no es divisible.'])},
  '5-MAT-04':()=>{const b=R(2,9),a=R(1,b-1),k=R(2,5);
   if(Math.random()<.6)return mc(`¿Qué fracción es equivalente a ${a}/${b}?`,`${a*k}/${b*k}`,[`${a+k}/${b+k}`,`${a*k}/${b}`,`${a}/${b*k}`,`${b}/${a}`],['Las fracciones equivalentes representan la misma cantidad.','Multiplicá el numerador y el denominador por el mismo número.',`Probá multiplicar ${a} y ${b} por ${k}.`]);
   const d=R(3,12),x=R(1,d-1),y=x===d-1?x-1:x+1;if(y<1)return mc(`¿Cuál es mayor: 1/2 o 1/4?`,'1/2',['1/4','Son iguales'],['Si el numerador es igual, mirá el denominador.','Partir en más partes da partes más chicas.','Media pizza es más que un cuarto.']);return mc(`¿Cuál es mayor: ${x}/${d} o ${y}/${d}?`,`${Math.max(x,y)}/${d}`,[`${Math.min(x,y)}/${d}`,'Son iguales'],['Tienen el mismo denominador: las partes son del mismo tamaño.','Entonces gana la que tiene más partes.','Compará los numeradores.'])},
  '5-MAT-05':()=>{const d=R(3,10),a=R(1,d-2),b=R(1,d-1-a),two=Math.random()<.4;
   if(two){const d2=d*2,c=R(1,d2-2*a-1>0?d2-2*a-1:1);return mc(`Resolvé: ${a}/${d} + ${c}/${d2}`,`${2*a+c}/${d2}`,[`${a+c}/${d+d2}`,`${a+c}/${d2}`,`${2*a+c}/${d}`],['Para sumar, las fracciones tienen que tener el mismo denominador.',`Pasá ${a}/${d} a ${d2}avos multiplicando arriba y abajo por 2.`,'Después sumá solo los numeradores.'])}
   return Math.random()<.5?mc(`Resolvé: ${a}/${d} + ${b}/${d}`,`${a+b}/${d}`,[`${a+b}/${2*d}`,`${a*b}/${d}`,`${a+b+1}/${d}`],['Si el denominador es igual, se suman los numeradores.','El denominador se mantiene.',`${a} + ${b} = ?`])
   :mc(`Resolvé: ${a+b}/${d} − ${b}/${d}`,`${a}/${d}`,[`${a}/${2*d}`,`${a+1}/${d}`,`${a+b}/${d-b>0?d-b:d+1}`],['Con el mismo denominador, se restan los numeradores.','El denominador no cambia.',`${a+b} − ${b} = ?`])},
  '5-MAT-06':()=>{const v=R(0,2);
   if(v===0){const a=R(10,99)/10,b=R(100,999)/100;if(a===b)return mc('¿Cuál es mayor: 2,5 o 2,35?','2,5',['2,35','Son iguales'],['Compará primero la parte entera.','Después los décimos.','2,5 es lo mismo que 2,50.']);return mc(`¿Cuál es mayor: ${dec(a,1)} o ${dec(b)}?`,a>b?dec(a,1):dec(b),[a>b?dec(b):dec(a,1),'Son iguales'],['Compará primero la parte entera.','Si es igual, compará los décimos, después los centésimos.',`Podés escribir ${dec(a,1)} como ${dec(a)}.`])}
   const a=R(100,999)/100,b=R(100,999)/100;if(v===1)return mc(`Resolvé: ${dec(a)} + ${dec(b)}`,dec(a+b),[dec(a+b+0.1),dec(a+b-0.01),dec(a+b+1)],['Encolumná las comas una debajo de la otra.','Sumá los centésimos, después los décimos y después los enteros.','Si los centésimos pasan de 10, te llevás 1 décimo.']);
   const x=Math.max(a,b),y=Math.min(a,b);return mc(`Un rollo de tela mide ${dec(x)} m y se cortan ${dec(y)} m. ¿Cuánto queda?`,dec(x-y)+' m',[dec(x-y+0.1)+' m',dec(x+y)+' m',dec(Math.abs(x-y-0.01))+' m'],['Se corta: hay que restar.','Encolumná las comas.','Comprobá sumando lo que queda + lo cortado.'])},
  '5-MAT-07':()=>{const q=R(2,5),p=R(3,30)*10,k=R(2,4),n=q*k,v=R(0,2);
   const [txt,res,u]=v===0?[`Si ${q} cuadernos cuestan $${fmt(q*p)}, ¿cuánto cuestan ${n} cuadernos?`,n*p,'$']:v===1?[`Con ${q} kg de harina se hacen ${q*3} pizzas. ¿Cuántas pizzas se hacen con ${n} kg?`,n*3,'']:[`Un auto recorre ${fmt(q*p)} km en ${q} horas, siempre a la misma velocidad. ¿Cuántos km recorre en ${n} horas?`,n*p,''];
   const f=x=>u+fmt(x);const base=res/k;return mc(txt,f(res),[f(res+base),f(base+n),f(res*2)],[`Si la cantidad se multiplica por ${k}, el resultado también.`,'Podés averiguar primero cuánto corresponde a 1.','Armá una tabla: 1, 2, 3… y completala.'])},
  '5-MAT-08':()=>{const v=R(0,1);
   if(v===0){const a=R(30,100),b=R(20,150-a),c=180-a-b;return mc(`Un triángulo tiene dos ángulos de ${a}° y ${b}°. ¿Cuánto mide el tercero?`,c+'°',[(c+10)+'°',(360-a-b)+'°',(a+b)+'°'],['Los tres ángulos de un triángulo suman 180°.',`Sumá ${a} + ${b}.`,'Restale ese resultado a 180.'])}
   const g=pick([[R(10,80),'agudo'],[90,'recto'],[R(95,170),'obtuso'],[180,'llano']]);return mc(`Un ángulo de ${g[0]}° es…`,g[1],['agudo','recto','obtuso','llano'].filter(x=>x!==g[1]),['Agudo: menos de 90°. Recto: 90°.','Obtuso: más de 90° y menos de 180°.','Llano: 180°, como una línea recta.'])},
  '5-MAT-09':()=>{const b=R(3,25),h=R(2,15),v=R(0,2);
   const obj=pick(['Una huerta','Un patio','Una alfombra','Una hoja','Un cantero','Una cancha']);
   if(v===0)return mc(`${obj} rectangular mide ${b} m de largo y ${h} m de ancho. ¿Cuál es su perímetro?`,`${2*(b+h)} m`,[`${b*h} m`,`${b+h} m`,`${2*b+h} m`],['El perímetro es el borde: sumá los 4 lados.','Un rectángulo tiene dos lados largos y dos cortos.',`${b} + ${b} + ${h} + ${h}.`]);
   if(v===1)return mc(`${obj} rectangular mide ${b} m de largo y ${h} m de ancho. ¿Cuál es su área?`,`${b*h} m²`,[`${2*(b+h)} m²`,`${b+h} m²`,`${b*h+b} m²`],['El área es lo que ocupa por dentro.','Área del rectángulo = largo × ancho.',`Calculá ${b} × ${h}.`]);
   const l=R(3,20);return mc(`Un cuadrado tiene lados de ${l} cm. ¿Cuál es su perímetro?`,`${4*l} cm`,[`${l*l} cm`,`${2*l} cm`,`${4*l+4} cm`],['El cuadrado tiene 4 lados iguales.','Sumá los 4 lados.',`${l} × 4.`])},
  '5-MAT-10':()=>{const v=R(0,4),n=R(2,9),m=R(1,9);
   const C=[[`${n} km`,'metros',n*1000,'1 km = 1.000 m.'],[`${n} m`,'centímetros',n*100,'1 m = 100 cm.'],[`${n} kg`,'gramos',n*1000,'1 kg = 1.000 g.'],[`${n} litros`,'mililitros',n*1000,'1 litro = 1.000 ml.'],[`${n},${m} kg`,'gramos',n*1000+m*100,'1 kg = 1.000 g; 0,1 kg = 100 g.']][v];
   return mc(`¿Cuántos ${C[1]} son ${C[0]}?`,fmt(C[2]),[fmt(C[2]/10),fmt(C[2]*10),fmt(C[2]+1)],[C[3],'Pasar a una unidad más chica: el número se hace más grande (se multiplica).','Fijate cuántos ceros tiene la equivalencia.'])}},
 banco:{},
 expl:{
  '5-MAT-01':['Un millón es 1.000.000. Los números grandes se leen separando de a 3 cifras desde la derecha.','25.300.000 se lee "veinticinco millones trescientos mil".'],
  '5-MAT-02':['En una cuenta combinada se resuelven primero las multiplicaciones y divisiones, y después las sumas y restas.','5 + 3 × 4 = 5 + 12 = 17.'],
  '5-MAT-03':['Un múltiplo está en la tabla de un número; un divisor lo divide sin que sobre nada. Hay criterios para saber si un número es divisible por 2, 3, 5, 9 o 10.','El 126 es divisible por 3 porque 1 + 2 + 6 = 9.'],
  '5-MAT-04':['Dos fracciones son equivalentes si representan la misma cantidad. Se obtienen multiplicando arriba y abajo por el mismo número.','1/2 = 2/4 = 3/6.'],
  '5-MAT-05':['Para sumar o restar fracciones necesitamos el mismo denominador.','1/4 + 2/4 = 3/4. Y 1/2 + 1/4 = 2/4 + 1/4 = 3/4.'],
  '5-MAT-06':['En los decimales, la coma separa los enteros de los décimos y centésimos. Para sumar, se encolumnan las comas.','3,45 + 1,2 = 3,45 + 1,20 = 4,65.'],
  '5-MAT-07':['Dos cantidades son directamente proporcionales si al doble le corresponde el doble, al triple el triple…','Si 2 alfajores cuestan $600, 6 alfajores (el triple) cuestan $1.800.'],
  '5-MAT-08':['Los ángulos se miden en grados. Los tres ángulos de un triángulo suman 180°.','Si un triángulo tiene ángulos de 60° y 70°, el tercero mide 180 − 130 = 50°.'],
  '5-MAT-09':['El perímetro es el largo del borde (se suman los lados). El área es lo que ocupa por dentro (base × altura).','Un rectángulo de 5 cm por 3 cm: perímetro 16 cm, área 15 cm².'],
  '5-MAT-10':['1 km = 1.000 m; 1 m = 100 cm; 1 kg = 1.000 g; 1 l = 1.000 ml.','2,5 kg = 2.500 g.']},
 chk:{}
}});
