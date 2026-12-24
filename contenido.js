// Dirección HTTPS del servidor de la sala. Vacía para usar el servidor local.
const salaServidorPredeterminado = '';

// El orden de esta lista es el orden de reproducción.
const regaloPlaylist = [
  ['Un amor violento','Los Tres','Los Tres - Un Amor Violento - LosTresVEVO.mp3'],
  ['Este donde esté','Portavoz','Portavoz - Este donde este - Enehos Hip Hop.mp3'],
  ['Esta noche','Cidtronyck, Portavoz, Niel y Evelyn Cornejo','Cidtronyck - Esta noche (con Portavoz, Niel y Evelyn Cornejo) - Cidtronyck.mp3'],
  ["Can't Help Falling in Love",'Elvis Presley',"Elvis Presley - Can't Help Falling In Love (Official Audio) - ElvisPresleyVEVO.mp3"],
  ['Glory Box','Portishead','Glory Box (Live _ Remastered 2023) - Portishead.mp3'],
  ['De ti','Baby J & mlshbts','Baby J & mlshbts - De ti - NVSCVR.mp3'],
  ['Miénteme','Pikette23','PIKETTE23 - MIENTEME - RENZO PIKETTE.mp3']
];

const musicFacts = [
  ['Ultra solo','Pailita y Polimá Westcoast','urbano','polima'],
  ['Dímelo ma','Marcianeke y Pailita','urbano','marcianeke'],
  ['Not steady','Paloma Mami','urbano','paloma-mami'],
  ['Facts','Pablo Chill-E','urbano','pablo-chill-e'],
  ['Una noche en Medellín','Cris MJ','urbano','cris-mj'],
  ['Sextime','Cris MJ, Polimá Westcoast y Young Cister','urbano','polima'],
  ['Kawaii','J Balvin y Polimá Westcoast','urbano','polima'],
  ['No te enamores','Paloma Mami','urbano','paloma-mami'],
  ['Brokeboi','Polimá Westcoast','urbano','polima'],
  ['Fortuna','Polimá Westcoast','urbano','polima'],
  ['1977','Ana Tijoux','chile','ana-tijoux'],
  ['Sacar la voz','Ana Tijoux','chile','ana-tijoux'],
  ['Somos sur','Ana Tijoux','chile','ana-tijoux'],
  ['Tu falta de querer','Mon Laferte','chile','mon-laferte'],
  ['Amárrame','Mon Laferte y Juanes','chile','mon-laferte'],
  ['Gracias a la vida','Violeta Parra','chile','violeta-parra'],
  ['Maldigo del alto cielo','Violeta Parra','chile','violeta-parra'],
  ['El derecho de vivir en paz','Víctor Jara','chile','victor-jara'],
  ['Tren al sur','Los Prisioneros','chile','los-prisioneros-2'],
  ['El baile de los que sobran','Los Prisioneros','chile','los-prisioneros-2'],
  ['Llueve sobre la ciudad','Los Bunkers','chile','los-bunkers'],
  ['Bailando solo','Los Bunkers','chile','los-bunkers'],
  ['Hablar de ti','Gepe','chile','gepe'],
  ['Fruta y té','Gepe','chile','gepe'],
  ['Hoy','Gepe','chile','gepe']
];
const urbanTrivia = [
  ['¿De qué ciudad es originario Pailita?','Punta Arenas','La Serena','Talca','Viña del Mar','Pailita nació en Punta Arenas.','pailita'],
  ['¿En qué ciudad nació Cris MJ?','La Serena','Santiago','Concepción','Temuco','Cris MJ creció en La Serena.','cris-mj'],
  ['¿De qué ciudad es Marcianeke?','Talca','Punta Arenas','Valparaíso','Iquique','Marcianeke es talquino.','marcianeke'],
  ['¿Con quién grabó Polimá Westcoast la versión original de Ultra solo?','Pailita','Gepe','Ana Tijoux','Pablo Chill-E','La versión original es una colaboración con Pailita.','polima-westcoast'],
  ['¿Qué artista chilena participa en el remix de Ultra solo?','Paloma Mami','Violeta Parra','Francisca Valenzuela','Mon Laferte','Paloma Mami participó en el remix.','polima-westcoast'],
  ['¿Qué cantante y productor chileno colaboró con Polimá y Ceaese en Te quiero ver?','Young Cister','Gepe','Víctor Jara','Jorge González','Young Cister figura en esa colaboración.','polima-westcoast'],
  ['¿Qué artista colombiano colaboró con Polimá en Kawaii?','J Balvin','Juanes','Carlos Vives','Maluma','Kawaii reúne a J Balvin y Polimá.','polima-westcoast'],
  ['¿Qué disco publicó Young Cister en 2022?','Lo más xulo de tu insta','Corazones','Ciencia exacta','Las últimas composiciones','El álbum profundizó su exploración entre pop y música urbana.','young-cister'],
  ['¿Qué canción de Cris MJ lleva el nombre de una ciudad colombiana?','Una noche en Medellín','Tren al sur','Hablar de ti','Sacar la voz','El título alude a Medellín.','cris-mj'],
  ['¿Qué artista de trap chilena lanzó Not steady?','Paloma Mami','Pailita','Pablo Chill-E','Young Cister','Paloma Mami publicó Not steady en 2018.','paloma-mami'],
  ['¿Qué colaboración une a Marcianeke y Pailita?','Dímelo ma','Amárrame','Fruta y té','1977','Dímelo ma fue grabada a dúo por ambos.','marcianeke']
];
const chileTrivia = [
  ['¿En qué grupo tuvo un papel central Ana Tijoux?','Makiza','Los Bunkers','Los Prisioneros','Los Tres','Ana Tijoux integró Makiza.','https://www.musicapopular.cl/grupo/makiza/'],
  ['¿En qué año salió el disco 1977 de Ana Tijoux?','2009','1997','2014','1989','1977 se publicó en 2009.','https://www.musicapopular.cl/artista/ana-tijoux/'],
  ['¿Qué artista grabó Amárrame con Juanes?','Mon Laferte','Violeta Parra','Ana Tijoux','Paloma Mami','Amárrame forma parte de la etapa de La Trenza.','https://www.musicapopular.cl/artista/mon-laferte/'],
  ['¿En qué programa chileno participó Mon Laferte al inicio de su carrera?','Rojo, fama contrafama','Festival de Olmué','La Voz','Factor X','Mon Laferte participó en Rojo.','https://www.musicapopular.cl/artista/mon-laferte/'],
  ['¿En qué álbum de Los Prisioneros aparece Tren al sur?','Corazones','Pateando piedras','La voz de los 80','La cultura de la basura','Tren al sur pertenece a Corazones.','https://www.musicapopular.cl/grupo/los-prisioneros-2/'],
  ['¿Qué disco de Gepe incluye Hablar de ti?','Ciencia exacta','GP','Audiovisión','Estilo libre','Hablar de ti abre Ciencia exacta.','https://www.musicapopular.cl/disco/ciencia-exacta/'],
  ['¿Qué canción da nombre a un disco de Víctor Jara de 1971?','El derecho de vivir en paz','Gracias a la vida','Bailando solo','Tu falta de querer','El disco fue publicado originalmente por Dicap.','https://www.musicapopular.cl/disco/el-derecho-de-vivir-en-paz/'],
  ['¿En qué álbum de Violeta Parra aparece Gracias a la vida?','Las últimas composiciones','Décimas','Canto a lo humano','Corazones','La canción forma parte de Las últimas composiciones.','https://www.musicapopular.cl/disco/gracias-a-la-vida/'],
  ['¿De qué ciudad vienen Los Bunkers?','Concepción','Santiago','Valparaíso','La Serena','Los hermanos Durán viajaron desde Concepción a Santiago con la banda.','https://www.musicapopular.cl/artista/francis-duran/']
];


// Pregunta, respuesta, tres alternativas y explicación.
const endWorldSeasonOne = [
  ['¿Qué edad tiene James al comienzo?', '17 años', '15 años', '18 años', '19 años', 'James tiene 17 años cuando conoce a Alyssa.'],
  ['¿Dónde se conocen James y Alyssa?', 'En la escuela', 'En una estación de servicio', 'En un motel', 'En una cafetería', 'Se conocen como compañeros de escuela.'],
  ['¿Quién propone escapar juntos al principio?', 'Alyssa', 'James', 'Phil', 'Leslie', 'Alyssa quiere irse de su entorno familiar y le propone el viaje a James.'],
  ['¿De quién es el auto que James se lleva?', 'De su padre', 'De su profesor', 'De su vecino', 'De Leslie', 'James toma el Mercedes de Phil, su padre.'],
  ['¿A quién espera visitar Alyssa durante el viaje?', 'A su padre biológico', 'A su abuela', 'A su antigua profesora', 'A su hermana mayor', 'Alyssa decide buscar a Leslie, su padre biológico.'],
  ['¿Cómo se llama la madre de Alyssa?', 'Gwen', 'Flora', 'Bonnie', 'Eunice', 'Gwen es la madre de Alyssa.'],
  ['¿Cómo se llama el padrastro de Alyssa?', 'Tony', 'Phil', 'Todd', 'Martin', 'Tony está casado con Gwen y la convivencia resulta difícil para Alyssa.'],
  ['¿Qué juego prueban al empezar su aventura?', 'Laser tag', 'Boliche', 'Ajedrez', 'Billar', 'Los dos juegan laser tag durante la primera etapa del viaje.'],
  ['¿Qué pasa con el auto durante el viaje?', 'Choca contra un árbol', 'Se queda sin gasolina', 'Lo remolca la policía', 'Cae al mar', 'Después de perder el control, el auto termina chocando contra un árbol.'],
  ['¿Cómo se llama el hombre cuya casa ocupan?', 'Clive Koch', 'Leslie Foley', 'Phil', 'Topher', 'La casa en la que entran pertenece a Clive Koch.'],
  ['¿Qué encuentran James y Alyssa que ayuda a explicar el peligro de Koch?', 'Fotos y grabaciones', 'Un diario de viajes', 'Un mapa del pueblo', 'Una carta de Leslie', 'Las fotografías y grabaciones revelan que Koch había agredido a otras mujeres.'],
  ['¿Quién investiga junto a Teri Darego?', 'Eunice Noon', 'Gwen', 'Flora', 'Leigh', 'Las detectives Eunice Noon y Teri Darego investigan el caso.'],
  ['¿Cómo se llama el chico que Alyssa conoce cerca de la casa de Koch?', 'Topher', 'Todd', 'Frodo', 'Emil', 'Alyssa conoce a Topher y lo lleva a la casa.'],
  ['¿Qué vínculo tiene Flora con Clive?', 'Es su madre', 'Es su hermana', 'Es su vecina', 'Es su esposa', 'Flora es la madre de Clive y descubre su cuerpo.'],
  ['¿A qué se dedica Leslie cuando lo encuentran?', 'Vende drogas', 'Trabaja como detective', 'Es profesor', 'Dirige un motel', 'James descubre que Leslie se dedica al tráfico de drogas.'],
  ['¿En qué lugar ocurre el enfrentamiento final de la primera temporada?', 'En una playa', 'En una estación de tren', 'En la escuela', 'En un bosque', 'La policía alcanza a los jóvenes en la playa al final de la temporada.']
];
const endWorldSeasonTwo = [
  ['¿Quién es la nueva protagonista que abre la segunda temporada?', 'Bonnie', 'Flora', 'Leigh', 'Eunice', 'La temporada comienza contando la historia de Bonnie.'],
  ['¿Qué asignatura enseña Koch en la universidad?', 'Filosofía', 'Historia', 'Biología', 'Música', 'Bonnie se obsesiona con Koch, un profesor de filosofía.'],
  ['¿Dónde trabaja Bonnie cuando finge ser estudiante?', 'En una biblioteca universitaria', 'En un hospital', 'En una gasolinera', 'En un hotel', 'Bonnie consigue trabajo en la biblioteca de la universidad.'],
  ['¿Qué busca Bonnie al salir de prisión?', 'Vengarse de James y Alyssa', 'Encontrar a Leslie', 'Volver a estudiar con Gwen', 'Buscar a Phil', 'Bonnie responsabiliza a los dos por la muerte de Koch y busca venganza.'],
  ['¿Cuántos años han pasado aproximadamente entre temporadas?', 'Dos', 'Cinco', 'Uno', 'Diez', 'La segunda temporada transcurre unos dos años después.'],
  ['¿Qué trabajo tiene Alyssa al principio de la temporada?', 'Camarera', 'Profesora', 'Mecánica', 'Bibliotecaria', 'Alyssa trabaja como camarera en la cafetería de su tía.'],
  ['¿Cómo se llama la tía con la que vive Alyssa?', 'Leigh', 'Teri', 'Bonnie', 'Eunice', 'Gwen se muda con su media hermana Leigh.'],
  ['¿Con quién se casa Alyssa?', 'Todd', 'Topher', 'James', 'Martin', 'Alyssa se casa con Todd.'],
  ['¿Qué reciben James y Alyssa por correo?', 'Balas con sus nombres', 'Fotos de la playa', 'Cartas de Leslie', 'Llaves del auto', 'Ambos reciben una bala marcada con su nombre.'],
  ['¿Qué le ocurrió a James después del final de la primera temporada?', 'Sobrevivió a la herida', 'Se mudó a otro país', 'Volvió a la escuela enseguida', 'Nunca fue hospitalizado', 'James sobrevive y pasa un largo periodo recuperándose.'],
  ['¿Qué conserva James tras la muerte de su padre?', 'Sus cenizas', 'Su uniforme de policía', 'Una casa junto al mar', 'Un cuaderno de Koch', 'James lleva consigo las cenizas de Phil.'],
  ['¿Por qué se detienen en un motel?', 'Por un neumático pinchado', 'Por una tormenta de nieve', 'Por una carrera', 'Por una multa', 'Un neumático pinchado obliga al grupo a esperar la reparación.'],
  ['¿Qué hace Alyssa al salir de su boda?', 'Se marcha con James', 'Regresa a la escuela', 'Busca a Koch', 'Se va con Bonnie', 'Alyssa abandona la celebración y se reúne con James.'],
  ['¿Dónde vuelve Alyssa cerca del final?', 'A la casa de Koch', 'A la escuela', 'A la playa del tiroteo', 'A la prisión', 'Alyssa regresa a la casa de Koch y James va a buscarla.'],
  ['¿Dónde esparce James las cenizas de su padre?', 'En el paso subterráneo donde se conocieron sus padres', 'En la playa', 'En la cafetería', 'En el jardín de Koch', 'El lugar tiene un significado familiar para James.'],
  ['¿Qué dice Alyssa que necesitará al final?', 'Tiempo y terapia', 'Mudarse con Leslie', 'Otra boda inmediata', 'Volver a la escuela', 'Alyssa reconoce sus sentimientos y expresa que necesita tiempo y terapia.']
];
function endWorldQuestions(season) {
  const source='https://en.wikipedia.org/wiki/The_End_of_the_F***ing_World#Episodes';
  const rows=season==='end1'?endWorldSeasonOne:season==='end2'?endWorldSeasonTwo:[...endWorldSeasonOne,...endWorldSeasonTwo];
  return rows.map(row => [...row,source]);
}

