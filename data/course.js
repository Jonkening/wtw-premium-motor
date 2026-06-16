/* eslint-disable */
'use strict';

/*
 * COURSE – Bli en säkrare förare i trafiken
 * Innehållet följer manuset "Manus – digital motorutbildning":
 * Introduktion + Avsnitt 1–8.
 *
 * Lässteg använder type:'video'. manus-arrayen kan innehålla:
 *   'text'              → ett stycke
 *   { h: 'Rubrik' }     → underrubrik
 *   { list: ['a','b'] } → punktlista
 * Finns videoSrc spelas videon tyst i loop som bakgrund; saknas ljud
 * visas manustexten som läsbar text på skärmen (se renderVideo i script.js).
 */

const COURSE = [
  // ─────────────────────────────────────────────────────────────
  // 1. INTRODUKTION
  // ─────────────────────────────────────────────────────────────
  {
    id: 'intro',
    title: 'Introduktion',
    color: '#582C83',
    steps: [
      {
        type: 'video',
        heading: 'Välkommen till utbildningen',
        videoSrc: 'assets/intro.mp4',
        audioSrc: 'assets/audio/intro.mp3',   // berättarröst – styr textremsorna och låser uppspelningen
        audioDuration: 83.1,
        lockPlayback: true,                    // ingen paus/spolning – spelas upp i ett svep
        suggestion: 'En välkomnande bild med väg som sträcker sig framåt i solnedgång',
        // t = sekund då varje block börjar talas (tajmat mot pauserna i intro.mp3)
        manus: [
          { title: 'Välkommen till "Bli en säkrare förare i trafiken".', t: 0 },
          { t: 4.4,  text: 'Denna utbildning är framtagen med ett tydligt syfte: Att informera, utbilda och inspirera dig till att bli en bättre och säkrare förare i trafiken. Genom att följa de råd och riktlinjer som presenteras här bidrar du inte bara till din egen säkerhet utan även till ökad säkerhet för alla som delar vägarna med dig.' },
          { t: 25.9, text: 'Du kommer i den här utbildningen att få praktiska tips och råd för hur risker i trafiken kan minimeras genom ansvarsfullt och säkert körbeteende. Du kommer även att få större förståelse för varför skador inträffar och hur du som individ kan bidra till en tryggare trafikmiljö.' },
          { t: 44.1, text: 'Att vara en säker förare är inte bara en fråga om att följa trafikregler. Det handlar även om att vara medveten om sin omgivning, kunna förutse potentiella faror och vidta åtgärder för att undvika dessa.' },
          { t: 57.8, text: 'Varje år leder trafikolyckor i Sverige till tusentals allvarligt skadade och hundratals omkomna, många av dessa tragedier skulle kunna undvikas med större fokus på trafiksäkerhet. Genom att förbättra vår kunskap och vårt beteende kan vi alla bidra till en betydande minskning av antalet olyckor och samtidigt rädda liv.' },
          { t: 78.5, text: 'Din insats har betydelse – var med och bidra till en säkrare framtid.' }
        ]
      },
      {
        type: 'embed',
        heading: 'Film',
        embedSrc: 'https://player.vimeo.com/video/198070578?h=dc36326cd5',
        embedTitle: 'vimeo-player',
        // Svenska textremsor inline (fungerar även via file://, ingen fetch krävs)
        embedSubtitles: `WEBVTT

1
00:00:00.300 --> 00:00:05.360
[fotsteg] Ska jag alltså erkänna att jag skriver och kör?

2
00:00:05.940 --> 00:00:07.600
[bildtutet]

3
00:00:10.820 --> 00:00:11.790
[skrattar]

4
00:00:11.840 --> 00:00:14.400
[skrattar] Om jag får ett meddelande kollar jag på telefonen.

5
00:00:14.460 --> 00:00:15.580
Det är definitivt att skriva.

6
00:00:15.840 --> 00:00:17.220
Instagram, Twitter, Facebook.

7
00:00:17.340 --> 00:00:17.960
Snapchat.

8
00:00:18.180 --> 00:00:19.720
Jag snapchattar och kör ibland.

9
00:00:20.120 --> 00:00:23.200
Menar du – tar Snapchats eller tittar på dem?

10
00:00:23.400 --> 00:00:24.220
Va- tar dem.

11
00:00:24.620 --> 00:00:27.510
A, att skriva är min huvudsakliga kommunikationsform.

12
00:00:27.520 --> 00:00:29.240
Tristess, ärligt talat.

13
00:00:29.260 --> 00:00:32.020
Och B, ja nej, egentligen bara A. [skrattar]

14
00:00:32.040 --> 00:00:34.960
Jag har bara gjort det vid rödljus. Jag har alltid skött mig.

15
00:00:35.080 --> 00:00:39.360
Passageraren spelar en viktig roll, typ "Å, rött ljus, rött ljus."

16
00:00:39.600 --> 00:00:44.900
Om någon du gillar skriver kan du inte bara låta det ligga utan att veta vad de sa.

17
00:00:45.190 --> 00:00:47.860
Tänk om något spännande händer eller har hänt?

18
00:00:48.080 --> 00:00:52.760
Varje gång tänker jag "Varför gör jag det?" – och fortsätter ändå.

19
00:00:52.960 --> 00:00:59.140
Jag vill presentera er för en vän till oss. [stilla musik]

20
00:00:59.720 --> 00:01:00.500
Jag heter Jacie.

21
00:01:00.740 --> 00:01:01.540
Hej. Alexis.

22
00:01:01.760 --> 00:01:02.780
Hej. Dash.

23
00:01:03.080 --> 00:01:04.300
Justin. Trevligt att träffas.

24
00:01:04.330 --> 00:01:15.480
Trevligt. Jag vill berätta vad som hände mig.
När jag var 21, på väg hem från min examen,

25
00:01:16.700 --> 00:01:22.980
körde en förare distraherad av sin telefon
mot rött ljus in i korsningen.

26
00:01:23.620 --> 00:01:29.120
En lastbil svängde undan för att missa honom
och körde in i min familjs bil,

27
00:01:29.940 --> 00:01:34.610
och kollisionen dödade båda mina föräldrar.

28
00:01:35.560 --> 00:01:43.010
Jag tillbringade två månader på sjukhus och kämpade för livet,
sedan två månader till på rehab,

29
00:01:44.260 --> 00:01:54.060
och lärde mig gå, tala och ta hand om mig själv igen.
Jag lever med en delvis förlamad kropp.

30
00:01:54.860 --> 00:01:57.900
Min pappa fanns inte där för att följa mig i gången när jag gifte mig.

31
00:01:58.220 --> 00:02:05.970
[stilla musik]

32
00:02:06.240 --> 00:02:11.080
Nu när man träffat Jacie, tittar man på henne och ger samma anledningar.

33
00:02:14.580 --> 00:02:14.840
Å.

34
00:02:16.000 --> 00:02:17.300
[suckar]

35
00:02:17.540 --> 00:02:21.660
Vanligtvis använder jag telefonen för att byta låt...

36
00:02:22.300 --> 00:02:25.090
Jag försöker använda den så lite som möjligt,

37
00:02:26.100 --> 00:02:26.380
men...

38
00:02:36.400 --> 00:02:40.580
Jag kommer aldrig kolla på telefonen igen.

39
00:02:43.240 --> 00:02:51.400
Ärligt talat, om jag sitter vid rött och kikar ner –
de liv som påverkas av något så dumt.

40
00:02:53.280 --> 00:02:58.720
[snifflar]

41
00:02:58.800 --> 00:03:13.180
Jag lovar – på min hemresa nu tänker jag inte använda telefonen,
inte imorgon, inte nästa dag – tills det blir en vana att aldrig göra det.

42
00:03:13.460 --> 00:03:22.200
Jag vet att det är svårt.
Men ni kan verkligen göra skillnad.

43
00:03:22.860 --> 00:03:26.049
[stilla musik]

44
00:03:27.269 --> 00:03:30.100
Tack.

45
00:03:37.140 --> 00:03:49.600
[stilla musik]`
      },
      {
        type: 'truefalse',
        heading: 'Sant eller falskt?',
        statement: 'Att vara en säker förare handlar enbart om att följa trafikreglerna.',
        correct: false,
        fb: 'Fel. Det handlar inte bara om att följa trafikregler – det handlar även om att vara medveten om sin omgivning, kunna förutse potentiella faror och vidta åtgärder för att undvika dem.'
      },
      {
        type: 'quiz',
        heading: 'Vad kännetecknar en säker förare?',
        question: 'Utöver att följa trafikreglerna – vad lyfter utbildningen fram som avgörande för att vara en säker förare?',
        options: [
          { text: 'Att vara medveten om sin omgivning, förutse faror och agera för att undvika dem', correct: true, fb: 'Rätt. En säker förare är medveten om sin omgivning, kan förutse potentiella faror och vidtar åtgärder för att undvika dem.' },
          { text: 'Att alltid hålla högsta tillåtna hastighet för att följa trafikrytmen', correct: false, fb: 'Nej. Att vara säker handlar om att anpassa sig och förutse faror – inte om att ligga på maxgränsen.' },
          { text: 'Att lita på att andra trafikanter tar ansvar för säkerheten', correct: false, fb: 'Nej. Utbildningen betonar att din egen insats har betydelse – var och en bidrar till en säkrare trafikmiljö.' },
          { text: 'Att enbart förlita sig på fordonets säkerhetssystem', correct: false, fb: 'Nej. Tekniken hjälper till, men medvetenhet och förmågan att förutse faror är avgörande.' }
        ]
      },
      {
        type: 'match',
        heading: 'Para ihop',
        instruction: 'En säker förare gör tre saker. Para ihop varje förmåga med ett exempel.',
        pairs: [
          { left: 'Vara medveten om sin omgivning', right: 'Hålla koll på medtrafikanter, cyklister och döda vinkeln' },
          { left: 'Förutse potentiella faror', right: 'Sänka farten inför en skymd korsning innan något händer' },
          { left: 'Vidta åtgärder för att undvika faror', right: 'Bromsa i tid och hålla säkert avstånd' }
        ],
        successFb: 'Att vara säker handlar om mer än regler – det är medvetenhet, framförhållning och att agera i tid.'
      },
      {
        type: 'quiz',
        heading: 'Utbildningens syfte',
        question: 'Vad är det uttalade syftet med den här utbildningen?',
        options: [
          { text: 'Att informera, utbilda och inspirera dig till att bli en bättre och säkrare förare', correct: true, fb: 'Rätt. Syftet är att informera, utbilda och inspirera dig till ett säkrare körbeteende – för din egen och andras säkerhet.' },
          { text: 'Att lära dig köra så snabbt och bränslesnålt som möjligt', correct: false, fb: 'Nej. Syftet är att göra dig till en säkrare förare – inte att maximera fart.' },
          { text: 'Att ge dig behörighet att köra fler fordonstyper', correct: false, fb: 'Nej. Utbildningen handlar om säkrare körbeteende, inte om körkortsbehörigheter.' },
          { text: 'Att enbart gå igenom gällande trafikregler', correct: false, fb: 'Nej. Den tar upp regler men handlar lika mycket om medvetenhet, framförhållning och ansvar.' }
        ]
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────
  // 2. AVSNITT 1 – GRUNDLÄGGANDE TRAFIKSÄKERHET
  // ─────────────────────────────────────────────────────────────
  {
    id: 'grundlaggande',
    title: 'Grundläggande trafiksäkerhet',
    color: '#FF6A39',
    steps: [
      {
        type: 'video',
        heading: 'Grundläggande trafiksäkerhet',
        layout: 'overlay',                 // bild som bakgrund, text ovanpå – som övriga moduler
        audioBase: 'assets/grundlaggande/',
        // Varje avsnitt = rubrik + brödtext, med egen bild som crossfadar mjukt
        // mellan avsnitten. Sista avsnittet (Distraktioner) är interaktivt.
        audioSequence: [
          { kind: 'title', text: 'Grundläggande trafiksäkerhet', src: 's1-rubrik.mp3', image: 'intro.png', gapAfter: 1.4 },
          { kind: 'body', src: 's1-brod.mp3', gapAfter: 1.0, lines: [
            'Visste du att de allra flesta olyckorna i trafiken beror på mänskliga misstag? Det kan vara att du är ouppmärksam och backar på ett annat fordon eller föremål, kör in i fordonet framför eller inte har koll på döda vinkeln vid filbyte.',
            'Att förstå och praktisera grundläggande trafiksäkerhet är avgörande för att minimera risken för olyckor och skador på vägarna.'
          ] },

          { kind: 'title', text: 'Trafikregler', src: 's2-rubrik.mp3', image: 's2-bild.png', gapAfter: 1.4 },
          { kind: 'body', src: 's2-brod.mp3', gapAfter: 1.0, lines: [
            'Trafikregler och lagar är utformade för att skydda samtliga trafikanter.',
            'Att följa dessa regler är inte bara en juridisk skyldighet utan också en moralisk plikt mot dig själv och andra trafikanter.'
          ] },

          { kind: 'title', text: 'Hastighetsgränser', src: 's3-rubrik.mp3', image: 's3-bild.png', gapAfter: 1.4 },
          { kind: 'body', src: 's3-brod.mp3', gapAfter: 1.0, lines: [
            'Hastighetsgränser är baserade på vägens egenskaper, trafikflöde och särskilda risker. Att köra över hastighetsgränsen ökar risken för olyckor och skadorna blir oftast allvarligare ju fortare du kör.',
            'Högre hastighet innebär även längre stoppsträcka och mindre tid att reagera på oväntade situationer.',
            'Vid nedsatt sikt och halka behöver du alltid anpassa farten ytterligare. Att respektera hastighetsgränser är ett av de enklaste och mest effektiva sätten att öka trafiksäkerheten.'
          ] },

          { kind: 'title', text: 'Säkerhetsavstånd', src: 's4-rubrik.mp3', image: 's4-bild.png', gapAfter: 1.4 },
          { kind: 'body', src: 's4-brod.mp3', gapAfter: 1.0, lines: [
            'Att hålla ett lämpligt säkerhetsavstånd till fordonet framför ger dig tid att reagera om något oväntat skulle hända.',
            'Detta avstånd bör ökas i förhållande till hastigheten samt vid dåliga väderförhållanden som regn, snö, dimma, halka eller lågt stående sol.',
            'Att inte hålla tillräckligt avstånd till framförvarande fordon är den vanligaste orsaken till påkörningar bakifrån, vilket kan leda till allvarliga skador.'
          ] },

          { kind: 'title', text: 'Fordonsunderhåll', src: 's5-rubrik.mp3', image: 's5-bild.png', gapAfter: 1.4 },
          { kind: 'body', src: 's5-brod.mp3', gapAfter: 1.0, lines: [
            'Regelbundna kontroller av fordonets underhåll kan förhindra olyckor. Förutom att serva fordonet enligt tillverkarens rekommendationer vilar ett ansvar på dig som förare att kontrollera att fordonet är säkert att framföra.',
            'Däckens mönsterdjup samt däcktryck är avgörande för fordonets väghållning inklusive bromsförmåga och behöver därför ses över kontinuerligt.',
            'Kontrollera även att lyktor och bromsar fungerar som de ska. Samt var noga med att skrapa samtliga rutor för fri sikt och borsta alltid av all snö från fordonet innan färd.'
          ] },

          // ── Distraktioner: interaktiva, sekventiella siffror på förarmiljö-bilden ──
          { kind: 'title', text: 'Distraktioner', src: 's6-rubrik.mp3', image: 'distraktion.png', gapAfter: 1.0 },
          { kind: 'body', src: 's6-brod.mp3', gapAfter: 0.5, lines: [
            'Distraktioner under körning är en vanlig orsak till att skador inträffar. Att använda mobiltelefon, knappa på infotainmentsystem eller äta mat gör att din uppmärksamhet på vägen och omgivningen försämras.'
          ] },
          { kind: 'hotspots', heading: 'För att undvika distraktioner', image: 'distraktion.png',
            hint: 'Klicka på siffran i bilden – nästa visas när du klickat på den föregående.',
            points: [
              { x: 55, y: 57, title: 'Förbered resan', audio: 'd1.mp3',
                text: 'Förbereda din resa genom att ställa in GPS, välja musik eller podcast innan du börjar köra.' },
              { x: 60, y: 86, title: 'Telefonen', audio: 'd2.mp3',
                text: 'Använda handsfree-utrustning eller fordonets uppkopplade lösning för telefonsamtal. Att hålla mobilen i handen och samtidigt köra är förbjudet och kan medföra böter från polisen. Allra helst ska du dock undvika helt att prata i telefon under färd då detta påverkar uppmärksamheten på trafiken.' },
              { x: 72, y: 18, title: 'Ta pauser', audio: 'd3.mp3',
                text: 'Ta regelbundna pauser och sträck på dig vid längre körningar, speciellt om du börjar känna dig trött. Trötthet leder till sämre koncentration, reaktion samt beslutsförmåga och ökar därmed risken för olycka.' },
              { x: 38, y: 26, title: 'Fokus på vägen', audio: 'd4.mp3',
                text: 'Aldrig släppa fokus på trafiken.' }
            ] }
        ]
      },
      {
        type: 'truefalse',
        heading: 'Sant eller falskt?',
        statement: 'De allra flesta olyckorna i trafiken beror på mänskliga misstag.',
        correct: true,
        fb: 'Rätt. Utbildningen inleds med just detta – de allra flesta olyckor beror på mänskliga misstag, som ouppmärksamhet, att backa på något eller att missa döda vinkeln vid filbyte.'
      },
      {
        type: 'quiz',
        heading: 'Hastighet och stoppsträcka',
        question: 'Vad innebär en högre hastighet enligt utbildningen?',
        options: [
          { text: 'Längre stoppsträcka, mindre tid att reagera och oftast allvarligare skador', correct: true, fb: 'Rätt. Högre hastighet ger längre stoppsträcka, mindre tid att reagera på oväntade situationer och gör att skadorna oftast blir allvarligare.' },
          { text: 'Kortare stoppsträcka eftersom bromsarna arbetar hårdare', correct: false, fb: 'Nej, tvärtom. Högre hastighet ger längre stoppsträcka – inte kortare.' },
          { text: 'Ingen skillnad så länge du har bra däck', correct: false, fb: 'Nej. Risken och stoppsträckan ökar med hastigheten – och vid nedsatt sikt och halka måste farten sänkas ytterligare.' },
          { text: 'Mindre risk eftersom du snabbare lämnar farliga sträckor', correct: false, fb: 'Nej. Att köra över hastighetsgränsen ökar risken för olyckor och gör skadorna allvarligare.' }
        ]
      },
      {
        type: 'scenario',
        heading: 'Scenario: Avstånd i regn',
        intro: 'Det regnar och vägbanan är våt. Du kör bakom ett annat fordon på en landsväg.',
        question: 'Hur bör du tänka kring säkerhetsavståndet?',
        options: [
          { text: 'Öka avståndet – det bör ökas både med hastigheten och vid dåliga väderförhållanden', correct: true, fb: 'Rätt. Säkerhetsavståndet bör ökas i förhållande till hastigheten och vid dåligt väder som regn, snö, dimma, halka eller lågt stående sol. För kort avstånd är den vanligaste orsaken till påkörningar bakifrån.' },
          { text: 'Behåll samma avstånd som vid torrt väglag', correct: false, fb: 'Nej. Vid dåliga väderförhållanden behöver avståndet ökas – väta förlänger stoppsträckan.' },
          { text: 'Minska avståndet så att du ser bättre genom regnet', correct: false, fb: 'Nej. Kortare avstånd ger mindre tid att reagera och är den vanligaste orsaken till påkörningar bakifrån.' },
          { text: 'Avståndet spelar ingen roll om du håller hastigheten', correct: false, fb: 'Nej. Att hålla tillräckligt avstånd ger dig tid att reagera om något oväntat händer.' }
        ]
      },
      {
        type: 'scenario',
        heading: 'Scenario: Telefonen ringer',
        intro: 'Du är mitt i en körning när telefonen ringer. Du har handsfree i bilen men frestas att svara snabbt med mobilen i handen.',
        question: 'Vad stämmer bäst med utbildningens råd om distraktioner?',
        options: [
          { text: 'Undvik helst samtal helt under färd; måste du prata, använd handsfree – att hålla mobilen i handen är förbjudet', correct: true, fb: 'Rätt. Allra helst bör du undvika att prata i telefon under färd. Måste du prata, använd handsfree eller fordonets uppkopplade lösning. Att hålla mobilen i handen och köra är förbjudet och kan ge böter.' },
          { text: 'Det är okej att hålla mobilen så länge samtalet är kort', correct: false, fb: 'Nej. Att hålla mobilen i handen och samtidigt köra är förbjudet och kan medföra böter.' },
          { text: 'Handsfree är lika bra som att vara helt samtalsfri – prata på', correct: false, fb: 'Inte riktigt. Handsfree är tillåtet, men allra helst bör du undvika att prata i telefon under färd eftersom det påverkar uppmärksamheten.' },
          { text: 'Skicka ett kort SMS i stället för att svara', correct: false, fb: 'Nej. Att knappa på mobilen tar uppmärksamheten från vägen. Förbered det du kan innan resan och håll fokus på trafiken.' }
        ]
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────
  // 3. AVSNITT 2 – ECO-DRIVING
  // ─────────────────────────────────────────────────────────────
  {
    id: 'eco-driving',
    title: 'Eco-driving',
    color: '#14B881',
    steps: [
      {
        type: 'video',
        heading: 'Eco-driving',
        layout: 'overlay',                 // bild som bakgrund, text ovanpå; klick-text under
        audioBase: 'assets/echodriving/',
        audioSequence: [
          { kind: 'title', text: 'Eco-driving', src: 'rubrik.mp3', image: 'bild.png', gapAfter: 1.2 },
          { kind: 'body', src: 'brod.mp3', gapAfter: 0.3, lines: [
            'För att bli en säkrare och mer effektiv förare så är det viktigt att vara medveten om potentiella faror på vägen och att alltid vara förberedd på det oväntade. Genom att kontinuerligt skanna vägen framför och bakom dig samt i döda vinklar, kan du tidigt identifiera potentiella faror.',
            'Att hålla lämpligt säkerhetsavstånd till fordonet framför samt anpassa din körning efter väderförhållanden, trafikflöde och vägkvalitet ger dig mer tid att reagera om något oväntat inträffar.',
            'Eco-driving eller klimatsmart körning syftar till att köra på ett sätt som förbrukar så lite bränsle eller el som möjligt, att köra lugnt och kontrollerat och med god framförhållning.'
          ] },
          // bridge utan eget ljud → aktiverar listan direkt när brödtexten är klar
          { kind: 'bridge' }
        ],
        reveal: {
          revealAfterSequence: true,
          image: 'assets/echodriving/bild.png',
          leadText: 'Några enkla tekniker inkluderar:',   // rubrik på bilden när listan visas
          leadAudio: 'fortext.mp3',                        // spelas när listan dyker upp
          closingText: 'Kom dock ihåg att trafiksäkerhet alltid prioriteras högre än att köra klimatsmart.',
          closingAudio: 'slut.mp3',
          closingDelay: 900,                               // paus EFTER att siffrans ljud talat klart
          points: [
            { x: 19, y: 76, title: 'Mjuk körning', audio: 'e1.mp3',
              text: 'Mjuk acceleration och inbromsning.' },
            { x: 31, y: 44, title: 'Jämn hastighet', audio: 'e2.mp3',
              text: 'Hålla jämn hastighet inom hastighetsbegränsningarna.' },
            { x: 56, y: 80, title: 'Rätt lufttryck', audio: 'e3.mp3',
              text: 'Planera körning utifrån yttre omständigheter och ha rekommenderat lufttryck i däcken.' },
            { x: 34, y: 37, title: 'Undvik tung last', audio: 'e4.mp3',
              text: 'Undvika att köra runt med takbox eller tung last i onödan.' },
            { x: 57, y: 50, title: 'Serva fordonet', audio: 'e5.mp3',
              text: 'Serva ditt fordon enligt instruktionsboken.' }
          ]
        }
      },
      {
        type: 'dragdrop',
        heading: 'Klimatsmart körning',
        instruction: 'Dra varje körsätt till rätt kategori enligt utbildningens råd om eco-driving.',
        items: [
          { id: 'ec1', label: 'Mjuk acceleration och inbromsning', correct: 'spar' },
          { id: 'ec2', label: 'Jämn hastighet inom hastighetsgränsen', correct: 'spar' },
          { id: 'ec3', label: 'Rekommenderat lufttryck i däcken', correct: 'spar' },
          { id: 'ec4', label: 'Serva fordonet enligt instruktionsboken', correct: 'spar' },
          { id: 'ec5', label: 'Takbox eller tung last i onödan', correct: 'okar' },
          { id: 'ec6', label: 'Snabba ryck och hårda inbromsningar', correct: 'okar' }
        ],
        zones: [
          { id: 'spar', label: 'Klimatsmart körning' },
          { id: 'okar', label: 'Ökar förbrukningen' }
        ],
        successFb: ' Mjuk, jämn och förutseende körning med rätt däcktryck och ett servat fordon förbrukar mindre – och kom ihåg att trafiksäkerheten alltid går före.'
      },
      {
        type: 'truefalse',
        heading: 'Sant eller falskt?',
        statement: 'Om du måste välja är det viktigare att köra klimatsmart än att köra trafiksäkert.',
        correct: false,
        fb: 'Fel. Kom ihåg att trafiksäkerhet alltid prioriteras högre än att köra klimatsmart.'
      },
      {
        type: 'quiz',
        heading: 'Vad är eco-driving?',
        question: 'Vad syftar eco-driving (klimatsmart körning) till?',
        options: [
          { text: 'Att köra lugnt och kontrollerat med god framförhållning så att fordonet förbrukar så lite bränsle eller el som möjligt', correct: true, fb: 'Rätt. Eco-driving handlar om att köra lugnt, kontrollerat och förutseende – det sänker förbrukningen och hänger ihop med ett säkert körsätt.' },
          { text: 'Att alltid köra på lägsta möjliga växel', correct: false, fb: 'Nej. Det handlar om mjuk, jämn och förutseende körning – inte om en specifik växel.' },
          { text: 'Att hålla högsta tillåtna hastighet för att bli klar snabbare', correct: false, fb: 'Nej. Jämn och lugn körning inom hastighetsgränsen förbrukar mindre – inte att ligga på maxgränsen.' },
          { text: 'Att stänga av motorn i nedförsbackar', correct: false, fb: 'Nej. Eco-driving handlar om mjuk och förutseende körning, inte riskabla manövrar som att stänga av motorn.' }
        ]
      },
      {
        type: 'match',
        heading: 'Para ihop',
        instruction: 'Para ihop varje eco-driving-teknik med det den bidrar till.',
        pairs: [
          { left: 'Mjuk acceleration och inbromsning', right: 'Mindre energiåtgång och jämnare körning' },
          { left: 'Rekommenderat lufttryck i däcken', right: 'Lägre rullmotstånd och bättre väghållning' },
          { left: 'Undvika takbox och tung last i onödan', right: 'Mindre luftmotstånd och vikt att dra runt' },
          { left: 'Serva fordonet enligt instruktionsboken', right: 'Motorn går effektivt och pålitligt' }
        ],
        successFb: 'Mjuk, jämn och förutseende körning med rätt däcktryck och ett servat fordon förbrukar mindre – och trafiksäkerheten går alltid först.'
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────
  // 4. AVSNITT 3 – VID OLYCKA
  // ─────────────────────────────────────────────────────────────
  {
    id: 'vid-olycka',
    title: 'Vid olycka',
    color: '#E90649',
    steps: [
      {
        type: 'video',
        heading: 'Vid olycka',
        layout: 'overlay',                 // video i bakgrunden, text ovanpå
        videoSrc: 'assets/vidolycka/video.mp4',
        audioBase: 'assets/vidolycka/',
        audioSequence: [
          { kind: 'title', text: 'Vid olycka', src: 'rubrik.mp3', gapAfter: 1.3 },
          { kind: 'body', src: 'brod.mp3', gapAfter: 1.2, lines: [
            'Att veta hur man agerar i en nödsituation kan vara avgörande för att minska skador och till och med rädda liv. Vid allvarliga skador ring alltid 112.',
            'Om du är involverad i en trafikolycka är det viktigt att kunna påvisa vad som hände, detta ökar din möjlighet till rätt skadeersättning och gör att skaderegleringen går snabbare.'
          ] },

          { kind: 'title', text: 'Att tänka på vid skada', src: 'rubrik-tanka.mp3', gapAfter: 0.7 },
          // Interaktiv checklista: klicka varje punkt för att fälla ut texten,
          // lyssna och bocka av den. När alla fyra är avbockade fortsätter rösten.
          { kind: 'checklist', heading: 'Att tänka på vid skada', items: [
            { title: 'Dokumentera olyckan', audio: 'o1.mp3',
              text: 'Dokumentera olyckan genom att ta bilder på skadorna och olycksplatsen ur olika vinklar. Notera tid, datum, plats och andra relevanta detaljer.' },
            { title: 'Skriv upp registreringsnummer', audio: 'o2.mp3',
              text: 'Skriv upp registreringsnummer på eventuella fordon som är involverade och ta foto på motpartens körkort.' },
            { title: 'Samla vittnesmål', audio: 'o3.mp3',
              text: 'Om det finns vittnen till olyckan, be om deras kontaktuppgifter.' },
            { title: 'Anmäl skadan', audio: 'o4.mp3',
              text: 'Anmäl skadan till ditt försäkringsbolag så snart som möjligt.' }
          ] },

          { kind: 'title', text: 'Uppföljning efter skada', src: 'rubrik-uppf.mp3', gapAfter: 1.3 },
          { kind: 'body', src: 'brod-uppf.mp3', gapAfter: 0.3, lines: [
            'För att dra lärdom av skador som inträffat och för att minska risken att ytterligare skador sker är det viktigt med uppföljning.',
            'Ett företag som har koll på och följer upp sina skador kan informera sina anställda i förebyggande syfte och på så sätt öka medvetenheten om risker i trafiken hos samtliga förare.'
          ] }
        ]
      },
      {
        type: 'embed',
        heading: 'Film',
        embedSrc: 'https://player.vimeo.com/video/1033245063?h=47e2ad1dea',
        embedTitle: 'vimeo-player'
      },
      {
        type: 'scenario',
        heading: 'Scenario: Du är med om en olycka',
        intro: 'Du har varit inblandad i en trafikolycka. En person verkar allvarligt skadad.',
        question: 'Vad är det första du ska göra?',
        options: [
          { text: 'Ring 112 – vid allvarliga skador ska du alltid larma först', correct: true, fb: 'Rätt. Vid allvarliga skador ska du alltid ringa 112. Därefter handlar det om att kunna påvisa vad som hände – dokumentera, anteckna och anmäla.' },
          { text: 'Börja fota skadorna för försäkringen', correct: false, fb: 'Dokumentation är viktig, men vid allvarliga skador ska du alltid ringa 112 först.' },
          { text: 'Köra vidare och ringa försäkringsbolaget senare', correct: false, fb: 'Nej. Vid allvarliga skador måste du larma 112. Att kunna påvisa vad som hände kommer sedan.' },
          { text: 'Vänta på att någon annan tar kommandot', correct: false, fb: 'Nej. Vid allvarliga skador ska 112 ringas omedelbart.' }
        ]
      },
      {
        type: 'quiz',
        heading: 'Dokumentera skadan',
        question: 'Vad bör du göra för att kunna påvisa vad som hände vid en trafikolycka?',
        options: [
          { text: 'Fota skador och plats ur olika vinklar, notera tid/datum/plats, anteckna registreringsnummer och ta foto på motpartens körkort', correct: true, fb: 'Rätt. Bilder ur olika vinklar, tid, datum, plats, registreringsnummer, foto på motpartens körkort och vittnens kontaktuppgifter ökar din möjlighet till rätt skadeersättning och gör skaderegleringen snabbare.' },
          { text: 'Det räcker att komma ihåg händelsen och berätta för försäkringsbolaget', correct: false, fb: 'Osäkert. Att kunna påvisa vad som hände med bilder och anteckningar ökar din möjlighet till rätt ersättning.' },
          { text: 'Endast anteckna ditt eget registreringsnummer', correct: false, fb: 'Inte tillräckligt. Notera även motpartens uppgifter, ta foto på motpartens körkort och samla vittnen.' },
          { text: 'Flytta fordonen direkt och städa platsen innan du fotar', correct: false, fb: 'Nej. Dokumentera först – bilder på skadorna och olycksplatsen ur olika vinklar är värdefulla.' }
        ]
      },
      {
        type: 'truefalse',
        heading: 'Sant eller falskt?',
        statement: 'Du bör anmäla skadan till ditt försäkringsbolag så snart som möjligt.',
        correct: true,
        fb: 'Rätt. Anmäl skadan till ditt försäkringsbolag så snart som möjligt. Företag som följer upp sina skador kan dessutom arbeta förebyggande och öka medvetenheten hos sina förare.'
      },
      {
        type: 'order',
        heading: 'Placera i rätt ordning',
        instruction: 'Du är med om en allvarlig olycka. Tryck på stegen i den ordning de bör göras.',
        items: [
          { label: 'Ring 112 vid allvarliga skador', order: 1 },
          { label: 'Dokumentera olyckan med bilder och anteckna tid, datum och plats', order: 2 },
          { label: 'Skriv upp registreringsnummer och ta foto på motpartens körkort', order: 3 },
          { label: 'Anmäl skadan till ditt försäkringsbolag', order: 4 }
        ],
        successFb: 'Vid allvarliga skador larmar du alltid 112 först. Därefter handlar det om att kunna påvisa vad som hände – dokumentera, anteckna motpartens uppgifter och anmäl skadan.'
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────
  // 5. AVSNITT 4 – VILTOLYCKOR
  // ─────────────────────────────────────────────────────────────
  {
    id: 'viltolyckor',
    title: 'Viltolyckor',
    color: '#582C83',
    steps: [
      {
        type: 'video',
        heading: 'Viltolyckor',
        layout: 'overlay',                 // video i bakgrunden, text ovanpå
        videoSrc: 'assets/viltolyckor/video.mp4',
        audioBase: 'assets/viltolyckor/',
        audioSequence: [
          // ── Session 1: intro + checklista ──
          { kind: 'title', text: 'Viltolyckor', src: 'rubrik.mp3', gapAfter: 1.2 },
          { kind: 'body', src: 'brod.mp3', gapAfter: 0.7, lines: [
            'Viltolyckor utgör en betydande risk för trafiksäkerheten, särskilt i områden där djur ofta korsar vägar. Därför är det viktigt att:'
          ] },
          { kind: 'checklist', items: [
            { title: 'Var uppmärksam på varningsskyltar', audio: 'a1.mp3',
              text: 'Vara uppmärksam på varningsskyltar som indikerar områden där vilda djur ofta passerar, längs med skogskanter, åkrar, sjöar samt där viltstängsel börjar eller slutar.' },
            { title: 'Sänk hastigheten i riskområden', audio: 'a2.mp3',
              text: 'Sänka hastigheten i markerade riskområden, särskilt under skymning och gryning. Det är då djur är mest aktiva.' },
            { title: 'Använd helljus', audio: 'a3.mp3',
              text: 'Använda helljus när det är möjligt på natten för att se och bli sedd av vilda djur i god tid.' }
          ] },

          // ── Session 2: Om du ser ett djur på vägen (klickbara siffror PÅ videon) ──
          { kind: 'title', text: 'Om du ser ett djur på vägen', src: 'rubrik2.mp3', gapAfter: 0.7 },
          { kind: 'hotspots', heading: 'Om du ser ett djur på vägen', image: 'djur.png',
            hint: 'Klicka på siffran i bilden – nästa visas när du klickat på den föregående.',
            points: [
              { x: 45, y: 52, title: 'Bromsa kontrollerat', audio: 'b1.mp3',
                text: 'Bromsa kontrollerat och försök att undvika plötsliga undanmanövrar som kan leda till att du förlorar kontrollen över fordonet.' },
              { x: 24, y: 84, title: 'Tuta om det är säkert', audio: 'b2.mp3',
                text: 'Tuta om det är säkert att göra så för att skrämma bort djuret från vägen.' },
              { x: 81, y: 42, title: 'Räkna med flockdjur', audio: 'b3.mp3',
                text: 'Tänk på att många djur är flockdjur – fler än ett djur kan dyka upp.' }
            ] },

          // ── Session 3: Efter en viltolycka ──
          { kind: 'title', text: 'Efter en viltolycka', src: 'rubrik3.mp3', gapAfter: 0.7 },
          { kind: 'checklist', items: [
            { title: 'Stanna och markera platsen', audio: 'c1.mp3',
              text: 'Stanna säkert och markera olycksplatsen, gärna med en viltolycksremsa. Sätt ut varningstriangel.' },
            { title: 'Kontakta polisen', audio: 'c2.mp3',
              text: 'Kontakta polisen för att rapportera olyckan. Detta är ofta ett lagkrav och hjälper till att kartlägga viltolycksstatistik.' },
            { title: 'Fotografera platsen', audio: 'c3.mp3',
              text: 'Fotografera olycksplatsen om det är möjligt, detta för att underlätta skadeanmälan till ditt försäkringsbolag.' }
          ] }
        ]
      },
      {
        type: 'scenario',
        heading: 'Scenario: Djur på vägen',
        intro: 'I skymningen ser du plötsligt ett rådjur som korsar vägen framför dig.',
        question: 'Hur bör du agera?',
        options: [
          { text: 'Bromsa kontrollerat, undvik tvära undanmanövrar och var beredd på att fler djur kan följa', correct: true, fb: 'Rätt. Bromsa kontrollerat och undvik plötsliga undanmanövrar som kan få dig att tappa kontrollen. Många djur är flockdjur – fler än ett kan dyka upp.' },
          { text: 'Tvärbromsa och väj kraftigt åt sidan', correct: false, fb: 'Nej. Plötsliga undanmanövrar kan leda till att du förlorar kontrollen över fordonet. Bromsa kontrollerat.' },
          { text: 'Accelerera förbi innan djuret hinner fram', correct: false, fb: 'Nej. Sänk farten och bromsa kontrollerat – och räkna med att fler djur kan följa.' },
          { text: 'Räkna med att faran är över så fort det första djuret passerat', correct: false, fb: 'Nej. Många djur är flockdjur – fler än ett djur kan dyka upp.' }
        ]
      },
      {
        type: 'quiz',
        heading: 'Efter en viltolycka',
        question: 'Vad ska du göra efter en viltolycka?',
        options: [
          { text: 'Stanna säkert, markera platsen och kontakta polisen för att rapportera olyckan', correct: true, fb: 'Rätt. Stanna säkert, markera olycksplatsen (gärna med en viltolycksremsa) och sätt ut varningstriangel. Kontakta polisen – det är ofta ett lagkrav – och fotografera platsen för skadeanmälan.' },
          { text: 'Köra vidare om bilen fortfarande går att framföra', correct: false, fb: 'Nej. Du ska stanna säkert, markera platsen och kontakta polisen – att rapportera är ofta ett lagkrav.' },
          { text: 'Endast ringa försäkringsbolaget', correct: false, fb: 'Inte tillräckligt. Kontakta polisen för att rapportera olyckan; fotografera även platsen för skadeanmälan.' },
          { text: 'Flytta djuret från vägen och fortsätta', correct: false, fb: 'Nej. Markera platsen, sätt ut varningstriangel och kontakta polisen.' }
        ]
      },
      {
        type: 'truefalse',
        heading: 'Sant eller falskt?',
        statement: 'Ser du ett djur vid vägen kan du räkna med att det är ensamt.',
        correct: false,
        fb: 'Fel. Många djur är flockdjur – ser du ett djur kan fler dyka upp. Var fortsatt uppmärksam.'
      },
      {
        type: 'order',
        heading: 'Placera i rätt ordning',
        instruction: 'Du har varit med om en viltolycka. Tryck på stegen i den ordning de bör göras.',
        items: [
          { label: 'Stanna säkert och markera olycksplatsen, sätt ut varningstriangel', order: 1 },
          { label: 'Kontakta polisen för att rapportera olyckan', order: 2 },
          { label: 'Fotografera olycksplatsen', order: 3 },
          { label: 'Anmäl skadan till ditt försäkringsbolag', order: 4 }
        ],
        successFb: 'Stanna säkert och markera platsen, kontakta polisen (ofta ett lagkrav), fotografera och anmäl sedan skadan. Att rapportera hjälper också till att kartlägga viltolycksstatistik.'
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────
  // 6. AVSNITT 5 – GLASSKADOR
  // ─────────────────────────────────────────────────────────────
  {
    id: 'glasskador',
    title: 'Glasskador',
    color: '#1A6BAD',
    steps: [
      {
        type: 'video',
        heading: 'Glasskador',
        layout: 'overlay',                 // stillbild som bakgrund, text ovanpå
        audioBase: 'assets/glasvru/',
        audioSequence: [
          { kind: 'title', text: 'Glasskador', src: 'rubrik.mp3', image: 'bild.png', gapAfter: 1.2 },
          { kind: 'body', src: 'brod.mp3', gapAfter: 1.0, lines: [
            'Stenskott på vindrutan är den vanligaste orsaken till skador på ett fordon. Ett stenskott kan snabbt utvecklas till en större spricka i glaset som kräver byte av hela vindrutan om det inte åtgärdas i tid.'
          ] },
          { kind: 'body', src: 'brod2.mp3', gapAfter: 1.0, lines: [
            'Vid låga utomhustemperaturer ökar risken för en större spricka i vindrutan efter ett stenskott. Detta då varm luft inifrån fordonet möter kall luft utifrån, detta får spänningen i rutan att öka.'
          ] },

          // ── Session 1: Förebyggande åtgärder (klickbara siffror PÅ bilden) ──
          { kind: 'title', text: 'Förebyggande åtgärder', src: 'rubrik-foreb.mp3', gapAfter: 0.7 },
          { kind: 'hotspots', heading: 'Förebyggande åtgärder', image: 'bild.png',
            hint: 'Klicka på siffran i bilden – nästa visas när du klickat på den föregående.',
            points: [
              { x: 62, y: 51, title: 'Håll avstånd', audio: 'f1.mp3',
                text: 'Håll avstånd till framförvarande fordon, särskilt lastbilar och fordon på grusvägar, för att minska risken för stenskott.' },
              { x: 36, y: 85, title: 'Sänk hastigheten', audio: 'f2.mp3',
                text: 'Sänk hastigheten på grusvägar eller vägar med löst underlag.' },
              { x: 27, y: 22, title: 'Stenskottsplåster', audio: 'f3.mp3',
                text: 'Utrusta fordonet med stenskottsplåster som skyddar mot att smuts och fukt tränger in i glaset och minskar risken att ett stenskott övergår till en spricka.' }
            ] },

          // ── Session 2: Vid stenskott (checklista) ──
          { kind: 'title', text: 'Vid stenskott', src: 'rubrik-sten.mp3', gapAfter: 0.7 },
          { kind: 'checklist', items: [
            { title: 'Kontrollera skadan', audio: 's1.mp3',
              text: 'Kontrollera skadan. Ett litet stenskott kan ofta lagas, men större sprickor kan kräva ett vindrutebyte.' },
            { title: 'Applicera stenskottsplåster', audio: 's2.mp3',
              text: 'Applicera stenskottsplåster.' },
            { title: 'Reparera snarast', audio: 's3.mp3',
              text: 'Reparera stenskottet snarast hos en glasverkstad för att förhindra en större spricka i glaset som ej går att reparera. Att laga ett stenskott sparar både tid och pengar samt innebär en mindre belastning på miljön.' }
          ] }
        ]
      },
      {
        type: 'quiz',
        heading: 'Varför växer sprickan?',
        question: 'Varför ökar risken för en större spricka i vindrutan vid låga utomhustemperaturer?',
        options: [
          { text: 'Varm luft inifrån fordonet möter kall luft utifrån, vilket ökar spänningen i rutan', correct: true, fb: 'Rätt. Vid låga temperaturer möter den varma luften inifrån den kalla luften utifrån och spänningen i rutan ökar – då kan ett stenskott snabbt växa till en spricka.' },
          { text: 'Glaset krymper så att stenskottet trycks ihop', correct: false, fb: 'Nej. Det är temperaturskillnaden mellan varm luft inne och kall luft ute som ökar spänningen i rutan.' },
          { text: 'Kylan gör glaset mjukare', correct: false, fb: 'Nej. Det handlar om spänning från temperaturskillnaden, inte att glaset blir mjukt.' },
          { text: 'Vinterdäck ökar vibrationerna', correct: false, fb: 'Nej. Det är temperaturskillnaden som ökar spänningen i rutan.' }
        ]
      },
      {
        type: 'scenario',
        heading: 'Scenario: Stenskott på motorvägen',
        intro: 'Du kör bakom en lastbil på motorvägen och får ett stenskott i vindrutan.',
        question: 'Vad är rätt enligt utbildningen?',
        options: [
          { text: 'Håll avstånd till tunga fordon och reparera stenskottet snarast hos en glasverkstad', correct: true, fb: 'Rätt. Håll avstånd, särskilt till lastbilar och på grusvägar. Ett litet stenskott kan ofta lagas – reparera det snarast hos en glasverkstad innan det växer till en spricka som inte går att reparera. Det sparar tid, pengar och miljö.' },
          { text: 'Vänta tills stenskottet blir en spricka innan du gör något', correct: false, fb: 'Nej. Reparera snarast – växer stenskottet till en större spricka kan hela vindrutan behöva bytas.' },
          { text: 'Ett stenskott behöver aldrig åtgärdas', correct: false, fb: 'Fel. Ett litet stenskott kan ofta lagas, men obehandlat kan det snabbt utvecklas till en spricka som kräver byte av hela rutan.' },
          { text: 'Öka farten för att passera lastbilen fortare', correct: false, fb: 'Nej. Sänk snarare farten och håll avstånd, särskilt på grusvägar och bakom tunga fordon.' }
        ]
      },
      {
        type: 'truefalse',
        heading: 'Sant eller falskt?',
        statement: 'Ett litet stenskott bör repareras snarast, innan det hinner växa till en spricka som inte går att laga.',
        correct: true,
        fb: 'Rätt. Ett litet stenskott kan ofta lagas, men en större spricka kan kräva byte av hela vindrutan. Att laga i tid sparar tid, pengar och miljö.'
      },
      {
        type: 'match',
        heading: 'Para ihop',
        instruction: 'Para ihop varje förebyggande åtgärd med varför den hjälper.',
        pairs: [
          { left: 'Håll avstånd till lastbilar och fordon på grusväg', right: 'Minskar risken att uppslungade stenar träffar rutan' },
          { left: 'Sänk hastigheten på grusvägar och löst underlag', right: 'Mindre kraft i stenar som virvlar upp' },
          { left: 'Utrusta fordonet med stenskottsplåster', right: 'Hindrar smuts och fukt och minskar risken att skottet spricker' },
          { left: 'Reparera stenskottet snarast', right: 'Förhindrar att skadan växer till en spricka som inte går att laga' }
        ],
        successFb: 'Avstånd och lägre fart minskar risken för stenskott – och ett litet skott som lagas i tid sparar både rutan, pengar och miljö.'
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────
  // 7. AVSNITT 6 – STÖLDSKADOR
  // ─────────────────────────────────────────────────────────────
  {
    id: 'stoldskador',
    title: 'Stöldskador',
    color: '#1A1F36',
    steps: [
      {
        type: 'video',
        heading: 'Stöldskador',
        layout: 'overlay',                 // video i bakgrunden, text ovanpå
        videoSrc: 'assets/stold/video.mp4',
        videoLoop: false,                  // loopa inte – stanna på sista framen
        audioBase: 'assets/stold/',
        audioSequence: [
          { kind: 'title', text: 'Stöldskador', src: 'rubrik.mp3', gapAfter: 1.2 },
          { kind: 'body', src: 'brod.mp3', gapAfter: 1.0, lines: [
            'Den vanligaste typen av stöldskada är att något stjäls ur eller från ett fordon. Fordonsdelar som ratt, airbag, navigationssystem och strålkastare är oftast attraktiva.',
            'Dessvärre är det väldigt få stölder och försök till stölder som klaras upp och därför är det av extra vikt att kunna motverka dessa i förebyggande syfte.'
          ] },

          // ── Tips och råd (checklista, 9 punkter) ──
          { kind: 'title', text: 'Tips och råd för att förebygga stöld', src: 'rubrik-tips.mp3', gapAfter: 0.7 },
          { kind: 'checklist', items: [
            { title: 'Lås alltid fordonet', audio: 't1.mp3',
              text: 'Lås alltid fordonet – tillfället gör tjuven.' },
            { title: 'Lämna inget stöldbegärligt', audio: 't2.mp3',
              text: 'Lämna aldrig stöldbegärlig utrustning i fordonet.' },
            { title: 'Aktivera stöldskyddet', audio: 't3.mp3',
              text: 'Se till att fordonets stöldskydd är aktiverat.' },
            { title: 'Använd rattkrycka', audio: 't4.mp3',
              text: 'Använd rattkrycka.' },
            { title: 'Parkera ljust eller i garage', audio: 't5.mp3',
              text: 'Parkera fordonet om möjligt i garage eller på en väl upplyst plats, gärna med god insyn då detta minskar risken för inbrott eller stöld.' },
            { title: 'Stöldmärk fordonet', audio: 't6.mp3',
              text: 'Stöldmärk fordonet och fordonsutrustningen.' },
            { title: 'Installera en spårsändare', audio: 't7.mp3',
              text: 'Installera en spårsändare.' },
            { title: 'Signalskydda keyless-nyckeln', audio: 't8.mp3',
              text: 'Förvara keylessnyckel i ett signalskyddande fodral eller plåtlåda som stör ut signaler utifrån för att undvika så kallade reläattacker.' },
            { title: 'Kontrollera att bilen är låst', audio: 't9.mp3',
              text: 'Kontrollera alltid att fordonet faktiskt är låst när du parkerat.' }
          ] }
        ]
      },
      {
        type: 'dragdrop',
        heading: 'Skydda fordonet mot stöld',
        instruction: 'Dra varje åtgärd till rätt kategori enligt utbildningens råd.',
        items: [
          { id: 'st1', label: 'Lås alltid fordonet', correct: 'skydd' },
          { id: 'st2', label: 'Förvara keyless-nyckeln i ett signalskyddande fodral', correct: 'skydd' },
          { id: 'st3', label: 'Använd rattkrycka', correct: 'skydd' },
          { id: 'st4', label: 'Installera en spårsändare', correct: 'skydd' },
          { id: 'st5', label: 'Lämna stöldbegärlig utrustning synlig i fordonet', correct: 'risk' },
          { id: 'st6', label: 'Lämna fordonet olåst en kort stund', correct: 'risk' }
        ],
        zones: [
          { id: 'skydd', label: 'Förebygger stöld' },
          { id: 'risk', label: 'Ger inget skydd' }
        ],
        successFb: ' Lås alltid, lämna inget stöldbegärligt framme, aktivera stöldskyddet, använd rattkrycka, parkera ljust, DNA-märk och installera spårsändare – och förvara keyless-nyckeln signalskyddat. Tillfället gör tjuven.'
      },
      {
        type: 'truefalse',
        heading: 'Sant eller falskt?',
        statement: 'Att förvara keyless-nyckeln i ett signalskyddande fodral eller plåtlåda skyddar mot så kallade reläattacker.',
        correct: true,
        fb: 'Rätt. Ett signalskyddande fodral eller en plåtlåda stör ut signalen utifrån och försvårar reläattacker, där tjuvar fångar upp och förstärker nyckelns signal.'
      },
      {
        type: 'quiz',
        heading: 'Vanligaste stöldskadan',
        question: 'Vilken är den vanligaste typen av stöldskada enligt utbildningen?',
        options: [
          { text: 'Att något stjäls ur eller från ett fordon, till exempel ratt, airbag, navigationssystem eller strålkastare', correct: true, fb: 'Rätt. Den vanligaste stöldskadan är att något stjäls ur eller från fordonet – attraktiva delar är bland annat ratt, airbag, navigationssystem och strålkastare.' },
          { text: 'Att hela fordonet körs i diket', correct: false, fb: 'Nej. Det handlar om stöld – den vanligaste stöldskadan är att något stjäls ur eller från fordonet.' },
          { text: 'Att lacken repas på parkeringen', correct: false, fb: 'Nej. Det är en skadegörelse, inte den vanligaste stöldskadan, som är att något stjäls ur eller från fordonet.' },
          { text: 'Att vindrutan spricker av kyla', correct: false, fb: 'Nej, det är en glasskada. Den vanligaste stöldskadan är att något stjäls ur eller från fordonet.' }
        ]
      },
      {
        type: 'match',
        heading: 'Para ihop',
        instruction: 'Para ihop varje risk med den åtgärd som skyddar bäst mot den.',
        pairs: [
          { left: 'Reläattack mot keyless-nyckeln', right: 'Förvara nyckeln i ett signalskyddande fodral eller plåtlåda' },
          { left: 'Inbrott på mörk, undanskymd parkering', right: 'Parkera i garage eller på en väl upplyst plats med god insyn' },
          { left: 'Stöld av fordonsdelar och utrustning', right: 'Stöldmärk fordonet och installera en spårsändare' },
          { left: 'Tjuven utnyttjar ett olåst fordon', right: 'Lås alltid och kontrollera att fordonet faktiskt är låst' }
        ],
        successFb: 'Tillfället gör tjuven. Signalskydda nyckeln, parkera ljust, stöldmärk och spåra dina delar – och kontrollera alltid att bilen verkligen är låst.'
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────
  // 8. AVSNITT 7 – VINTERVÄGLAG
  // ─────────────────────────────────────────────────────────────
  {
    id: 'vinter',
    title: 'Vinterväglag',
    color: '#1A6BAD',
    steps: [
      {
        type: 'video',
        heading: 'Vinterväglag',
        layout: 'overlay',
        videoSrc: 'assets/vinter/video.mp4',
        audioBase: 'assets/vinter/',
        audioSequence: [
          { kind: 'title', text: 'Vinterväglag', src: 'rubrik.mp3', gapAfter: 1.2 },
          { kind: 'body', src: 'brod.mp3', gapAfter: 1.0, lines: [
            'Vinterperioden i Sverige är lång och väderförutsättningarna kan snabbt variera och medföra ökade risker i trafiken. Vid försämrat väglag krävs ännu större uppmärksamhet av dig som förare att anpassa ditt körsätt och hålla extra avstånd till framförvarande fordon.',
            'Undvik om möjligt att köra ditt fordon vid risk för svåra väderförhållanden, särskilt om vädervarningar har gått ut.'
          ] },

          // ── Tips inför vintern (checklista, 7 punkter) ──
          { kind: 'title', text: 'Tips för att vara förberedd för vintern', src: 'rubrik-tips.mp3', gapAfter: 0.7 },
          { kind: 'checklist', items: [
            { title: 'Skifta till vinterdäck', audio: 't1.mp3',
              text: 'Var ute i god tid och skifta till vinterdäck.' },
            { title: 'Kontrollera däcken', audio: 't2.mp3',
              text: 'Kontrollera mönsterdjup och lufttryck på samtliga däck.' },
            { title: 'Byt slitna torkare', audio: 't3.mp3',
              text: 'Se till att vindrutetorkarna inte är utslitna.' },
            { title: 'Kolla batteriet', audio: 't4.mp3',
              text: 'Se till att fordonets batteri är i gott skick.' },
            { title: 'Frostskyddad spolarvätska', audio: 't5.mp3',
              text: 'Fyll på med frostskyddad spolarvätska och kontrollera torkarblad.' },
            { title: 'Smörj lås och lister', audio: 't6.mp3',
              text: 'Smörj fordonets lås och lister.' },
            { title: 'Vinterutrustning i bilen', audio: 't7.mp3',
              text: 'Utrusta gärna fordonet med: isskrapa, snöborste, spade, startkablar, ficklampa, varma handskar och kläder, reflexväst, portabel mobilladdare, filt, vatten, nödproviant, första hjälpen-kit, värmeljus och tändstickor.' }
          ] }
        ]
      },
      {
        type: 'dragdrop',
        heading: 'Förberedd för vintern',
        instruction: 'Dra varje åtgärd till rätt kategori enligt utbildningens vinterråd.',
        items: [
          { id: 'vi1', label: 'Skifta till vinterdäck i god tid', correct: 'ratt' },
          { id: 'vi2', label: 'Kontrollera mönsterdjup och lufttryck', correct: 'ratt' },
          { id: 'vi3', label: 'Fyll på frostskyddad spolarvätska', correct: 'ratt' },
          { id: 'vi4', label: 'Se till att batteriet är i gott skick', correct: 'ratt' },
          { id: 'vi5', label: 'Köra trots utfärdad vädervarning', correct: 'fel' },
          { id: 'vi6', label: 'Behålla utslitna vindrutetorkare', correct: 'fel' }
        ],
        zones: [
          { id: 'ratt', label: 'Rätt vinterberedskap' },
          { id: 'fel', label: 'Olämpligt' }
        ],
        successFb: ' Vinterberedskap handlar om att vara ute i god tid: vinterdäck, rätt mönsterdjup och lufttryck, fungerande torkare, gott batteri, frostskyddad spolarvätska och smorda lås. Undvik om möjligt att köra vid vädervarning.'
      },
      {
        type: 'truefalse',
        heading: 'Sant eller falskt?',
        statement: 'Vid risk för svåra väderförhållanden, särskilt om vädervarningar gått ut, bör du om möjligt undvika att köra.',
        correct: true,
        fb: 'Rätt. Vid försämrat väglag krävs större uppmärksamhet och extra avstånd – och vid risk för svåra väderförhållanden, särskilt med utfärdade vädervarningar, bör du om möjligt undvika att köra.'
      },
      {
        type: 'slider',
        heading: 'Gissa värdet',
        question: 'Dra reglaget till det minsta mönsterdjup som krävs på vinterdäck vid vinterväglag i Sverige.',
        min: 1, max: 8, step: 1, unit: ' mm',
        start: 1, answer: 3, tolerance: 0,
        fb: 'Vid vinterväglag krävs minst 3 mm mönsterdjup på vinterdäcken i Sverige. Bra mönsterdjup ger väghållning och bromsförmåga – kontrollera även lufttrycket.'
      },
      {
        type: 'quiz',
        heading: 'Anpassa körningen',
        question: 'Vad krävs av dig som förare när väglaget försämras på vintern?',
        options: [
          { text: 'Större uppmärksamhet, anpassat körsätt och extra avstånd till framförvarande fordon', correct: true, fb: 'Rätt. Vid försämrat väglag krävs ännu större uppmärksamhet, ett anpassat körsätt och extra avstånd till fordonet framför.' },
          { text: 'Att hålla samma avstånd som på sommaren', correct: false, fb: 'Nej. På vinterväglag behöver du hålla extra avstånd – stoppsträckan blir längre.' },
          { text: 'Att köra fortare för att snabbare ta dig från hala partier', correct: false, fb: 'Nej. Anpassa farten nedåt och håll större avstånd vid försämrat väglag.' },
          { text: 'Att lita på att vinterdäcken sköter allt', correct: false, fb: 'Nej. Vinterdäck hjälper, men du måste ändå anpassa körsätt, fart och avstånd.' }
        ]
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────
  // 9. AVSNITT 8 – SAMMANFATTNING
  // ─────────────────────────────────────────────────────────────
  {
    id: 'sammanfattning',
    title: 'Sammanfattning',
    color: '#582C83',
    steps: [
      {
        type: 'video',
        heading: 'Sammanfattning',
        layout: 'overlay',                 // ingen video/bild – snygg gradient-bakgrund
        audioBase: 'assets/summary/',
        audioSequence: [
          { kind: 'title', text: 'Sammanfattning', src: 'rubrik.mp3', gapAfter: 1.2 },
          { kind: 'body', src: 's1.mp3', gapAfter: 0.8, lines: [
            'Trafiksäkerhet är en ständigt pågående process som kräver kontinuerlig uppmärksamhet och förbättring.',
            'Tekniken utvecklas, nya trafikregler införs och kunskap hos allmänheten behöver löpande uppdateras.'
          ] },
          { kind: 'body', src: 's2.mp3', gapAfter: 0.8, lines: [
            'Som förare har vi inte bara ansvar för vår egen säkerhet utan också för säkerheten hos andra trafikanter.',
            'Genom att tillämpa de principer och tekniker som presenterats i denna utbildning är du med och bidrar till en säkrare trafikmiljö.'
          ] },
          { kind: 'body', src: 's3.mp3', gapAfter: 0.8, lines: [
            'Svenska riksdagen har beslutat att den så kallade Nollvisionen ska vara grunden för trafiksäkerhetsarbetet i Sverige.',
            'Detta innebär att på sikt ska ingen dödas eller skadas allvarligt inom vägtransportsystemet.'
          ] },
          { kind: 'body', src: 's4.mp3', gapAfter: 0.8, lines: [
            'Insatser för att förbättra trafiksäkerheten och vägnätet görs kontinuerligt i samarbete mellan myndigheter, organisationer och företag.',
            'Men i slutändan vilar ändå det enskilt största ansvaret på varje trafikant att individuellt bidra till förbättrad säkerhet.'
          ] },
          { kind: 'body', src: 's5.mp3', gapAfter: 0.3, lines: [
            'Låt oss därför tillsammans arbeta för en framtid där säkerheten på vägarna är av prioritet för samtliga inblandade.'
          ] }
        ]
      },
      {
        type: 'embed',
        heading: 'Film',
        embedSrc: 'https://player.vimeo.com/video/1033246250?h=8d9c267a17',
        embedTitle: 'vimeo-player'
      },
      {
        type: 'quiz',
        heading: 'Nollvisionen',
        question: 'Vad innebär Nollvisionen, som Sveriges riksdag beslutat ska vara grunden för trafiksäkerhetsarbetet?',
        options: [
          { text: 'Att på sikt ska ingen dödas eller skadas allvarligt inom vägtransportsystemet', correct: true, fb: 'Rätt. Nollvisionen innebär att på sikt ska ingen dödas eller skadas allvarligt i vägtransportsystemet.' },
          { text: 'Att alla fordon ska vara utsläppsfria', correct: false, fb: 'Nej. Nollvisionen handlar om att ingen ska dödas eller skadas allvarligt i trafiken – inte om utsläpp.' },
          { text: 'Att antalet olyckor ska halveras varje år', correct: false, fb: 'Nej. Visionen är att på sikt ska ingen dödas eller skadas allvarligt – inte en bestämd årlig minskning.' },
          { text: 'Att hastighetsgränserna ska tas bort', correct: false, fb: 'Nej, tvärtom. Nollvisionen syftar till att ingen ska dödas eller skadas allvarligt i trafiken.' }
        ]
      },
      {
        type: 'truefalse',
        heading: 'Sant eller falskt?',
        statement: 'Det enskilt största ansvaret för trafiksäkerheten vilar på myndigheterna, inte på den enskilda föraren.',
        correct: false,
        fb: 'Fel. Insatser görs i samarbete mellan myndigheter, organisationer och företag – men i slutändan vilar det enskilt största ansvaret på varje trafikant att individuellt bidra till förbättrad säkerhet.'
      },
      {
        type: 'match',
        heading: 'Para ihop',
        instruction: 'Koppla ihop varje avsnitt i utbildningen med ett av dess viktigaste råd.',
        pairs: [
          { left: 'Grundläggande trafiksäkerhet', right: 'Håll säkerhetsavstånd och anpassa farten' },
          { left: 'Eco-driving', right: 'Kör mjukt och förutseende – men säkerheten går först' },
          { left: 'Viltolyckor', right: 'Bromsa kontrollerat och räkna med flockdjur' },
          { left: 'Stöldskador', right: 'Lås alltid och lämna inget stöldbegärligt framme' }
        ],
        successFb: 'Varje avsnitt har sitt kärnbudskap – tillsammans gör de dig till en säkrare förare.'
      },
      {
        type: 'quiz',
        heading: 'Vem bär ansvaret?',
        question: 'Var vilar i slutändan det enskilt största ansvaret för trafiksäkerheten?',
        options: [
          { text: 'På varje enskild trafikant som individuellt bidrar till förbättrad säkerhet', correct: true, fb: 'Rätt. Insatser görs i samarbete mellan myndigheter, organisationer och företag – men i slutändan vilar det största ansvaret på varje enskild trafikant.' },
          { text: 'Enbart på myndigheterna och Trafikverket', correct: false, fb: 'Nej. Myndigheter bidrar, men det enskilt största ansvaret vilar på varje trafikant.' },
          { text: 'På fordonstillverkarna och deras säkerhetssystem', correct: false, fb: 'Nej. Tekniken hjälper, men ansvaret ligger ytterst på varje förare.' },
          { text: 'På försäkringsbolagen', correct: false, fb: 'Nej. Försäkringen träder in vid skada, men ansvaret för säkerheten vilar på varje trafikant.' }
        ]
      }
    ]
  }
];
