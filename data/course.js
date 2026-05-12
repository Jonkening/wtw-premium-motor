/* ===========================================================
   Kursinnehåll – moduler, lektioner, quiz, scenarios
   Separerad från applogiken för enkel redigering.
   =========================================================== */

const COURSE = [
  {
    id: 'grundlaggande',
    title: 'Grundläggande trafiksäkerhet',
    icon: '🚦',
    summary: 'Hastighet, säkerhetsavstånd, fordonsunderhåll och distraktioner – grunden för säker körning.',
    steps: [
      {
        type: 'lesson',
        heading: 'Välkommen till modulen',
        hero: {
          type: 'image',
          src: 'assets/grundlaggande-hero.jpg',
          alt: 'Yrkesförare på svensk landsväg',
          suggestion: 'Förslag: bild av yrkesförare i bil eller bil på svensk landsväg, 1600×900px JPG/PNG'
        },
        narration: `Välkommen till modulen om grundläggande trafiksäkerhet. Här går vi igenom de fyra hörnstenarna för en säker körning: hastighet, säkerhetsavstånd, fordonsunderhåll och distraktioner. Att vara en säker förare handlar inte bara om att följa trafikregler. Det handlar om att vara medveten om sin omgivning, kunna förutse potentiella faror och vidta åtgärder för att undvika dessa. Varje år leder trafikolyckor i Sverige till tusentals allvarligt skadade och hundratals omkomna. Många av dessa tragedier skulle kunna undvikas med större fokus på trafiksäkerhet. Som yrkesförare har du extra ansvar och möjlighet att bidra till en säkrare trafikmiljö.`,
        body: `<p>I de följande avsnitten lär du dig om reaktionstider, säkerhetsavstånd, fordonskontroll och distraktioner – alla avgörande faktorer för en säker körning.</p>`,
        takeaways: [
          'Trafikregler är inte bara juridiska skyldigheter – de skyddar dig och andra',
          'De flesta olyckor i trafiken beror på mänskliga misstag',
          'Som yrkesförare har du extra ansvar att förebygga skador'
        ]
      },
      {
        type: 'video',
        heading: 'Hur reaktionstid påverkar stoppsträckan',
        video: {
          src: 'assets/reaktionstid.mp4',
          poster: 'assets/reaktionstid-poster.jpg',
          suggestion: 'Förslag: kort animering eller filmsnutt (30-60 sek) som visar bil i 50, 70 och 90 km/h och illustrerar reaktionssträcka + bromssträcka'
        },
        narration: `Vid 50 kilometer i timmen färdas ett fordon ungefär 14 meter per sekund. Om förarens reaktionstid är en sekund innebär det att fordonet färdats 14 meter innan inbromsning eller undanmanöver ens har påbörjats. Vid 70 kilometer i timmen blir det 19 meter per sekund, och vid 90 kilometer i timmen 25 meter per sekund. Det är därför hastighetsanpassning är så avgörande för att hinna reagera på det oväntade.`,
        transcript: `<p><strong>Reaktionstid kan vara skillnaden mellan en nära incident och en allvarlig olycka.</strong></p>
          <ul>
            <li>50 km/h → 14 meter per sekund</li>
            <li>70 km/h → 19 meter per sekund</li>
            <li>90 km/h → 25 meter per sekund</li>
          </ul>
          <p>Lägg därtill bromssträckan, som ökar exponentiellt med farten. Vid halt väglag kan stoppsträckan bli flera gånger längre. Det är detta som gör hastighetsanpassningen så avgörande för säkerheten.</p>`
      },
      {
        type: 'lesson',
        heading: 'Säkerhetsavstånd i praktiken',
        hero: {
          type: 'image',
          src: 'assets/sakerhetsavstand.jpg',
          alt: 'Säkerhetsavstånd mellan två bilar',
          suggestion: 'Förslag: bild med två bilar i rörelse där avståndet är visualiserat med pilar/text, 1600×900px'
        },
        narration: `Att hålla ett lämpligt säkerhetsavstånd till fordonet framför ger dig tid att reagera om något oväntat skulle hända. Detta avstånd bör ökas i förhållande till hastigheten samt vid dåliga väderförhållanden som regn, snö, dimma, halt väglag eller lågt stående sol. Att inte hålla tillräckligt avstånd är den vanligaste orsaken till påkörningar bakifrån. En bra tumregel är tvåsekundersregeln vid torrt väder, tre sekunder vid vått, och fyra sekunder eller mer vid halt väglag.`,
        body: `<p><strong>Säkerhetsavstånd</strong> ger dig reaktionstid när oväntade situationer uppstår.</p>
          <ul>
            <li><strong>Torrt väglag:</strong> minst 2 sekunder till bilen framför</li>
            <li><strong>Vått väglag:</strong> minst 3 sekunder</li>
            <li><strong>Halt eller dålig sikt:</strong> 4 sekunder eller mer</li>
          </ul>
          <div class="infobox"><strong>Hur räknar du?</strong> När bilen framför passerar en fast punkt (t.ex. en skylt) räknar du sekunder tills du själv passerar samma punkt. Hinner du till "två-sekunder-räknat-till-tre" har du lagom avstånd vid normalt väglag.</div>`,
        takeaways: [
          'För litet avstånd är vanligaste orsaken till påkörning bakifrån',
          'Öka avståndet vid regn, snö, dimma eller halt väglag',
          'Tvåsekundersregeln är ett enkelt sätt att mäta avstånd'
        ]
      },
      {
        type: 'quiz',
        question: 'Du kör 70 km/h på en landsväg i regn. Vilket säkerhetsavstånd är rimligast till bilen framför?',
        options: [
          { text: '1 sekund – det är så proffschaufförer kör', correct: false, fb: 'Felaktigt. 1 sekund är otillräckligt även i torrt väder. I regn fördubblas bromssträckan.' },
          { text: '2 sekunder – samma som vid torrt väglag', correct: false, fb: 'Detta är tumregeln vid torrt väder. Vid regn behöver avståndet ökas markant – minst 3 sekunder.' },
          { text: 'Minst 3 sekunder – fördubbla normalt avstånd vid våt vägbana', correct: true, fb: 'Korrekt! Vid regn, snö eller halt väglag behöver säkerhetsavståndet ökas. 3 sekunder är en bra utgångspunkt vid våt vägbana.' },
          { text: 'Det räcker att hålla samma fart som bilen framför', correct: false, fb: 'Att hålla samma fart säger inget om avstånd. Avståndet är det som ger reaktionstid.' }
        ]
      },
      {
        type: 'lesson',
        heading: 'Fordonskontroll – ditt dagliga ansvar',
        hero: {
          type: 'image',
          src: 'assets/fordonskontroll.jpg',
          alt: 'Förare som kontrollerar däck',
          suggestion: 'Förslag: bild på förare som kontrollerar däck, lyktor eller vätskenivåer, 1600×900px'
        },
        narration: `Förutom att serva fordonet enligt tillverkarens rekommendationer vilar ett ansvar på dig som förare att kontrollera att fordonet är säkert att framföra. Däckens mönsterdjup och däcktryck är avgörande för fordonets väghållning, inklusive bromsförmåga, och behöver ses över kontinuerligt. Kontrollera även att lyktor och bromsar fungerar som de ska. Vid vintertid – var noga med att skrapa samtliga rutor för fri sikt och borsta alltid av all snö från fordonet innan färd. Detta är inte bara en bekvämlighetsfråga – snö och is som lossnar från ditt fordons tak kan skada bakomvarande trafikanter allvarligt.`,
        body: `<p>Daglig kontroll innan du startar:</p>
          <ul>
            <li><strong>Däckens mönsterdjup och lufttryck</strong> – avgörande för väghållning</li>
            <li><strong>Lyktor och bromsar</strong> – fungerar som de ska</li>
            <li><strong>Fri sikt</strong> – skrapa alla rutor, borsta av all snö (även från taket)</li>
            <li><strong>Vätskor</strong> – spolarvätska, kylarvätska, motorolja</li>
          </ul>`,
        takeaways: [
          'Du som förare ansvarar för daglig kontroll',
          'Däcken är dina enda kontaktpunkter med vägen – ge dem uppmärksamhet',
          'Snöplattor från taket kan landa på bakomvarande i 80 km/h'
        ]
      },
      {
        type: 'lesson',
        heading: 'Distraktioner – de tysta hoten',
        hero: {
          type: 'image',
          src: 'assets/distraktion.jpg',
          alt: 'Förare distraherad av mobiltelefon',
          suggestion: 'Förslag: bild på förare som hanterar mobiltelefon eller tittar bort från vägen, 1600×900px'
        },
        narration: `Distraktioner under körning är en av de vanligaste orsakerna till att skador inträffar. Att använda mobiltelefon, knappa på infotainmentsystem eller äta mat gör att din uppmärksamhet på vägen försämras dramatiskt. För att undvika distraktioner: förbered din resa innan du börjar köra, använd handsfree, och ta regelbundna pauser. Att hålla mobiltelefonen i handen och samtidigt köra är förbjudet enligt svensk lag och kan medföra böter. Trötthet är ett annat tyst hot som leder till sämre koncentration, reaktion och beslutsförmåga.`,
        body: `<p>De vanligaste distraktionerna i trafiken:</p>
          <ul>
            <li>Mobiltelefon (förbjudet i handen)</li>
            <li>Infotainmentsystem och GPS</li>
            <li>Mat, dryck och rökning</li>
            <li>Trötthet – minst lika farligt som rattfylleri</li>
          </ul>
          <div class="infobox"><strong>Tips:</strong> Förbered alla inställningar – GPS, musik, klimat – innan du börjar köra. Det är dessa sekunder med blicken vid skärmen som blir kritiska.</div>`
      },
      {
        type: 'quiz',
        question: 'Vad är förbjudet enligt svensk lag när du kör?',
        options: [
          { text: 'Att prata i handsfree', correct: false, fb: 'Handsfree är tillåtet men kan ändå distrahera – använd med eftertanke.' },
          { text: 'Att hålla mobiltelefonen i handen och samtidigt köra', correct: true, fb: 'Korrekt! Det är förbjudet och kan medföra böter. Använd handsfree eller bilens uppkopplade lösning.' },
          { text: 'Att lyssna på podcast', correct: false, fb: 'Inte förbjudet – men ställ in den innan du kör.' },
          { text: 'Att äta i bilen', correct: false, fb: 'Inte förbjudet i sig, men det är en distraktion som försämrar din uppmärksamhet.' }
        ]
      }
    ]
  },
  {
    id: 'eco-driving',
    title: 'Eco-driving',
    icon: '🌿',
    summary: 'Klimatsmart körning – mjuk acceleration, framförhållning och bränslesparande tekniker.',
    steps: [
      {
        type: 'lesson',
        heading: 'Vad är eco-driving?',
        hero: {
          type: 'image',
          src: 'assets/eco-driving-hero.jpg',
          alt: 'Bil på landsväg med natur',
          suggestion: 'Förslag: bild på bil i naturskön miljö som signalerar miljövänlighet, 1600×900px'
        },
        narration: `Eco-driving, eller klimatsmart körning, syftar till att köra på ett sätt som förbrukar så lite bränsle eller el som möjligt. Det handlar om att köra lugnt och kontrollerat och med god framförhållning. Det fina är att eco-driving och trafiksäkerhet ofta går hand i hand – när du kör mjukt och förutseende minskar du både bränsleförbrukningen och risken för skador. Kom dock ihåg att trafiksäkerhet alltid prioriteras högre än att köra klimatsmart.`,
        body: `<p>Några enkla tekniker:</p>
          <ul>
            <li>Mjuk acceleration och inbromsning</li>
            <li>Hålla jämn hastighet inom hastighetsbegränsningarna</li>
            <li>Planera körning utifrån yttre omständigheter</li>
            <li>Köra med rekommenderat däcktryck</li>
            <li>Undvika att köra runt med takbox eller tung last i onödan</li>
          </ul>`,
        takeaways: [
          'Eco-driving och trafiksäkerhet går ofta hand i hand',
          'Mjuk körning sparar bränsle och minskar olycksrisk',
          'Trafiksäkerhet prioriteras alltid högre än bränslesparande'
        ]
      },
      {
        type: 'video',
        heading: 'Tekniker för bränslesnål körning',
        video: {
          src: 'assets/eco-driving.mp4',
          poster: 'assets/eco-driving-poster.jpg',
          suggestion: 'Förslag: kort instruktionsvideo (45-90 sek) som visar mjuk vs. hård acceleration och dess effekt på förbrukningen'
        },
        narration: `För att få ut mesta möjliga av varje liter bränsle eller kilowattimme: planera dina resor innan du kör iväg. Undvik onödig last och takbox när den inte behövs. Håll däcktrycket på rekommenderad nivå – ett underinflaterat däck kan öka bränsleförbrukningen med flera procent. Använd motorbromsen istället för att bromsa hårt, och håll jämn fart där det är möjligt.`,
        transcript: `<p><strong>Tekniker som faktiskt sparar bränsle:</strong></p>
          <ul>
            <li>Mjuk acceleration upp till önskad hastighet</li>
            <li>Använd motorbroms istället för fotbroms när möjligt</li>
            <li>Håll rekommenderat däcktryck</li>
            <li>Stäng av motorn vid stillastående över 60 sekunder</li>
            <li>Ta bort takbox och tung last när den inte behövs</li>
          </ul>`
      },
      {
        type: 'dragdrop',
        instruction: 'Matcha tekniken med rätt kategori. Dra varje åtgärd till "Eco-driving" eller "Inte eco-driving".',
        items: [
          { id: 'a', label: 'Mjuk acceleration', correct: 'eco' },
          { id: 'b', label: 'Köra runt med tom takbox', correct: 'inte' },
          { id: 'c', label: 'Rekommenderat däcktryck', correct: 'eco' },
          { id: 'd', label: 'Plötsliga inbromsningar', correct: 'inte' },
          { id: 'e', label: 'Planera resa innan avfärd', correct: 'eco' },
          { id: 'f', label: 'Tomgångskörning vid varmkörning', correct: 'inte' }
        ],
        zones: [
          { id: 'eco', label: 'Eco-driving' },
          { id: 'inte', label: 'Inte eco-driving' }
        ],
        successFb: 'Bra jobbat! Du har koll på vilka beteenden som faktiskt sparar bränsle.'
      }
    ]
  },
  {
    id: 'vid-olycka',
    title: 'Vid olycka',
    icon: '🚨',
    summary: 'Hur du dokumenterar, rapporterar och följer upp en olycka – steg för steg.',
    steps: [
      {
        type: 'lesson',
        heading: 'Om olyckan är framme',
        hero: {
          type: 'image',
          src: 'assets/vid-olycka-hero.jpg',
          alt: 'Olycksplats med varningstriangel',
          suggestion: 'Förslag: bild på varningstriangel, blåljus eller olycksplats (utan blod/skadade), 1600×900px'
        },
        narration: `Att veta hur man agerar i en nödsituation kan vara avgörande för att minska skador och rädda liv. Vid allvarliga skador – ring alltid 112. Är du involverad i en trafikolycka är det viktigt att kunna påvisa vad som hände. Det ökar din möjlighet till rätt skadeersättning och gör att skaderegleringen går snabbare. Stanna kvar på platsen, säkra olyckszonen med varningstriangel, och se till att ingen skadas ytterligare.`,
        body: `<p><strong>Vid allvarlig skada – ring 112 omedelbart.</strong></p>
          <p>Säkra platsen:</p>
          <ul>
            <li>Sätt på varningsblinkers</li>
            <li>Placera ut varningstriangel</li>
            <li>Sätt på reflexväst</li>
            <li>Hjälp eventuella skadade om du kan</li>
          </ul>`,
        takeaways: [
          'Vid allvarlig skada – ring 112 först',
          'Säkra olycksplatsen innan du gör något annat',
          'Stanna alltid kvar – att lämna platsen är smitning'
        ]
      },
      {
        type: 'video',
        heading: 'Dokumentera olyckan – steg för steg',
        video: {
          src: 'assets/dokumentera-olycka.mp4',
          poster: 'assets/dokumentera-olycka-poster.jpg',
          suggestion: 'Förslag: instruktionsvideo (60 sek) som visar hur man fotograferar olycksplatsen, byter info med motpart, ringer skadeanmälan'
        },
        narration: `Efter att platsen är säkrad är det dags att dokumentera. Ta bilder av skadorna och olycksplatsen ur olika vinklar. Notera tid, datum, plats och andra relevanta detaljer. Skriv upp registreringsnummer på alla inblandade fordon och ta foto på motpartens körkort. Om det finns vittnen, be om deras kontaktuppgifter. Anmäl skadan till ditt försäkringsbolag så snart som möjligt – ju tidigare desto bättre.`,
        transcript: `<p><strong>Dokumentationschecklista:</strong></p>
          <ul>
            <li>Bilder på skador från flera vinklar</li>
            <li>Bilder på hela olycksplatsen, vägmarkeringar och eventuella bromsspår</li>
            <li>Registreringsnummer på alla inblandade fordon</li>
            <li>Motpartens körkort (foto)</li>
            <li>Vittnens namn och kontaktuppgifter</li>
            <li>Tid, datum och plats</li>
            <li>Anmäl till försäkringsbolaget – så fort du kan</li>
          </ul>`
      },
      {
        type: 'quiz',
        question: 'Du har varit med om en lindrig kollision på parkering. Motparten verkar stressad och säger "vi löser det utan försäkring, jag betalar dig kontant". Vad är den klokaste handlingen?',
        options: [
          { text: 'Acceptera erbjudandet – sparar tid och bonus', correct: false, fb: 'Riskabelt. Skador upptäcks ofta först efter några dagar och då finns inget underlag.' },
          { text: 'Notera reg.nr, ta foto på fordon, körkort och plats. Anmäl till försäkringsbolaget oavsett.', correct: true, fb: 'Korrekt! Dokumentation ger dig och arbetsgivaren skydd även om motparten ångrar sig eller om dolda skador uppstår.' },
          { text: 'Kör vidare så slipper man krångel', correct: false, fb: 'Att lämna platsen efter en kollision är smitning – ett brott.' },
          { text: 'Be motparten skriva ett intyg på serviett', correct: false, fb: 'Ett intyg utan kontaktuppgifter och dokumentation är svårt att använda.' }
        ]
      },
      {
        type: 'lesson',
        heading: 'Påbackning på parkering – ett dyrt mönster',
        hero: {
          type: 'image',
          src: 'assets/parkering-backning.jpg',
          alt: 'Bil som backar in på parkeringsplats',
          suggestion: 'Förslag: bild på en bil som backar in på parkeringsplats, eller från fågelperspektiv av parkering, 1600×900px'
        },
        narration: `Varje år inträffar tusentals påbackningsolyckor på parkeringsplatser i Sverige. Genom att backa in och parkera med fronten utåt får du en betydligt bättre överblick vid utfart, och minskar därmed risken för påbackning. Många bolag har som policy att alltid backa in vid parkering – det är en enkel åtgärd som drastiskt minskar risken för småskador. Det är också enklare att lämna platsen snabbt om något skulle hända.`,
        body: `<div class="key-stat">
          <div class="num">1000-tals</div>
          <div class="txt">Påbackningsolyckor inträffar varje år på svenska parkeringar. Genom att backa in vid parkering får du bättre överblick vid utfart.</div>
        </div>
        <p>Varför företag bör införa "backa in alltid"-policy:</p>
        <ul>
          <li>Bättre sikt när du lämnar platsen</li>
          <li>Lättare att se barn och fotgängare</li>
          <li>Du kör inåt mot ett säkert område, inte bakåt mot trafik</li>
        </ul>`,
        takeaways: [
          'Backa alltid in vid parkering om möjligt',
          'Bättre sikt vid utfart minskar risken för småskador',
          'Många företag har detta som policy'
        ]
      },
      {
        type: 'lesson',
        heading: 'Uppföljning efter skada',
        hero: {
          type: 'image',
          src: 'assets/uppfoljning.jpg',
          alt: 'Möte mellan kollegor som går igenom rapporter',
          suggestion: 'Förslag: bild på möte/genomgång av rapporter, 1600×900px'
        },
        narration: `För att dra lärdom av skador som inträffat och för att minska risken att ytterligare skador sker är det viktigt med uppföljning. Ett företag som har koll på och följer upp sina skador kan informera sina anställda i förebyggande syfte och på så sätt öka medvetenheten om risker i trafiken hos samtliga förare. Uppföljningen ska vara en lärande process – inte ett sätt att utpeka enskilda förare. Genom att dela lärdomar kan företaget minska sina skadekostnader avsevärt.`,
        body: `<p>Bra uppföljning kännetecknas av:</p>
          <ul>
            <li>Systematisk dokumentation av alla skador</li>
            <li>Periodisk genomgång (kvartalsvis eller halvårsvis)</li>
            <li>Identifiering av återkommande mönster</li>
            <li>Anpassad utbildning baserat på insikter</li>
            <li>En kultur där förare vågar rapportera även småskador</li>
          </ul>`,
        takeaways: [
          'Uppföljning är förebyggande, inte bestraffande',
          'Mönster avslöjas över tid – analysera regelbundet',
          'En öppen rapporteringskultur ger bäst data'
        ]
      }
    ]
  },
  {
    id: 'viltolyckor',
    title: 'Viltolyckor',
    icon: '🦌',
    summary: 'Hur du upptäcker, undviker och hanterar möten med vilt på vägen.',
    steps: [
      {
        type: 'lesson',
        heading: 'Vilt på svenska vägar',
        hero: {
          type: 'image',
          src: 'assets/vilt-hero.jpg',
          alt: 'Älg vid vägkant',
          suggestion: 'Förslag: bild på älg, hjort eller varningsskylt vid skogsväg, 1600×900px'
        },
        narration: `Viltolyckor är vanliga i Sverige, särskilt under skymning och gryning. Älg, rådjur och vildsvin är de vanligaste arterna inblandade i kollisioner, och en kollision med en älg kan vara livshotande. För att minska risken: var uppmärksam på varningsskyltar – de finns där det historiskt skett många olyckor. Sänk hastigheten i markerade riskområden, särskilt vid skogskanter, åkrar, sjöar samt där viltstängsel börjar eller slutar.`,
        body: `<p>När och var risken är som störst:</p>
          <ul>
            <li><strong>Tid på dygnet:</strong> skymning och gryning</li>
            <li><strong>Säsong:</strong> brunsten (sept-okt) för älg, försommar för rådjur</li>
            <li><strong>Plats:</strong> skogskanter, åkrar, vid viltstängsels början/slut</li>
            <li><strong>Väder:</strong> dimma och regn försämrar både din sikt och djurens uppmärksamhet</li>
          </ul>`,
        takeaways: [
          'Skymning och gryning = störst risk',
          'Viltstängsels början och slut är riskpunkter',
          'En älgkollision kan vara livshotande – sänk farten'
        ]
      },
      {
        type: 'lesson',
        heading: 'Förebyggande beteende',
        hero: {
          type: 'image',
          src: 'assets/halvljus-helljus.jpg',
          alt: 'Bil med helljus på mörk landsväg',
          suggestion: 'Förslag: bild på bil med helljus på mörk landsväg, 1600×900px'
        },
        narration: `Använd helljus när det är möjligt på natten – det hjälper dig att se djur i god tid och gör samtidigt att djuren ser dig. Sänk farten i riskområden, även om du inte ser något djur. Skanna vägkanterna kontinuerligt med blicken. Om du ser ett djur på vägen: bromsa kontrollerat, försök undvika plötsliga undanmanövrar som kan leda till att du förlorar kontrollen över fordonet, och försök inte tuta – djur reagerar oförutsägbart.`,
        body: `<p><strong>Tre regler vid viltkontakt:</strong></p>
          <ol>
            <li>Bromsa kontrollerat – ingen tvärbroms</li>
            <li>Håll riktningen – tappa inte kontrollen i kraftig undanmanöver</li>
            <li>Helljuset av om djuret är nära – det kan blända det</li>
          </ol>
          <div class="infobox"><strong>Viktigt:</strong> Undanmanövrar i hög fart är en av de vanligaste orsakerna till att en viltolycka blir värre än kollisionen själv. En bromsad kollision i lägre fart är oftast bättre än att tappa kontrollen.</div>`
      },
      {
        type: 'scenario',
        title: 'Scenario: Älg på vägen',
        intro: 'Du kör 70 km/h på en landsväg i skymningen. Plötsligt dyker en älg upp i vägkanten 30 meter framför dig.',
        animation: 'deer',
        question: 'Vad gör du?',
        options: [
          { text: 'Tvärnitar och svänger kraftigt åt sidan för att undvika älgen', correct: false, fb: 'Riskabelt! En tvär undanmanöver i hög fart leder ofta till att du tappar kontrollen, kanar av vägen eller hamnar i mötande trafik. Risken att en sådan dikeskörning blir värre än kollisionen är stor.' },
          { text: 'Bromsar kontrollerat, håller riktningen och försöker träffa älgen i låg hastighet om kollision inte kan undvikas', correct: true, fb: 'Korrekt! En kontrollerad inbromsning utan kraftiga sidledsmanövrar är säkrast. En kollision i låg fart är oftast mindre allvarlig än att tappa kontrollen.' },
          { text: 'Behåller hastigheten och tutar', correct: false, fb: 'Älgar reagerar oförutsägbart på ljud. Det förkortar dessutom din reaktionstid.' },
          { text: 'Tänder helljuset rakt mot älgen', correct: false, fb: 'Helljus kan blända djuret och göra det orörligt. Använd halvljus när djuret är nära.' }
        ]
      },
      {
        type: 'lesson',
        heading: 'Efter en viltolycka',
        hero: {
          type: 'image',
          src: 'assets/viltrapport.jpg',
          alt: 'Polisanmälan eller varningstriangel',
          suggestion: 'Förslag: bild på varningstriangel, mobiltelefon vid landsväg, eller Polisen-app, 1600×900px'
        },
        narration: `Det är lag på att en viltolycka ska anmälas till polisen, oavsett om djuret skadats eller inte. Markera platsen så att eftersökspersonal kan hitta djuret – ofta används en speciell viltolycksremsa. Ring 112 om någon person är skadad, annars 114 14 för polisen. Lämna inte platsen förrän polisen sagt att du kan göra det.`,
        body: `<p><strong>Steg för steg efter en viltolycka:</strong></p>
          <ol>
            <li>Säkra platsen – varningstriangel, blinkers</li>
            <li>Hjälp skadade personer (ring 112 om allvarligt)</li>
            <li>Anmäl till polisen (114 14 eller 112)</li>
            <li>Markera platsen där djuret försvann (viltolycksremsa)</li>
            <li>Anmäl skadan till försäkringsbolag</li>
          </ol>`,
        takeaways: [
          'Anmäl alltid till polisen – det är lag',
          'Markera djurets riktning för eftersöksjägare',
          'Lämna inte platsen utan klartecken från polis'
        ]
      }
    ]
  },
  {
    id: 'glasskador',
    title: 'Glasskador',
    icon: '🪟',
    summary: 'Stenskott och glasskador – varför snabba åtgärder lönar sig.',
    steps: [
      {
        type: 'lesson',
        heading: 'Stenskott och vindrutor',
        hero: {
          type: 'image',
          src: 'assets/stenskott.jpg',
          alt: 'Stenskott i vindruta',
          suggestion: 'Förslag: närbild på stenskott i vindruta eller spricka, 1600×900px'
        },
        narration: `Stenskott och sprickor på vindrutan är bland de vanligaste skadorna på fordon. Trots att de ofta är små i början kan de växa snabbt vid temperaturväxlingar och vibrationer. Vindrutan är dessutom en bärande del av karossen och påverkar bland annat krockkuddars funktion vid en olycka. Reparera stenskott så snart som möjligt – ofta är det betydligt billigare än ett rutbyte och i många försäkringar utan självrisk.`,
        body: `<p>Varför stenskott bör åtgärdas snabbt:</p>
          <ul>
            <li>Sprickor växer ofta plötsligt vid temperaturväxlingar</li>
            <li>Vindrutan är en bärande del av karossen</li>
            <li>Reparation är billig och snabb (under 30 minuter)</li>
            <li>Många försäkringar har ingen självrisk för reparation</li>
          </ul>
          <div class="infobox"><strong>Förebyggande:</strong> Håll avstånd till tunga fordon – stenar slungas oftare upp av lastbilar. Undvik också grusvägar i hög fart.</div>`,
        takeaways: [
          'Reparera stenskott direkt – det är ofta utan självrisk',
          'Vindrutan är en bärande del av karossen',
          'Håll avstånd till lastbilar för att minska risken'
        ]
      },
      {
        type: 'video',
        heading: 'Reparation eller byte – vad gäller?',
        video: {
          src: 'assets/glasskador.mp4',
          poster: 'assets/glasskador-poster.jpg',
          suggestion: 'Förslag: instruktionsvideo (45-60 sek) som visar reparation av stenskott eller skillnad mellan reparabelt skott och spricka som kräver byte'
        },
        narration: `Som tumregel: ett stenskott mindre än cirka 2 cm i diameter kan oftast repareras, så länge det inte ligger i förarens direkta synfält. Större skott eller sprickor som spridit sig kräver oftast byte av hela rutan. Glasmästaren bedömer detta vid besöket. Vänta inte – ju äldre stenskottet är, desto större risk att smuts och fukt har trängt in, vilket gör reparation omöjlig.`,
        transcript: `<p><strong>När räcker reparation, när krävs byte?</strong></p>
          <ul>
            <li><strong>Reparation OK:</strong> stenskott upp till ~2 cm, inte i förarens synfält, fräscht (under några veckor)</li>
            <li><strong>Byte krävs:</strong> spricka över 5 cm, skott i förarens synfält, gammalt skott med smuts</li>
          </ul>
          <p>Glasmästare gör bedömningen. Många försäkringar täcker reparation utan självrisk eftersom det är så mycket billigare än ett byte.</p>`
      },
      {
        type: 'quiz',
        question: 'Du upptäcker ett stenskott (ca 5 mm) på vindrutan. Vad är bästa beteendet?',
        options: [
          { text: 'Vänta tills det blir större och byt hela rutan', correct: false, fb: 'Dyrare och farligare. Sprickan växer ofta plötsligt vid temperaturväxlingar.' },
          { text: 'Boka tid hos glasmästare och låt reparera så snart som möjligt', correct: true, fb: 'Korrekt! En reparation tidigt är billig, snabb och bevarar vindrutans hållfasthet. Många försäkringar har dessutom ingen självrisk för stenskottsreparation.' },
          { text: 'Tejpa över stenskottet', correct: false, fb: 'Tejp är ingen permanent lösning och kan inte återställa rutans struktur.' },
          { text: 'Låta vara – det påverkar inte säkerheten', correct: false, fb: 'Felaktigt. Vindrutan är en bärande del av karossen och påverkar bl.a. krockkuddars funktion.' }
        ]
      }
    ]
  },
  {
    id: 'stoldskador',
    title: 'Stöldskador',
    icon: '🔒',
    summary: 'Förebygg fordonsstöld och inbrott – från enkla rutiner till tekniska skydd.',
    steps: [
      {
        type: 'lesson',
        heading: 'Stöldhotet idag',
        hero: {
          type: 'image',
          src: 'assets/stold-hero.jpg',
          alt: 'Bil med rattkrycka eller låst fordon',
          suggestion: 'Förslag: bild på låst fordon, rattkrycka, eller välbelyst parkering, 1600×900px'
        },
        narration: `Den vanligaste typen av stöldskada är att något stjäls ur eller från ett fordon. Fordonsdelar som ratt, airbag, navigationssystem och strålkastare är ofta attraktiva mål. Dessvärre är det väldigt få stölder och försök till stölder som klaras upp, och därför är förebyggande arbete extra viktigt. Det handlar om att göra ditt fordon till ett mindre attraktivt mål än de andra runt omkring – tjuven väljer oftast vägen med minst motstånd.`,
        body: `<p><strong>Grundregler för att minska stöldrisken:</strong></p>
          <ul>
            <li>Lås alltid fordonet – tillfället gör tjuven</li>
            <li>Lämna aldrig stöldbegärlig utrustning synligt</li>
            <li>Aktivera fordonets stöldskydd</li>
            <li>Använd rattkrycka som synligt avskräckande</li>
            <li>Parkera i garage eller välbelyst plats med god insyn</li>
            <li>Stöldmärk fordonet (DNA-märkning)</li>
            <li>Installera spårsändare</li>
          </ul>`,
        takeaways: [
          'Tjuven väljer vägen med minst motstånd',
          'Synliga avskräckande åtgärder gör skillnad',
          'Spårsändare ökar chansen att fordonet återfinns'
        ]
      },
      {
        type: 'lesson',
        heading: 'Reläattacker – det moderna hotet',
        hero: {
          type: 'image',
          src: 'assets/relayattack.jpg',
          alt: 'Keyless-nyckel i signalskyddande fodral',
          suggestion: 'Förslag: bild på keyless-nyckel i Faraday-pouch eller plåtlåda, 1600×900px'
        },
        narration: `En reläattack är en stöldmetod som riktar sig mot bilar med keyless-nycklar. En gärningsperson fångar upp signalen från din nyckel och förstärker den så att en annan person kan låsa upp och starta bilen, utan att behöva stjäla själva nyckeln. Det kan räcka att stå utanför en ytterdörr för att fånga signalen från en nyckel som ligger i hallen. Skyddet är att förvara nyckeln i ett signalskyddande fodral, så kallad Faraday-pouch, eller en plåtlåda som blockerar signalen.`,
        body: `<p><strong>Hur en reläattack går till:</strong></p>
          <ol>
            <li>Person 1 står nära ditt hem med en signalförstärkare</li>
            <li>Signalen från din nyckel inne i huset fångas och förstärks</li>
            <li>Person 2 vid bilen tar emot signalen och låser upp</li>
            <li>Bilen startar – nyckeln "tror" sig vara i bilen</li>
            <li>Bilen körs iväg utan att larm utlöses</li>
          </ol>
          <div class="infobox"><strong>Skyddet:</strong> Förvara keylessnyckeln i en Faraday-pouch (signalskyddande fodral) eller en plåtlåda. Vissa nycklar har även en sleep-funktion som kan aktiveras manuellt.</div>`
      },
      {
        type: 'video',
        heading: 'Skydda din keyless-nyckel',
        video: {
          src: 'assets/keyless-skydd.mp4',
          poster: 'assets/keyless-skydd-poster.jpg',
          suggestion: 'Förslag: kort instruktionsvideo (30-60 sek) som visar hur en Faraday-pouch används och var nyckeln bör förvaras hemma'
        },
        narration: `För att skydda din keyless-nyckel: investera i en Faraday-pouch eller plåtlåda. Förvara den så långt från ytterväggen som möjligt – gärna mitt i bostaden. Vissa moderna nycklar har en sleep-funktion som kan aktiveras manuellt – läs i bilens instruktionsbok. Och kom ihåg: kontrollera alltid att fordonet faktiskt är låst när du parkerat – tjuvar använder ibland blockeringsutrustning som hindrar din nyckel från att låsa.`
      },
      {
        type: 'dragdrop',
        instruction: 'Vilka åtgärder är effektiva mot stöld? Dra till rätt kategori.',
        items: [
          { id: 'a', label: 'DNA-märka fordonet', correct: 'effective' },
          { id: 'b', label: 'Lämna en lapp med "larm aktiverat" i framrutan', correct: 'symbolic' },
          { id: 'c', label: 'Installera spårsändare', correct: 'effective' },
          { id: 'd', label: 'Parkera i välbelyst, befolkat område', correct: 'effective' },
          { id: 'e', label: 'Förvara nyckel direkt vid ytterdörren', correct: 'symbolic' },
          { id: 'f', label: 'Använda rattkrycka', correct: 'effective' }
        ],
        zones: [
          { id: 'effective', label: 'Effektivt skydd' },
          { id: 'symbolic', label: 'Symboliskt eller dåligt skydd' }
        ],
        successFb: 'Bra! Reella, fysiska och spårbara skydd är värda mer än sken-skydd som lappar i rutan.'
      }
    ]
  },
  {
    id: 'vinter',
    title: 'Vinterväglag',
    icon: '❄️',
    summary: 'Vinterförberedelse, utrustning och anpassad körning vid svåra förhållanden.',
    steps: [
      {
        type: 'lesson',
        heading: 'Vintern i Sverige',
        hero: {
          type: 'image',
          src: 'assets/vinter-hero.jpg',
          alt: 'Bil i snölandskap',
          suggestion: 'Förslag: bild på bil i snöfall eller på halt vinterväglag, 1600×900px'
        },
        narration: `Vinterperioden i Sverige är lång och väderförutsättningarna kan snabbt variera och medföra ökade risker i trafiken. Vid försämrat väglag krävs ännu större uppmärksamhet av dig som förare att anpassa ditt körsätt till rådande situation och hålla extra avstånd till framförvarande fordon. Undvik om möjligt att köra ditt fordon vid risk för svåra väderförhållanden, särskilt om vädervarningar har gått ut.`,
        body: `<p>Vinterns trafikutmaningar:</p>
          <ul>
            <li>Halt väglag – is, snö, modd</li>
            <li>Försämrad sikt – snöfall, dimma, kort dagsljus</li>
            <li>Längre stoppsträckor – ibland 4× så långa som på torr asfalt</li>
            <li>Plötsliga väderomslag</li>
          </ul>`,
        takeaways: [
          'Anpassa hastigheten till väglaget – inte hastighetsskylten',
          'Lyssna på vädervarningar innan långa resor',
          'Stoppsträckan kan vara 4× så lång på vinterväglag'
        ]
      },
      {
        type: 'video',
        heading: 'Vinterförberedelse av fordonet',
        video: {
          src: 'assets/vinterforberedelse.mp4',
          poster: 'assets/vinterforberedelse-poster.jpg',
          suggestion: 'Förslag: instruktionsvideo (60-90 sek) som visar däckbyte, kontroll av vätskor, batteri, lyktor inför vintern'
        },
        narration: `För att förbereda ditt fordon för vintern: var ute i god tid och skifta till vinterdäck. Kontrollera mönsterdjup och lufttryck på samtliga däck. Se till att vindrutetorkare inte är utslitna och fyll på med frostskyddad spolarvätska. Smörj fordonets lås och lister så de inte fryser. Se till att batteriet är i gott skick – kalla temperaturer påverkar batteriets kapacitet kraftigt. För aktuella regler kring vinter- och sommardäck, se Transportstyrelsens hemsida.`,
        transcript: `<p><strong>Checklista inför vintern:</strong></p>
          <ul>
            <li>Vinterdäck monterade i god tid</li>
            <li>Mönsterdjup kontrollerat (minst 3 mm för dubbdäck enligt rekommendation)</li>
            <li>Lufttryck enligt fordonsspecifikation</li>
            <li>Frostskyddad spolarvätska påfylld</li>
            <li>Vindrutetorkare i gott skick</li>
            <li>Batteri kontrollerat</li>
            <li>Lås och lister smörjda</li>
          </ul>`
      },
      {
        type: 'lesson',
        heading: 'Vinterutrustning i bilen',
        hero: {
          type: 'image',
          src: 'assets/vinterutrustning.jpg',
          alt: 'Vinterutrustning i bagage',
          suggestion: 'Förslag: bild på vinterutrustning samlad – isskrapa, filt, ficklampa, etc, 1600×900px'
        },
        narration: `Vid en olycka eller om du blir stående kan rätt utrustning rädda liv. Förutom isskrapa och snöborste rekommenderas: spade, startkablar, ficklampa, varma handskar och kläder, reflexväst, portabel mobilladdare, filt, vatten, nödproviant, första hjälpen-kit, värmeljus och tändstickor. En behållare med sand kan hjälpa dig komma loss om du fastnar eller åker av vägen.`,
        body: `<p>Packlista – vinterutrustning som alltid bör finnas i bilen:</p>
          <ul>
            <li>Isskrapa och snöborste</li>
            <li>Spade och behållare med sand</li>
            <li>Startkablar och ficklampa</li>
            <li>Varma handskar, kläder, filt</li>
            <li>Reflexväst</li>
            <li>Portabel mobilladdare</li>
            <li>Vatten och nödproviant</li>
            <li>Första hjälpen-kit</li>
            <li>Värmeljus och tändstickor</li>
          </ul>`
      },
      {
        type: 'dragdrop',
        instruction: 'Du ska packa bilen för en vinterresa. Dra de saker som rekommenderas i vinterutrustningen till bilen.',
        items: [
          { id: 'a', label: 'Isskrapa och snöborste', correct: 'in' },
          { id: 'b', label: 'Solhatt', correct: 'out' },
          { id: 'c', label: 'Reflexväst', correct: 'in' },
          { id: 'd', label: 'Filt och varma kläder', correct: 'in' },
          { id: 'e', label: 'Badkläder', correct: 'out' },
          { id: 'f', label: 'Startkablar och ficklampa', correct: 'in' },
          { id: 'g', label: 'Spade och behållare med sand', correct: 'in' },
          { id: 'h', label: 'Bärbar fläkt', correct: 'out' }
        ],
        zones: [
          { id: 'in', label: 'Packa i bilen' },
          { id: 'out', label: 'Lämnas hemma' }
        ],
        successFb: 'Toppen! Du har koll på vinterutrustningen. Den kan rädda liv vid en olycka eller om du blir stående.'
      }
    ]
  },
  {
    id: 'brand',
    title: 'Brandskyddskontroll',
    icon: '🔥',
    summary: 'SBF127 och brandskydd för arbetsfordon och arbetsmaskiner.',
    steps: [
      {
        type: 'lesson',
        heading: 'SBF127 – regelverket du behöver känna till',
        hero: {
          type: 'image',
          src: 'assets/brandskydd-hero.jpg',
          alt: 'Brandsläckare i arbetsfordon',
          suggestion: 'Förslag: bild på brandsläckare, brandskyddssystem, eller arbetsfordon i drift, 1600×900px'
        },
        narration: `Brandskyddsföreningen har tagit fram ett regelverk som heter SBF127 – Regler för brandskydd på arbetsfordon inklusive skogs- och anläggningsmaskiner. Regelverket finns för att minska risken för brand och för att verka vägledande för försäkringsbolagens krav på ägaren av fordonet. Svenska försäkringsbolag hänvisar i sin tur till SBF127 i försäkringsvillkoren. För att en brandskada ska kunna ersättas fullt ut är det krav på att den årliga brandskyddskontrollen efterlevs.`,
        body: `<p>Vad regelverket föreskriver:</p>
          <ul>
            <li>Hur elektriska system ska vara utförda</li>
            <li>Hur kablar och ledningar ska vara dragna och skyddade</li>
            <li>Hur batterier ska vara förankrade och skyddade</li>
            <li>Hur huvudströmbrytare ska vara placerad och skyddad</li>
            <li>Vilka släcksystem som ska vara monterade</li>
            <li>Krav på skötsel och underhåll</li>
          </ul>
          <div class="infobox"><strong>Viktigt att veta:</strong> Maskiner som arbetar i brandfarlig miljö ska vara extrautrustade med godkända släcksystem och genomgå årlig brandskyddskontroll.</div>`,
        takeaways: [
          'SBF127 är direkt kopplat till försäkringsersättning',
          'Årlig kontroll måste utföras av behörig personal',
          'Besiktningsprotokoll måste kunna uppvisas vid skada'
        ]
      },
      {
        type: 'video',
        heading: 'Vad ingår i en brandskyddskontroll?',
        video: {
          src: 'assets/brandskyddskontroll.mp4',
          poster: 'assets/brandskyddskontroll-poster.jpg',
          suggestion: 'Förslag: instruktionsvideo (60-90 sek) som visar hur en brandskyddskontroll går till på en grävmaskin eller arbetsfordon'
        },
        narration: `Syftet med en årlig brandskyddskontroll är att upptäcka fel, skador och slitage som kan innebära ökade risker för brand. Kontrollen ska utföras av behörig personal som genomgått utbildning arrangerad av Trafikförsäkringsföreningen. Resultatet dokumenteras i ett besiktningsprotokoll. Vid en eventuell skada ska protokollet kunna uppvisas utan anmärkningar för aktuellt försäkringsbolag, annars riskerar du att ersättningen reduceras eller helt uteblir.`,
        transcript: `<p><strong>Vad kontrolleras typiskt:</strong></p>
          <ul>
            <li>Elsystemets skick – kablar, kontakter, kabelgenomföringar</li>
            <li>Batteriets förankring och hölje</li>
            <li>Huvudströmbrytarens placering och funktion</li>
            <li>Eventuella släcksystems funktion och tryck</li>
            <li>Bränslesystemets täthet och dragning</li>
            <li>Renlighet kring motor och elektronik</li>
          </ul>`
      },
      {
        type: 'lesson',
        heading: 'Förebyggande åtgärder du själv kan göra',
        hero: {
          type: 'image',
          src: 'assets/brandforebyggande.jpg',
          alt: 'Ren motor i arbetsfordon',
          suggestion: 'Förslag: bild på ren och välunderhållen motor i ett arbetsfordon, 1600×900px'
        },
        narration: `Förutom kraven i SBF127 finns ytterligare åtgärder du själv kan göra för att förebygga brandskador. Tänk på var du ställer upp ditt fordon så att uppställningsplatsen i sig inte utgör en risk för brand. Placera alltid fordon så långt ifrån varandra som möjligt för att minska spridning vid en eventuell brand. Se till att det finns släckutrustning i närheten av uppställningsplatser. Anlita alltid en fackman vid elektriska installationer. Och viktigast: håll fordonet rent från brännbart material och bryt huvudströmmen så fort du lämnar fordonet.`,
        body: `<p><strong>Daglig praxis som minskar brandrisken:</strong></p>
          <ul>
            <li>Håll motor och elektronik fri från olja, gräs, löv och annat brännbart</li>
            <li>Bryt huvudströmmen vid avstängning</li>
            <li>Anlita fackman för elektriska installationer</li>
            <li>Placera fordon med avstånd vid uppställning</li>
            <li>Ha släckutrustning lättillgänglig</li>
          </ul>`,
        takeaways: [
          'Renlighet är en av de mest effektiva brandförebyggande åtgärderna',
          'Bryt alltid huvudströmmen när du lämnar fordonet',
          'Placera fordon med avstånd vid uppställning'
        ]
      },
      {
        type: 'quiz',
        question: 'En brand uppstår i ett arbetsfordon. Vid skadereglering visar det sig att den årliga brandskyddskontrollen enligt SBF127 inte är genomförd. Vad blir konsekvensen?',
        options: [
          { text: 'Inget – försäkringen täcker som vanligt', correct: false, fb: 'Felaktigt. Många försäkringsvillkor hänvisar direkt till SBF127 och en utebliven kontroll kan minska eller utesluta ersättning.' },
          { text: 'Risken är stor att skadan inte ersätts fullt ut', correct: true, fb: 'Korrekt! Svenska försäkringsbolag hänvisar i sina villkor till SBF127. Utan godkänt protokoll riskerar du att stå utan ersättning.' },
          { text: 'Endast ett administrativt påslag på premien', correct: false, fb: 'Konsekvensen är allvarligare än så – det kan handla om hela ersättningen.' },
          { text: 'Försäkringsbolaget tar över ansvaret', correct: false, fb: 'Tvärtom – ansvaret ligger hos fordonsägaren att efterleva villkoren.' }
        ]
      }
    ]
  }
];
