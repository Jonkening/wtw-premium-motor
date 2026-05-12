/* eslint-disable */
'use strict';

const COURSE = [
  // ─────────────────────────────────────────────────────────────
  // 1. INTRODUKTION
  // ─────────────────────────────────────────────────────────────
  {
    id: 'intro',
    title: 'Introduktion',
    icon: '🎯',
    color: '#582C83',
    steps: [
      {
        type: 'video',
        heading: 'Välkommen till utbildningen',
        videoSrc: 'assets/intro.mp4',
        poster: 'assets/intro-poster.jpg',
        duration: '2:10',
        suggestion: 'En välkomnande bild med väg som sträcker sig framåt i solnedgång',
        manus: [
          'Välkommen till "Bli en säkrare förare i trafiken" – en utbildning från WTW Premium Motor.',
          'Varje år omkommer hundratals människor i trafiken i Sverige, och tusentals skadas allvarligt.',
          'Som yrkesförare tillbringar du mer tid i trafiken än de flesta. Det gör att din förmåga att fatta rätt beslut bakom ratten är avgörande – inte bara för dig själv, utan för alla andra på vägen.',
          'Den här utbildningen täcker tio ämnesområden: från hastighet och reaktionstid till vinterkörning och brandskydd.',
          'Varje avsnitt bygger på verkliga skadedata och ger dig konkreta verktyg för att minska risken för olyckor.',
          'Utbildningen tar ungefär 20 minuter. Du kan pausa när du vill och fortsätta senare – dina framsteg sparas automatiskt.',
          'Låt oss börja.'
        ]
      },
      {
        type: 'truefalse',
        heading: 'Sant eller falskt?',
        statement: 'Yrkesförare har statistiskt sett lägre olycksrisk än privatförare, eftersom de kör mer rutinmässigt.',
        correct: false,
        fb: 'Fel. Yrkesförare är faktiskt överrepresenterade i trafikolycksstatistiken, bland annat på grund av fler körtimmar, trötthet och tidspress. Rutinen kan också leda till att man underskattar risker.'
      },
      {
        type: 'truefalse',
        heading: 'Sant eller falskt?',
        statement: 'Mänskliga misstag ligger bakom upp till 90 % av alla trafikolyckor.',
        correct: true,
        fb: 'Rätt. Forskning visar konsekvent att mänskliga faktorer – ouppmärksamhet, hastighet, trötthet och bristande riskbedömning – är avgörande i de allra flesta olyckor. Det är precis därför utbildning som denna gör skillnad.'
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────
  // 2. HASTIGHET OCH REAKTIONSTID
  // ─────────────────────────────────────────────────────────────
  {
    id: 'hastighet',
    title: 'Hastighet och reaktionstid',
    icon: '⚡',
    color: '#E90649',
    steps: [
      {
        type: 'video',
        heading: 'Hastighet avgör liv och död',
        videoSrc: 'assets/hastighet.mp4',
        poster: 'assets/hastighet-poster.jpg',
        duration: '2:30',
        suggestion: 'Animation av bromssträcka vid olika hastigheter, gärna med en bil som bromsar in mot ett hinder',
        manus: [
          'Hastighet är den enskilt viktigaste faktorn vid trafikolyckor. Högre fart ger längre bromssträcka och kraftigare kollision.',
          'Vid 50 km/h är bromssträckan ungefär 14 meter under normala förhållanden. Vid 70 km/h är den nästan 28 meter – dubbelt så lång.',
          'Men bromssträckan är bara en del av det. Till den ska du lägga reaktionssträckan – den sträcka du hinner köra under den sekund det tar att reagera.',
          'Med en reaktionstid på 1 sekund hinner du vid 50 km/h köra drygt 14 meter innan du ens börjat bromsa. Vid 90 km/h är det 25 meter.',
          'Tillsammans ger det en total stoppsträcka som många underskattar kraftigt.',
          'Reaktionstiden påverkas dessutom kraftigt av trötthet, stress och distraktioner – som mobilanvändning.',
          'En bil som körs i 30 km/h istället för 50 km/h minskar risken för fotgängardöd med ungefär 80 procent. Hastigheten spelar roll.',
          'Anpassa alltid farten efter väg, sikt, väder och trafik – inte bara efter skyltat maxvärde.'
        ]
      },
      {
        type: 'quiz',
        question: 'Du kör i 90 km/h. Din reaktionstid är 1 sekund. Hur lång sträcka hinner bilen köra under den sekunden?',
        options: [
          { text: 'Ungefär 15 meter', correct: false, fb: 'Inte riktigt. 15 meter stämmer bättre vid 50–55 km/h.' },
          { text: 'Ungefär 25 meter', correct: true, fb: 'Rätt! Vid 90 km/h (= 25 m/s) hinner du köra ca 25 meter under en sekunds reaktionstid – innan du ens börjat bromsa.' },
          { text: 'Ungefär 35 meter', correct: false, fb: 'Det är något för högt. 35 meter motsvarar en hastighet på ca 126 km/h.' },
          { text: 'Ungefär 10 meter', correct: false, fb: 'Det är för lågt. 10 meter stämmer vid ca 36 km/h.' }
        ]
      },
      {
        type: 'quiz',
        question: 'Vilken faktor har STÖRST negativ inverkan på din reaktionstid?',
        options: [
          { text: 'Att lyssna på radio', correct: false, fb: 'Radio påverkar fokus minimalt jämfört med aktiv telefoni eller trötthet.' },
          { text: 'Trötthet efter 6+ timmars körning', correct: true, fb: 'Rätt. Trötthet försämrar reaktionstiden dramatiskt – en utvilad förare kan reagera på halva tiden jämfört med en trött. Det är en av de farligaste faktorerna i yrkestrafiken.' },
          { text: 'Att äta en smörgås under körning', correct: false, fb: 'Att äta är en distraktion, men trötthet har starkare och mer bestående effekt på reaktionsförmågan.' },
          { text: 'Högt lufttryck i däcken', correct: false, fb: 'Lufttrycket påverkar bromssträckan, inte din reaktionstid.' }
        ]
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────
  // 3. FORDON OCH DISTRAKTIONER
  // ─────────────────────────────────────────────────────────────
  {
    id: 'fordon-distraktioner',
    title: 'Fordon och distraktioner',
    icon: '📱',
    color: '#FF6A39',
    steps: [
      {
        type: 'video',
        heading: 'Distraktioner bakom ratten',
        videoSrc: 'assets/distraktioner.mp4',
        poster: 'assets/distraktioner-poster.jpg',
        duration: '2:00',
        suggestion: 'Förare som tittar ner på telefon, med väg och trafik suddig i bakgrunden',
        manus: [
          'En av de snabbast växande orsakerna till trafikolyckor är distraktioner – och mobiltelefonen är den vanligaste boven.',
          'Att skriva ett SMS tar i genomsnitt 4–5 sekunder. Vid 90 km/h innebär det att du kört nästan 125 meter med blicken borta från vägen.',
          'Det är längre än ett fotbollsmål. Mycket kan hinna hända.',
          'Men distraktioner handlar inte bara om telefonen. Infotainmentsystem, GPS-inmatning, samtal med passagerare och trötthet räknas alla.',
          'Forskning visar att handsfree-samtal försämrar körförmågan lika mycket som ett handshållet samtal – det är uppmärksamheten som splittras, inte händerna.',
          'Fordonets skick spelar också roll. Dåligt justerade speglar, vindruta med solreflexer, slitna vindrutetorkare eller felplacerade föremål skapar blinda fläckar och distraktioner.',
          'Kontrollera fordonet inför varje körning. Det tar en minut och kan rädda liv.'
        ]
      },
      {
        type: 'scenario',
        heading: 'Scenario: Inkommande samtal',
        intro: 'Du kör på motorvägen i 110 km/h. Telefonen ringer. Du har ett handsfree-headset men behöver trycka på en knapp på telefonen för att svara.',
        question: 'Vad gör du?',
        options: [
          { text: 'Svarar direkt – det är bara ett tryck', correct: false, fb: 'Nej. Även ett kort ögonblick av blicken borta från vägen vid 110 km/h är farligt. Och handsfree-samtal försämrar fortfarande din körförmåga.' },
          { text: 'Låter det ringa och ringer upp när du stannat', correct: true, fb: 'Rätt beslut. Säkerheten går alltid först. Parkera säkert eller vänta tills du nått din destination – informationen i samtalet kan vänta.' },
          { text: 'Bromsar in till 80 km/h och svarar sedan', correct: false, fb: 'Lägre hastighet minskar risken lite men eliminerar den inte. Det rekommenderade alternativet är att avvakta och ringa tillbaka.' },
          { text: 'Svarar med högtalartelefon utan att röra telefonen', correct: false, fb: 'Röstaktivering kan fungera, men samtal i sig delar din kognitiva uppmärksamhet. Bäst är att avvakta.' }
        ]
      },
      {
        type: 'quiz',
        question: 'Vilket påstående om handsfree-samtal under körning stämmer?',
        options: [
          { text: 'Handsfree är helt säkert eftersom du håller båda händerna på ratten', correct: false, fb: 'Fel. Händerna på ratten är bara en del – det är det kognitiva engagemanget i samtalet som är problemet.' },
          { text: 'Handsfree försämrar körförmågan lika mycket som hållen telefon', correct: true, fb: 'Rätt. Forskning visar att det är uppdelad kognitiv uppmärksamhet, inte händernas position, som orsakar risken. Båda formerna av telefonsamtal under körning är problematiska.' },
          { text: 'Handsfree är farligare än hållen telefon', correct: false, fb: 'Inte exakt. De är i princip likvärdigt farliga ur kognitivt perspektiv, enligt forskning.' },
          { text: 'Samtal med passagerare är mer distraherande än handsfree', correct: false, fb: 'Tvärtom. En passagerare anpassar samtalet och kan varna för faror. En telefonpart har ingen uppfattning om trafiksituationen.' }
        ]
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────
  // 4. ECO-DRIVING
  // ─────────────────────────────────────────────────────────────
  {
    id: 'eco-driving',
    title: 'Eco-driving',
    icon: '🌿',
    color: '#14B881',
    steps: [
      {
        type: 'video',
        heading: 'Sparsam körning – bra för miljön och plånboken',
        videoSrc: 'assets/eco-driving.mp4',
        poster: 'assets/eco-poster.jpg',
        duration: '2:15',
        suggestion: 'Fordon på landsväg med grön omgivning, visualisering av bränsleförbrukning',
        manus: [
          'Eco-driving handlar om att köra på ett sätt som minskar bränsleförbrukning, koldioxidutsläpp och slitage – utan att kompromissa med säkerheten.',
          'Faktum är att de tekniker som sparar bränsle också gör körningen säkrare, eftersom de kräver förutseende och lugn körning.',
          'Grundprincipen är enkel: se långt framåt, håll jämn fart och undvik onödiga accelerationer och inbromsningar.',
          'Varje gång du bromsar hårt omvandlar du rörelseenergi till värme – energi som du betalat för med bränsle och som försvinner ut i luften.',
          'Använd motorbromsen istället. Lyft foten från gasen i god tid när du ser att du behöver sakta in.',
          'Kör på högsta lämpliga växeln. Lägre varvtal vid given hastighet sparar bränsle markant.',
          'Däcktrycket spelar stor roll. Undermåligt lufttryck ökar rullmotståndet och bränsleförbrukningen med upp till 3 procent per däck.',
          'Sammanfattningsvis: ett förutseende körsätt sparar i genomsnitt 10–15 procent bränsle – och gör vägen säkrare för alla.'
        ]
      },
      {
        type: 'dragdrop',
        heading: 'Rätt teknik – rätt situation',
        instruction: 'Dra varje körtekniskt råd till rätt kategori: "Sparar bränsle" eller "Ökar förbrukning".',
        items: [
          { id: 'item1', label: 'Tidig gaslyftning inför rödljus', correct: 'sparar' },
          { id: 'item2', label: 'Tomgångskörning i mer än 1 minut', correct: 'okar' },
          { id: 'item3', label: 'Köra på högsta lämplig växel', correct: 'sparar' },
          { id: 'item4', label: 'Snabb acceleration från stopp', correct: 'okar' },
          { id: 'item5', label: 'Hålla jämn hastighet på motorväg', correct: 'sparar' },
          { id: 'item6', label: 'Lågt däcktryck i alla fyra däck', correct: 'okar' }
        ],
        zones: [
          { id: 'sparar', label: '🌿 Sparar bränsle' },
          { id: 'okar', label: '🔥 Ökar förbrukning' }
        ],
        successFb: 'Utmärkt! Du känner till de viktigaste teknikerna för eco-driving. Kom ihåg: förutseende körning sparar bränsle OCH ökar säkerheten.'
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────
  // 5. VID OLYCKA
  // ─────────────────────────────────────────────────────────────
  {
    id: 'vid-olycka',
    title: 'Vid olycka',
    icon: '🚨',
    color: '#E90649',
    steps: [
      {
        type: 'video',
        heading: 'Hur agerar du vid en olycka?',
        videoSrc: 'assets/vid-olycka.mp4',
        poster: 'assets/olycka-poster.jpg',
        duration: '2:20',
        suggestion: 'Varningstriangel uppsatt på väg, förare som hjälper till vid haveri – trygg, handlingskraftig bild',
        manus: [
          'Att hamna i eller vid en trafikolycka är en stressad situation. De beslut du tar de första minuterna kan avgöra om någon överlever.',
          'Steg ett: Säkra olycksplatsen. Slå på varningsblinkers, bär reflexväst och placera ut varningstriangel minst 50 meter bakom olyckan – 100 meter på motorväg.',
          'Steg två: Ring 112. Uppge plats, antal skadade och om det finns risk för brand eller farligt gods. Håll linjen öppen om larmpersonalen ber om det.',
          'Steg tre: Hjälp de skadade – men flytta inte en olycksdrabbad person om det inte är absolut nödvändigt av säkerhetsskäl. Felaktig förflyttning kan förvärra rygg- och nackskador.',
          'Om en person är medvetslös men andas, lägg dem i stabilt sidoläge.',
          'Om personen inte andas och du är utbildad – starta HLR och fortsätt tills ambulansen anländer.',
          'Steg fyra: Dokumentera. Fotografera platsen, skadorna och inblandade fordon – detta underlättar skadereglering.',
          'Steg fem: Anmäl till försäkringsbolaget inom 24 timmar.'
        ]
      },
      {
        type: 'scenario',
        heading: 'Scenario: Du hittar en olycka',
        intro: 'Du kör förbi en olycka på en tvåfältsväg. Två bilar har krockat. En person sitter kvar i bilen, en annan person ligger på marken utanför fordonet. Inga andra har stannat ännu.',
        question: 'Vad är din första prioritet?',
        options: [
          { text: 'Fotografera olycksplatsen för försäkringsändamål', correct: false, fb: 'Dokumentation är viktig, men det är inte ditt första steg. Säkra platsen och rädda liv först.' },
          { text: 'Säkra platsen och ring 112 omedelbart', correct: true, fb: 'Rätt. Varningsblinkers, reflexväst, varningstriangel – och ring 112. Berätta plats, antal skadade och om det finns bränsleutsläpp. Allt annat kommer efter.' },
          { text: 'Flytta de skadade från fordonen omedelbart', correct: false, fb: 'Fel. Flytta aldrig skadade om det inte finns omedelbar livsfara (brand, drunkning). Felaktig förflyttning kan förvärra rygg- och nackskador allvarligt.' },
          { text: 'Vänta på att någon annan stannar och tar ansvar', correct: false, fb: 'Som förare har du lagstadgad hjälpplikt vid olycka. Du ska stanna och hjälpa till efter förmåga.' }
        ]
      },
      {
        type: 'quiz',
        question: 'Hur långt bakom olycksplatsen ska varningstriangeln placeras på en motorväg?',
        options: [
          { text: '25 meter', correct: false, fb: '25 meter är alldeles för kort på en motorväg där fordonen håller hög fart.' },
          { text: '50 meter', correct: false, fb: '50 meter är minimikravet på vanlig väg. På motorväg gäller minst 100 meter.' },
          { text: '100 meter', correct: true, fb: 'Rätt. På motorväg och likartade vägar med hög hastighet ska triangeln placeras minst 100 meter bakom olyckan för att ge tillräcklig varningstid.' },
          { text: '200 meter', correct: false, fb: '200 meter kan vara motiverat i vissa situationer, men minimikravet på motorväg är 100 meter.' }
        ]
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────
  // 6. VILTOLYCKOR
  // ─────────────────────────────────────────────────────────────
  {
    id: 'viltolyckor',
    title: 'Viltolyckor',
    icon: '🦌',
    color: '#582C83',
    steps: [
      {
        type: 'video',
        heading: 'Möten med vilt på vägen',
        videoSrc: 'assets/viltolyckor.mp4',
        poster: 'assets/vilt-poster.jpg',
        duration: '2:05',
        suggestion: 'Skymningslandskap med vilt invid vägen, varningsskylt för älg',
        manus: [
          'Sverige har ett av Europas tätaste viltstammar, och varje år inträffar ungefär 250 000 registrerade viltolyckor på svenska vägar.',
          'Älg, rådjur och vildsvin är de vanligaste inblandade djuren. En kollision med en älg är livsfarlig – djuret väger 300–500 kg och hamnar rakt in i kupén vid en frontalkrock.',
          'Risken är störst under gryning och skymning, när viltet rör sig mest och sikten är sämst. Oktober och november är statistiskt de farligaste månaderna.',
          'Det viktigaste du kan göra är att anpassa hastigheten i skogsrika områden och på viltrika vägar, särskilt i halvdager.',
          'Skärp uppmärksamheten och scanna vägrenen kontinuerligt. Vilt rör sig sällan ensamt – ser du ett rådjur, bromsa och förvänta dig fler.',
          'Om kollision är oundviklig: håll ratten stadigt, bromsa kontrollerat och försök undvika att svänga våldsamt – det kan orsaka singelolycka.',
          'Efter en viltolycka: stanna och anmäl till polisen inom 24 timmar – det är lagstadgat. Märk platsen med en gren eller liknande om djuret försvunnit in i skogen.'
        ]
      },
      {
        type: 'scenario',
        heading: 'Scenario: Älg på vägen',
        intro: 'Du kör i 80 km/h på en skogsväg en oktoberkväll. Plötsligt kliver en älg ut på vägen 60 meter framför dig.',
        question: 'Vad gör du?',
        options: [
          { text: 'Bromsar hårt och svänger våldsamt om älgen', correct: false, fb: 'Fel. Att svänga våldsamt vid hög hastighet riskerar att bilen tappar kontroll eller krockar med ett träd. Singelolyckor kan vara lika dödliga som viltolyckor.' },
          { text: 'Bromsar så hårt som möjligt och håller ratten stadigt', correct: true, fb: 'Rätt. Bromsa maximalt och håll fordonet rakt. Om kollision inte kan undvikas är ett kontrollerat möte bättre än att tappa kontrollen helt.' },
          { text: 'Tutar kraftigt och accelererar förbi', correct: false, fb: 'Fel. Tutan kan skrämma djuret åt fel håll. Acceleration är farligt eftersom det minskar reaktionstiden.' },
          { text: 'Blinkar med helljusen för att skrämma bort älgen', correct: false, fb: 'Blinkande ljus kan desorienter djuret och göra det mer oförutsägbart. Bromsa kontrollerat är rätt åtgärd.' }
        ]
      },
      {
        type: 'quiz',
        question: 'Vad är du SKYLDIG att göra efter en viltolycka om djuret springer iväg?',
        options: [
          { text: 'Ingenting – djuret är borta', correct: false, fb: 'Fel. Även om djuret försvinner in i skogen finns lagstadgad skyldighet att anmäla olyckan.' },
          { text: 'Ringa försäkringsbolaget direkt på plats', correct: false, fb: 'Försäkringsanmälan är viktig men inte den lagstadgade skyldigheten. Polisanmälan är det primära kravet.' },
          { text: 'Anmäla till polisen inom 24 timmar och märka platsen', correct: true, fb: 'Rätt. Du är skyldig att polisanmäla viltolyckan inom 24 timmar. Märk gärna ut platsen där djuret försvann in i skogen så att jägare kan spåra och avliva skadat vilt.' },
          { text: 'Söka igenom skogen efter djuret', correct: false, fb: 'Du ska inte söka igenom skogen på egen hand – det är jägarnas uppgift. Din skyldighet är att anmäla till polisen.' }
        ]
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────
  // 7. GLASSKADOR
  // ─────────────────────────────────────────────────────────────
  {
    id: 'glasskador',
    title: 'Glasskador',
    icon: '🔍',
    color: '#1A6BAD',
    steps: [
      {
        type: 'video',
        heading: 'Glasskador – mer än ett estetiskt problem',
        videoSrc: 'assets/glasskador.mp4',
        poster: 'assets/glas-poster.jpg',
        duration: '1:50',
        suggestion: 'Närbild på stenspricka i vindruta, reparationsverktyg',
        manus: [
          'Glasskador är en av de vanligaste skadeorsakerna i bilförsäkringar. Stensprickor och stenskott är en naturlig del av att köra bil – men hur du hanterar dem spelar stor roll.',
          'En liten stenspricka kan repareras om den är under 4 centimeter och inte befinner sig i förarens direkta synfält. Reparation tar 30 minuter och kostar en bråkdel av ett helrutebyte.',
          'Men låter du sprickan växa – vilket sker snabbt vid temperaturväxlingar och vibrationer – behöver hela rutan bytas ut.',
          'Det kostar mer, tar längre tid och kräver i regel att bilen inte körs förrän limmet härdat.',
          'Sprickor i förarens synfält är alltid skäl för omedelbart rutebyte, eftersom de skapar reflexer och förvrängning som påverkar sikten.',
          'Kontrollera vindrutans skick regelbundet. En sprucken ruta försämrar även krockskyddet – vindruteglaset är en del av karossens hållfasthet och airbagfunktionen.',
          'Kontakta alltid ditt försäkringsbolag innan reparation eller byte – glasskador täcks ofta av vagnskadeförsäkringen utan självrisk.'
        ]
      },
      {
        type: 'quiz',
        question: 'Du märker en stenspricka på 3 cm i nedre hörnet av vindruteglaset, utanför förarens synfält. Vad bör du göra?',
        options: [
          { text: 'Ignorera det – sprickor i hörnet är ofarliga', correct: false, fb: 'Fel. Även små sprickor kan växa snabbt vid temperaturväxlingar. Ignorerar du det riskerar du ett kostsamt helrutebyte.' },
          { text: 'Boka reparation snarast – sprickan kan repareras', correct: true, fb: 'Rätt. En spricka under 4 cm utanför synfältet kan i regel repareras. Reparation är snabb, billig och stöds av de flesta försäkringar utan självrisk. Agera innan sprickan växer.' },
          { text: 'Byta hela rutan direkt för säkerhets skull', correct: false, fb: 'Onödigt i det här läget. En liten spricka utanför synfältet kan repareras – rutebyte behövs bara om sprickan är för stor eller sitter i synfältet.' },
          { text: 'Tejpa över sprickan tills det passar att laga', correct: false, fb: 'Tejp är ingen lösning – den förhindrar inte sprickan från att växa och skapar egna synproblem. Boka reparation.' }
        ]
      },
      {
        type: 'truefalse',
        heading: 'Sant eller falskt?',
        statement: 'Vindruteglaset är en del av bilens strukturella krocksäkerhet och påverkar airbagfunktionen.',
        correct: true,
        fb: 'Sant. Vindruteglaset är limmerat och bidrar till karossens styvhet. Vid frontalkrock fungerar det som ett stöd för airbagexpansionen. En sprucken vindruta försämrar därför skyddet vid kollision.'
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────
  // 8. STÖLDSKADOR
  // ─────────────────────────────────────────────────────────────
  {
    id: 'stoldskador',
    title: 'Stöldskador',
    icon: '🔐',
    color: '#1A1F36',
    steps: [
      {
        type: 'video',
        heading: 'Skydda ditt fordon mot stöld',
        videoSrc: 'assets/stoldskydd.mp4',
        poster: 'assets/stold-poster.jpg',
        duration: '2:00',
        suggestion: 'Bil med larm, lås och säkerhetsdekal – trygg parkeringsbild',
        manus: [
          'Fordonstöld har ökat i Sverige under de senaste åren, och tjuvar blir allt mer sofistikerade.',
          'Keyless-stöld, även kallad relay attack, har blivit vanligt förekommande. Tjuvar förstärker signalen från din nyckel inne i hemmet och öppnar bilen utan att någonsin ha sett nyckeln.',
          'Förvara nycklar i en signalblockerande plånbok eller metallbox hemma, helst inte nära ytterdörren.',
          'Klassiska stöldskydd fungerar fortfarande: rattlås, mekaniska lås på pedaler eller växelspak. Synliga mekaniska hinder är en avskräckare.',
          'GPS-tracker är ett värdefullt komplement – det stoppar inte stölden men ökar chansen att fordonet återfinns.',
          'Lämna aldrig värdesaker synliga i bilen. En väska, laptop eller GPS som syns i kupén är en inbjudan till inbrott.',
          'Välj välupplysta och övervakade parkeringsplatser när det är möjligt.',
          'Kontrollera att din försäkring täcker det du behöver – tilläggsförsäkring för inbyggd GPS, arbetsredskap eller last kan vara motiverat beroende på vad du regelbundet transporterar.'
        ]
      },
      {
        type: 'dragdrop',
        heading: 'Effektivt stöldskydd',
        instruction: 'Dra varje åtgärd till rätt kategori: "Förebygger stöld" eller "Minskar inte risken".',
        items: [
          { id: 'st1', label: 'Förvara nyckel i metallbox hemma', correct: 'fore' },
          { id: 'st2', label: 'Lämna väska synlig på baksätet', correct: 'minskar-ej' },
          { id: 'st3', label: 'Rattlås monterat på styret', correct: 'fore' },
          { id: 'st4', label: 'Parkera nära ytterdörren hemma', correct: 'minskar-ej' },
          { id: 'st5', label: 'GPS-tracker monterad i fordonet', correct: 'fore' },
          { id: 'st6', label: 'Nyckel hänger vid ytterdörren', correct: 'minskar-ej' }
        ],
        zones: [
          { id: 'fore', label: '🔒 Förebygger stöld' },
          { id: 'minskar-ej', label: '⚠️ Minskar inte risken' }
        ],
        successFb: 'Bra jobbat! Kom ihåg: lager-på-lager-principen fungerar även för stöldskydd. Kombinera mekaniska hinder, signalblockering och GPS-tracking.'
      },
      {
        type: 'truefalse',
        heading: 'Sant eller falskt?',
        statement: 'Keyless-stöld (relay attack) kan förhindras genom att förvara bilnyckeln i en signalblockerande metallbox.',
        correct: true,
        fb: 'Sant. En Faraday-box eller signalblockerande plånbok förhindrar att biltjuvar kan förstärka och vidarebefordra nyckelns signal. Enkelt, billigt och effektivt.'
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────
  // 9. VINTERVÄGLAG
  // ─────────────────────────────────────────────────────────────
  {
    id: 'vinter',
    title: 'Vinterväglag',
    icon: '❄️',
    color: '#1A6BAD',
    steps: [
      {
        type: 'video',
        heading: 'Körning i vinter- och halkförhållanden',
        videoSrc: 'assets/vinterkörning.mp4',
        poster: 'assets/vinter-poster.jpg',
        duration: '2:25',
        suggestion: 'Bil på snöig väg, vinterljus, snöplog i bakgrunden',
        manus: [
          'Vinterväglag innebär en dramatisk förändring av fordonets köregenskaper. Bromssträckan på is kan vara tio gånger längre än på torr asfalt.',
          'Vinterdäck är lagstadgade i Sverige under vintertid och är skillnaden mellan att klara en situation och att tappa kontrollen.',
          'Men även med bra däck gäller andra hastigheter och säkerhetsmarginaler. Öka alltid avståndet till framförvarande fordon.',
          'Svår halka märks inte alltid. Svart is – vattenfilm på asfalten – syns knappt men är extremt halt. Var extra försiktig på broar och i skuggor där temperaturen sjunker snabbare.',
          'Starta mjukt. Gaspådrag vid start orsakar hjulspin, som sliter däcken och ökar risken att halka av vägen.',
          'Om bilen börjar glida: ta foten från gasen, håll ratten och styr mot greppet. Undvik panikbromsning med konventionella bromsar – ABS hjälper men är ingen mirakelkur.',
          'Förberedelse är allt. Kontrollera fordonet inför vintersäsongen: däck, batteri, kylvätska, spolarvätska och vindrutetorkare.',
          'Se till att rutan är helt avfrostad och fri från snö innan du ger dig av. Det är ett lagkrav – och en säkerhetsfråga.'
        ]
      },
      {
        type: 'dragdrop',
        heading: 'Vinterberedskap – rätt eller fel åtgärd?',
        instruction: 'Dra varje åtgärd till rätt kategori: "Viktig vinterkontroll" eller "Onödigt eller felaktigt".',
        items: [
          { id: 'v1', label: 'Kontrollera däckmönsterdjup (≥3 mm)', correct: 'viktig' },
          { id: 'v2', label: 'Kör på sommardäck med bra tryck', correct: 'fel' },
          { id: 'v3', label: 'Avfrosta hela rutan innan avfärd', correct: 'viktig' },
          { id: 'v4', label: 'Fylla på spolarvätska för sommar', correct: 'fel' },
          { id: 'v5', label: 'Kontrollera batteriets kapacitet', correct: 'viktig' },
          { id: 'v6', label: 'Öka hastigheten för att hämta in tid', correct: 'fel' }
        ],
        zones: [
          { id: 'viktig', label: '✅ Viktig vinterkontroll' },
          { id: 'fel', label: '❌ Onödigt eller felaktigt' }
        ],
        successFb: 'Utmärkt! Vinterberedskap handlar om att inte ta genvägar. Kontrollera fordonet, anpassa farten och ge dig ut med marginal i tid.'
      },
      {
        type: 'quiz',
        question: 'Hur många gånger längre kan bromssträckan vara på is jämfört med torr asfalt?',
        options: [
          { text: '2–3 gånger längre', correct: false, fb: 'Det är en kraftig underskattning. Skillnaden är dramatiskt större.' },
          { text: '4–5 gånger längre', correct: false, fb: 'Fortfarande en underskattning. I praktiken kan skillnaden vara ännu mer extrem på ren is.' },
          { text: 'Upp till 10 gånger längre', correct: true, fb: 'Rätt. På ren is vid låga temperaturer kan bromssträckan vara upp till 10 gånger längre än på torr asfalt vid samma hastighet. Det kräver helt andra säkerhetsmarginaler.' },
          { text: 'Ungefär lika lång med ABS-bromsar', correct: false, fb: 'Fel. ABS-bromsar förhindrar låsning men eliminerar inte den fundamentalt sämre friktionen på is. Bromssträckan är fortfarande dramatiskt längre.' }
        ]
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────
  // 10. BRANDSKYDDSKONTROLL
  // ─────────────────────────────────────────────────────────────
  {
    id: 'brand',
    title: 'Brandskyddskontroll',
    icon: '🧯',
    color: '#FF6A39',
    steps: [
      {
        type: 'video',
        heading: 'Brand i fordon – förebygg och agera rätt',
        videoSrc: 'assets/brand.mp4',
        poster: 'assets/brand-poster.jpg',
        duration: '2:00',
        suggestion: 'Brandsläckare i fordon, varningssignal – utan dramatiska flambilder',
        manus: [
          'Fordonsbrand är mer vanligt än många tror. I Sverige brinner ett fordon varje timme, dygnet runt.',
          'De vanligaste orsakerna är tekniska fel i elsystemet, bränsleläckor och överhettning av motorkomponenter.',
          'Förebygg brand med regelbunden service. Kontrollera slangars och kablars skick vid varje service. En sliten bränsleledning eller defekt elkabel kan orsaka brand utan förvarning.',
          'Förvara aldrig brandfarliga vätskor – tändvätska, lösningsmedel, bränsle – i kupén eller bagageutrymmet.',
          'En handbrandsläckare i fordonet är inte lagstadgad i Sverige men starkt rekommenderad, särskilt för yrkesfordon. Kontrollera att den har rätt klass – ABC-pulver eller CO2 är lämpliga.',
          'Om bilen börjar brinna: stanna, stäng av motorn, lämna fordonet med alla passagerare omedelbart. Ta inte med dig värdesaker.',
          'Ring 112. Försök inte släcka en stor brand själv – det är livsfarligt.',
          'Om branden är liten och i startfasen och du har brandsläckare: använd den mot flammornas bas och håll dig undan röken.',
          'Stå alltid på vindsidan och ha ryggen mot flyktriktningen.'
        ]
      },
      {
        type: 'quiz',
        question: 'Din bil börjar ryka från motorhuven under körning. Vad gör du FÖRST?',
        options: [
          { text: 'Öppnar motorhuven direkt för att se vad det är', correct: false, fb: 'Fel. Att öppna motorhuven kan ge branden mer syre och utlösa flammor mot dig. Stanna och evakuera fordonet först.' },
          { text: 'Stannar säkert, stänger av motorn och lämnar bilen omedelbart', correct: true, fb: 'Rätt. Stanna säkert, stäng av tändningen (minskar elförsörjningen till eventuell brand) och evakuera alla omedelbart. Ring 112. Håll avstånd från fordonet.' },
          { text: 'Fortsätter till närmaste bensinstation för hjälp', correct: false, fb: 'Fel. Du ska inte fortsätta köra med en möjlig brand. Stannar du vid en bensinstation med en brinnande bil kan konsekvenserna bli katastrofala.' },
          { text: 'Häller vatten från vattenflaska på motorhuven', correct: false, fb: 'Vatten kan orsaka elskador, termisk chock och spridning av bränslebrand. Lämna fordonet och ring 112.' }
        ]
      },
      {
        type: 'truefalse',
        heading: 'Sant eller falskt?',
        statement: 'Det är lagstadgat att ha en brandsläckare i privat personbil i Sverige.',
        correct: false,
        fb: 'Falskt. Det finns inget lagkrav på brandsläckare i privatbilar i Sverige. Däremot är det starkt rekommenderat, och för vissa yrkesfordon och transportfordon finns krav. En handbrandsläckare av klass ABC kan rädda liv vid en tidig brand.'
      }
    ]
  }
];
