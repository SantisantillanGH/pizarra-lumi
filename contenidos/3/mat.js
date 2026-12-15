/* Pizarra Lumi · contenidos de 3° grado · Matemática
   Fuente: Diseño Curricular PBA 2018 (primer ciclo, 3° año) y NAP Primer Ciclo. */
LUMI.contenido(3,'mat',({R,pick,mix,fmt,mc,near})=>{
 const NOM={1:'uno',2:'dos',3:'tres',4:'cuatro',5:'cinco',6:'seis',7:'siete',8:'ocho',9:'nueve'};
 const C=['','cien','doscientos','trescientos','cuatrocientos','quinientos','seiscientos','setecientos','ochocientos','novecientos'];
 const M=['','mil','dos mil','tres mil','cuatro mil','cinco mil','seis mil','siete mil','ocho mil','nueve mil'];
 return {
 habilidades:[
  ['3-MAT-01','Leer y escribir números hasta 10.000',[]],
  ['3-MAT-02','Valor posicional: unidades, decenas, centenas y miles',['3-MAT-01']],
  ['3-MAT-03','Sumas y restas',['3-MAT-02']],
  ['3-MAT-04','Tablas de multiplicar',['3-MAT-03']],
  ['3-MAT-05','Repartos y divisiones sencillas',['3-MAT-04']],
  ['3-MAT-06','Dobles, mitades y cálculo mental',['3-MAT-03']],
  ['3-MAT-07','Dinero: billetes y monedas',['3-MAT-03']],
  ['3-MAT-08','Medidas: tiempo, longitud y capacidad',['3-MAT-03']],
  ['3-MAT-09','Figuras y cuerpos geométricos',[]]],
 diag:['3-MAT-01','3-MAT-03','3-MAT-04','3-MAT-05'],
 gen:{
  '3-MAT-01':()=>{const m=R(1,9),c=R(1,9),u=R(1,9),n=m*1000+c*100+u;const txt=`${M[m]} ${c===1?'ciento':C[c]} ${NOM[u]}`;
   return Math.random()<.5?mc(`¿Cómo se escribe con cifras "${txt}"?`,fmt(n),[fmt(m*100+c*10+u),fmt(m*1000+c*10+u),fmt(m*10000+c*100+u),fmt(m*1000+u*100+c)],['Primero mirá los miles: ¿cuántos miles dice?','Después vienen las centenas (cientos) y al final las unidades.','Si un lugar no se nombra, ponés un 0.'])
   :mc(`¿Qué número viene justo después de ${fmt(n)}?`,fmt(n+1),[fmt(n-1),fmt(n+10),fmt(n+100)],['"Justo después" es sumar 1.','Mirá la cifra de las unidades.','Si la unidad es 9, pasa a 0 y sube la decena.'])},
  '3-MAT-02':()=>{const n=R(1,9)*1000+R(1,9)*100+R(1,9)*10+R(1,9),d=String(n),i=R(0,3),L=['unidades de mil','centenas','decenas','unidades'],V=[1000,100,10,1];
   return Math.random()<.5?mc(`En el número ${fmt(n)}, ¿cuántas ${L[i]} hay en el lugar que corresponde?`,d[i],[d[(i+1)%4],d[(i+2)%4],String((+d[i]+1)%10)],['Contá los lugares desde la derecha: unidades, decenas, centenas, miles.','La primera cifra de la izquierda son los miles.','Señalá cada lugar con el dedo.'])
   :mc(`En ${fmt(n)}, ¿cuánto vale la cifra ${d[i]} de ese lugar (${L[i]})?`,fmt(+d[i]*V[i]),[fmt(+d[i]*V[(i+1)%4]),fmt(+d[i]*V[(i+3)%4]),d[i]==='1'?'10':fmt(+d[i])].filter(x=>x!==fmt(+d[i]*V[i])),['El valor depende del lugar donde está la cifra.','Si está en las centenas, vale tantas veces 100.','Agregá los ceros que corresponden al lugar.'])},
  '3-MAT-03':()=>{const a=R(120,890),b=R(45,480),v=R(0,1);
   return v?mc(pick([`En la escuela hay ${a} alumnos a la mañana y ${b} a la tarde. ¿Cuántos hay en total?`,`Juana tenía ${a} figuritas y le regalaron ${b}. ¿Cuántas tiene ahora?`,`Un tren lleva ${a} pasajeros y suben ${b} más. ¿Cuántos viajan?`,`En una granja hay ${a} gallinas y ${b} patos. ¿Cuántas aves hay?`]),fmt(a+b),near(a+b).map(fmt),['¿Se juntan cantidades? Entonces se suma.','Sumá primero los cienes, después los dieces y al final los unos.','Revisá si te llevaste alguna decena.'])
   :mc(pick([`Un kiosco tenía ${a+b} caramelos y vendió ${b}. ¿Cuántos le quedan?`,`En un cine hay ${a+b} butacas y ${b} están ocupadas. ¿Cuántas están libres?`,`Pedro juntó $${a+b} y gastó $${b}. ¿Cuánto le queda?`,`Un libro tiene ${a+b} páginas y Ema leyó ${b}. ¿Cuántas le faltan?`]),fmt(a),near(a).map(fmt),['Si se vende, se gasta o se ocupa, la cantidad baja: se resta.','Podés contar desde lo que se sacó hasta el total.','Comprobá sumando tu resultado con lo que se sacó.'])},
  '3-MAT-04':()=>{const a=R(2,10),b=R(2,10),p=a*b;
   return mc(pick([`¿Cuánto es ${a} × ${b}?`,`Hay ${a} cajas con ${b} lápices cada una. ¿Cuántos lápices hay?`,`En el aula hay ${a} mesas con ${b} chicos en cada una. ¿Cuántos chicos hay?`,`${a} chicos tienen ${b} bolitas cada uno. ¿Cuántas bolitas tienen entre todos?`]),p,[p+a,p-b,a+b,p+1].filter(x=>x>0),[`Es sumar ${b} unas ${a} veces.`,`Buscá en la tabla del ${b} el lugar ${a}.`,`Si sabés ${a} × ${b-1}, sumale ${a}.`])},
  '3-MAT-05':()=>{const b=R(2,6),c=R(2,9),t=b*c,r=Math.random()<.3?R(1,b-1):0;
   return r?mc(`Hay ${t+r} caramelos para repartir entre ${b} chicos, todos iguales. ¿Cuántos recibe cada uno y cuántos sobran?`,`${c} y sobran ${r}`,[`${c+1} y sobran ${r}`,`${c} y sobran ${r+1}`,`${c-1} y sobran ${r+b}`],['Repartí de a uno a cada chico, como en una ronda.',`Pensá: ${b} × ¿cuánto? se acerca a ${t+r} sin pasarse.`,'Lo que no alcanza para dar uno más a cada uno, sobra.'])
   :mc(pick([`Hay ${t} figuritas para repartir en partes iguales entre ${b} amigos. ¿Cuántas recibe cada uno?`,`Se arman ${b} equipos iguales con ${t} chicos. ¿Cuántos chicos hay en cada equipo?`,`Se guardan ${t} huevos en cajas de a ${b}. ¿Cuántas cajas se llenan?`]),c,[c+1,c-1,t-b,c+b].filter(x=>x>0),['Repartir en partes iguales es dividir.',`Buscá qué número por ${b} da ${t}.`,`Usá la tabla del ${b}.`])},
  '3-MAT-06':()=>{const v=R(0,2),n=R(6,50)*2;
   if(v===0)return mc(`¿Cuál es el doble de ${n/2}?`,n,[n+1,n/2+2,n*2,n-2],['El doble es dos veces el mismo número.',`Sumá ${n/2} + ${n/2}.`,'Podés doblar primero las decenas y después las unidades.']);
   if(v===1)return mc(`¿Cuál es la mitad de ${n}?`,n/2,[n/2+1,n*2,n-2,n/2-1],['La mitad es repartir en 2 partes iguales.','¿Qué número sumado dos veces da el total?','Partí primero las decenas y después las unidades.']);
   const a=R(1,9)*10,b=R(1,9)*10;return mc(`Calculá mentalmente: ${a} + ${b}`,a+b,[a+b+10,a+b-10,a+b+1],['Pensalo con dieces: ¿cuántos dieces juntás?',`${a/10} dieces + ${b/10} dieces.`,'Después agregá el cero.'])},
  '3-MAT-07':()=>{const B=[10,20,50,100,200,500,1000],x=pick(B),y=pick(B),z=pick([10,20,50]),t=x+y+z;
   return Math.random()<.5?mc(`Tenés un billete de $${fmt(x)}, uno de $${fmt(y)} y una moneda o billete de $${z}. ¿Cuánto dinero tenés?`,'$'+fmt(t),near(t).map(v=>'$'+fmt(v)),['Sumá primero los billetes más grandes.','Después agregá lo más chico.','Contá de nuevo para comprobar.'])
   :(()=>{const p=R(2,9)*10;return mc(`Un alfajor cuesta $${p} y pagás con un billete de $100. ¿Cuánto vuelto te dan?`,'$'+(100-p),['$'+(100-p+10),'$'+p,'$'+(100-p-10)].filter(v=>v!=='$0'),['El vuelto es lo que falta para llegar a lo que pagaste.',`Contá desde ${p} hasta 100 de a 10.`,'Comprobá: precio + vuelto = 100.'])})()},
  '3-MAT-08':()=>{const v=R(0,3);
   if(v===0){const h=R(1,10),m=pick([0,30]);return mc(`El reloj marca las ${h} y ${m?'media':'en punto'}. ¿Cómo se escribe?`,`${h}:${m?'30':'00'}`,[`${h}:${m?'00':'30'}`,`${h%12+1}:${m?'30':'00'}`,`${m?'30':'00'}:${h}`],['"Y media" son 30 minutos.','"En punto" son 00 minutos.','Primero se escribe la hora y después los minutos.'])}
   if(v===1){const d=R(2,4);return mc(`¿Cuántos días tienen ${d} semanas?`,d*7,[d*5,d*10,d*7+1],['Una semana tiene 7 días.',`Sumá 7 ${d} veces.`,'Podés contar de 7 en 7.'])}
   if(v===2){return mc(`¿Con qué unidad conviene medir ${pick(['el largo de un lápiz','el ancho de una goma','el largo de un cuaderno'])}?`,'Centímetros',['Metros','Kilómetros','Litros'],['Pensá si es algo chico o grande.','Los metros sirven para cosas grandes, como un patio.','Los litros miden líquidos, no largos.'])}
   const l=R(2,6);return mc(`Una jarra tiene ${l} litros de jugo. Si se sirven vasos de medio litro, ¿cuántos vasos se llenan?`,l*2,[l,l+2,l*4],['Con 1 litro se llenan 2 vasos de medio litro.',`Entonces con ${l} litros…`,'Multiplicá los litros por 2.'])}},
 banco:{
  '3-MAT-09':[
   {q:'¿Qué figura tiene 3 lados?',o:['Cuadrado','Triángulo','Círculo','Rectángulo'],a:1,h:['Contá los lados de cada figura.','"Tri" quiere decir tres.','El círculo no tiene lados rectos.']},
   {q:'¿Cuántos lados tiene un cuadrado?',o:['3','4','5','6'],a:1,h:['Dibujalo en el aire.','Tiene todos sus lados iguales.','Contalos uno por uno.']},
   {q:'¿Qué cuerpo tiene forma de pelota?',o:['Cubo','Esfera','Cilindro','Pirámide'],a:1,h:['La pelota es redonda por todos lados.','El cubo es como un dado.','El cilindro es como una lata.']},
   {q:'Un dado tiene forma de…',o:['Esfera','Cono','Cubo','Cilindro'],a:2,h:['Mirá sus caras: son cuadrados.','Tiene 6 caras iguales.','La esfera es redonda.']},
   {q:'¿Cuántas caras tiene un cubo?',o:['4','6','8','12'],a:1,h:['Pensá en un dado.','Contá: arriba, abajo, adelante, atrás y los costados.','Cada número del dado está en una cara.']},
   {q:'Una lata de tomates tiene forma de…',o:['Cilindro','Cubo','Pirámide','Esfera'],a:0,h:['Tiene dos caras redondas: arriba y abajo.','Puede rodar si la acostás.','No tiene puntas.']},
   {q:'¿Qué figura tiene 4 lados, dos largos y dos cortos, y esquinas rectas?',o:['Cuadrado','Rectángulo','Triángulo','Círculo'],a:1,h:['Si los 4 lados fueran iguales sería un cuadrado.','Pensá en la forma de una puerta.','Tiene 4 esquinas rectas.']}]},
 expl:{
  '3-MAT-01':['Los números se leen de izquierda a derecha: primero los miles, después los cienes y al final el resto.','3.405 se lee "tres mil cuatrocientos cinco": 3 miles, 4 cienes y 5.'],
  '3-MAT-02':['Cada cifra vale según su lugar: unidades, decenas (10), centenas (100) y unidades de mil (1.000).','En 2.736 el 7 vale 700 porque está en las centenas.'],
  '3-MAT-03':['Sumamos para juntar o agregar y restamos para sacar o ver cuánto falta.','245 + 132: 200 + 100 = 300, 40 + 30 = 70, 5 + 2 = 7. Total: 377.'],
  '3-MAT-04':['Multiplicar es sumar varias veces el mismo número.','4 × 3 = 3 + 3 + 3 + 3 = 12.'],
  '3-MAT-05':['Dividir es repartir en partes iguales. A veces sobra algo.','15 caramelos entre 4 chicos: 3 para cada uno y sobran 3.'],
  '3-MAT-06':['El doble es sumar dos veces el mismo número. La mitad es partir en dos partes iguales.','El doble de 25 es 50. La mitad de 50 es 25.'],
  '3-MAT-07':['Para contar dinero, empezá por los billetes más grandes. El vuelto es lo que falta para llegar a lo que pagaste.','Pagás con $100 algo de $70: el vuelto es $30.'],
  '3-MAT-08':['Una hora tiene 60 minutos y una semana 7 días. Los largos se miden en centímetros o metros; los líquidos, en litros.','Media hora son 30 minutos.'],
  '3-MAT-09':['Las figuras se reconocen por sus lados; los cuerpos, por sus caras.','El triángulo tiene 3 lados; el cubo tiene 6 caras cuadradas.']},
 chk:{}
}});
