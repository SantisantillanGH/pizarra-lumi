/* Pizarra Lumi · contenidos de 3° grado · Prácticas del Lenguaje
   Fuente: Diseño Curricular PBA 2018 (primer ciclo, 3° año) y NAP Primer Ciclo. */
LUMI.contenido(3,'len',({R,pick,mix,mc,nOr})=>({
 habilidades:[
  ['3-LEN-01','Leer y encontrar información en un texto',[]],
  ['3-LEN-02','Cuentos y fábulas: personajes y lo que pasa',['3-LEN-01']],
  ['3-LEN-03','Ordenar lo que pasa en un relato',['3-LEN-01']],
  ['3-LEN-04','Sustantivos y adjetivos',[]],
  ['3-LEN-05','Mayúscula y punto',[]],
  ['3-LEN-06','Ortografía: mb, mp, r y rr, c y qu',['3-LEN-05']],
  ['3-LEN-07','Orden alfabético',[]],
  ['3-LEN-08','Escribir oraciones y textos breves',['3-LEN-05']]],
 diag:['3-LEN-01','3-LEN-02','3-LEN-04'],
 gen:{
  '3-LEN-04':()=>{const S=['perro','casa','escuela','pelota','flor','río','gato','mesa','plaza','luna'],A=['grande','lindo','rojo','chiquito','alegre','alto','suave','limpio','rápido','dulce'],V=['corre','salta','come','canta','lee','juega'];
   const c=Math.random()<.5;return c?mc('¿Qué palabra es un sustantivo (nombra algo)?',pick(S),[pick(A),pick(V),pick(A)],['El sustantivo nombra personas, animales, cosas o lugares.','Probá poner "el" o "la" adelante.','"La lindo" no suena bien; "la casa", sí.'])
   :mc('¿Qué palabra es un adjetivo (dice cómo es algo)?',pick(A),[pick(S),pick(V),pick(S)],['El adjetivo cuenta cómo es algo.','Probá decir "es muy ___".','"Es muy perro" no tiene sentido; "es muy grande", sí.'])},
  '3-LEN-05':()=>{const O=['mi perro se llama toby','ayer fuimos a la plaza','la seño nos leyó un cuento','en verano vamos a mar del plata','juan y ana juegan a la pelota','hoy llueve mucho'];
   const o=pick(O),ok=o.charAt(0).toUpperCase()+o.slice(1).replace(/toby/,'Toby').replace(/mar del plata/,'Mar del Plata').replace(/juan y ana/i,'Juan y Ana')+'.';
   return mc('¿Qué oración está bien escrita?',ok,[o+'.',ok.slice(0,-1),o.charAt(0).toUpperCase()+o.slice(1)+'.'].filter(x=>x!==ok),['Toda oración empieza con mayúscula.','Termina con punto.','Los nombres de personas, mascotas y lugares van con mayúscula.'])},
  '3-LEN-06':()=>{const W=[['campo','canpo','kampo'],['sombrero','sonbrero','sombrrero'],['tambor','tanbor','tamvor'],['lámpara','lánpara','lámparra'],['carretilla','caretilla','carretiya'],['guitarra','guitara','gitarra'],['ratón','rratón','ratton'],['queso','keso','cueso'],['casa','qasa','kasa'],['quince','cuince','kince'],['hombre','honbre','ombre'],['tierra','tiera','tierrra']];
   const w=pick(W);return mc('¿Qué palabra está bien escrita?',w[0],[w[1],w[2]],['Antes de p y b se escribe m.','Entre vocales, el sonido fuerte se escribe con rr; al principio, con una sola r.','Con e y con i usamos qu (queso, quince); con a, o, u usamos c (casa).'])},
  '3-LEN-07':()=>{const P=[['ala','bote','casa','dedo'],['gato','luna','mesa','nube'],['árbol','burro','foca','pato'],['loro','manzana','oso','rana'],['agua','fuego','hielo','sol'],['barco','cielo','dulce','tren']];
   const p=pick(P),ok=p.join(', ');const s=mix(p.slice());return mc('¿Qué lista está en orden alfabético?',ok,[[p[1],p[0],p[2],p[3]].join(', '),[p[0],p[2],p[1],p[3]].join(', '),[p[3],p[2],p[1],p[0]].join(', ')],['Mirá la primera letra de cada palabra.','Recitá el abecedario: a, b, c, d…','La palabra que empieza con la letra que va antes en el abecedario va primero.'])}},
 banco:{
  '3-LEN-01':[
   {text:'El colibrí es el pájaro más chiquito. Mueve las alas tan rápido que parece que no se mueven. Toma el néctar de las flores con su pico largo.',q:'¿Con qué toma el colibrí el néctar?',o:['Con las alas','Con su pico largo','Con las patas','No lo dice'],a:1,h:['Buscá la palabra "néctar".','Leé la última oración.','Fijate qué dice después de "con".']},
   {text:'La feria del barrio se arma los sábados en la plaza. Hay frutas, verduras y juguetes. Abre a las 8 y cierra a las 13.',q:'¿Qué día se arma la feria?',o:['Los domingos','Los sábados','Todos los días','Los lunes'],a:1,h:['Buscá un día de la semana en el texto.','Leé la primera oración.','La palabra está después de "barrio se arma los".']},
   {text:'Lucía tiene una tortuga que se llama Rita. Rita come lechuga y tomate. Duerme en una caja con pasto.',q:'¿Dónde duerme Rita?',o:['En la cama de Lucía','En una caja con pasto','En el jardín','En el agua'],a:1,h:['Buscá la palabra "duerme".','Leé la última oración.','Fijate qué dice después de "en".']},
   {text:'Los pingüinos viven en lugares muy fríos. No pueden volar, pero nadan muy bien. Comen peces y calamares.',q:'¿Qué comen los pingüinos?',o:['Pasto','Peces y calamares','Frutas','Semillas'],a:1,h:['Buscá la palabra "comen".','Leé la última oración.','Son dos animales del mar.']},
   {text:'Para hacer una pulsera necesitás un hilo y diez cuentas de colores. Pasá las cuentas por el hilo y atá las puntas.',q:'¿Cuántas cuentas se necesitan?',o:['Dos','Cinco','Diez','Veinte'],a:2,h:['La pregunta dice "cuántas": buscá un número.','Leé la primera oración.','Fijate qué número está antes de "cuentas".']}],
  '3-LEN-02':[
   {text:'Una liebre se burlaba de una tortuga por lenta. La tortuga la desafió a una carrera. La liebre se durmió en el camino y la tortuga, paso a paso, llegó primero.',q:'¿Quién ganó la carrera?',o:['La liebre','La tortuga','Las dos','Nadie'],a:1,h:['Buscá cómo termina la historia.','Leé la última oración.','¿Quién "llegó primero"?']},
   {text:'Un ratón despertó a un león. El león lo iba a atrapar, pero lo dejó ir. Días después, el león quedó atrapado en una red y el ratón la mordió hasta liberarlo.',q:'¿Qué enseña esta fábula?',o:['Que los leones son malos','Que todos pueden ayudar, aunque sean chiquitos','Que hay que dormir mucho','Que las redes son peligrosas'],a:1,h:['Las fábulas dejan una enseñanza.','¿Quién ayudó al león?','El ratón es chiquito pero lo salvó.']},
   {text:'Tomi tenía un barrilete rojo. Un día de mucho viento, el hilo se cortó y el barrilete se fue volando. Tomi lloró, pero su abuelo le ayudó a hacer uno nuevo.',q:'¿Qué problema tuvo Tomi?',o:['Se lastimó','Se le voló el barrilete','Perdió a su abuelo','Llovió mucho'],a:1,h:['El problema es lo que sale mal en el cuento.','¿Qué pasó con el hilo?','Leé la segunda oración.']},
   {text:'Una hormiga trabajó todo el verano guardando comida. La cigarra solo cantaba. Cuando llegó el invierno, la cigarra tuvo hambre y le pidió ayuda a la hormiga.',q:'¿Quiénes son los personajes?',o:['Un ratón y un león','Una hormiga y una cigarra','Una liebre y una tortuga','Un nene y su abuelo'],a:1,h:['Los personajes son quienes aparecen en la historia.','Buscá nombres de animales.','Son dos insectos.']}],
  '3-LEN-03':[
   {text:'Primero, Sofía se lavó los dientes. Después se puso el pijama. Por último, leyó un cuento y se durmió.',q:'¿Qué hizo Sofía primero?',o:['Leyó un cuento','Se lavó los dientes','Se durmió','Se puso el pijama'],a:1,h:['Buscá la palabra "primero".','Lo que sigue a "primero" es lo que pasó antes.','Leé la primera oración.']},
   {text:'Mateo plantó una semilla. La regó todos los días. Al tiempo salió una plantita y, al final, dio una flor amarilla.',q:'¿Qué pasó al final?',o:['Plantó una semilla','La regó','Salió una flor amarilla','Compró una maceta'],a:2,h:['Buscá las palabras "al final".','Leé la última oración.','Es lo último que pasó.']},
   {text:'El gato vio un ovillo de lana. Lo empujó con la pata. El ovillo rodó por la escalera y el gato corrió detrás.',q:'¿Qué pasó después de que el gato empujó el ovillo?',o:['El gato vio el ovillo','El ovillo rodó por la escalera','El gato se durmió','La abuela tejió'],a:1,h:['Buscá la oración que dice "lo empujó".','Lo que pasa después está en la oración siguiente.','¿Qué hizo el ovillo?']},
   {text:'Para hacer limonada: exprimí tres limones, agregá agua fría, poné azúcar y revolvé bien.',q:'¿Qué se hace antes de agregar el agua?',o:['Revolver','Poner azúcar','Exprimir los limones','Tomarla'],a:2,h:['Ubicá en el texto "agregá agua".','Lo que se hace antes está escrito antes.','Es el primer paso.']}],
  '3-LEN-08':[
   {q:'Escribí dos oraciones sobre tu animal preferido: cómo es y qué hace.',dev:1,h:['Empezá con mayúscula: "Mi animal preferido es…".','Usá un adjetivo para decir cómo es.','Terminá cada oración con punto.']},
   {q:'Escribí qué hiciste el fin de semana en tres oraciones.',dev:1,h:['Contá qué hiciste primero, después y al final.','Usá palabras como "primero", "después", "al final".','Cada oración empieza con mayúscula y termina con punto.']},
   {q:'Escribí una invitación para tu cumpleaños: día, hora y lugar.',dev:1,h:['Empezá con un saludo: "¡Hola!".','Escribí el día, la hora y el lugar.','Terminá con tu nombre.']},
   {q:'Escribí cómo sigue este cuento en tres oraciones: "Un día, el dragón Bruno perdió su fuego…"',dev:1,h:['¿Qué hizo Bruno para buscar su fuego?','¿Quién lo ayudó?','¿Cómo terminó?']},
   {q:'Describí tu escuela en dos o tres oraciones.',dev:1,h:['¿Cómo es? Grande, chica, con patio…','¿Qué te gusta de ella?','Revisá las mayúsculas y los puntos.']},
   {q:'Escribí una receta corta de un sándwich: qué necesitás y los pasos.',dev:1,h:['Primero escribí los ingredientes.','Después los pasos, uno por oración.','Usá palabras como "primero", "después".']}]},
 expl:{
  '3-LEN-01':['Para encontrar un dato, buscá en el texto las palabras de la pregunta.','Si preguntan "¿dónde?", buscá un lugar; si dicen "¿cuántos?", un número.'],
  '3-LEN-02':['Los cuentos tienen personajes, un problema y un final. Las fábulas además dejan una enseñanza.','En "La liebre y la tortuga" la enseñanza es: despacio y sin parar también se llega.'],
  '3-LEN-03':['Las palabras primero, después, luego y al final ayudan a ordenar lo que pasa.','"Primero me desperté, después desayuné y al final fui a la escuela."'],
  '3-LEN-04':['El sustantivo nombra (perro, casa). El adjetivo dice cómo es (grande, alegre).','"El perro (sustantivo) negro (adjetivo) duerme."'],
  '3-LEN-05':['Cada oración empieza con mayúscula y termina con punto. Los nombres propios van con mayúscula.','"Ana vive en Quilmes."'],
  '3-LEN-06':['Antes de p y b va m. La rr va entre vocales. Con e, i se usa qu.','Campo, tambor, perro, queso.'],
  '3-LEN-07':['El orden alfabético sigue el abecedario: se mira la primera letra.','Ala, bote, casa: a, b, c.'],
  '3-LEN-08':['Antes de escribir pensá qué querés contar. Después revisá mayúsculas y puntos.','"Mi perro se llama Toby. Es marrón y le gusta correr."']},
 chk:{
  '3-LEN-08':[['Empieza con mayúscula',t=>/^[A-ZÁÉÍÓÚÑ¿¡]/.test(t)],['Termina con punto',t=>/[.!?]$/.test(t)],['Tiene al menos 2 oraciones',t=>nOr(t)>=2]]}
}));
