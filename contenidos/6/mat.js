/* Pizarra Lumi · contenidos de 6° grado · Matemática
   Fuente: Diseño Curricular PBA 2018 (segundo ciclo, 6° año) y NAP Segundo Ciclo. */
LUMI.contenido(6,'mat',({R,pick,mix,fmt,mc,near})=>{
 const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a*b/gcd(a,b);
 const dec=(v,d=2)=>(Math.round(v*10**d)/10**d).toFixed(d).replace('.',',');
 const fr=(a,b)=>{const g=gcd(a,b);return b/g===1?String(a/g):`${a/g}/${b/g}`};
 const dz=v=>{const x=Math.round(v*1000)/1000;return Number.isInteger(x)?fmt(x):String(x).replace('.',',')};
 return {
 habilidades:[
  ['6-MAT-01','Sistema de numeración y potencias de 10',['5-MAT-01']],
  ['6-MAT-02','Números primos, múltiplo común menor y divisor común mayor',['5-MAT-03']],
  ['6-MAT-03','Multiplicación y división de fracciones',['5-MAT-05']],
  ['6-MAT-04','Decimales: las cuatro operaciones',['5-MAT-06']],
  ['6-MAT-05','Porcentaje',['5-MAT-07']],
  ['6-MAT-06','Proporcionalidad y escalas',['5-MAT-07']],
  ['6-MAT-07','Triángulos, cuadriláteros y sus ángulos',['5-MAT-08']],
  ['6-MAT-08','Área de triángulos y figuras compuestas',['5-MAT-09']],
  ['6-MAT-09','Volumen y capacidad',['5-MAT-10']],
  ['6-MAT-10','Gráficos y promedio',['5-MAT-02']]],
 diag:['6-MAT-01','6-MAT-03','6-MAT-04','6-MAT-05'],
 gen:{
  '6-MAT-01':()=>{const v=R(0,2);
   if(v===0){const a=R(1,9),b=R(1,9),c=R(1,9);const n=a*1e6+b*1e4+c*100;return mc(`¿Qué número es ${a} × 1.000.000 + ${b} × 10.000 + ${c} × 100?`,fmt(n),[fmt(a*1e6+b*1e3+c*100),fmt(a*1e5+b*1e4+c*100),fmt(a*1e6+b*1e4+c*10)],['Calculá cada parte por separado.','Multiplicar por 10.000 agrega 4 ceros.','Después sumá las tres partes.'])}
   if(v===1){const e=R(2,7);return mc(`¿Cuánto es 10 elevado a la ${e} (10^${e})?`,fmt(10**e),[fmt(10**(e-1)),fmt(10**(e+1)),fmt(10*e)],['10^2 = 10 × 10 = 100.','El exponente dice cuántas veces se multiplica el 10.','Es un 1 seguido de tantos ceros como dice el exponente.'])}
   const n=R(1000,99999)*100;return mc(`Redondeá ${fmt(n)} a los miles.`,fmt(Math.round(n/1000)*1000),[fmt(Math.floor(n/1000)*1000===Math.round(n/1000)*1000?Math.ceil(n/1000)*1000+(n%1000===0?1000:0):Math.floor(n/1000)*1000),fmt(Math.round(n/10000)*10000+1000),fmt(Math.round(n/100)*100+1)],['Mirá la cifra de las centenas.','Si es 5 o más, el mil sube; si es menos de 5, queda igual.','Las cifras de la derecha pasan a ser 0.'])},
  '6-MAT-02':()=>{const v=R(0,2);
   if(v===0){const P=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47],N=[4,6,8,9,10,12,14,15,21,25,27,33,35,39,49,51];return mc('¿Cuál de estos números es primo?',pick(P),mix(N).slice(0,3),['Un número primo solo se divide por 1 y por sí mismo.','Probá dividir por 2, 3, 5 y 7.','Si alguno lo divide sin resto, no es primo.'])}
   const a=R(2,9)*pick([2,3]),b=R(2,9)*pick([2,3]);if(a===b)return mc('¿Cuál es el divisor común mayor entre 12 y 18?',6,[3,2,36],['Escribí los divisores de los dos.','12: 1, 2, 3, 4, 6, 12. 18: 1, 2, 3, 6, 9, 18.','Buscá el mayor que está en las dos listas.']);
   return v===1?mc(`¿Cuál es el divisor común mayor (dcm) entre ${a} y ${b}?`,gcd(a,b),[gcd(a,b)===1?2:1,a*b,lcm(a,b)].filter(x=>x!==gcd(a,b)),['Escribí todos los divisores de cada número.','Buscá los que se repiten.','El mayor de los que se repiten es el dcm.'])
   :mc(`¿Cuál es el múltiplo común menor (mcm) entre ${a} y ${b}?`,lcm(a,b),[a*b===lcm(a,b)?a*b*2:a*b,gcd(a,b),a+b].filter(x=>x!==lcm(a,b)),['Escribí los múltiplos de cada número.','Buscá el primero que aparece en las dos listas.','No siempre es multiplicar los dos números.'])},
  '6-MAT-03':()=>{const b=R(2,7),d=R(2,7),a=R(1,b-1),c=R(1,d-1),v=R(0,2);
   if(v===0)return mc(`Resolvé: ${a}/${b} × ${c}/${d}`,fr(a*c,b*d),[fr(a+c,b+d),fr(a*d,b*c),fr(a*c,b+d)].filter(x=>x!==fr(a*c,b*d)),['Para multiplicar fracciones: numerador por numerador y denominador por denominador.',`${a} × ${c} arriba y ${b} × ${d} abajo.`,'Simplificá si se puede.']);
   if(v===1)return mc(`Resolvé: ${a}/${b} ÷ ${c}/${d}`,fr(a*d,b*c),[fr(a*c,b*d),fr(b*c,a*d),fr(a+d,b+c)].filter(x=>x!==fr(a*d,b*c)),['Dividir es multiplicar por la fracción dada vuelta.',`Da vuelta ${c}/${d}: queda ${d}/${c}.`,'Después multiplicá y simplificá.']);
   const n=b*R(2,9);return mc(`¿Cuánto es ${a}/${b} de ${n}?`,a*n/b,[n/b,a*n,n-a].filter(x=>x!==a*n/b&&x>0),[`Primero calculá 1/${b} de ${n}: ${n} ÷ ${b}.`,`Después multiplicalo por ${a}.`,'"De" en fracciones quiere decir multiplicar.'])},
  '6-MAT-04':()=>{const v=R(0,2);
   if(v===0){const a=R(11,99)/10,k=R(2,9);return mc(`Resolvé: ${dec(a,1)} × ${k}`,dec(a*k,1),[dec(a*k+1,1),dec(a*k/10,2),dec(a+k,1)].filter(x=>x!==dec(a*k,1)),['Multiplicá como si no hubiera coma.','Después poné la coma: un lugar desde la derecha.','Estimá: ¿el resultado es razonable?'])}
   if(v===1){const k=pick([10,100,1000]),a=R(101,999)/100;return mc(`Resolvé: ${dec(a)} × ${fmt(k)}`,dz(a*k),[dz(a*k/10),dz(a*k*10),dz(a*k/100)],[`Multiplicar por ${fmt(k)} corre la coma a la derecha.`,`Corré la coma tantos lugares como ceros tiene ${fmt(k)}.`,'Si faltan cifras, completá con ceros.'])}
   const k=R(2,8),q=R(11,99)/10,t=q*k;return mc(`${k} amigos pagan una cuenta de $${dz(t)} en partes iguales. ¿Cuánto paga cada uno?`,'$'+dz(q),['$'+dz(q+1),'$'+dz(t-k),'$'+dz(q/10)],['Repartir en partes iguales es dividir.',`Dividí ${dec(t,1)} por ${k}.`,'Comprobá multiplicando tu resultado por la cantidad de amigos.'])},
  '6-MAT-05':()=>{const p=pick([10,20,25,50,75,5,15,30]),n=pick([40,80,120,200,300,400,600,1000,1200,2000]),r=p*n/100;
   if(Math.random()<.6)return mc(pick([`¿Cuánto es el ${p}% de ${fmt(n)}?`,`Una campera cuesta $${fmt(n)} y tiene ${p}% de descuento. ¿Cuánto es el descuento?`,`En una escuela de ${fmt(n)} alumnos, el ${p}% va al comedor. ¿Cuántos alumnos van?`]),fmt(r),[fmt(r+(r>=20?10:1)),fmt(r*2),fmt(n-r)].filter(x=>x!==fmt(r)),['Porcentaje = cuántos de cada 100.',`El ${p}% es ${p}/100.`,'10% es dividir por 10; 50% es la mitad; 25% es la cuarta parte.']);
   return mc(`Un juguete cuesta $${fmt(n)}. Con ${p}% de descuento, ¿cuánto se paga?`,'$'+fmt(n-r),['$'+fmt(r),'$'+fmt(n+r),'$'+fmt(n-r/2)],['Primero calculá el descuento.',`El ${p}% de ${fmt(n)}.`,'Después restalo al precio.'])},
  '6-MAT-06':()=>{const v=R(0,1);
   if(v===0){const e=pick([100,1000,10000,50000,100000]),c=R(2,15);const km=c*e/100000,m=c*e/100;return mc(`En un mapa a escala 1:${fmt(e)}, 1 cm representa ${fmt(e)} cm de la realidad. ¿Cuánto representan ${c} cm del mapa?`,m>=1000?dec(km,km%1?1:0).replace(/,0$/,'')+' km':fmt(m)+' m',m>=1000?[fmt(m)+' km',dec(km*10,0)+' km',dec(km/10,2)+' km']:[fmt(m*10)+' m',fmt(m/10)+' m',fmt(c*e)+' m'],['Multiplicá los cm del mapa por la escala.','100 cm = 1 m; 100.000 cm = 1 km.','Pasá el resultado a metros o kilómetros.'])}
   const a=R(2,6),b=a*R(2,4),p=R(2,9)*50;return mc(`Para ${a} personas se usan ${fmt(p)} g de fideos. ¿Cuántos gramos hacen falta para ${b} personas?`,fmt(p*b/a)+' g',[fmt(p+b)+' g',fmt(p*b)+' g',fmt(p*b/a+p)+' g'],['Es una relación de proporcionalidad directa.',`¿Cuántas veces más personas son ${b} que ${a}?`,'Multiplicá los gramos por ese número.'])},
  '6-MAT-07':()=>{const v=R(0,2);
   if(v===0){const a=R(50,130),b=R(40,130),c=R(40,130),d=360-a-b-c;if(d<=10)return mc('Un cuadrilátero tiene ángulos de 90°, 90° y 90°. ¿Cuánto mide el cuarto?','90°',['180°','45°','270°'],['Los ángulos de un cuadrilátero suman 360°.','Sumá los tres que conocés.','Restale a 360.']);return mc(`Un cuadrilátero tiene ángulos de ${a}°, ${b}° y ${c}°. ¿Cuánto mide el cuarto?`,d+'°',[(180-a-b-c+360)+'°'===d+'°'?(d+10)+'°':(d+10)+'°',(d-10)+'°',(a+b+c-180)+'°'].filter(x=>parseInt(x)>0),['Los cuatro ángulos de un cuadrilátero suman 360°.',`Sumá ${a} + ${b} + ${c}.`,'Restale ese resultado a 360.'])}
   if(v===1){const t=pick([['tiene sus tres lados iguales','equilátero'],['tiene dos lados iguales','isósceles'],['tiene los tres lados distintos','escaleno'],['tiene un ángulo de 90°','rectángulo'],['tiene un ángulo de más de 90°','obtusángulo'],['tiene sus tres ángulos menores de 90°','acutángulo']]);return mc(`Un triángulo que ${t[0]} se llama…`,t[1],['equilátero','isósceles','escaleno','rectángulo','obtusángulo','acutángulo'].filter(x=>x!==t[1]).sort(()=>Math.random()-.5).slice(0,3),['Por sus lados: equilátero, isósceles, escaleno.','Por sus ángulos: acutángulo, rectángulo, obtusángulo.','"Equi" = igual; "escaleno" = desigual.'])}
   const q=pick([['tiene 4 lados iguales y 4 ángulos rectos','cuadrado'],['tiene 4 ángulos rectos y lados opuestos iguales','rectángulo'],['tiene 4 lados iguales pero sus ángulos no son rectos','rombo'],['tiene solo un par de lados paralelos','trapecio'],['tiene dos pares de lados paralelos','paralelogramo']]);return mc(`Un cuadrilátero que ${q[0]} es un…`,q[1],['cuadrado','rectángulo','rombo','trapecio','paralelogramo'].filter(x=>x!==q[1]).sort(()=>Math.random()-.5).slice(0,3),['Fijate en los lados: ¿son iguales? ¿paralelos?','Después en los ángulos: ¿son rectos?','El trapecio tiene un solo par de lados paralelos.'])},
  '6-MAT-08':()=>{const b=R(2,20)*2,h=R(2,15),v=R(0,1);
   if(v===0)return mc(`Un triángulo tiene ${b} cm de base y ${h} cm de altura. ¿Cuál es su área?`,`${b*h/2} cm²`,[`${b*h} cm²`,`${b+h} cm²`,`${(b+h)*2} cm²`],['El área del triángulo es base × altura ÷ 2.','Es la mitad de un rectángulo con esa base y altura.',`${b} × ${h} y después dividí por 2.`]);
   const B=R(6,15),H=R(4,10),c=R(2,Math.min(B,H)-1);return mc(`A un rectángulo de ${B} m por ${H} m se le recorta un cuadrado de ${c} m de lado en una esquina. ¿Cuál es el área que queda?`,`${B*H-c*c} m²`,[`${B*H} m²`,`${B*H-c*4} m²`,`${(B+H)*2-c} m²`],['Calculá primero el área del rectángulo entero.','Después el área del cuadrado recortado.','Restá las dos áreas.'])},
  '6-MAT-09':()=>{const a=R(2,10),b=R(2,10),c=R(2,10),v=R(0,1);
   if(v===0)return mc(`Una caja tiene ${a} cm de largo, ${b} cm de ancho y ${c} cm de alto. ¿Cuál es su volumen?`,`${a*b*c} cm³`,[`${a+b+c} cm³`,`${a*b} cm³`,`${2*(a*b+b*c+a*c)} cm³`],['El volumen es cuánto espacio ocupa.','Volumen = largo × ancho × alto.','Multiplicá los tres números.']);
   const l=R(2,9);return mc(`Un recipiente tiene ${l} dm³ de volumen. ¿Cuántos litros entran? (1 dm³ = 1 litro)`,`${l} litros`,[`${l*10} litros`,`${l*1000} litros`,`${l/10} litros`.replace('.',',')],['1 dm³ equivale a 1 litro.','Es la misma cantidad, en otra unidad.','No hay que multiplicar ni dividir.'])},
  '6-MAT-10':()=>{const n=R(3,5),xs=Array.from({length:n},()=>R(2,10));const s=xs.reduce((x,y)=>x+y,0),fix=(n-s%n)%n;xs[0]+=fix;const t=s+fix,p=t/n;
   if(Math.random()<.6)return mc(`Las notas de Juli fueron: ${xs.join(', ')}. ¿Cuál es su promedio?`,String(p),[String(p+1),String(t),String(Math.max(...xs))].filter(x=>x!==String(p)),['El promedio se calcula sumando todo y dividiendo por la cantidad.',`Sumá: ${xs.join(' + ')}.`,`Dividí por ${n}.`]);
   const d=['lunes','martes','miércoles','jueves','viernes'].slice(0,n);const mx=Math.max(...xs),i=xs.indexOf(mx);if(xs.filter(x=>x===mx).length>1)xs[i]+=1;return mc(`En un gráfico de barras se ve cuántos libros se prestaron por día: ${d.map((x,j)=>x+' '+xs[j]).join(', ')}. ¿Qué día se prestaron más?`,d[xs.indexOf(Math.max(...xs))],d.filter((_,j)=>j!==xs.indexOf(Math.max(...xs))).slice(0,3),['Buscá el número más grande.','En un gráfico, es la barra más alta.','Compará los valores de a dos.'])}},
 banco:{},
 expl:{
  '6-MAT-01':['Nuestro sistema es posicional y decimal: cada lugar vale 10 veces más que el de su derecha. Las potencias de 10 son 10, 100, 1.000…','3 × 10.000 + 5 × 100 = 30.500. 10^3 = 1.000.'],
  '6-MAT-02':['Un número primo tiene solo dos divisores: 1 y él mismo. El mcm es el múltiplo común más chico; el dcm, el divisor común más grande.','mcm(4, 6) = 12; dcm(12, 18) = 6.'],
  '6-MAT-03':['Para multiplicar fracciones se multiplican numeradores y denominadores. Para dividir, se multiplica por la inversa.','2/3 × 3/5 = 6/15 = 2/5. 1/2 ÷ 1/4 = 1/2 × 4/1 = 2.'],
  '6-MAT-04':['Para multiplicar decimales se multiplica sin coma y se ubica la coma contando lugares. Por 10, 100 o 1.000 la coma se corre a la derecha.','1,5 × 4 = 6,0. 2,35 × 100 = 235.'],
  '6-MAT-05':['El porcentaje indica cuántos de cada 100. 50% es la mitad; 25%, la cuarta parte; 10%, la décima parte.','20% de 300 = 300 ÷ 100 × 20 = 60.'],
  '6-MAT-06':['En la proporcionalidad directa, si una cantidad se duplica, la otra también. La escala de un mapa dice cuánto representa 1 cm.','Escala 1:100.000 → 1 cm del mapa = 1 km real.'],
  '6-MAT-07':['Los ángulos de un triángulo suman 180° y los de un cuadrilátero, 360°. Los triángulos se clasifican por lados y por ángulos.','Un triángulo con un ángulo de 90° es rectángulo.'],
  '6-MAT-08':['Área del triángulo = base × altura ÷ 2. Una figura compuesta se divide en partes conocidas.','Triángulo de base 6 y altura 4: 6 × 4 ÷ 2 = 12.'],
  '6-MAT-09':['El volumen de un prisma rectangular es largo × ancho × alto. 1 dm³ = 1 litro.','Caja de 2 × 3 × 4 cm = 24 cm³.'],
  '6-MAT-10':['El promedio es la suma de los datos dividida por la cantidad de datos. En un gráfico de barras, la barra más alta es el valor mayor.','Notas 7, 8 y 9: (7 + 8 + 9) ÷ 3 = 8.']},
 chk:{}
}});
