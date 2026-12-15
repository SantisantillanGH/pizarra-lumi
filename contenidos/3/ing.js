/* Pizarra Lumi · contenidos de 3° grado · Inglés (opcional: en las escuelas públicas de PBA empieza en 4°)
   Fuente: NAP Lenguas Extranjeras (iniciación). */
LUMI.contenido(3,'ing',({R,pick,mix,mc,enNum})=>{
 const tr=(pares,q,h)=>{const p=pick(pares);return mc(q.replace('#',p[0]),p[1],mix(pares.filter(x=>x[1]!==p[1]).map(x=>x[1])).slice(0,3),h)};
 return {
 habilidades:[
  ['3-ING-01','Greetings: hello, goodbye',[]],
  ['3-ING-02','Numbers 1-20 and colours',[]],
  ['3-ING-03','Animals and toys',[]],
  ['3-ING-04','Classroom objects',[]],
  ['3-ING-05','My body',['3-ING-03']],
  ['3-ING-06','I like / I don\'t like',['3-ING-01']]],
 diag:['3-ING-02','3-ING-03'],
 gen:{
  '3-ING-01':()=>tr([['Hello','Hola'],['Goodbye','Chau'],['Good morning','Buen día'],['Good night','Buenas noches'],['Thank you','Gracias'],['Please','Por favor']],'¿Qué significa "#"?',['Pensá cuándo se dice.','"Good" quiere decir bueno o buena.','Descartá las que seguro no son.']),
  '3-ING-02':()=>{if(Math.random()<.5){const n=R(1,20);return mc(`¿Cómo se dice ${n} en inglés?`,enNum(n),[enNum(n%20+1),enNum(n>1?n-1:3),enNum(n<10?n+10:n-10)],['Del 13 al 19 terminan en -teen.','Ten es 10 y twenty es 20.','Contá en voz alta en inglés: one, two, three…'])}
   return tr([['red','rojo'],['blue','azul'],['green','verde'],['yellow','amarillo'],['black','negro'],['white','blanco'],['pink','rosa']],'¿Qué color es "#"?',['Pensá en algo de ese color.','Yellow es el color del sol.','Green es el color del pasto.'])},
  '3-ING-03':()=>tr([['dog','perro'],['cat','gato'],['bird','pájaro'],['fish','pez'],['horse','caballo'],['ball','pelota'],['doll','muñeca'],['car','autito']],'¿Qué significa "#"?',['¿Es un animal o un juguete?','Fijate si se parece a alguna palabra que conocés.','Descartá las que seguro no son.']),
  '3-ING-04':()=>tr([['pencil','lápiz'],['book','libro'],['rubber','goma'],['ruler','regla'],['chair','silla'],['desk','pupitre'],['bag','mochila'],['board','pizarrón']],'En el aula: ¿qué es "#"?',['Pensá en las cosas que hay en tu aula.','Book se parece a "biblioteca"... ¡es un libro!','Descartá las que seguro no son.']),
  '3-ING-05':()=>tr([['head','cabeza'],['eyes','ojos'],['nose','nariz'],['mouth','boca'],['hands','manos'],['feet','pies'],['ears','orejas']],'Señalá tu "#". ¿Qué parte del cuerpo es?',['Pensá en la canción "Head, shoulders, knees and toes".','Head está arriba de todo.','Eyes son para ver.']),
  '3-ING-06':()=>{const f=pick([['ice cream','el helado',0],['pizza','la pizza',0],['apples','las manzanas',1],['chocolate','el chocolate',0],['milk','la leche',0],['dogs','los perros',1],['football','el fútbol',0]]),y=Math.random()<.5,g=f[2]?'gustan':'gusta';
   return mc(`"I ${y?'like':"don't like"} ${f[0]}." ¿Qué quiere decir?`,`${y?'Me':'No me'} ${g} ${f[1]}`,[`${y?'No me':'Me'} ${g} ${f[1]}`,`Quiero ${f[1]}`,`Tengo ${f[1]}`],['"Like" es gustar.','"Don\'t" dice que no.','Mirá si la oración tiene "don\'t".'])}},
 banco:{},
 expl:{
  '3-ING-01':['Para saludar: Hello o Hi. Para despedirse: Goodbye o Bye.','"Hello! Good morning!" = ¡Hola! ¡Buen día!'],
  '3-ING-02':['Los números del 1 al 10: one, two, three, four, five, six, seven, eight, nine, ten.','Red = rojo, blue = azul, green = verde.'],
  '3-ING-03':['Animals: dog, cat, bird, fish. Toys: ball, doll, car.','"I have got a dog." = Tengo un perro.'],
  '3-ING-04':['En el aula: pencil (lápiz), book (libro), rubber (goma), ruler (regla).','"This is my pencil." = Este es mi lápiz.'],
  '3-ING-05':['My body: head, eyes, nose, mouth, hands, feet.','"Touch your nose!" = ¡Tocá tu nariz!'],
  '3-ING-06':['I like = me gusta. I don\'t like = no me gusta.','"I like pizza. I don\'t like milk."']},
 chk:{}
}});
