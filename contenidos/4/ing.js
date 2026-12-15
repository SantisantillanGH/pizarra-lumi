/* Pizarra Lumi · contenidos de 4° grado · Inglés
   Fuente: Diseño Curricular PBA 2018 (segundo ciclo) y NAP. */
LUMI.contenido(4,'ing',({R,pick,mix,fmt,mc,near,enNum,nOr})=>({
 habilidades:[
  ["4-ING-01","Greetings and introductions",[]],
  ["4-ING-02","Numbers and colours",[]],
  ["4-ING-03","Family and school",["4-ING-01"]],
  ["4-ING-04","Verb to be",["4-ING-01"]],
  ["4-ING-05","Have got",["4-ING-04"]],
  ["4-ING-06","Can / can't",["4-ING-04"]],
  ["4-ING-07","Daily routines and time",["4-ING-04","4-ING-02"]],
  ["4-ING-08","Reading short texts",["4-ING-03"]]],
 diag:["4-ING-02","4-ING-04","4-ING-06"],
 gen:{
  '4-ING-02':()=>{if(Math.random()<.5){const n=R(11,99);const w=enNum(n);return mc(`How do you write ${n} in English?`,w,[enNum(n+1),enNum(n%10?n+10>99?n-10:n+10:n+1),enNum(n-1),n>=40&&n<50?w.replace('forty','fourty'):enNum(n+2)],['Primero las decenas (twenty, thirty, forty…), después las unidades.','Las decenas terminan en -ty.','Entre las decenas y las unidades va un guion: twenty-one.'])}
  const c=pick([['the sun','yellow'],['grass','green'],['snow','white'],['a tomato','red'],['an orange','orange'],['chocolate','brown'],['the night sky','black'],['the sea','blue'],['a banana','yellow'],['a frog','green']]);return mc(`What colour is ${c[0]}?`,c[1],['yellow','green','white','red','orange','brown','black','blue','pink','purple'].filter(x=>x!==c[1]).sort(()=>Math.random()-.5).slice(0,3),['¿De qué color es en la vida real?','Yellow = amarillo, green = verde, red = rojo, blue = azul.','White = blanco, black = negro, brown = marrón.'])},
  '4-ING-03':()=>{const v=pick([['mother','mamá'],['father','papá'],['sister','hermana'],['brother','hermano'],['grandmother','abuela'],['grandfather','abuelo'],['cousin','primo o prima'],['pencil','lápiz'],['rubber','goma de borrar'],['ruler','regla'],['book','libro'],['teacher','maestra o maestro'],['window','ventana'],['door','puerta'],['desk','pupitre'],['schoolbag','mochila']]);const all=['mamá','papá','hermana','hermano','abuela','abuelo','primo o prima','lápiz','goma de borrar','regla','libro','maestra o maestro','ventana','puerta','pupitre','mochila'];return mc(`¿Qué significa "${v[0]}"?`,v[1],all.filter(x=>x!==v[1]).sort(()=>Math.random()-.5).slice(0,3),['Pensá si es una persona de la familia o algo del aula.','Fijate si se parece a alguna palabra que ya conocés.','Descartá las opciones que seguro no son.'])},
  '4-ING-04':()=>{const s=pick([['I','am'],['You','are'],['He','is'],['She','is'],['It','is'],['We','are'],['They','are'],['My mum','is'],['Tom and Ana','are'],['The dog','is']]),c=pick(['happy.','at school.','in the park.','hungry.','tired.','from Argentina.','in the classroom.']);return mc(`Complete: "${s[0]} ___ ${c}"`,s[1],['am','is','are','be'].filter(x=>x!==s[1]),['I am · you are · he/she/it is · we/they are.','¿El sujeto es una persona, varias o "I"?','Una sola persona o cosa (he, she, it): is.'])},
  '4-ING-05':()=>{const s=pick([['I','have'],['You','have'],['He','has'],['She','has'],['It','has'],['We','have'],['They','have'],['My cat','has'],['Juan','has'],['My cousins','have']]),o=pick(['got a red bike.','got two brothers.','got long hair.','got a big garden.','got blue eyes.','got a new pencil case.']);return mc(`Complete: "${s[0]} ___ ${o}"`,s[1],['have','has','is','are'].filter(x=>x!==s[1]),['I, you, we, they: have got.','He, she, it: has got.','¿El sujeto es una sola persona o cosa?'])},
  '4-ING-06':()=>{const a=pick([['A fish','swim',1],['A fish','fly',0],['A bird','fly',1],['A dog','read',0],['A monkey','climb trees',1],['A cat','talk',0],['A horse','run fast',1],['A snake','walk',0],['A baby','drive a car',0],['A duck','swim',1]]);const r=a[2]?'can':"can't";return mc(`Complete: "${a[0]} ___ ${a[1]}."`,r,[a[2]?"can't":'can','is','has'],['Can = puede. Can\'t = no puede.','Pensá: ¿ese animal puede hacer eso en la vida real?',`${a[1]} quiere decir una acción.`])},
  '4-ING-07':()=>{const h=R(1,12),half=Math.random()<.5,f=n=>enNum(n),tm=(x,m)=>`${x}:${m?'30':'00'}`;return mc(half?`What time is it? It's half past ${f(h)}.`:`What time is it? It's ${f(h)} o'clock.`,tm(h,half),[tm(h,!half),tm(h%12+1,half),tm(h===1?12:h-1,!half)],['O\'clock = en punto. Half past = y media.',`${f(h)} es el número ${h}.`,'Buscá la hora que tenga ese número y esos minutos.'])}},
 banco:{
  '4-ING-01':[
   {"q":"Complete: \"Nice to ___ you!\"","o":["meet","name","old","see you"],"a":0,"h":["Se dice cuando conocés a alguien.","\"Nice to meet you\" = Encantado de conocerte.","Meet = conocer."]},
   {"q":"\"Goodbye!\" se usa para…","o":["Saludar al llegar","Despedirse","Pedir algo","Agradecer"],"a":1,"h":["\"Bye\" está dentro de la palabra.","Se dice al irse.","\"Hello\" es para llegar."]},
   {"q":"\"How are you?\" — Elegí la respuesta.","o":["I'm ten.","I'm fine, thank you.","My name is Leo.","Goodbye."],"a":1,"h":["Te preguntan cómo estás.","Fine = bien.","Thank you = gracias."]},
   {"q":"Choose the correct answer: \"What's your name?\"","o":["I'm fine","My name is Ana","I'm nine","Goodbye"],"a":1,"h":["\"Name\" significa nombre.","La pregunta es \"¿Cómo te llamás?\".","Buscá la respuesta que dice un nombre."]},
   {"q":"\"Good morning!\" se usa…","o":["A la noche","A la mañana","Para despedirse","Para preguntar el nombre"],"a":1,"h":["\"Morning\" es mañana.","\"Good night\" es para la noche.","Es un saludo."]},
   {"q":"Complete: \"How old ___ you?\"","o":["is","are","am","be"],"a":1,"h":["Con \"you\" usamos \"are\".","I am, you are…","La pregunta es \"¿cuántos años tenés?\"."]}],
  '4-ING-02':[
   {"q":"How do you write 15 in English?","o":["fifty","fifteen","five","fourteen"],"a":1,"h":["Los números del 13 al 19 terminan en \"-teen\".","\"Five\" es 5.","Fifty es 50: termina en \"-ty\"."]},
   {"q":"The sun is…","o":["blue","yellow","green","black"],"a":1,"h":["¿De qué color es el sol?","Yellow = amarillo.","Blue = azul, green = verde."]},
   {"q":"Green + yellow are…","o":["colours","numbers","animals","days"],"a":0,"h":["Green = verde, yellow = amarillo.","¿Qué son verde y amarillo?","Colours = colores."]},
   {"q":"How do you say 40 in English?","o":["fourteen","forty","four","fourty"],"a":1,"h":["Las decenas terminan en -ty.","Ojo: se escribe sin \"u\".","Fourteen es 14."]}],
  '4-ING-03':[
   {"q":"My mother's mother is my…","o":["sister","grandmother","aunt","cousin"],"a":1,"h":["Es la mamá de tu mamá.","\"Grand\" se usa para abuelos.","Grandmother = abuela."]},
   {"q":"In the classroom you write with a…","o":["pencil","window","door","board"],"a":0,"h":["¿Con qué escribís?","Pencil = lápiz.","Window = ventana."]},
   {"q":"My father's son is my…","o":["sister","brother","uncle","father"],"a":1,"h":["Es el hijo de tu papá, pero no sos vos.","Brother = hermano.","Sister es hermana."]}],
  '4-ING-04':[
   {"q":"Complete: \"She ___ my friend.\"","o":["am","is","are","be"],"a":1,"h":["I am, you are, he/she is…","\"She\" es ella: una sola persona.","Con he, she, it usamos \"is\"."]},
   {"q":"Complete: \"We ___ friends.\"","o":["is","am","are","be"],"a":2,"h":["We = nosotros.","Con we, you, they usamos \"are\".","I am, she is, we…"]},
   {"q":"Complete: \"I ___ nine years old.\"","o":["am","is","are","be"],"a":0,"h":["Con \"I\" usamos \"am\".","I am = yo soy / yo tengo (edad).","Es la única forma con I."]}],
  '4-ING-05':[
   {"q":"Complete: \"My dog ___ got a long tail.\"","o":["have","has","is","are"],"a":1,"h":["Con I, you, we, they: have got.","Con he, she, it: has got.","\"My dog\" es \"it\"."]},
   {"q":"Describe your favourite animal in 2 sentences. Use \"It has got…\" and a colour.","dev":1,"h":["Ejemplo: \"My cat is grey. It has got green eyes.\"","Usá colores: black, white, brown…","Revisá mayúscula y punto."]},
   {"q":"Complete: \"I ___ got two sisters.\"","o":["has","have","am","is"],"a":1,"h":["Con I usamos \"have got\".","\"Has got\" es para he, she, it.","I have…"]}],
  '4-ING-06':[
   {"text":"My name is Tom. I can swim and I can ride a bike. I can't play the guitar, but my sister can!","q":"What can't Tom do?","o":["Swim","Ride a bike","Play the guitar","Read"],"a":2,"h":["\"Can't\" significa \"no puede\".","¿Qué viene después de \"can't\"?","Play the guitar = tocar la guitarra."]},
   {"q":"A fish can…","o":["fly","swim","climb trees","read"],"a":1,"h":["¿Qué hace un pez?","Swim = nadar.","Fly = volar."]},
   {"q":"Complete: \"Birds ___ fly.\"","o":["can","can't","is","has"],"a":0,"h":["¿Los pájaros pueden volar?","Can = puede.","Can't = no puede."]}],
  '4-ING-07':[
   {"q":"\"I get up at seven o'clock.\" What time does he get up?","o":["7:00","11:00","7:30","6:00"],"a":0,"h":["\"Seven\" es 7.","\"O'clock\" es \"en punto\".","Buscá las 7 en punto."]},
   {"q":"\"I have breakfast\" means…","o":["Ceno","Desayuno","Almuerzo","Duermo"],"a":1,"h":["Breakfast es la primera comida del día.","Lunch = almuerzo, dinner = cena.","\"Have breakfast\" = desayunar."]},
   {"q":"What time is it? It's half past four.","o":["4:00","4:30","4:15","5:30"],"a":1,"h":["\"Half\" es media.","\"Past four\" = después de las cuatro.","Cuatro y media."]}],
  '4-ING-08':[
   {"text":"Hello! I'm Mia. I'm nine. My favourite animal is the horse. I've got a horse called Star. It is white and very fast.","q":"What is the horse's name?","o":["Mia","Star","White","Fast"],"a":1,"h":["Buscá \"called\".","Called = llamado.","Es un nombre con mayúscula."]},
   {"text":"It's Saturday. Tom and his dad are at the park. Tom can ride a bike. His dad can't ride a bike, but he can run.","q":"Who can't ride a bike?","o":["Tom","Tom's dad","Tom's mum","Nobody"],"a":1,"h":["Buscá \"can't\".","Can't = no puede.","Mirá quién está antes de \"can't\"."]},
   {"text":"Hi! I'm Lucy. I'm ten. I've got a brother, Sam. We live in a small house with a big garden and two cats.","q":"How many cats have they got?","o":["One","Two","Three","None"],"a":1,"h":["Buscá la palabra \"cats\".","Mirá el número que está antes.","Two = 2."]},
   {"text":"This is Max. He is a dog. He is brown and white. He can run very fast but he can't swim.","q":"What colour is Max?","o":["Black","Brown and white","Grey","Yellow"],"a":1,"h":["Buscá la palabra \"colour\" o colores.","Leé la tercera oración.","Brown = marrón, white = blanco."]},
   {"text":"My name is Ana. I live in Buenos Aires. I go to school at eight o'clock. My favourite subject is Maths.","q":"What is Ana's favourite subject?","o":["English","Maths","Art","Music"],"a":1,"h":["Buscá \"favourite subject\".","Subject = materia.","Leé la última oración."]}]},
 expl:{
  '4-ING-01':["Para presentarte: \"Hello! My name is…\" o \"I'm…\".","\"Hi! I'm Sofi. I'm nine.\""],
  '4-ING-02':["Del 13 al 19 terminan en -teen; las decenas en -ty.","13 thirteen, 30 thirty. Red = rojo, blue = azul."],
  '4-ING-03':["Family: mother, father, sister, brother, grandmother.","\"This is my brother. His name is Juan.\""],
  '4-ING-04':["Verb to be: I am, you are, he/she/it is, we/they are.","\"She is my teacher.\" \"They are happy.\""],
  '4-ING-05':["Have got sirve para decir lo que alguien tiene: I have got / she has got.","\"My cat has got green eyes.\""],
  '4-ING-06':["Can = puede; can't = no puede.","\"I can swim. I can't fly.\""],
  '4-ING-07':["Rutinas: get up, have breakfast, go to school. La hora: \"at seven o'clock\".","\"I go to school at eight o'clock.\""],
  '4-ING-08':["Leé la pregunta primero y buscá la palabra clave en el texto.","\"How old is Lucy?\" → buscá un número cerca de \"Lucy\"."]},
 chk:{
  '4-ING-05':[["Usa \"has got\"",t=>/has got|'s got/i.test(t)],["Nombra un color en inglés",t=>/black|white|brown|gr[ae]y|red|blue|green|yellow|orange|pink|purple/i.test(t)],["Escribe 2 oraciones",t=>nOr(t)>=2],["Empieza con mayúscula",t=>/^[A-Z]/.test(t)]]}
}));
