// Cada canción: dónde está escondida en la habitación, qué pintura la habita y cómo se mueve.
// pared: N cama, E espejo, S puerta, W cuadro del dinosaurio. x,y en una pared de 1024 x 1024. r = tamaño del objeto.
const CANCIONES = [
  {id:'dinosaurio', titulo:'El Dinosaurio', pared:'N', x:860, y:255, r:130, objeto:'El monstruo', img:'extincion', modo:1, verso:'Y ahí pude ver que él era espejo y yo era yo', video:'tDB29s6RVC8'},
  {id:'golondrinas', titulo:'Golondrinas', pared:'N', x:415, y:215, r:105, objeto:'La ventana', img:'mar', modo:2, verso:'Y arde el cielo a nuestro paso, pero nadie le hace caso', video:'lGmVsNqj2jA'},
  {id:'nada', titulo:'No queda nada', pared:'E', x:125, y:310, r:95, objeto:'El otro espejo', img:'nada', modo:3, verso:'Qué pronto terminó nuestro abril', video:'boTRM_rSuG8', autor:'Letra y música de Rodrigo Betrián'},
  {id:'destino', titulo:'Destino desconocido', pared:'N', x:52, y:420, r:75, objeto:'La luz de la entrada', img:'ciudad', modo:4, verso:'Las luces tenues de esta habitación, la arena quieta en el reloj'},
  {id:'manana', titulo:'Hasta que llegue mañana', pared:'S', x:425, y:662, r:115, objeto:'El televisor', img:'ruinas', modo:5, verso:'Y abrazarse por la noche hasta que llegue mañana'},
  {id:'bendita', titulo:'Bendita esclavitud', pared:'S', x:172, y:190, r:90, objeto:'El dibujo', img:'ojo', modo:6, verso:'La boina roja, el disfraz de pato, y no piensas salir si no es así'},
  {id:'mejor', titulo:'Lo mejor', pared:'S', x:445, y:195, r:115, objeto:'El planeta', img:'planeta', modo:7, verso:'Lo mejor de nuestro fuego aún no ha quemado', video:'1jHWfSc-HSo'},
  {id:'igual', titulo:'Todo te da igual', pared:'S', x:174, y:540, r:100, objeto:'La campana de cristal', img:'campana', modo:8, verso:'Todas tus certezas las quemó la sal'},
  {id:'fracasos', titulo:'La colección de tus fracasos', pared:'E', x:665, y:480, r:190, objeto:'El espejo roto', img:'espejo', modo:9, verso:'Aún me tendrás por duplicado'},
  {id:'nunca', titulo:'Nunca ocurrirán', pared:'S', x:738, y:154, r:80, objeto:'El cuervo', img:'cuervo', modo:10, verso:'Cuervo negro, déjame sentir'},
  {id:'fantasmas', titulo:'Fantasmas del pasado', pared:'N', x:150, y:925, r:100, objeto:'Debajo de la cama', img:'fantasmas', modo:11, verso:'Ojos en la oscuridad, guardianes de la verdad'},
  {id:'insomne', titulo:'Insomne', pared:'N', x:290, y:585, r:95, objeto:'El que duerme', img:'lluvia', modo:4, verso:'Todo es confuso alrededor'}
];
// La cinta que pasan por debajo de la puerta al llamar tres veces. No sale en la lista: hay que encontrarla.
const OCULTA = {id:'luz-cinta', audio:'luz', titulo:'Let There Be Light', suelo:[-.5,-1,.66], r:60, objeto:'La cinta del suelo', img:'caras', modo:13, verso:'Maqueta inédita. Alguien la ha pasado por debajo de la puerta'};
const LUGARES = [
  {id:'gira', titulo:'La gira que nunca ocurrió', pared:'W', x:765, y:570, r:210, objeto:'Detrás del cuadro'},
  {id:'disco', titulo:'Invierlargo, el disco entero', pared:'W', x:210, y:470, r:145, objeto:'El coche'},
  {id:'puerta', titulo:'La puerta', pared:'S', x:742, y:640, r:125, objeto:'Está cerrada. Llama'},
  {id:'luz', titulo:'El interruptor', pared:'S', x:917, y:626, r:34, objeto:'Encender la luz'}
];
// Lo que solo suena en el museo de la gira: [archivo, título, etiqueta]
const CINTAS = [
  ['invierlargo','Invierlargo','Maqueta, con ella empezó todo. Versión de «Winterlong», de Neil Young'],
  ['invierlargo-ac','Invierlargo','Acústica. Versión de «Winterlong», de Neil Young'],
  ['diosa','Diosa en la autopista','Inédita. Versión de «Goddess on a Hiway», de Mercury Rev'],
  ['dinosaurio-ac','El Dinosaurio','Acústica'],
  ['nada-ac','No queda nada','Acústica'],
  ['bendita-ac','Bendita esclavitud','Acústica'],
  ['insomne-ac','Insomne','Acústica']
];
const RIDER = ['Bombo','Caja','Hi-hat','Tom 1','Tom 2','Goliat','O.H. izq.','O.H. der.','Bajo','Teclado izq.','Teclado der.','Acústica','Eléctrica','Voz 1','Voz 2','Voz 3'];
const FECHAS = [
  ['30 de febrero','Teatro Pangea','Agotado'],
  ['31 de abril','Sala Cretácico','Aplazado 66 millones de años'],
  ['31 de junio','Pozo de Alquitrán','Se quedaron allí'],
  ['31 de septiembre','Auditorio Meteorito','Suspendido por impacto'],
  ['0 de enero','Polideportivo Tetis','Últimas entradas']
];
