/* TRAMO Ejes: contenido del autodiagnóstico.
   Basado en el «Perfil funcional de cinco ejes» de TRAMO (memorando interno de metodología)
   y en el texto público de consultoriatramo.com/metodologia. En público se habla de «los 5 ejes». */
'use strict';

const ESCALA = [
  { v: 0, t: 'No' },
  { v: 1, t: 'Poco' },
  { v: 2, t: 'A medias' },
  { v: 3, t: 'Bastante' },
  { v: 4, t: 'Sí, claramente' }
];

const TIPOS_NEGOCIO = [
  { id: 'servicio', t: 'Sobre todo servicios', d: 'Consultoría, estética, reformas, clases, hostelería de servicio…' },
  { id: 'producto', t: 'Sobre todo producto físico', d: 'Tienda, fabricación, distribución, comercio online…' },
  { id: 'mixto', t: 'Un poco de las dos cosas', d: 'Vendes producto y también das servicio.' }
];

const EJES = [
  {
    id: 'producto', n: '01', nombre: 'Producto',
    lema: 'Lo que resuelve una necesidad real para alguien concreto.',
    intro: 'No hace falta ser lo mejor del mercado. Hace falta ser necesario para alguien identificable.',
    riesgo: 'Si falla, compites en un mercado de sustitutos donde solo decide el precio.',
    preguntas: [
      { id: 'p1', t: 'Sé decir en una frase para quién es exactamente lo que vendo.',
        c: 'Escribe en una frase quién es tu cliente concreto (edad, situación, problema). Si te salen tres perfiles distintos, elige el que más te compra y empieza por él.' },
      { id: 'p2', t: 'Mis clientes me compran porque lo necesitan, no solo porque soy el más barato.',
        c: 'Pregunta a cinco clientes por qué te eligieron a ti. Si casi todos dicen «por el precio», tu producto tiene sustitutos fáciles y conviene reforzar lo que te hace necesario.' },
      { id: 'p3', t: 'Si dejara de venderlo mañana, a mis clientes les costaría encontrar algo igual.',
        c: 'Haz una lista de las alternativas que tiene tu cliente (incluido «no hacer nada»). Busca un detalle que solo tú ofrezcas y ponlo en primer plano.' },
      { id: 'p4', t: 'La necesidad que cubro es estable, no depende de una moda o de una temporada.',
        c: 'Si dependes de una temporada o de una moda, prepara una línea complementaria para los meses flojos antes de que lleguen.' },
      { id: 'p5', t: 'Pregunto a mis clientes qué les resuelve mi producto y ajusto lo que hace falta.',
        c: 'Programa una pregunta fija tras cada venta: «¿Qué te ha resuelto?» y «¿Qué echaste en falta?». Revisa las respuestas una vez al mes.' },
      { id: 'p6', t: 'Sé qué producto o servicio me deja más margen y cuál me hace perder dinero.',
        c: 'Calcula el margen real de tus tres productos o servicios más vendidos (precio menos todos los costes, incluido tu tiempo). Puede que el que más vendes sea el que menos deja.' }
    ]
  },
  {
    id: 'proveedor', n: '02', nombre: 'Proveedor',
    lema: 'Todo lo que sostiene el negocio por detrás.',
    intro: 'Quién fabrica, quién distribuye, quién responde cuando algo falla. Incluye colaboradores y herramientas de las que dependes.',
    riesgo: 'Si falla, toda la cadena se detiene por un eslabón externo que no controlas.',
    preguntas: [
      { id: 'v1', t: 'Si mi proveedor principal falla mañana, tengo un plan B que ya sé que funciona.',
        c: 'Para cada proveedor crítico, localiza al menos una alternativa y pídele precio y plazos ahora, cuando no hay urgencia. Apunta el contacto donde lo encuentres en dos minutos.' },
      { id: 'v2', t: 'Mis proveedores responden rápido cuando hay una incidencia real.',
        c: 'Anota cuánto tarda cada proveedor en resolver las próximas tres incidencias. Con datos, la conversación sobre plazos y condiciones cambia.' },
      { id: 'v3', t: 'Sé cuánto dependo de cada proveedor (qué parte de mi negocio pasa por él).',
        c: 'Calcula qué porcentaje de tus compras o de tu servicio pasa por cada proveedor. Si uno supera la mitad, es un riesgo que conviene repartir.' },
      { id: 'v4', t: 'Las entregas llegan a tiempo y en buen estado.',
        c: 'Revisa en qué punto fallan las entregas (pedido, transporte, recepción). A veces basta con cambiar el día de pedido o el punto de entrega.' },
      { id: 'v5', t: 'Tengo por escrito lo que pacto con mis proveedores: precios, plazos y qué pasa si algo falla.',
        c: 'Deja por escrito, aunque sea en un correo, precios, plazos y qué ocurre ante un retraso o un fallo. Evita discusiones cuando más daño hacen.' },
      { id: 'v6', t: 'Las herramientas de las que depende mi trabajo (programas, web, banco, transporte) están bajo control.',
        c: 'Haz una lista de las herramientas sin las que no puedes trabajar y comprueba quién tiene las contraseñas, cuándo se renuevan y qué harías si una se cae.' }
    ]
  },
  {
    id: 'gestion', n: '03', nombre: 'Gestión',
    lema: 'La organización real detrás del negocio.',
    intro: 'Quién decide qué y con qué margen para crecer sin romperse por dentro. Puede ser una persona, un equipo o una herramienta.',
    riesgo: 'Si falla, los otros ejes pueden estar sanos y el negocio fallar igual por descoordinación.',
    /* Gestión abarca más terreno que los demás ejes: se puntúa por sub-indicadores y luego se promedian. */
    subindicadores: { organizacion: 'Organización', escalabilidad: 'Escalabilidad', revision: 'Revisión e innovación', implementacion: 'Implementación' },
    preguntas: [
      { id: 'g1', s: 'organizacion', t: 'Cada tarea importante tiene un responsable claro, sin huecos ni duplicidades.',
        c: 'Haz una tabla sencilla con las tareas críticas (cobrar, comprar, atender, publicar…) y un solo nombre al lado de cada una. Los huecos saltan a la vista.' },
      { id: 'g2', s: 'organizacion', t: 'Si yo falto una semana, el negocio sigue funcionando.',
        c: 'Escribe paso a paso las tres tareas que solo sabes hacer tú. Es la forma más rápida de que otra persona pueda cubrirte.' },
      { id: 'g3', s: 'escalabilidad', t: 'Si mañana tuviera el doble de clientes, sabría qué se rompe primero y cómo resolverlo.',
        c: 'Imagina el doble de pedidos durante un mes y anota qué se rompería primero (tiempo, personal, stock, caja). Prepara la solución a ese punto antes de crecer.' },
      { id: 'g4', s: 'revision', t: 'Reviso con regularidad mis puntos fuertes, mis puntos débiles y lo que cambia a mi alrededor.',
        c: 'Reserva una hora cada trimestre para revisar qué funciona, qué falla y qué ha cambiado en tu sector. Guarda las notas para comparar la próxima vez.' },
      { id: 'g5', s: 'implementacion', t: 'Lo que decido se hace: con fecha y con alguien que se encarga.',
        c: 'Cada decisión sale con tres datos: qué se hace, quién lo hace y para cuándo. Revisa esa lista al principio de cada semana.' },
      { id: 'g6', s: 'implementacion', t: 'Sé cada mes cuánto ingreso, cuánto gasto y cuánto me queda.',
        c: 'Dedica un rato fijo al mes a cuadrar ingresos, gastos y lo que queda. Sin esa cifra, el resto de decisiones se toman a ciegas.' }
    ]
  },
  {
    id: 'escaparate', n: '04', nombre: 'Escaparate',
    lema: 'Cómo te ve quien todavía no es tu cliente.',
    intro: 'Web, redes, ficha en buscadores o el local físico. Se mide por cuánta gente de tu público llega a verte.',
    riesgo: 'Si falla, el producto y la gestión pueden ser excelentes y pasar completamente inadvertidos.',
    preguntas: [
      { id: 'e1', t: 'Quien me busca en internet encuentra con facilidad mi web, mi ficha o mis redes.',
        c: 'Busca tu negocio como lo haría un cliente (tu servicio + tu ciudad). Si no apareces en la primera pantalla, empieza por la ficha de empresa en buscadores y mapas.' },
      { id: 'e2', t: 'En diez segundos se entiende qué hago, para quién y cómo contactarme.',
        c: 'Enseña tu web o tu escaparate a alguien que no te conozca durante diez segundos y pregúntale qué haces. Si no lo sabe decir, reescribe el titular.' },
      { id: 'e3', t: 'Mi web, mis redes y mi local transmiten la misma imagen y el mismo mensaje.',
        c: 'Pon en fila tu web, tus redes, tu tarjeta y tu local. Unifica logotipo, colores y la frase que explica lo que haces.' },
      { id: 'e4', t: 'Mi escaparate está pensado para el cliente que quiero atraer, no solo para el que ya tengo.',
        c: 'Revisa fotos y textos pensando en el cliente que quieres atraer. Si todo habla al cliente de siempre, el nuevo no se verá reflejado.' },
      { id: 'e5', t: 'Sé cuánta gente de mi público ve mi escaparate cada mes.',
        c: 'Activa la estadística básica de tu web y de tu ficha en buscadores. Mira un solo dato al mes: cuántas personas de tu zona o de tu público te han visto.' },
      { id: 'e6', t: 'Mantengo al día horarios, precios, fotos y datos de contacto.',
        c: 'Pon una alarma mensual para revisar horarios, teléfonos, precios y fotos. Un dato antiguo hace perder clientes que ya estaban decididos.' }
    ]
  },
  {
    id: 'cliente', n: '05', nombre: 'Cliente',
    lema: 'Incluye a quien todavía no sabe que lo es.',
    intro: 'No basta con vender a quien ya te busca. Alguien que ya encaja con lo que ofreces tiene que enterarse de que existes.',
    riesgo: 'Si falla, se pierde todo el mercado que el escaparate no logró convertir en cliente.',
    preguntas: [
      { id: 'c1', t: 'Sé quiénes podrían ser clientes míos aunque todavía no me conozcan.',
        c: 'Describe a tus «casi clientes»: quienes encajan con lo que ofreces pero aún no te conocen (por ejemplo, familiares de tus clientes o quien está a punto de necesitarte).' },
      { id: 'c2', t: 'Tengo un mensaje pensado para quien aún no sabe que me necesita.',
        c: 'Prepara un mensaje corto para quien no sabe que te necesita: qué problema reconoce, qué le resuelves y cómo dar el primer paso.' },
      { id: 'c3', t: 'Sé cuántos de los que me preguntan acaban comprando.',
        c: 'Durante un mes, apunta cada consulta y si acabó en venta. Con ese porcentaje sabrás si el problema está en atraer o en convertir.' },
      { id: 'c4', t: 'Mis clientes repiten o me recomiendan a otras personas.',
        c: 'Pide una recomendación justo después de un buen resultado, que es cuando el cliente está más contento. Ponle fácil hacerlo con un mensaje que pueda reenviar.' },
      { id: 'c5', t: 'Hago seguimiento a quien me pidió información y no compró.',
        c: 'Vuelve a contactar en una o dos semanas con quien preguntó y no compró. Una pregunta sencilla («¿pudiste resolverlo?») recupera ventas que se daban por perdidas.' },
      { id: 'c6', t: 'Conozco las dudas o los motivos por los que algunos clientes no se deciden.',
        c: 'Recoge las objeciones que más oyes (precio, plazo, confianza) y responde a cada una en tu web o en tus mensajes antes de que te la planteen.' }
    ]
  }
];

/* Factores que el modelo no mete en ningún eje y que conviene nombrar aparte. */
const APARTE = [
  { id: 'precio', t: 'Sospecho que el precio o el margen están mal calculados.',
    c: 'El precio atraviesa los cinco ejes. Conviene revisarlo aparte, con los costes reales delante.' },
  { id: 'legal', t: 'Tengo algún trámite, papeleo o asunto legal pendiente que me preocupa.',
    c: 'Ordenar la documentación y saber qué paso va primero quita mucha presión. Te orientamos hacia el profesional que corresponda cuando hace falta.' },
  { id: 'competencia', t: 'Ha aparecido competencia directa que me está quitando clientes.',
    c: 'Antes de bajar precios, compara qué ofrece la competencia en cada eje. Suele haber un punto concreto donde te adelanta.' }
];

const NIVELES = [
  { min: 75, id: 'solido', t: 'Sólido', d: 'Este eje sostiene el negocio. Mantén lo que funciona.' },
  { min: 50, id: 'aceptable', t: 'Aceptable', d: 'Funciona, con puntos concretos que mejorar.' },
  { min: 25, id: 'fragil', t: 'Frágil', d: 'Hay huecos que ya pueden estar costándote clientes o dinero.' },
  { min: 0, id: 'alerta', t: 'Alerta', d: 'Posible fallo estructural. Conviene atenderlo antes que lo demás.' }
];

const ENLACES = {
  web: 'https://consultoriatramo.com/',
  whatsapp: 'https://wa.me/34692573580?text=' + encodeURIComponent('Hola, he hecho el autodiagnóstico TRAMO Ejes y quiero contaros mi negocio y ver por dónde empezar.')
};
