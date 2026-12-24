// Banco offline de categorías y frases reales de EE. UU. para S-Piko v1.4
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

// Demo local completa (solo se usa si NO hay API Key configurada)
const LOCAL_DEMO_MAP = [
  {
    match: ["tienda", "store", "comprar"],
    spanish: "Quiero ir a la tienda",
    mode: "Demo local (sin API Key)",
    pronunciation: "Ai wana jir op da stor ril kuik.",
    explanation: "'Wanna' es la contracción real de 'want to'. 'Hit up' es slang cotidiano para decir ir a un lugar rápido.",
    tokens: [
      {
        text: "I",
        type: "pron",
        label: "Pronombre / Sujeto",
        meaning: "yo",
        usage: "Siempre se escribe en mayúscula y va antes del verbo para indicar quién hace la acción.",
        swaps: ["We (nosotros)", "They (ellos)", "You (tú)"],
        examples: [
          { en: "I got you.", es: "Yo te cubro / Cuenta conmigo." },
          { en: "I'll be right back.", es: "Ahorita regreso." },
          { en: "I'm running late.", es: "Voy llegando tarde." },
          { en: "I don't mind.", es: "No me molesta." },
          { en: "I think so.", es: "Yo creo que sí." }
        ],
        grammarRules: [
          { rule: "Con contracción en futuro (I'll)", en: "I'll text you later.", es: "Te mando mensaje al rato." },
          { rule: "Con pasado simple (did / was)", en: "I was busy all day.", es: "Estuve ocupado todo el día." }
        ]
      },
      {
        text: "wanna hit up",
        type: "verb",
        label: "Verbo / Slang",
        meaning: "quiero pasar / ir a",
        usage: "Combina 'wanna' (want to) con 'hit up' (ir a un lugar o escribirle a alguien de forma casual).",
        swaps: ["gotta hit up (tengo que ir a)", "wanna swing by (quiero pasar por)", "wanna check out (quiero checar)"],
        examples: [
          { en: "Let's hit up the movies tonight.", es: "Vamos al cine hoy en la noche." },
          { en: "Hit me up when you're free.", es: "Escríbeme cuando estés libre." },
          { en: "We should hit up that taco spot.", es: "Deberíamos ir a ese lugar de tacos." },
          { en: "I'm gonna hit up the gym.", es: "Voy a pasar al gym." },
          { en: "She hit me up yesterday.", es: "Ella me escribió ayer." }
        ],
        grammarRules: [
          { rule: "En pasado (hit up no cambia)", en: "We hit up the mall earlier.", es: "Fuimos a la plaza más temprano." },
          { rule: "En pregunta con 'do/you'", en: "Do you wanna hit up the park?", es: "¿Quieres ir al parque?" }
        ]
      },
      {
        text: "the store",
        type: "noun",
        label: "Sustantivo / Lugar",
        meaning: "la tienda",
        usage: "Funciona como destino directo después de verbos de movimiento sin necesitar 'to' cuando usas 'hit up'.",
        swaps: ["the gym (el gym)", "the drive-thru (por comida rápida)", "my buddy's place (casa de mi compa)"],
        examples: [
          { en: "I'm heading to the store.", es: "Voy rumbo a la tienda." },
          { en: "The store closes at ten.", es: "La tienda cierra a las diez." },
          { en: "Pick up milk at the store.", es: "Compra leche en la tienda." },
          { en: "Wait by the store entrance.", es: "Espera en la entrada de la tienda." },
          { en: "That store is always packed.", es: "Esa tienda siempre está llena." }
        ],
        grammarRules: [
          { rule: "Con preposición 'at' (ubicación)", en: "I'm at the store right now.", es: "Estoy en la tienda ahorita." },
          { rule: "Con posesivo ('s)", en: "The store's prices went up.", es: "Los precios de la tienda subieron." }
        ]
      },
      {
        text: "real quick",
        type: "adj",
        label: "Adverbio / Extra",
        meaning: "de volada / rapidito",
        usage: "En el habla real de EE. UU. se usa al final de la frase en lugar de 'very quickly'.",
        swaps: ["right now (ahorita)", "later (al rato)", "real fast (muy rápido)"],
        examples: [
          { en: "Let me check this real quick.", es: "Déjame checar esto rapidito." },
          { en: "Can I call you real quick?", es: "¿Te puedo marcar de volada?" },
          { en: "Grab your jacket real quick.", es: "Agarra tu chamarra rápido." },
          { en: "I'll fix it real quick.", es: "Lo arreglo en un segundo." },
          { en: "Let's stop for gas real quick.", es: "Paremos por gasolina rápido." }
        ],
        grammarRules: [
          { rule: "Con imperativo (dar indicaciones)", en: "Send me the link real quick.", es: "Mándame el link rápido." },
          { rule: "En pasado con 'just'", en: "I just stopped by real quick.", es: "Solo pasé rapidito." }
        ]
      }
    ]
  }
];
