// Banco offline de categorías y frases reales de EE. UU. para S-Piko v1
const OFFLINE_CATEGORIES = [
  {
    id: "daily",
    label: "Día a día",
    phrases: [
      { en: "What's good?", es: "¿Qué onda? / ¿Cómo vas?", pron: "Wats gud?", note: "Saludo súper casual entre amigos o conocidos." },
      { en: "I'm down.", es: "Me apunto / Jalo.", pron: "Aim daun.", note: "Forma natural de decir que sí a un plan." },
      { en: "My bad.", es: "Mala mía / Perdón.", pron: "Mai bad.", note: "Disculpa rápida por un error pequeño." },
      { en: "Catch you later.", es: "Ahí nos vemos.", pron: "Kach iu leirer.", note: "Despedida relajada y muy común." },
      { en: "Sounds good.", es: "Me parece bien / Va.", pron: "Saunds gud.", note: "Se usa todo el tiempo para confirmar." },
      { en: "Take it easy.", es: "Tómatelo con calma / Cuídate.", pron: "Teik it isi.", note: "Sirve tanto para despedirse como para calmar a alguien." }
    ]
  },
  {
    id: "street",
    label: "Calle & Slang",
    phrases: [
      { en: "No cap.", es: "Sin mentiras / En serio.", pron: "Nou kap.", note: "Slang para recalcar que dices la verdad." },
      { en: "For real?", es: "¿De verdad? / ¿Neta?", pron: "For ril?", note: "Súper frecuente para reaccionar." },
      { en: "Lowkey, I'm tired.", es: "La neta, medio que estoy cansado.", pron: "Lou-ki, aim taierd.", note: "'Lowkey' suaviza o expresa algo discreto." },
      { en: "Bet.", es: "Va / Hecho / Trato hecho.", pron: "Bet.", note: "Una sola palabra para confirmar un plan." },
      { en: "That hits different.", es: "Eso se siente / sabe distinto (mejor).", pron: "Dat jits difrent.", note: "Para algo que te pegó muy bien." },
      { en: "I'm dead.", es: "Me muero de la risa.", pron: "Aim ded.", note: "Exageración humorística en plática casual." }
    ]
  },
  {
    id: "work",
    label: "Trabajo & Casual",
    phrases: [
      { en: "Keep me posted.", es: "Mantenme al tanto.", pron: "Kip mi pousted.", note: "Muy usada en trabajo y proyectos." },
      { en: "Heads up.", es: "Nomás te aviso / Ojo.", pron: "Jeds op.", note: "Sirve para prevenir a alguien antes de algo." },
      { en: "We're on the same page.", es: "Estamos en la misma sintonía.", pron: "Wir on da seim peich.", note: "Cuando todos entendieron el mismo plan." },
      { en: "Let's touch base.", es: "Hablemos luego para ver cómo vamos.", pron: "Lets toch beis.", note: "Clásico de oficina casual en EE. UU." },
      { en: "I'll get back to you.", es: "Yo te confirmo / te aviso luego.", pron: "Ail get bak tu iu.", note: "Útil cuando necesitas checar algo primero." },
      { en: "No rush.", es: "Sin prisa.", pron: "Nou rosh.", note: "Educada y relajada para plazos." }
    ]
  },
  {
    id: "food",
    label: "Comida & Tiendas",
    phrases: [
      { en: "Can I get a water?", es: "¿Me das un agua?", pron: "Kan ai ger a warer?", note: "La forma más real de pedir en EE. UU." },
      { en: "Let's grab a bite.", es: "Vamos por algo rápido de comer.", pron: "Lets grab a bait.", note: "Muy natural en lugar de 'eat dinner'." },
      { en: "For here or to go?", es: "¿Para comer aquí o para llevar?", pron: "For jir or tu gou?", note: "Te la van a preguntar siempre." },
      { en: "Keep the change.", es: "Quédate con el cambio.", pron: "Kip da cheinch.", note: "Rápido y cortés al pagar." },
      { en: "I'm just looking, thanks.", es: "Nomás estoy viendo, gracias.", pron: "Aim yost lukin, zenks.", note: "Para cuando te preguntan si buscas algo en tienda." },
      { en: "I'm starving.", es: "Me muero de hambre.", pron: "Aim starvin.", note: "Mucho más expresivo que 'I'm hungry'." }
    ]
  },
  {
    id: "reactions",
    label: "Reacciones",
    phrases: [
      { en: "I feel you.", es: "Te entiendo perfecto.", pron: "Ai fil iu.", note: "Muestra empatía real." },
      { en: "It is what it is.", es: "Pues ni modo, así es la cosa.", pron: "Ir is war ir is.", note: "Cuando toca aceptar algo que no puedes cambiar." },
      { en: "Don't sweat it.", es: "No te estreses / No pasa nada.", pron: "Dount swer ir.", note: "Muy natural para tranquilizar a alguien." },
      { en: "Are you kidding me?", es: "¿Es en serio? / ¿Me estás bromeando?", pron: "Ar iu kirin mi?", note: "Sirve para sorpresa o molestia." },
      { en: "That makes sense.", es: "Tiene sentido.", pron: "Dat meiks sens.", note: "Indispensable en cualquier conversación." },
      { en: "Good for you.", es: "Qué bien por ti.", pron: "Gud for iu.", note: "Para felicitar sin sonar exagerado." }
    ]
  },
  {
    id: "gaming",
    label: "Gaming & Redes",
    phrases: [
      { en: "That was clutch.", es: "Esa estuvo buenísima / salvada.", pron: "Dat was kloch.", note: "Cuando alguien se luce en el último segundo." },
      { en: "We're cooked.", es: "Ya valimos / Ya estamos fritos.", pron: "Wir kukt.", note: "Slang muy popular en TikTok y gaming." },
      { en: "Let him cook.", es: "Déjalo trabajar / A ver qué saca.", pron: "Let jim kuk.", note: "Cuando alguien va armando algo bueno." },
      { en: "That's wild.", es: "Qué locura / Qué pasado.", pron: "Dats waild.", note: "Reacción universal para videos o anécdotas." },
      { en: "Touch grass.", es: "Sal un rato / Despejate.", pron: "Toch gras.", note: "Broma para quien lleva mucho en la pantalla." },
      { en: "I'm locked in.", es: "Estoy súper enfocado.", pron: "Aim lokt in.", note: "Para concentrarte al máximo." }
    ]
  }
];

// Demo local segmentada por colores (para cuando aún no se configura API Key)
const LOCAL_DEMO_MAP = [
  {
    match: ["tienda", "store", "comprar"],
    spanish: "Quiero ir a la tienda",
    mode: "Slang / Calle",
    pronunciation: "Ai wana jir op da stor ril kuik.",
    explanation: "'Wanna' es la contracción real de 'want to'. 'Hit up' es slang cotidiano para decir ir a un lugar rápido.",
    tokens: [
      { text: "I", type: "pron", label: "Pronombre / Sujeto", meaning: "yo", swaps: ["We (nosotros)", "They (ellos)", "You (tú)"] },
      { text: "wanna hit up", type: "verb", label: "Verbo / Slang", meaning: "quiero pasar / ir a", swaps: ["gotta hit up (tengo que ir a)", "wanna check out (quiero checar)", "wanna swing by (quiero pasar por)"] },
      { text: "the store", type: "noun", label: "Sustantivo / Lugar", meaning: "la tienda", swaps: ["the gym (el gym)", "the drive-thru (por comida rápida)", "my buddy's place (casa de mi compa)"] },
      { text: "real quick", type: "adj", label: "Intensificador / Extra", meaning: "de volada / rapidito", swaps: ["right now (ahorita)", "later (al rato)", "tomorrow (mañana)"] }
    ]
  },
  {
    match: ["hambre", "comer", "comida", "tacos"],
    spanish: "Tengo mucha hambre, vamos a comer",
    mode: "Slang / Calle",
    pronunciation: "Aim starvin, lets grab som fud.",
    explanation: "'Starving' es la forma natural y exagerada de decir que traes bastante hambre. 'Grab' suena mucho más real que 'buy/eat'.",
    tokens: [
      { text: "I'm", type: "pron", label: "Pronombre + ser/estar", meaning: "yo estoy / tengo", swaps: ["We're (estamos)", "He's (él está)", "You're (tú estás)"] },
      { text: "starving,", type: "adj", label: "Adjetivo / Estado", meaning: "muriéndome de hambre", swaps: ["hungry (con hambre)", "tired (cansado)", "bored (aburrido)"] },
      { text: "let's grab", type: "verb", label: "Verbo / Slang", meaning: "vamos por / agarremos", swaps: ["let's go get (vamos a traer)", "let's order (pidamos)", "wanna get (¿quieres?)"] },
      { text: "some food", type: "noun", label: "Sustantivo / Cosa", meaning: "algo de comida", swaps: ["a bite (un bocado)", "some tacos (unos tacos)", "coffee (un café)"] }
    ]
  }
];
