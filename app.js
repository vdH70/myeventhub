
(function(){
  const C = (function(c){function u(p){return p.r.map(function(r){var t=p.t[r[0]],o={};for(var i=0;i<t.length;i++)o[t[i]]=r[i+1];return o;});}c.events=u(c.events);c.venues=u(c.venues);return c;})(window.__EZC);
/* v550 Thomas 31.10.2026: Ausland vorerst ausgeblendet (Rechtslage im Ausland unklar). Daten bleiben; Einblenden: EZ_AUSLAND_AUS = false (und Datei weekly/tools/AUSLAND_AUS löschen). */
const EZ_AUSLAND_AUS = true; if (EZ_AUSLAND_AUS) { const fx = new Set(C.venues.filter(v => v.country).map(v => v.id)); C.venues = C.venues.filter(v => !fx.has(v.id)); C.events = C.events.filter(e => !fx.has(e.venueId)); }
  const V = Object.fromEntries(C.venues.map(v => [v.id, v]));
  const GENRES = ["Jazz","Rock/Pop","Indie/Alternative","Punk/Metal","Hip-Hop/Rap","Elektronisch","Techno","Blues","Klassik","Singer-Songwriter","Weltmusik/Folk","Party","Schlager","Sonstiges"]; /* GENRE-SPLIT Thomas 08.11.2026: Sammeltopf „Schlager/Party“ geteilt */
  const TAGG = {"Wave":"wave","Gothic":"gothic","EBM":"ebm"};
  const WD = ["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"];
  const MO = ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];

  const iso = d => d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  const parse = s => { const [y,m,d] = s.split("-").map(Number); return new Date(y, m-1, d); };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate()+n); return x; };
  const TODAY = new Date(); TODAY.setHours(0,0,0,0);
  const todayIso = iso(TODAY);
  const de = s => { const d = parse(s); return d.getDate()+"."+(d.getMonth()+1)+"."+d.getFullYear(); };
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  const RANGES = {
    alle: {label:"Alle Tage", b: () => null}, /* Thomas 01.11.2026 21:41: „Alle Tage“ statt „Alle“ (nur Wann?) */
    heute: {label:"Heute", b: () => [TODAY, TODAY]},
    morgen: {label:"Morgen", b: () => [addDays(TODAY,1), addDays(TODAY,1)]}, /* v270 Thomas: Button Morgen nach Heute */
    uebermorgen: {label:"Übermorgen", b: () => [addDays(TODAY,2), addDays(TODAY,2)]}, /* v301 Thomas: Übermorgen direkt nach Morgen */
    w7: {label:"7 Tage", b: () => [TODAY, addDays(TODAY, 6)]}, /* v284 Thomas: 7 Tage direkt hinter Morgen */
    wochenende: {label:"Wochenende", b: () => {
      const sun = addDays(TODAY, (7 - TODAY.getDay()) % 7);
      const fri = addDays(sun, -2);
      return [fri < TODAY ? TODAY : fri, sun];
    }},
    w30: {label:"30 Tage", b: () => [TODAY, addDays(TODAY, 29)]},
    w60: {label:"60 Tage", b: () => [TODAY, addDays(TODAY, 59)]},
    w90: {label:"90 Tage", b: () => [TODAY, addDays(TODAY, 89)]},
    w120: {label:"120 Tage", b: () => [TODAY, addDays(TODAY, 119)]},
    w180: {label:"180 Tage", b: () => [TODAY, addDays(TODAY, 179)]}, // v245 Thomas
  };

  const store = {
    get(k, def){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch(e){ return def; } },
    set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  };
  let favs = new Set(store.get("mb-favs", []));
  const CITIES = [...new Set(C.venues.map(v => v.city))].sort((a,b)=>a.localeCompare(b,"de"));
  // Ausland: eigener Reiter, darunter die ausländischen Städte (weitere kommen hier dazu)
  const AUSLAND = new Set(["Charlotte", "New York", "London", "Paris", "Wien", "Prag", "Warschau", "Madrid", "Barcelona", "Rom", "Mailand", "Budapest", "Bukarest", "Sofia", "Neapel", "Turin", "Palermo", "Genua", "Valencia", "Sevilla", "Saragossa", "Málaga", "Lissabon", "Marseille", "Lyon", "Amsterdam", "Rotterdam", "Brüssel", "Antwerpen", "Dublin", "Birmingham", "Leeds", "Glasgow", "Sheffield", "Manchester", "Edinburgh", "Liverpool", "Stockholm", "Göteborg", "Kopenhagen", "Oslo", "Helsinki", "Riga", "Vilnius", "Krakau", "Breslau", "Posen", "Zagreb", "Belgrad", "Athen", "Austin", "Dallas", "Fort Worth", "Jacksonville", "San Antonio", "San Diego", "Belmont", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia", "Mallorca", "Ibiza", "Istanbul", "Izmir", "Eskişehir", "Çeşme", "Antalya", "Ankara", "Atlanta", "Baltimore", "Louisville", "Memphis", "Nashville", "Washington", "Indianapolis", "Columbus", "Detroit", "Milwaukee", "Boston", "San Jose", "San Francisco", "Seattle", "Portland", "Las Vegas", "Sacramento", "Fresno", "Denver", "Mesa", "Tucson", "Albuquerque", "El Paso", "Oklahoma City", "Kansas City", "Bratislava", "Ljubljana", "Skopje", "Nikosia", "Tirana", "Bern", "Luxemburg", "Reykjavík", "Monaco", "Tallinn", "Vaduz", "Valletta", "San Marino"]);
  const COUNTRY = {"Charlotte": "USA", "New York": "USA", "London": "Großbritannien", "Paris": "Frankreich", "Wien": "Österreich", "Prag": "Tschechien", "Warschau": "Polen", "Madrid": "Spanien", "Barcelona": "Spanien", "Rom": "Italien", "Mailand": "Italien", "Budapest": "Ungarn", "Bukarest": "Rumänien", "Sofia": "Bulgarien", "Neapel": "Italien", "Turin": "Italien", "Palermo": "Italien", "Genua": "Italien", "Valencia": "Spanien", "Sevilla": "Spanien", "Saragossa": "Spanien", "Málaga": "Spanien", "Lissabon": "Portugal", "Marseille": "Frankreich", "Lyon": "Frankreich", "Amsterdam": "Niederlande", "Rotterdam": "Niederlande", "Brüssel": "Belgien", "Antwerpen": "Belgien", "Dublin": "Irland", "Birmingham": "Großbritannien", "Leeds": "Großbritannien", "Glasgow": "Großbritannien", "Sheffield": "Großbritannien", "Manchester": "Großbritannien", "Edinburgh": "Großbritannien", "Liverpool": "Großbritannien", "Stockholm": "Schweden", "Göteborg": "Schweden", "Kopenhagen": "Dänemark", "Oslo": "Norwegen", "Helsinki": "Finnland", "Riga": "Lettland", "Vilnius": "Litauen", "Krakau": "Polen", "Breslau": "Polen", "Posen": "Polen", "Zagreb": "Kroatien", "Belgrad": "Serbien", "Athen": "Griechenland", "Austin": "USA", "Dallas": "USA", "Fort Worth": "USA", "Jacksonville": "USA", "San Antonio": "USA", "San Diego": "USA", "Belmont": "USA", "Los Angeles": "USA", "Chicago": "USA", "Houston": "USA", "Phoenix": "USA", "Philadelphia": "USA", "Mallorca": "Spanien", "Ibiza": "Spanien", "Istanbul": "Türkei", "Izmir": "Türkei", "Eskişehir": "Türkei", "Çeşme": "Türkei", "Antalya": "Türkei", "Ankara": "Türkei", "Atlanta": "USA", "Baltimore": "USA", "Louisville": "USA", "Memphis": "USA", "Nashville": "USA", "Washington": "USA", "Indianapolis": "USA", "Columbus": "USA", "Detroit": "USA", "Milwaukee": "USA", "Boston": "USA", "San Jose": "USA", "San Francisco": "USA", "Seattle": "USA", "Portland": "USA", "Las Vegas": "USA", "Sacramento": "USA", "Fresno": "USA", "Denver": "USA", "Mesa": "USA", "Tucson": "USA", "Albuquerque": "USA", "El Paso": "USA", "Oklahoma City": "USA", "Kansas City": "USA", "Bratislava": "Slowakei", "Ljubljana": "Slowenien", "Skopje": "Nordmazedonien", "Nikosia": "Zypern", "Tirana": "Albanien", "Bern": "Schweiz", "Luxemburg": "Luxemburg", "Reykjavík": "Island", "Monaco": "Monaco", "Tallinn": "Estland", "Vaduz": "Liechtenstein", "Valletta": "Malta", "San Marino": "San Marino"};
  const AUS = "__ausland";
  // Orte, die nur über den PLZ-Filter zu finden sind (Wunsch von Thomas): keine eigene Stadt-Schaltfläche
  const PLZ_ONLY = new Set(["Haltern am See", "Hodenhagen", "Sierksdorf", "Jade", "Husum", "Itzehoe", "Stuhr", "Asendorf", "Ihlow", "Schleswig", "Schneverdingen", "Schortens", "Soltau"]);
  const NEW_CITIES = new Set(["Paderborn","Kassel","Lübeck","Wismar","Stade","Emden","Lüneburg","Celle","Wolfsburg","Bielefeld","Hildesheim"]);
  const STATE = {"Kastellaun": "Rheinland-Pfalz", "Wittenburg": "Mecklenburg-Vorpommern", "Eldena": "Mecklenburg-Vorpommern", "Neustadt-Glewe": "Mecklenburg-Vorpommern", "Bremervörde": "Niedersachsen", "Kabelsketal": "Sachsen-Anhalt", "Aachen": "Nordrhein-Westfalen", "Aalen": "Baden-Württemberg", "Achim": "Niedersachsen", "Ahlen": "Nordrhein-Westfalen", "Ahrensburg": "Schleswig-Holstein", "Altena": "Nordrhein-Westfalen", "Altenberg": "Sachsen", "Altenburg": "Thüringen", "Annaberg-Buchholz": "Sachsen", "Annweiler": "Rheinland-Pfalz", "Arnsberg": "Nordrhein-Westfalen", "Aschaffenburg": "Bayern", "Asendorf": "Niedersachsen", "Augsburg": "Bayern", "Augustusburg": "Sachsen", "Aurich": "Niedersachsen", "Bad Fallingbostel": "Niedersachsen", "Bad Friedrichshall": "Baden-Württemberg", "Bad Homburg v.d.Höhe": "Hessen", "Bad Homburg vor der Höhe": "Hessen", "Bad Salzuflen": "Nordrhein-Westfalen", "Bad Urach": "Baden-Württemberg", "Baden-Baden": "Baden-Württemberg", "Bamberg": "Bayern", "Barsinghausen": "Niedersachsen", "Bayreuth": "Bayern", "Bedburg-Hau": "Nordrhein-Westfalen", "Berchtesgaden": "Bayern", "Bergheim": "Nordrhein-Westfalen", "Bergisch Gladbach": "Nordrhein-Westfalen", "Berlin": "Berlin", "Bestwig": "Nordrhein-Westfalen", "Bevern": "Niedersachsen", "Bielefeld": "Nordrhein-Westfalen", "Bocholt": "Nordrhein-Westfalen", "Bochum": "Nordrhein-Westfalen", "Bonn": "Nordrhein-Westfalen", "Borken (Hessen)": "Hessen", "Bottrop": "Nordrhein-Westfalen", "Bramsche": "Niedersachsen", "Brandenburg an der Havel": "Brandenburg", "Braubach": "Rheinland-Pfalz", "Braunfels": "Hessen", "Braunschweig": "Niedersachsen", "Bremen": "Bremen", "Bremerhaven": "Bremen", "Bruchsal": "Baden-Württemberg", "Brühl": "Nordrhein-Westfalen", "Buchholz in der Nordheide": "Niedersachsen", "Burgdorf": "Niedersachsen", "Burghausen": "Bayern", "Buxtehude": "Niedersachsen", "Böblingen": "Baden-Württemberg", "Bückeburg": "Niedersachsen", "Büren": "Nordrhein-Westfalen", "Calden": "Hessen", "Castrop-Rauxel": "Nordrhein-Westfalen", "Celle": "Niedersachsen", "Chemnitz": "Sachsen", "Clausthal-Zellerfeld": "Niedersachsen", "Cloppenburg": "Niedersachsen", "Coburg": "Bayern", "Cochem": "Rheinland-Pfalz", "Colditz": "Sachsen", "Cottbus": "Brandenburg", "Cuxhaven": "Niedersachsen", "Darmstadt": "Hessen", "Delmenhorst": "Niedersachsen", "Dessau-Roßlau": "Sachsen-Anhalt", "Detmold": "Nordrhein-Westfalen", "Dinslaken": "Nordrhein-Westfalen", "Doberlug-Kirchhain": "Brandenburg", "Dormagen": "Nordrhein-Westfalen", "Dornburg-Camburg": "Thüringen", "Dorsten": "Nordrhein-Westfalen", "Dortmund": "Nordrhein-Westfalen", "Dresden": "Sachsen", "Duisburg": "Nordrhein-Westfalen", "Düren": "Nordrhein-Westfalen", "Düsseldorf": "Nordrhein-Westfalen", "Edenkoben": "Rheinland-Pfalz", "Ehrenfriedersdorf": "Sachsen", "Eichenzell": "Hessen", "Einbeck": "Niedersachsen", "Eisenach": "Thüringen", "Elbingerode": "Sachsen-Anhalt", "Elmshorn": "Schleswig-Holstein", "Emden": "Niedersachsen", "Emmerthal": "Niedersachsen", "Erbach": "Hessen", "Erftstadt": "Nordrhein-Westfalen", "Erfurt": "Thüringen", "Erlangen": "Bayern", "Eschweiler": "Nordrhein-Westfalen", "Essen": "Nordrhein-Westfalen", "Esslingen am Neckar": "Baden-Württemberg", "Ettal": "Bayern", "Euskirchen": "Nordrhein-Westfalen", "Eutin": "Schleswig-Holstein", "Fell": "Rheinland-Pfalz", "Fichtelberg": "Bayern", "Fischbach": "Rheinland-Pfalz", "Flensburg": "Schleswig-Holstein", "Frankfurt": "Hessen", "Frankfurt (Oder)": "Brandenburg", "Frankfurt am Main": "Hessen", "Frechen": "Nordrhein-Westfalen", "Freiberg": "Sachsen", "Freiburg": "Baden-Württemberg", "Freiburg im Breisgau": "Baden-Württemberg", "Freising": "Bayern", "Friedrichshafen": "Baden-Württemberg", "Fulda": "Hessen", "Fürth": "Bayern", "Garbsen": "Niedersachsen", "Geesthacht": "Schleswig-Holstein", "Gelnhausen": "Hessen", "Gelsenkirchen": "Nordrhein-Westfalen", "Georgsmarienhütte": "Niedersachsen", "Gera": "Thüringen", "Gießen": "Hessen", "Gifhorn": "Niedersachsen", "Gladbeck": "Nordrhein-Westfalen", "Glücksburg": "Schleswig-Holstein", "Goslar": "Niedersachsen", "Gotha": "Thüringen", "Greifswald": "Mecklenburg-Vorpommern", "Grevenbroich": "Nordrhein-Westfalen", "Gummersbach": "Nordrhein-Westfalen", "Göppingen": "Baden-Württemberg", "Görlitz": "Sachsen", "Göttingen": "Niedersachsen", "Gütersloh": "Nordrhein-Westfalen", "Hagen": "Nordrhein-Westfalen", "Halle": "Sachsen-Anhalt", "Halle (Saale)": "Sachsen-Anhalt", "Haltern am See": "Nordrhein-Westfalen", "Hamburg": "Hamburg", "Hameln": "Niedersachsen", "Hamm": "Nordrhein-Westfalen", "Hanau": "Hessen", "Hannover": "Niedersachsen", "Hanstedt": "Niedersachsen", "Harzgerode": "Sachsen-Anhalt", "Hattingen": "Nordrhein-Westfalen", "Hauzenberg": "Bayern", "Havixbeck": "Nordrhein-Westfalen", "Hechingen": "Baden-Württemberg", "Heidelberg": "Baden-Württemberg", "Heidenheim an der Brenz": "Baden-Württemberg", "Heilbronn": "Baden-Württemberg", "Helmstedt": "Niedersachsen", "Herford": "Nordrhein-Westfalen", "Herne": "Nordrhein-Westfalen", "Herrenchiemsee": "Bayern", "Herten": "Nordrhein-Westfalen", "Hilden": "Nordrhein-Westfalen", "Hildesheim": "Niedersachsen", "Hodenhagen": "Niedersachsen", "Hohenzieritz": "Mecklenburg-Vorpommern", "Husum": "Schleswig-Holstein", "Höxter": "Nordrhein-Westfalen", "Hürth": "Nordrhein-Westfalen", "Ihlow": "Niedersachsen", "Ingolstadt": "Bayern", "Iserlohn": "Nordrhein-Westfalen", "Isernhagen": "Niedersachsen", "Itzehoe": "Schleswig-Holstein", "Jade": "Niedersachsen", "Jena": "Thüringen", "Jever": "Niedersachsen", "Jüchen": "Nordrhein-Westfalen", "Kaiserslautern": "Rheinland-Pfalz", "Karlsruhe": "Baden-Württemberg", "Kassel": "Hessen", "Kempten (Allgäu)": "Bayern", "Kerpen": "Nordrhein-Westfalen", "Ketzin/Havel": "Brandenburg", "Kiel": "Schleswig-Holstein", "Klipphausen": "Sachsen", "Klütz": "Mecklenburg-Vorpommern", "Koblenz": "Rheinland-Pfalz", "Konstanz": "Baden-Württemberg", "Krayenberggemeinde": "Thüringen", "Krefeld": "Nordrhein-Westfalen", "Kriebstein": "Sachsen", "Kulmbach": "Bayern", "Kyffhäuserland": "Thüringen", "Köln": "Nordrhein-Westfalen", "Königs Wusterhausen": "Brandenburg", "Königstein": "Sachsen", "Königswinter": "Nordrhein-Westfalen", "Laatzen": "Niedersachsen", "Landshut": "Bayern", "Langelsheim": "Niedersachsen", "Langenfeld (Rheinland)": "Nordrhein-Westfalen", "Langenhagen": "Niedersachsen", "Leer": "Niedersachsen", "Lehrte": "Niedersachsen", "Leipzig": "Sachsen", "Leisnig": "Sachsen", "Leverkusen": "Nordrhein-Westfalen", "Lingen (Ems)": "Niedersachsen", "Lippstadt": "Nordrhein-Westfalen", "Lohne (Oldenburg)": "Niedersachsen", "Ludwigsburg": "Baden-Württemberg", "Ludwigshafen": "Rheinland-Pfalz", "Ludwigshafen am Rhein": "Rheinland-Pfalz", "Ludwigslust": "Mecklenburg-Vorpommern", "Lörrach": "Baden-Württemberg", "Lübeck": "Schleswig-Holstein", "Lüdenscheid": "Nordrhein-Westfalen", "Lüdinghausen": "Nordrhein-Westfalen", "Lüneburg": "Niedersachsen", "Lünen": "Nordrhein-Westfalen", "Magdeburg": "Sachsen-Anhalt", "Mainz": "Rheinland-Pfalz", "Mannheim": "Baden-Württemberg", "Marburg": "Hessen", "Marienberg": "Sachsen", "Marl": "Nordrhein-Westfalen", "Mayen": "Rheinland-Pfalz", "Meerbusch": "Nordrhein-Westfalen", "Meersburg": "Baden-Württemberg", "Meiningen": "Thüringen", "Meißen": "Sachsen", "Melle": "Niedersachsen", "Menden (Sauerland)": "Nordrhein-Westfalen", "Meppen": "Niedersachsen", "Mettlach": "Saarland", "Minden": "Nordrhein-Westfalen", "Mirow": "Mecklenburg-Vorpommern", "Moers": "Nordrhein-Westfalen", "Moritzburg": "Sachsen", "Mönchengladbach": "Nordrhein-Westfalen", "Müglitztal": "Sachsen", "Mülheim": "Nordrhein-Westfalen", "Mülheim an der Ruhr": "Nordrhein-Westfalen", "München": "Bayern", "Münster": "Nordrhein-Westfalen", "Neu-Ulm": "Bayern", "Neubrandenburg": "Mecklenburg-Vorpommern", "Neubulach": "Baden-Württemberg", "Neuenbürg": "Baden-Württemberg", "Neumünster": "Schleswig-Holstein", "Neuss": "Nordrhein-Westfalen", "Neustadt am Rübenberge": "Niedersachsen", "Neustadt an der Weinstraße": "Rheinland-Pfalz", "Neustrelitz": "Mecklenburg-Vorpommern", "Neuwied": "Rheinland-Pfalz", "Nienburg/Weser": "Niedersachsen", "Norden": "Niedersachsen", "Norderstedt": "Schleswig-Holstein", "Nordhorn": "Niedersachsen", "Northeim": "Niedersachsen", "Nürnberg": "Bayern", "Oberhausen": "Nordrhein-Westfalen", "Oberschleißheim": "Bayern", "Oberwolfach": "Baden-Württemberg", "Offenbach": "Hessen", "Offenbach am Main": "Hessen", "Offenburg": "Baden-Württemberg", "Oldenburg": "Niedersachsen", "Oldenburg (Oldb)": "Niedersachsen", "Oranienbaum-Wörlitz": "Sachsen-Anhalt", "Oranienburg": "Brandenburg", "Osnabrück": "Niedersachsen", "Osterholz-Scharmbeck": "Niedersachsen", "Paderborn": "Nordrhein-Westfalen", "Papenburg": "Niedersachsen", "Passau": "Bayern", "Peine": "Niedersachsen", "Peißenberg": "Bayern", "Pforzheim": "Baden-Württemberg", "Plauen": "Sachsen", "Porta Westfalica": "Nordrhein-Westfalen", "Potsdam": "Brandenburg", "Pulheim": "Nordrhein-Westfalen", "Querfurt": "Sachsen-Anhalt", "Rammenau": "Sachsen", "Rastatt": "Baden-Württemberg", "Ratingen": "Nordrhein-Westfalen", "Ravensburg": "Baden-Württemberg", "Recklinghausen": "Nordrhein-Westfalen", "Regensburg": "Bayern", "Reinbek": "Schleswig-Holstein", "Remscheid": "Nordrhein-Westfalen", "Rethem": "Niedersachsen", "Reutlingen": "Baden-Württemberg", "Rheine": "Nordrhein-Westfalen", "Rheinsberg": "Brandenburg", "Rinteln": "Niedersachsen", "Rochlitz": "Sachsen", "Ronneburg": "Hessen", "Rosenheim": "Bayern", "Rostock": "Mecklenburg-Vorpommern", "Rudolstadt": "Thüringen", "Rüsselsheim am Main": "Hessen", "Saalfeld": "Thüringen", "Saarbrücken": "Saarland", "Salem": "Baden-Württemberg", "Salzgitter": "Niedersachsen", "Sangerhausen": "Sachsen-Anhalt", "Sankt Andreasberg": "Niedersachsen", "Sankt Augustin": "Nordrhein-Westfalen", "Schleswig": "Schleswig-Holstein", "Schmalkalden": "Thüringen", "Schneverdingen": "Niedersachsen", "Schortens": "Niedersachsen", "Schwangau": "Bayern", "Schwarzenberg": "Sachsen", "Schweinfurt": "Bayern", "Schwerin": "Mecklenburg-Vorpommern", "Schwetzingen": "Baden-Württemberg", "Schwielowsee": "Brandenburg", "Schwäbisch Gmünd": "Baden-Württemberg", "Seelze": "Niedersachsen", "Seitenroda": "Thüringen", "Siegen": "Nordrhein-Westfalen", "Sierksdorf": "Schleswig-Holstein", "Sindelfingen": "Baden-Württemberg", "Solingen": "Nordrhein-Westfalen", "Solms": "Hessen", "Soltau": "Niedersachsen", "Sondershausen": "Thüringen", "Speyer": "Rheinland-Pfalz", "Springe": "Niedersachsen", "St. Ingbert": "Saarland", "St. Johann": "Rheinland-Pfalz", "Stade": "Niedersachsen", "Steinau an der Straße": "Hessen", "Steinebach an der Sieg": "Rheinland-Pfalz", "Stolberg (Rhld.)": "Nordrhein-Westfalen", "Stralsund": "Mecklenburg-Vorpommern", "Stuhr": "Niedersachsen", "Stuttgart": "Baden-Württemberg", "Syke": "Niedersachsen", "Sögel": "Niedersachsen", "Torgau": "Sachsen", "Trechtingshausen": "Rheinland-Pfalz", "Trier": "Rheinland-Pfalz", "Troisdorf": "Nordrhein-Westfalen", "Tübingen": "Baden-Württemberg", "Uelzen": "Niedersachsen", "Ulm": "Baden-Württemberg", "Unna": "Nordrhein-Westfalen", "Vechta": "Niedersachsen", "Velbert": "Nordrhein-Westfalen", "Verden": "Niedersachsen", "Viersen": "Nordrhein-Westfalen", "Villingen-Schwenningen": "Baden-Württemberg", "Waiblingen": "Baden-Württemberg", "Walsrode": "Niedersachsen", "Weikersheim": "Baden-Württemberg", "Weilburg": "Hessen", "Weimar": "Thüringen", "Wernigerode": "Sachsen-Anhalt", "Wesel": "Nordrhein-Westfalen", "Wetzlar": "Hessen", "Weyhe": "Niedersachsen", "Wierschem": "Rheinland-Pfalz", "Wiesbaden": "Hessen", "Wiesmoor": "Niedersachsen", "Wildemann": "Niedersachsen", "Wilhelmshaven": "Niedersachsen", "Willich": "Nordrhein-Westfalen", "Winsen (Luhe)": "Niedersachsen", "Wismar": "Mecklenburg-Vorpommern", "Witten": "Nordrhein-Westfalen", "Wolfenbüttel": "Niedersachsen", "Wolfsburg": "Niedersachsen", "Worms": "Rheinland-Pfalz", "Wunstorf": "Niedersachsen", "Wuppertal": "Nordrhein-Westfalen", "Würzburg": "Bayern", "Zwickau": "Sachsen"};
  const HOME = CITIES.filter(c => !AUSLAND.has(c) && !PLZ_ONLY.has(c)), ABROAD = CITIES.filter(c => AUSLAND.has(c));
  /* v317/v318 Thomas: „In meiner Nähe“ = alle Orte im Umkreis von 100 km. Stadtmitten ungefähr (eigene Angaben), Standort nur im Browser. */
  const GEO = {"Gau-Algesheim":[49.96,8.01],"Bad Schwalbach":[50.14,8.07],"Groß-Umstadt":[49.87,8.93],"Biebertal":[50.63,8.57],"Blieskastel":[49.24,7.25],"Aue-Bad Schlema":[50.59,12.7],"Riesa":[51.31,13.29],"Leuna":[51.32,12.02],"Haßloch":[49.36,8.26],"Schenkendöbern":[51.96,14.63],"Lumpzig":[50.92,12.31],"Weiden in der Oberpfalz":[49.68,12.16],"Wirges":[50.47,7.79],"Höhn":[50.62,7.99],"Schmallenberg":[51.15,8.28],"Olsberg":[51.36,8.49],"Hilchenbach":[50.99,8.11],"Betzdorf":[50.79,7.87],"Bad Laasphe":[50.93,8.42],"Kierspe":[51.14,7.59],"Warstein":[51.44,8.35],"Bad Lippspringe":[51.78,8.82],"Ettlingen":[48.94,8.41],"Bühl":[48.70,8.13],"Friedberg (Hessen)":[50.34,8.76],"Erbach":[49.66,9.00],"Weilburg":[50.49,8.26],"Neuenstadt am Kocher":[49.24,9.33],"Güglingen":[49.07,9.00],"Bad Salzuflen":[52.09,8.75],"Dillingen/Saar":[49.36,6.73],"Bad Brückenau":[50.31, 9.79],"Bad Kissingen":[50.2, 10.08],"Burladingen":[48.29, 9.11],"Ebern":[50.09, 10.8],"Espelkamp":[52.38, 8.62],"Haßfurt":[50.03, 10.51],"Lichtenfels":[50.15, 11.06],"Lüdinghausen":[51.77, 7.44],"Maßbach":[50.18, 10.28],"Nesselwang":[47.62, 10.5],"Nettetal":[51.31, 6.28],"Reken":[51.83, 7.04],"Waigolshausen":[49.96, 10.12],"Ilshofen":[49.17,9.92],"Gerabronn":[49.25,9.92],"Wangen im Allgäu":[47.69,9.83],"Wernau":[48.69,9.42],"Wernau (Neckar)":[48.69,9.42],"Gerlingen":[48.8,9.06],"Plochingen":[48.71,9.42],"Korntal-Münchingen":[48.83,9.12],"Sonthofen":[47.52,10.28],"Ehingen (Donau)":[48.28,9.72],"Bad Saulgau":[48.02,9.5],"Eppelheim":[49.4,8.63],"Metzingen":[48.54,9.28],"Filderstadt":[48.66,9.22],"Aichwald":[48.75,9.38],"Schwaikheim":[48.88,9.35],"Isny im Allgäu":[47.69,10.04],"Achberg":[47.64,9.7],"Hinte":[53.42,7.19],"Spelle":[52.37,7.47],"Sande":[53.5,8.01],"Geldern":[51.52,6.33],"Leingarten":[49.15,9.12],"Königstein":[50.18,8.47],"Wolfratshausen":[47.91,11.42],"Odenthal":[51.03,7.11],"Bad Ems":[50.33,7.71],"Kempen":[51.36,6.42],"Ludwigshafen am Rhein":[49.48,8.44],"Kerpen":[50.87,6.7],"Nehren":[48.43,9.07],"Neckartenzlingen":[48.59,9.24],"St. Martin":[49.3,8.11],"Seeheim-Jugenheim":[49.77,8.65],"Dossenheim":[49.45,8.67],"Geisenheim":[49.98,7.97],"Kolbermoor":[47.85,12.07],"Mettlach":[49.49,6.6],"Mühlheim am Main":[50.12,8.83],"Eltville am Rhein":[50.03,8.12],"Halvesbostel":[53.36,9.63],"Rheinstetten":[48.97,8.31],"Lathen":[52.87,7.32],"Dörpen":[52.96,7.33],"Prenzlau":[53.32,13.86],"Ilsenburg":[51.86,10.68],"Schkeuditz":[51.4,12.22],"Lappersdorf":[49.05,12.09],"Falkensee":[52.56,13.09],"Jemgum":[53.27,7.39],"Dornum":[53.65,7.43],"Juist":[53.68,7.0],"Spiekeroog":[53.77,7.7],"Neuharlingersiel":[53.7,7.7],"Wangerland":[53.67,7.99],"Kurort Rathen":[50.96,14.08],"Ötigheim":[48.89,8.24],"Ralswiek":[54.47,13.45],"Brakel":[51.72,9.18],"Hallenberg":[51.11,8.62],"Lähden":[52.75,7.57],"Salzhemmendorf":[52.07,9.59],"Schneverdingen":[53.12,9.8],"Tecklenburg":[52.22,7.81],"Visbek":[52.833,8.311],"Kastellaun":[50.07,7.44],"Wittenburg":[53.51,11.07],"Eldena":[53.23,11.42],"Bremervörde":[53.48,9.14],"Kabelsketal":[51.44,12.07],"Lilienthal":[53.14,8.91],"Halstenbek":[53.63,9.86],"Timmendorfer Strand":[53.99,10.78],"Gülzow-Prüzen":[53.8,12.1],"Alt Tucheband":[52.522,14.528],"Bockhorn":[53.403,8.017],"Ellringen":[53.183,10.745],"Plau am See":[53.458,12.262],"Grimmen":[54.11,13.041],"Krakow am See":[53.652,12.272],"Friedland (Mecklenburg)":[53.664,13.544],"Dorf Mecklenburg":[53.84,11.468],"Strasburg (Uckermark)":[53.511,13.745],"Wustrow (Fischland)":[54.344,12.398],"Trappenkamp":[54.04,10.215],"Bad Lauchstädt":[51.386,11.87],"Blankenburg (Harz)":[51.79,10.955],"Freyburg (Unstrut)":[51.213,11.77],"Kalbe (Milde)":[52.656,11.385],"Lützen":[51.258,12.14],"Schönhausen (Elbe)":[52.58,12.04],"Buckow":[52.57,14.075],"Erkner":[52.42,13.755],"Großräschen":[51.587,14.011],"Ludwigsfelde":[52.3,13.267],"Michendorf":[52.313,13.027],"Peitz":[51.858,14.412],"Seelow":[52.533,14.381],"Spremberg":[51.57,14.38],"Stechlin":[53.133,13.035],"Storkow (Mark)":[52.256,13.933],"Teltow":[52.402,13.271],"Telgte":[51.98,7.79],"Isselburg":[51.83,6.46],"Rheda-Wiedenbrück":[51.84,8.3],"Oelde":[51.83,8.14],"Viersen":[51.26,6.39],"Gescher":[51.95,7.0],"Taunusstein":[50.143,8.152],"Schlüchtern":[50.349,9.525],"Hirschhorn (Neckar)":[49.447,8.897],"Vöhl":[51.205,8.946],"Frankenberg (Eder)":[51.059,8.797],"Jülich":[50.922,6.358],"Wegberg":[51.142,6.284],"Gladbeck":[51.57,6.985],"Frankenthal (Pfalz)":[49.534,8.354],"Ganderkesee":[53.036,8.546],"Glauchau":[50.817,12.544],"Twistringen":[52.8,8.645],"Hude (Oldb)":[53.11,8.463],"Heilbad Heiligenstadt":[51.378,10.137],"Hirschberg":[50.408,11.817],"Kranichfeld":[50.854,11.2],"Königsee":[50.662,11.097],"Lauscha":[50.476,11.16],"Neustadt an der Orla":[50.737,11.744],"Schwarzburg":[50.642,11.193],"Tholey":[49.484,7.034],"Neunkirchen":[49.347,7.18],"Sinzig":[50.545,7.247],"Kusel":[49.537,7.398],"Frohburg":[51.057,12.556],"Liebstadt":[50.864,13.856],"Niesky":[51.292,14.823],"Nossen":[51.058,13.298],"Radeberg":[51.116,13.917],"Rietschen":[51.4,14.79],"Stolpen":[51.049,14.083],"Weißwasser/O.L.":[51.504,14.637],"Giengen an der Brenz":[48.621,10.245],"Maulbronn":[49.0,8.811],"Meßkirch":[47.993,9.112],"Oberkochen":[48.784,10.104],"Steinheim am Albuch":[48.691,10.064],"Walldürn":[49.584,9.367],"Arzberg":[50.058,12.188],"Füssen":[47.571,10.701],"Lindberg":[49.04,13.256],"Lindenberg im Allgäu":[47.603,9.89],"Mittenwald":[47.443,11.262],"Neuburg an der Donau":[48.733,11.183],"Neuschönau":[48.885,13.475],"Oberammergau":[47.598,11.065],"St. Oswald-Riedlhütte":[48.888,13.41],"Ibbenbüren":[52.2779,7.7158],"Eching":[48.3003,11.6222],"Biessenhofen":[47.833,10.633],"Donauwörth":[48.719,10.777],"Friedberg":[48.356,10.985],"Kronburg":[47.904,10.158],"Nördlingen":[48.851,10.488],"Ottobeuren":[47.941,10.3],"Bad Windsheim":[49.502,10.413],"Dinkelsbühl":[49.069,10.32],"Feuchtwangen":[49.167,10.331],"Hersbruck":[49.508,11.43],"Lauf an der Pegnitz":[49.51,11.277],"Schwabach":[49.329,11.023],"Weißenburg in Bayern":[49.03,10.972],"Bad Bocklet":[50.268,10.077],"Fladungen":[50.52,10.144],"Iphofen":[49.703,10.261],"Lohr a. Main":[49.999,9.578],"Miltenberg":[49.703,9.255],"Obernburg a. Main":[49.839,9.143],"Zeil a. Main":[50.008,10.596],"Hohenberg an der Eger":[50.096,12.222],"Marktredwitz":[50.0,12.085],"Neuenmarkt":[50.093,11.583],"Pottenstein":[49.772,11.408],"Rödental":[50.288,11.044],"Selb":[50.17,12.13],"Wunsiedel":[50.039,11.999],"Zell im Fichtelgebirge":[50.137,11.818],"Flossenbürg":[49.735,12.346],"Frauenau":[48.988,13.3],"Kelheim":[48.917,11.887],"Kümmersbruck":[49.42,11.9],"Künzing":[48.667,13.083],"Massing":[48.393,12.611],"Mauth":[48.888,13.581],"Schwandorf":[49.327,12.11],"Straubing":[48.881,12.573],"Zwiesel":[49.017,13.235],"Ismaning":[48.226,11.674],"Altötting":[48.226,12.676],"Berchtesgaden":[47.631,13.002],"Bernried am Starnberger See":[47.867,11.29],"Eichstätt":[48.892,11.184],"Freilassing":[47.84,12.978],"Fürstenfeldbruck":[48.178,11.255],"Großweil":[47.675,11.297],"Kochel am See":[47.659,11.369],"Murnau a. Staffelsee":[47.68,11.2],"Schliersee":[47.736,11.86],"Tegernsee":[47.709,11.758],"Wasserburg am Inn":[48.061,12.233],"Bad Schussenried":[48.006,9.659],"Blaubeuren":[48.412,9.785],"Gaienhofen":[47.682,8.988],"Herbertingen":[48.066,9.437],"Langenargen":[47.598,9.541],"Meersburg":[47.694,9.271],"Rottenburg am Neckar":[48.477,8.935],"Tettnang":[47.669,9.588],"Uhldingen-Mühlhofen":[47.733,9.25],"Wolfegg":[47.82,9.795],"Bad Dürrheim":[48.022,8.533],"Donaueschingen":[47.953,8.503],"Furtwangen im Schwarzwald":[48.051,8.208],"Haslach im Kinzigtal":[48.278,8.087],"Lahr/Schwarzwald":[48.339,7.873],"Müllheim im Markgräflerland":[47.808,7.63],"Neuhausen ob Eck":[47.975,8.917],"Riegel am Kaiserstuhl":[48.152,7.749],"St. Georgen im Schwarzwald":[48.127,8.335],"Bretten":[49.036,8.706],"Knittlingen":[49.025,8.757],"Ladenburg":[49.473,8.609],"Weinheim":[49.549,8.666],"Bad Wimpfen":[49.23,9.164],"Brackenheim":[49.078,9.066],"Crailsheim":[49.135,10.071],"Creglingen":[49.468,10.031],"Ellwangen (Jagst)":[48.962,10.131],"Gundelsheim":[49.284,9.16],"Künzelsau":[49.282,9.689],"Wertheim":[49.759,9.517],"Öhringen":[49.2,9.502],"Kornwestheim":[48.861,9.185],"Murrhardt":[48.98,9.578],"Waldenbuch":[48.638,9.131],"Weil der Stadt":[48.751,8.871],"Bexbach":[49.346,7.257],"Gersheim":[49.15,7.205],"Homburg":[49.327,7.338],"Merzig":[49.443,6.637],"Nonnweiler":[49.607,6.965],"Perl":[49.471,6.391],"Schiffweiler":[49.364,7.13],"Wadern":[49.54,6.888],"Wadgassen":[49.265,6.788],"Annweiler am Trifels":[49.203,7.966],"Bad Dürkheim":[49.461,8.168],"Deidesheim":[49.408,8.185],"Hauenstein":[49.193,7.855],"Imsbach":[49.589,7.884],"Pirmasens":[49.201,7.605],"Rheinzabern":[49.118,8.278],"Rockenhausen":[49.629,7.822],"Thallichtenberg":[49.557,7.354],"Konz":[49.7,6.578],"Saarburg":[49.609,6.55],"Lohr a.Main":[49.9997,9.5717],"Andernach":[50.439,7.402],"Bad Neuenahr-Ahrweiler":[50.545,7.113],"Bendorf":[50.429,7.571],"Boppard":[50.231,7.59],"Cochem":[50.147,7.167],"Hachenburg":[50.66,7.82],"Herdorf":[50.777,7.953],"Höhr-Grenzhausen":[50.435,7.669],"Mayen":[50.328,7.222],"Oberwesel":[50.107,7.726],"Plaidt":[50.392,7.392],"Remagen":[50.578,7.23],"Unkel":[50.597,7.215],"Alzey":[49.746,8.116],"Birkenfeld":[49.651,7.166],"Idar-Oberstein":[49.711,7.313],"Germering":[48.133,11.367],"Bitburg":[49.9747,6.5256],"Baunatal":[51.2592,9.4185],"Biberach an der Riß":[48.0985,9.7877],"Sigmaringen":[48.0866,9.2165],"Ahlen":[51.7633,7.8912],"Leonberg":[48.8001,9.0131],"Glashütte":[50.852,13.778],"Herrnhut":[51.016,14.743],"Kamenz":[51.268,14.094],"Backnang":[48.9475,9.43],"Eilenburg":[51.4597,12.6328],"Crimmitschau":[50.816,12.388],"Hohenstein-Ernstthal":[50.802,12.708],"Markneukirchen":[50.311,12.329],"Muldenhammer":[50.4,12.4],"Oelsnitz/Erzgeb.":[50.722,12.708],"Schneeberg":[50.594,12.641],"Seiffen":[50.648,13.453],"Bad Blankenburg":[50.682,11.273],"Bad Frankenhausen":[51.356,11.101],"Bad Langensalza":[51.108,10.646],"Harztor":[51.577,10.787],"Mühlhausen/Thüringen":[51.209,10.454],"Nordhausen":[51.505,10.791],"Pößneck":[50.697,11.596],"Schleiz":[50.579,11.812],"Sömmerda":[51.16,11.117],"Teistungen":[51.47,10.27],"Stadthagen":[52.325,9.207],"Grimma":[51.238,12.725],"Borgholzhausen":[52.1,8.302],"Wallenhorst":[52.35,8.02],"Hambergen":[53.31,8.83],"Pullach i. Isartal":[48.061,11.5215],"Unterföhring":[48.1925,11.644],"Garching bei München":[48.249,11.651],"Geisa":[50.7147,9.9531],"Heldburg":[50.283,10.728],"Kloster Veßra":[50.552,10.636],"Schleusingen":[50.511,10.757],"Sonneberg":[50.359,11.174],"Bürgel":[50.942,11.756],"Eisenberg":[50.968,11.899],"Hohenleuben":[50.717,12.057],"Posterstein":[50.864,12.254],"Schmölln":[50.895,12.356],"Zeulenroda-Triebes":[50.651,11.979],"Ohrdruf":[50.827,10.732],"Gersfeld (Rhön)":[50.451,9.915],"Hofbieber":[50.587,9.834],"Lorsch":[49.653,8.568],"Michelstadt":[49.678,9.004],"Tann (Rhön)":[50.642,10.023],"Viernheim":[49.54,8.578],"Bad Arolsen":[51.38,9.015],"Bad Karlshafen":[51.642,9.45],"Bad Wildungen":[51.119,9.123],"Eschwege":[51.188,10.053],"Guxhagen":[51.2,9.478],"Hessisch Lichtenau":[51.199,9.719],"Hofgeismar":[51.496,9.385],"Immenhausen":[51.427,9.48],"Schwalmstadt":[50.9128,9.2489],"Alsfeld":[50.752,9.27],"Biedenkopf":[50.911,8.532],"Büdingen":[50.29,9.112],"Dillenburg":[50.74,8.288],"Glauburg":[50.31,9.0],"Grünberg":[50.594,8.959],"Herborn":[50.682,8.306],"Lahnau":[50.58,8.56],"Lauterbach (Hessen)":[50.637,9.396],"Schotten":[50.503,9.123],"Hadamar":[50.446,8.043],"Idstein":[50.219,8.268],"Rüdesheim am Rhein":[49.979,7.924],"Villmar":[50.391,8.191],"Wardenburg":[53.064,8.198],"Großenkneten":[52.943,8.256],"Kronberg im Taunus":[50.1797,8.5086],"Messel":[49.938,8.74],"Neu-Anspach":[50.308,8.503],"Steinau an der Straße":[50.313,9.463],"Bad Berleburg":[51.053,8.392],"Bad Sassendorf":[51.583,8.169],"Brilon":[51.395,8.57],"Freudenberg":[50.897,7.867],"Holzwickede":[51.5,7.617],"Lennestadt":[51.1167,8.0667],"Selm":[51.69,7.474],"Wenden":[50.966,7.87],"Wilnsdorf":[50.817,8.1],"Bergneustadt":[51.0247,7.656],"Engelskirchen":[50.9875,7.4142],"Lindlar":[51.0197,7.3772],"Hünxe":[51.646,6.767],"Kamp-Lintfort":[51.5,6.5333],"Rees":[51.76,6.397],"Wesel":[51.658,6.617],"Gütersloh":[51.9067,8.3784],"Lage":[51.9889,8.7917],"Oerlinghausen":[51.9545,8.662],"Schloß Holte-Stukenbrock":[51.8833,8.6167],"Werther (Westf.)":[52.075,8.417],"Mettingen":[52.317,7.781],"Ochtrup":[52.207,7.189],"Vreden":[52.037,6.827],"Blankenheim":[50.4372,6.6503],"Hürtgenwald":[50.7253,6.3853],"Linnich":[50.9797,6.269],"Monschau":[50.5546,6.24],"Bad Honnef":[50.6453,7.2271],"Bergheim":[50.955,6.639],"Erkrath":[51.2236,6.9078],"Kaarst":[51.2276,6.6176],"Grasberg":[53.183,8.983],"Kirchlinteln":[52.941,9.319],"Ballenstedt":[51.719,11.23],"Kelbra (Kyffhäuser)":[51.436,11.041],"Sangerhausen":[51.473,11.298],"Südharz":[51.574,10.955],"Annaburg":[51.733,13.044],"Aschersleben":[51.756,11.461],"Gräfenhainichen":[51.729,12.456],"Köthen (Anhalt)":[51.751,11.97],"Schönebeck (Elbe)":[52.018,11.738],"Arnstein":[51.68,11.53],"Kaiserpfalz":[51.266,11.495],"Arnstein (Wiederstedt)":[51.68,11.53],"Hettstedt":[51.646,11.511],"Kaiserpfalz (Memleben)":[51.266,11.495],"Mansfeld":[51.596,11.454],"Naumburg (Saale)":[51.152,11.81],"Zeitz":[51.048,12.138],"Diesdorf":[52.755,10.87],"Haldensleben":[52.29,11.41],"Havelberg":[52.824,12.074],"Ummendorf":[52.157,11.18],"Wolmirstedt":[52.248,11.629],"Bad Freienwalde (Oder)":[52.786,14.031],"Bad Liebenwerda":[51.518,13.399],"Baruth/Mark":[52.044,13.502],"Beeskow":[52.173,14.247],"Forst (Lausitz)":[51.735,14.637],"Guben":[51.95,14.714],"Jüterbog":[51.993,13.073],"Lichterfeld-Schacksdorf":[51.604,13.757],"Lübbenau/Spreewald":[51.867,13.96],"Mühlberg/Elbe":[51.438,13.221],"Rüdersdorf bei Berlin":[52.473,13.785],"Senftenberg":[51.525,14.001],"Chorin":[52.895,13.88],"Fehrbellin":[52.813,12.765],"Fürstenberg/Havel":[53.185,13.145],"Hennigsdorf":[52.638,13.205],"Lenzen (Elbe)":[53.092,11.476],"Oderberg":[52.865,14.042],"Perleberg":[53.075,11.858],"Pritzwalk":[53.15,12.177],"Schorfheide":[52.9,13.53],"Velten":[52.692,13.177],"Wandlitz":[52.742,13.457],"Wittenberge":[52.996,11.752],"Wittstock/Dosse":[53.163,12.484],"Zehdenick":[52.98,13.333],"Bad Belzig":[52.142,12.594],"Nauen":[52.606,12.877],"Ziesar":[52.265,12.291],"Alt Schwerin":[53.524,12.32],"Ankershagen":[53.478,12.93],"Anklam":[53.856,13.689],"Feldberger Seenlandschaft":[53.338,13.43],"Peenemünde":[54.139,13.774],"Rechlin":[53.355,12.718],"Stavenhagen":[53.695,12.906],"Torgelow":[53.633,14.013],"Ueckermünde":[53.736,14.045],"Wolgast":[54.053,13.774],"Ahrenshoop":[54.38,12.42],"Bad Sülze":[54.11,12.63],"Barth":[54.37,12.72],"Bergen auf Rügen":[54.42,13.43],"Binz":[54.4,13.61],"Born a. Darß":[54.39,12.53],"Insel Hiddensee":[54.57,13.12],"Ribnitz-Damgarten":[54.24,12.43],"Sassnitz":[54.52,13.64],"Zingst":[54.44,12.69],"Boizenburg/Elbe":[53.38,10.72],"Gadebusch":[53.7,11.12],"Hagenow":[53.43,11.19],"Insel Poel":[54.0,11.43],"Klütz":[53.97,11.17],"Neustadt-Glewe":[53.38,11.59],"Parchim":[53.43,11.85],"Schlagsdorf":[53.73,10.82],"Sternberg":[53.71,11.83],"Bad Doberan":[54.11,11.91],"Graal-Müritz":[54.25,12.24],"Güstrow":[53.79,12.17],"Kühlungsborn":[54.15,11.75],"Rerik":[54.11,11.62],"Schwaan":[53.94,12.11],"Kaufbeuren":[47.88,10.62],"Roßwein":[51.07,13.18],"Schwäbisch Hall":[49.11,9.74],"Winnenden":[48.88,9.4],"Emmerthal":[52.06,9.41],"Jever":[53.57,7.9],"Seehausen (Altmark)":[52.89,11.75],"Teterow":[53.77,12.58],"Schleiden":[50.53,6.48],"Bargteheide":[53.73,10.26],"Ellerau":[53.75,9.92],"Fehmarn":[54.44,11.2],"Glinde":[53.54,10.21],"Grömitz":[54.15,10.96],"Heiligenhafen":[54.37,10.98],"Hoisdorf":[53.65,10.32],"Lütjensee":[53.65,10.36],"Malente":[54.17,10.56],"Neustadt in Holstein":[54.11,10.82],"Oldenburg in Holstein":[54.29,10.89],"Reinfeld":[53.83,10.49],"Wahlstedt":[53.95,10.21],"Brunsbüttel":[53.9,9.14],"Helgoland":[54.18,7.89],"Hohenlockstedt":[53.97,9.62],"Idstedt":[54.58,9.52],"Nebel":[54.65,8.36],"Niebüll":[54.79,8.83],"Sankt Peter-Ording":[54.31,8.64],"Uetersen":[53.69,9.67],"Wesselburen":[54.21,8.92],"Preetz":[54.24,10.28],"Sottrum":[53.12,9.23],"Albersdorf":[54.15,9.29],"Alkersum":[54.7,8.53],"Busdorf":[54.49,9.55],"Glückstadt":[53.79,9.42],"Ladelund":[54.84,9.02],"Langballig":[54.8,9.64],"List auf Sylt":[55.02,8.43],"Meldorf":[54.09,9.07],"Neukirchen":[54.87,8.73],"Sylt":[54.9,8.31],"Tönning":[54.32,8.95],"Wyk auf Föhr":[54.69,8.57],"Ahrensbök":[53.98,10.58],"Aumühle":[53.53,10.31],"Bad Segeberg":[53.94,10.31],"Eutin":[54.14,10.62],"Mölln":[53.63,10.69],"Ratzeburg":[53.7,10.76],"Bleckede":[53.29,10.73],"Hitzacker (Elbe)":[53.15,11.04],"Lohheide":[52.76,9.91],"Suderburg":[52.88,10.44],"Suhlendorf":[52.94,10.77],"Südheide":[52.83,10.12],"Wienhausen":[52.58,10.18],"Wietze":[52.65,9.83],"Wustrow (Wendland)":[52.92,11.13],"Büdelsdorf":[54.32,9.68],"Heikendorf":[54.37,10.21],"Laboe":[54.4,10.23],"Lütjenburg":[54.29,10.59],"Molfsee":[54.27,10.07],"Plön":[54.16,10.42],"Schönberg (Holstein)":[54.39,10.38],"Borkum":[53.59,6.67],"Esens":[53.65,7.61],"Ihlow":[53.4,7.45],"Krummhörn":[53.43,7.1],"Rhauderfehn":[53.13,7.57],"Südbrookmerland":[53.48,7.35],"Varel":[53.4,8.14],"Wittmund":[53.58,7.78],"Bad Gandersheim":[51.87,10.03],"Bad Grund (Harz)":[51.81,10.24],"Delligsen":[51.94,9.8],"Ebergötzen":[51.57,10.1],"Herzberg am Harz":[51.65,10.34],"Moringen":[51.7,9.87],"Walkenried":[51.58,10.62],"Wiedensahl":[52.39,9.12],"Bad Pyrmont":[51.99,9.25],"Fürstenberg":[51.73,9.4],"Jesteburg":[53.31,9.95],"Munster":[52.99,10.09],"Alfeld (Leine)":[51.98,9.83],"Bockenem":[52.0,10.13],"Laatzen":[52.31,9.8],"Ronnenberg":[52.32,9.66],"Sarstedt":[52.24,9.86],"Sehnde":[52.32,9.96],"Vechelde":[52.26,10.37],"Badbergen":[52.63,7.99],"Berge":[52.62,7.73],"Bissendorf":[52.23,8.17],"Haselünne":[52.67,7.48],"Niederlangen":[52.86,7.28],"Ostercappeln":[52.35,8.23],"Uelsen":[52.5,6.88],"Wietmarschen":[52.53,7.13],"Balje":[53.83,9.13],"Geestland":[53.6,8.62],"Harsefeld":[53.45,9.5],"Lembruch":[52.53,8.36],"Liebenau":[52.6,9.1],"Otterndorf":[53.81,8.9],"Sandbostel":[53.41,9.12],"Wurster Nordseeküste":[53.69,8.57],"Hankensbüttel":[52.73,10.61],"Königslutter am Elm":[52.25,10.82],"Schöppenstedt":[52.14,10.78],"Brake (Unterweser)":[53.33,8.48],"Bösel":[53.0,7.95],"Damme":[52.52,8.2],"Elsfleth":[53.24,8.46],"Garrel":[52.95,8.03],"Löningen":[52.74,7.76],"Nordenham":[53.49,8.48],"Ovelgönne":[53.34,8.42],"Wiefelstede":[53.26,8.12],"Heiligenhaus":[51.33,6.97],"Hermeskeil":[49.66,6.95],"Nidda":[50.41,9.01],"Kirchheim unter Teck":[48.65,9.45],"Riedbach":[50.1,10.48],"Schauenstein":[50.28,11.74],"Waldkraiburg":[48.21,12.4],"Zeithain":[51.34,13.34],"Dannenberg (Elbe)":[53.1,11.1],"Finsterwalde":[51.63,13.71],"Pasewalk":[53.51,13.99],"Asperg":[48.91,9.14],"Luckenwalde":[52.09,13.17],"Mandelbachtal":[49.17,7.17],"Rothenburg ob der Tauber":[49.38,10.18],"Salzkotten":[51.67,8.6],"Bad Bentheim":[52.3,7.16],"Bersenbrück":[52.55,7.94],"Emsbüren":[52.39,7.29],"Geeste":[52.6,7.27],"Haren (Ems)":[52.79,7.24],"Quakenbrück":[52.68,7.95],"Twist":[52.63,7.03],"Zürich":[47.37,8.54],"Apolda":[51.02,11.51],"Arnstadt":[50.83,10.95],"Eisleben":[51.53,11.55],"Greiz":[50.66,12.2],"Salzwedel":[52.85,11.15],"Suhl":[50.61,10.69],"Bernburg (Saale)":[51.79,11.74],"Bitterfeld-Wolfen":[51.62,12.32],"Coswig":[51.13,13.58],"Freital":[51.0,13.65],"Halberstadt":[51.9,11.05],"Hoyerswerda":[51.44,14.24],"Lutherstadt Wittenberg":[51.87,12.65],"Merseburg":[51.36,11.99],"Neustrelitz":[53.36,13.06],"Pirna":[50.96,13.94],"Quedlinburg":[51.79,11.15],"Radebeul":[51.11,13.66],"Reichenbach im Vogtland":[50.62,12.3],"Stendal":[52.61,11.86],"Torgau":[51.56,13.01],"Waren (Müritz)":[53.52,12.68],"Weißenfels":[51.2,11.97],"Wernigerode":[51.83,10.79],"Zittau":[50.9,14.81],"Bernau bei Berlin":[52.68,13.59],"Eberswalde":[52.83,13.82],"Eisenhüttenstadt":[52.15,14.64],"Fürstenwalde/Spree":[52.36,14.06],"Geretsried":[47.86,11.48],"Kulmbach":[50.1,11.45],"Lindau (Bodensee)":[47.55,9.69],"Neuruppin":[52.92,12.8],"Rathenow":[52.6,12.34],"Roth":[49.25,11.09],"Schwedt/Oder":[53.06,14.28],"Weilheim in Oberbayern":[47.84,11.14],"Werder (Havel)":[52.38,12.93],"Amberg":[49.44,11.86],"Ansbach":[49.3,10.57],"Dachau":[48.26,11.43],"Erding":[48.31,11.91],"Forchheim":[49.72,11.06],"Garmisch-Partenkirchen":[47.49,11.1],"Gauting":[48.07,11.38],"Hof":[50.31,11.92],"Kitzingen":[49.74,10.16],"Landsberg am Lech":[48.05,10.87],"Memmingen":[47.99,10.18],"Neumarkt in der Oberpfalz":[49.28,11.46],"Ottobrunn":[48.06,11.66],"Pfaffenhofen an der Ilm":[48.53,11.51],"Starnberg":[48.0,11.34],"Unterschleißheim":[48.28,11.58],"Bad Rappenau":[49.24,9.1],"Emmendingen":[48.12,7.85],"Gaggenau":[48.8,8.32],"Horb am Neckar":[48.44,8.69],"Leutkirch im Allgäu":[47.83,10.02],"Mössingen":[48.41,9.06],"Mühlacker":[48.95,8.84],"Neckarsulm":[49.19,9.22],"Schwetzingen":[49.38,8.57],"Waldkirch":[48.09,7.96],"Waldshut-Tiengen":[47.62,8.21],"Weingarten":[47.81,9.64],"Weinstadt":[48.81,9.38],"Überlingen":[47.77,9.16],"Bad Mergentheim":[49.49,9.77],"Balingen":[48.27,8.85],"Leinfelden-Echterdingen":[48.69,9.14],"Rottweil":[48.17,8.63],"Schorndorf":[48.8,9.53],"Sinsheim":[49.25,8.88],"Weil am Rhein":[47.59,7.62],"Wiesloch":[49.29,8.7],"Ingelheim am Rhein":[49.97,8.06],"Kehl":[48.57,7.82],"Landau in der Pfalz":[49.2,8.12],"Nürtingen":[48.63,9.34],"Saarlouis":[49.31,6.75],"Singen (Hohentwiel)":[47.76,8.84],"Tuttlingen":[47.98,8.82],"Völklingen":[49.25,6.86],"Zweibrücken":[49.25,7.36],"Bad Hersfeld":[50.87,9.71],"Bad Soden am Taunus":[50.14,8.5],"Bruchköbel":[50.18,8.92],"Butzbach":[50.43,8.67],"Eschborn":[50.14,8.57],"Friedrichsdorf":[50.25,8.64],"Gelnhausen":[50.2,9.19],"Hattersheim am Main":[50.07,8.49],"Karben":[50.23,8.77],"Korbach":[51.28,8.87],"Limburg an der Lahn":[50.39,8.06],"Riedstadt":[49.83,8.5],"Seligenstadt":[50.04,8.98],"Stadtallendorf":[50.82,9.02],"Attendorn":[51.13,7.9],"Bensheim":[49.68,8.62],"Delbrück":[51.77,8.57],"Dreieich":[50.02,8.7],"Enger":[52.14,8.56],"Fröndenberg":[51.47,7.76],"Geseke":[51.64,8.51],"Harsewinkel":[51.96,8.23],"Herdecke":[51.4,7.43],"Langen (Hessen)":[49.99,8.67],"Lübbecke":[52.31,8.62],"Neu-Isenburg":[50.05,8.69],"Oberursel (Taunus)":[50.2,8.58],"Oer-Erkenschwick":[51.64,7.25],"Petershagen":[52.38,8.97],"Rodgau":[50.02,8.88],"Schwelm":[51.29,7.29],"Steinhagen":[52.01,8.41],"Warburg":[51.49,9.14],"Baesweiler":[50.91,6.19],"Bornheim":[50.76,6.99],"Elsdorf":[50.94,6.57],"Erkelenz":[51.08,6.32],"Korschenbroich":[51.19,6.51],"Rheinbach":[50.63,6.95],"Xanten":[51.66,6.45],"Beckum":[51.76,8.04],"Borken":[51.84,6.86],"Brühl":[50.83,6.9],"Coesfeld":[51.95,7.17],"Datteln":[51.65,7.34],"Dülmen":[51.83,7.28],"Emmerich am Rhein":[51.84,6.25],"Goch":[51.68,6.16],"Gronau (Westf.)":[52.21,7.03],"Gummersbach":[51.03,7.56],"Kleve":[51.79,6.14],"Kreuztal":[50.96,7.99],"Königswinter":[50.68,7.19],"Leichlingen":[51.11,7.02],"Lengerich":[52.19,7.86],"Meschede":[51.35,8.28],"Mettmann":[51.25,6.98],"Monheim am Rhein":[51.09,6.89],"Radevormwald":[51.2,7.36],"Rheinberg":[51.55,6.6],"Rösrath":[50.9,7.18],"Schwerte":[51.44,7.57],"Siegburg":[50.8,7.21],"Steinfurt":[52.15,7.34],"Waltrop":[51.62,7.39],"Warendorf":[51.95,7.99],"Werl":[51.55,7.91],"Werne":[51.66,7.63],"Bad Harzburg":[51.88,10.56],"Bad Oldesloe":[53.81,10.38],"Bocholt":[51.84,6.62],"Burgwedel":[52.49,9.86],"Bückeburg":[52.26,9.05],"Eckernförde":[54.47,9.84],"Einbeck":[51.82,9.87],"Elmshorn":[53.75,9.65],"Euskirchen":[50.66,6.79],"Geesthacht":[53.44,10.37],"Georgsmarienhütte":[52.2,8.05],"Hann. Münden":[51.42,9.65],"Heide":[54.2,9.1],"Hennef (Sieg)":[50.78,7.28],"Holzminden":[51.83,9.45],"Lemgo":[52.03,8.9],"Pinneberg":[53.66,9.8],"Quickborn":[53.73,9.91],"Rendsburg":[54.3,9.66],"Salzgitter":[52.15,10.35],"Schortens":[53.54,7.95],"Seevetal":[53.4,10.03],"Unna":[51.54,7.69],"Vechta":[52.73,8.29],"Wolfenbüttel":[52.16,10.53],"Aachen":[50.78,6.08],"Aalen":[48.84,10.09],"Achim":[53.01,9.03],"Ahrensburg":[53.67,10.24],"Altena":[51.3,7.67],"Altenburg":[50.99,12.43],"Angermünde":[53.02,14.0],"Annaberg-Buchholz":[50.58,13.0],"Arnsberg":[51.4,8.06],"Aschaffenburg":[49.98,9.15],"Augsburg":[48.37,10.9],"Aurich":[53.47,7.48],"Bad Homburg vor der Höhe":[50.23,8.62],"Bad Oeynhausen":[52.2,8.8],"Bad Tölz":[47.76,11.56],"Bad Vilbel":[50.18,8.74],"Rastede":[53.25,8.2],"Eiterfeld":[50.74,9.77],"Schwieberdingen":[48.879,9.067],"Wiesensteig":[48.591,9.641],"Calw":[48.715,8.738],"Aichtal":[48.643,9.247],"Ditzingen":[48.828,9.070],"Freudenstadt":[48.463,8.411],"Bad Zwischenahn":[53.18,8.0],"Baden-Baden":[48.76,8.24],"Bamberg":[49.89,10.89],"Barsinghausen":[52.3,9.46],"Bautzen":[51.18,14.42],"Bayreuth":[49.95,11.58],"Bedburg-Hau":[51.76,6.18],"Beelitz":[52.24,12.97],"Benediktbeuern":[47.71,11.4],"Bergisch Gladbach":[50.99,7.13],"Berlin":[52.52,13.4],"Berne":[53.18,8.48],"Bestwig":[51.36,8.4],"Bevern":[51.86,9.49],"Bielefeld":[52.02,8.53],"Bingen am Rhein":[49.97,7.9],"Bochum":[51.48,7.22],"Bonn":[50.73,7.1],"Bottrop":[51.52,6.93],"Bramsche":[52.41,7.98],"Brandenburg an der Havel":[52.41,12.55],"Braunschweig":[52.27,10.52],"Bremen":[53.08,8.8],"Bruchsal":[49.12,8.6],"Buchholz in der Nordheide":[53.33,9.88],"Burgdorf":[52.45,10.01],"Buxtehude":[53.47,9.69],"Böblingen":[48.68,9.01],"Büren":[51.55,8.56],"Castrop-Rauxel":[51.56,7.31],"Celle":[52.62,10.08],"Chemnitz":[50.83,12.92],"Cleebronn":[49.05,9.03],"Cloppenburg":[52.85,8.05],"Coburg":[50.26,10.96],"Colditz":[51.13,12.81],"Cottbus":[51.76,14.33],"Cuxhaven":[53.87,8.7],"Dangast (Varel)":[53.45,8.12],"Darmstadt":[49.87,8.65],"Delmenhorst":[53.05,8.63],"Dessau-Roßlau":[51.84,12.24],"Detmold":[51.94,8.88],"Dinslaken":[51.57,6.73],"Doberlug-Kirchhain":[51.62,13.56],"Dohna":[50.96,13.86],"Dormagen":[51.09,6.84],"Dorsten":[51.66,6.96],"Dortmund":[51.51,7.47],"Dresden":[51.05,13.74],"Duisburg":[51.43,6.76],"Döbeln":[51.12,13.12],"Dötlingen":[52.94,8.39],"Düren":[50.8,6.48],"Düsseldorf":[51.23,6.78],"Eggenfelden":[48.4,12.76],"Eging am See":[48.72,13.27],"Eichenzell":[50.49,9.7],"Eisenach":[50.98,10.32],"Elstal":[52.53,13.0],"Emden":[53.37,7.21],"Erfurt":[50.98,11.03],"Erlangen":[49.6,11.0],"Eschweiler":[50.82,6.27],"Essen":[51.46,7.01],"Esslingen am Neckar":[48.74,9.31],"Esterwegen":[52.99,7.62],"Fischerhude":[53.1,9.1],"Flensburg":[54.79,9.44],"Frankfurt (Oder)":[52.35,14.55],"Frankfurt am Main":[50.11,8.68],"Frechen":[50.91,6.81],"Freiberg":[50.92,13.34],"Freiburg im Breisgau":[47.99,7.85],"Freising":[48.4,11.74],"Friedrichshafen":[47.65,9.48],"Friesoythe":[53.02,7.86],"Fulda":[50.55,9.68],"Fürth":[49.48,10.99],"Garbsen":[52.42,9.6],"Geiselwind":[49.77,10.47],"Gelsenkirchen":[51.51,7.1],"Gera":[50.88,12.08],"Gießen":[50.58,8.68],"Gifhorn":[52.48,10.55],"Glonn":[47.99,11.87],"Goslar":[51.91,10.43],"Gotha":[50.95,10.7],"Greifswald":[54.09,13.38],"Grenzach-Wyhlen":[47.55,7.68],"Grevenbroich":[51.09,6.59],"Großpösna":[51.27,12.5],"Grünwald":[48.04,11.53],"Göppingen":[48.7,9.65],"Görlitz":[51.15,14.99],"Göttingen":[51.54,9.93],"Günzburg":[48.45,10.28],"Hagen":[51.36,7.47],"Hagen im Bremischen":[53.36,8.65],"Halle (Saale)":[51.48,11.97],"Hamburg":[53.55,9.99],"Hameln":[52.1,9.36],"Hamm":[51.68,7.82],"Hanau":[50.13,8.92],"Hannover":[52.37,9.73],"Hatten":[53.0,8.32],"Hattingen":[51.4,7.19],"Havixbeck":[51.98,7.42],"Hechingen":[48.35,8.96],"Heidelberg":[49.4,8.69],"Heidenheim an der Brenz":[48.68,10.15],"Heilbronn":[49.14,9.22],"Helmstedt":[52.23,11.01],"Herford":[52.11,8.67],"Herne":[51.54,7.22],"Herten":[51.6,7.13],"Herzberg (Elster)":[51.69,13.23],"Hilden":[51.17,6.94],"Hildesheim":[52.15,9.95],"Holle":[52.09,10.16],"Horst (Holstein)":[53.81,9.62],"Hörselberg-Hainich":[51.0,10.45],"Hörstel":[52.3,7.59],"Hösseringen":[52.89,10.4],"Hürth":[50.88,6.88],"Ilmenau":[50.69,10.92],"Ingolstadt":[48.77,11.43],"Iserlohn":[51.38,7.7],"Isernhagen":[52.47,9.85],"Jena":[50.93,11.59],"Kaiserslautern":[49.44,7.77],"Kalkar":[51.74,6.29],"Karlsruhe":[49.01,8.4],"Kassel":[51.31,9.48],"Kattendorf":[53.86,10.08],"Kellinghusen":[53.95,9.72],"Kempten (Allgäu)":[47.73,10.31],"Ketzin/Havel":[52.48,12.85],"Kevelaer":[51.58,6.25],"Kiel":[54.32,10.13],"Klotten":[50.17,7.2],"Koblenz":[50.36,7.59],"Konstanz":[47.66,9.18],"Koserow":[54.05,14.0],"Krayenberggemeinde":[50.85,10.13],"Krefeld":[51.33,6.56],"Kriebstein":[51.05,13.02],"Köln":[50.94,6.96],"Königs Wusterhausen":[52.3,13.63],"Laage":[53.93,12.35],"Landshut":[48.54,12.15],"Langenfeld (Rheinland)":[51.11,6.95],"Langenhagen":[52.44,9.74],"Laupheim":[48.23,9.88],"Leer":[53.23,7.45],"Lehrte":[52.37,9.98],"Leipzig":[51.34,12.37],"Leisnig":[51.16,12.93],"Lemwerder":[53.17,8.62],"Lengenfeld":[50.57,12.37],"Leverkusen":[51.03,6.98],"Lichtenau":[50.91,12.98],"Lingen (Ems)":[52.52,7.32],"Lippstadt":[51.67,8.35],"Lohmar":[50.84,7.21],"Lohne (Oldenburg)":[52.67,8.24],"Loxstedt":[53.47,8.65],"Ludwigsburg":[48.9,9.19],"Lörrach":[47.61,7.66],"Lübeck":[53.87,10.69],"Lüdenscheid":[51.22,7.63],"Lüneburg":[53.25,10.41],"Lünen":[51.62,7.53],"Magdeburg":[52.13,11.63],"Mainz":[50.0,8.27],"Mannheim":[49.49,8.47],"Marburg":[50.81,8.77],"Marl":[51.66,7.09],"Marquartstein":[47.76,12.46],"Mechernich":[50.59,6.65],"Meckenbeuren":[47.7,9.56],"Meerbusch":[51.26,6.69],"Meiningen":[50.57,10.42],"Meißen":[51.16,13.47],"Melle":[52.2,8.34],"Menden (Sauerland)":[51.44,7.8],"Meppen":[52.69,7.29],"Minden":[52.29,8.92],"Moers":[51.45,6.63],"Moritzburg":[51.16,13.68],"Mönchengladbach":[51.19,6.44],"Müglitztal":[50.92,13.85],"Mülheim an der Ruhr":[51.43,6.88],"München":[48.14,11.58],"Münster":[51.96,7.63],"Neu-Ulm":[48.39,10.01],"Neubrandenburg":[53.56,13.26],"Neukirchen-Vluyn":[51.45,6.55],"Neumünster":[54.07,9.98],"Neuss":[51.2,6.69],"Neustadt am Rübenberge":[52.5,9.46],"Neustadt an der Weinstraße":[49.35,8.14],"Neuwied":[50.43,7.46],"Nienburg/Weser":[52.64,9.21],"Norden":[53.6,7.21],"Norderstedt":[53.7,10.01],"Nordhorn":[52.43,7.07],"Northeim":[51.71,10.0],"Nürnberg":[49.45,11.08],"Oberhausen":[51.47,6.85],"Oberstdorf":[47.41,10.28],"Offenbach am Main":[50.1,8.77],"Offenburg":[48.47,7.94],"Oldenburg":[53.14,8.21],"Oranienburg":[52.75,13.24],"Osnabrück":[52.28,8.05],"Osterholz-Scharmbeck":[53.23,8.8],"Osterode am Harz":[51.73,10.25],"Ottersberg-Quelkhorn":[53.08,9.18],"Oyten":[53.06,9.02],"Paderborn":[51.72,8.75],"Papenburg":[53.08,7.4],"Passau":[48.57,13.43],"Paulinenaue":[52.68,12.72],"Peine":[52.32,10.23],"Pforzheim":[48.89,8.7],"Plauen":[50.5,12.14],"Porta Westfalica":[52.24,8.93],"Potsdam":[52.4,13.06],"Pronstorf":[53.95,10.47],"Pulheim":[50.99,6.81],"Querfurt":[51.38,11.6],"Rammenau":[51.16,14.13],"Rastatt":[48.86,8.21],"Ratingen":[51.3,6.85],"Ravensburg":[47.78,9.61],"Recklinghausen":[51.61,7.2],"Regensburg":[49.01,12.1],"Rehburg-Loccum":[52.47,9.23],"Reinbek":[53.51,10.25],"Remscheid":[51.18,7.19],"Reutlingen":[48.49,9.21],"Rheine":[52.28,7.44],"Rheinsberg":[53.1,12.9],"Rinteln":[52.19,9.08],"Ritterhude":[53.18,8.75],"Rochlitz":[51.05,12.8],"Rosengarten-Ehestorf":[53.42,9.89],"Rosenheim":[47.86,12.12],"Rostock":[54.09,12.13],"Rotenburg (Wümme)":[53.11,9.4],"Rudolstadt":[50.72,11.33],"Rust":[48.27,7.72],"Rövershagen":[54.13,12.26],"Rüsselsheim am Main":[49.99,8.41],"Saalfeld":[50.65,11.36],"Saarbrücken":[49.23,7.0],"Salem":[47.77,9.28],"Sankt Andreasberg":[51.71,10.52],"Scheeßel":[53.17,9.48],"Schweinfurt":[50.05,10.23],"Schwerin":[53.63,11.41],"Schwielowsee":[52.33,12.96],"Schwäbisch Gmünd":[48.8,9.8],"Seelze":[52.4,9.59],"Seitenroda":[50.82,11.58],"Siegen":[50.87,8.02],"Sindelfingen":[48.71,9.0],"Soest":[51.57,8.11],"Solingen":[51.17,7.08],"Solms":[50.54,8.4],"Sondershausen":[51.37,10.87],"Speyer":[49.32,8.43],"Springe":[52.21,9.55],"St. Ingbert":[49.28,7.12],"Stade":[53.6,9.48],"Stadland":[53.4,8.4],"Stocksee":[54.08,10.34],"Stolberg (Rhld.)":[50.77,6.23],"Stralsund":[54.31,13.09],"Stuttgart":[48.78,9.18],"Sulingen":[52.68,8.8],"Syke":[52.91,8.83],"Sögel":[52.84,7.52],"Teichland":[51.82,14.42],"Templin":[53.12,13.5],"Traben-Trarbach":[49.95,7.12],"Trier":[49.75,6.64],"Troisdorf":[50.81,7.15],"Tübingen":[48.52,9.06],"Uelzen":[52.97,10.56],"Ulm":[48.4,9.99],"Velbert":[51.34,7.04],"Verden":[52.92,9.23],"Verden (Aller)":[52.92,9.23],"Villingen-Schwenningen":[48.06,8.46],"Waiblingen":[48.83,9.32],"Walsrode":[52.86,9.59],"Warnsdorf (Ratekau)":[53.98,10.8],"Wedel":[53.58,9.7],"Weeze":[51.63,6.2],"Weikersheim":[49.48,9.9],"Weimar":[50.98,11.33],"Wenzendorf":[53.35,9.77],"Wetzlar":[50.56,8.5],"Weyhe":[52.99,8.85],"Wiesbaden":[50.08,8.24],"Wiesmoor":[53.42,7.73],"Wilhelmshaven":[53.53,8.11],"Willich":[51.26,6.55],"Winsen (Luhe)":[53.36,10.21],"Wismar":[53.89,11.47],"Witten":[51.44,7.34],"Witzenhausen":[51.34,9.86],"Wolfsburg":[52.42,10.79],"Worms":[49.63,8.36],"Worpswede":[53.22,8.93],"Wunstorf":[52.42,9.43],"Wuppertal":[51.26,7.15],"Würzburg":[49.79,9.95],"Zirkow":[54.37,13.55],"Zirndorf":[49.44,10.95],"Zwickau":[50.72,12.5],"Zülpich":[50.69,6.65],"Albuquerque":[35.08,-106.65],"Amsterdam":[52.37,4.9],"Ankara":[39.93,32.86],"Antwerpen":[51.22,4.4],"Athen":[37.98,23.73],"Atlanta":[33.75,-84.39],"Austin":[30.27,-97.74],"Baltimore":[39.29,-76.61],"Barcelona":[41.39,2.17],"Belgrad":[44.79,20.45],"Belmont":[35.24,-81.04],"Bern":[46.95,7.45],"Birmingham":[52.49,-1.89],"Boston":[42.36,-71.06],"Bratislava":[48.15,17.11],"Breslau":[51.11,17.04],"Brüssel":[50.85,4.35],"Budapest":[47.5,19.04],"Bukarest":[44.43,26.1],"Charlotte":[35.23,-80.84],"Chicago":[41.88,-87.63],"Columbus":[39.96,-83.0],"Dallas":[32.78,-96.8],"Denver":[39.74,-104.99],"Detroit":[42.33,-83.05],"Dublin":[53.35,-6.26],"Edinburgh":[55.95,-3.19],"El Paso":[31.76,-106.49],"Eskişehir":[39.78,30.52],"Fort Worth":[32.76,-97.33],"Fresno":[36.74,-119.79],"Genua":[44.41,8.93],"Glasgow":[55.86,-4.25],"Göteborg":[57.71,11.97],"Helsinki":[60.17,24.94],"Houston":[29.76,-95.37],"Indianapolis":[39.77,-86.16],"Istanbul":[41.01,28.98],"Izmir":[38.42,27.14],"Jacksonville":[30.33,-81.66],"Kansas City":[39.1,-94.58],"Kopenhagen":[55.68,12.57],"Krakau":[50.06,19.94],"Las Vegas":[36.17,-115.14],"Leeds":[53.8,-1.55],"Lissabon":[38.72,-9.14],"Liverpool":[53.41,-2.98],"Ljubljana":[46.06,14.51],"London":[51.51,-0.13],"Los Angeles":[34.05,-118.24],"Louisville":[38.25,-85.76],"Luxemburg":[49.61,6.13],"Lyon":[45.76,4.84],"Madrid":[40.42,-3.7],"Mailand":[45.46,9.19],"Mallorca":[39.57,2.65],"Manchester":[53.48,-2.24],"Marseille":[43.3,5.37],"Memphis":[35.15,-90.05],"Mesa":[33.42,-111.83],"Milwaukee":[43.04,-87.91],"Monaco":[43.74,7.42],"Málaga":[36.72,-4.42],"Nashville":[36.16,-86.78],"Neapel":[40.85,14.27],"New York":[40.71,-74.01],"Nikosia":[35.17,33.36],"Oklahoma City":[35.47,-97.52],"Oslo":[59.91,10.75],"Palermo":[38.12,13.36],"Paris":[48.86,2.35],"Philadelphia":[39.95,-75.17],"Phoenix":[33.45,-112.07],"Portland":[45.52,-122.68],"Posen":[52.41,16.93],"Prag":[50.08,14.44],"Reykjavík":[64.15,-21.94],"Riga":[56.95,24.11],"Rom":[41.9,12.5],"Rotterdam":[51.92,4.48],"Sacramento":[38.58,-121.49],"San Antonio":[29.42,-98.49],"San Diego":[32.72,-117.16],"San Francisco":[37.77,-122.42],"San Jose":[37.34,-121.89],"Saragossa":[41.65,-0.89],"Seattle":[47.61,-122.33],"Sevilla":[37.39,-5.98],"Sheffield":[53.38,-1.47],"Skopje":[42.0,21.43],"Sofia":[42.7,23.32],"Stockholm":[59.33,18.07],"Tallinn":[59.44,24.75],"Tucson":[32.22,-110.97],"Turin":[45.07,7.69],"Vaduz":[47.14,9.52],"Valencia":[39.47,-0.38],"Valletta":[35.9,14.51],"Vilnius":[54.69,25.28],"Warschau":[52.23,21.01],"Wien":[48.21,16.37],"Zagreb":[45.81,15.98],"Asendorf":[52.77,9.0],"Bremerhaven":[53.55,8.58],"Schleswig":[54.52,9.56],"Husum":[54.48,9.05],"Itzehoe":[53.93,9.52],"Stuhr":[53.03,8.75],"Soltau":[52.99,9.84],"Sierksdorf":[54.07,10.77],"Hodenhagen":[52.76,9.59],"Jade":[53.34,8.24],"Haltern am See":[51.74,7.18],"Oberursel":[50.2,8.58],"Bingen":[49.97,7.9],"Herzogenrath":[50.87,6.1],"Alsdorf":[50.88,6.17]};
  function geoKm(a, b){ const r = Math.PI/180, dLa = (b[0]-a[0])*r, dLo = (b[1]-a[1])*r;
    const h = Math.sin(dLa/2)**2 + Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dLo/2)**2; return 12742*Math.asin(Math.sqrt(h)); }
  document.addEventListener("submit", ev => { const id = ev.target && ev.target.id; if (id === "plzform" || id === "ortform") geoWant = false; }, true); /* GEO-ABBRUCH */ const NEAR = "__near"; let kisGeoCb = null, kisNoSort = false, geoWant = false; /* GEO-ABBRUCH 11.12.2026: späte Standortantwort darf eine inzwischen gewählte Stadt/„Alle Städte“/Zurücksetzen nicht mehr überschreiben */ /* KIS-LOCKERN */ let kisHome = null, kisGeoDenied = false; /* NAEHE-OHNE-ORT: selbst eingetippte Stadt/PLZ nur für diesen Seitenbesuch (nichts gespeichert); abgelehnter Standort = nicht bei jeder Suche neu fragen */ let NEAR_KM = 50, nearMe = null, nearGps = false, nearLbl = "Ihren Standort", nearPlz = ""; const plzForm = document.getElementById("plzform"), plzIn = document.getElementById("plzin"); /* v320 Thomas: Umkreis wählbar 20/50/100 km, Vorauswahl 50 */
  const cityMatch = (sel, c) => !sel || (sel === NEAR ? !!(nearMe && GEO[c] && geoKm(nearMe, GEO[c]) <= NEAR_KM) : sel === AUS ? AUSLAND.has(c) : c === sel || (sel === "Bremen" && c === "Bremerhaven")); // v232 Bremerhaven unter Bremen
  const savedCity = ""; /* ALLE-GRAU Thomas 08.11.2026: ohne Stadt-Knöpfe startet Wo? immer mit „Alle Städte“ (grau markiert wie „Alles“/„Alle Tage“); vorher store.get("mb-city", "") = zuletzt gewählte Stadt */
  const state = { age:"", ki:null, cat:"", dm:false, sz:false, plz:"", q:"", city: (CITIES.includes(savedCity) && !PLZ_ONLY.has(savedCity)) ? savedCity : "", venue:"", st:"", range:"alle", genres:new Set() };

  const endOf = e => e.endDate || e.date;
  const isRanged = e => !!e.recurrence || (!!e.endDate && e.endDate !== e.date);
  const onWd = (e, d) => (!e.weekdays || e.weekdays.includes(parse(d).getDay())) && !(e.exDates && e.exDates.includes(d)); /* Thomas 25.10.2026 Märkte: Wochenmärkte nur an ihren Markttagen */
  const wdIn = (e, lo, hi) => { if (!e.weekdays) return true; let d = parse(e.date > lo ? e.date : lo); const end = endOf(e) < hi ? endOf(e) : hi; for (let i = 0; i < 14 && iso(d) <= end; i++, d = addDays(d,1)) if (onWd(e, iso(d))) return true; return false; };
  const upcoming = C.events.filter(e => endOf(e) >= todayIso);
  // Rubriken: Museen, Kunst und Freizeitparks schließen auch Termine an passenden Orten ein (Ortsart "kind")
  const KIND_CAT = { Museum: ["museum","kunstmuseum"], Kunst: ["kunstmuseum","galerie"], Freizeitpark: ["freizeitpark"], Schloss: ["schloss"], Bergwerk: ["bergwerk"], Sternwarte: ["sternwarte"], Flughafen: ["flughafen"], Spielpark: ["indoorspielpark"], Hofladen: ["hofladen"], Shopping: ["shopping"] }; // v259 Hofladen // v239 Flughafen, v250 Spielpark-Termine
  const KONZ_NO = /party|disco|disko|clubnacht|club ?night|\bdjs?\b|djane|tanzabend|tanznacht|tanznachmittag|\brave\b|(?:ü|ue) ?[3-6]\d/i, KONZ_YES = /konzert|concert/i;
  function isKonzert(e){ if ((e.category || "Musik") !== "Musik") return false; if ((e.tags||[]).includes("disco") || e.genre === "Techno" || e.genre === "Party") return false; /* GENRE-SPLIT 08.11.2026: Partys nie unter Konzerte */ const t = e.title + " " + (e.description || ""); return !KONZ_NO.test(t) || KONZ_YES.test(t); }
  const FEST_RX = /(apfel|bier|bock|starkbier|wein|ernte|kürbis|kuerbis|oktober|kohl|hof|stadt|dorf|volks|schützen|schuetzen|familien|museums|laternen|lichter|hubertus|martins|halloween|herbst|winter|weihnachts|sommer|straßen|strassen|hafen|garten|kartoffel|zwiebel|käse|kaese|brot|spargel|erdbeer|kirsch|pflaumen|zwetschgen|honig|kinder|nachbarschafts|gemeinde|kirchen|vereins|jubiläums|jubilaeums|kultur|bürger|buerger)fest(e|es)?\b|(^|[^a-zäöüß])(hoffest|kirmes|jahrmarkt|schützenfest)([^a-zäöüß]|$)/i;
  const MARKT_RX = /markt|märkte|maerkte/i, MARKT_NO = /freimarkt|jahrmarkt|marktkirche|marktplatz|marktmusik|markthalle|marktschreier/i;
  const VF_RX = /volksfest|kirmes|kirmess|jahrmarkt|freimarkt|kirchweih|kerwa|kärwa|\bdult\b|\brummel\b|schützenfest|schuetzenfest/i, VF_NO = /weihnacht|advent|floh|trödel|troedel/i; /* Thomas 02.11.2026: Volksfeste */
  function isMarkt(e){ const c = e.category || "Musik"; if ((e.tags||[]).includes("volksfest")) return false; if (c === "Markt" || c === "Flohmarkt" || (e.tags||[]).includes("markt")) return true; return c === "Fest" && MARKT_RX.test(e.title||"") && !MARKT_NO.test(e.title||""); }
  function catMatch(e, k){ if (k === "Planetarium") return isPlanet(e); if (k === "Science") { const sv = V[e.venueId]; return !!(sv && sv.sciencecenter); } /* v262 Thomas: Science Center */ if (k === "Kinder") { const pv = V[e.venueId]; if (pv && pv.kind === "indoorspielpark") return true; } /* Thomas 25.10.2026: Indoor-Spielparks unter Für Kinder */ if (k === "Kinder" && e.category === "Ausstellung") { const sv = V[e.venueId]; if (sv && sv.sciencecenter) return true; } /* v263 Thomas: Universum auch unter Für Kinder */ if (k === "Fest" && e.category !== "Fest" && FEST_RX.test(e.title||"")) return true; /* v265 Thomas: Reiter Feste, z. B. Apfelfest, Bierfest */ if (k === "Disco") return (e.tags||[]).includes("disco"); if (k === "Frauen") return (e.tags||[]).includes("frauen"); if (k === "Senioren") return (e.tags||[]).includes("senioren"); /* v506 Thomas 26.10.: Reiter Für Senioren, nur wenn der Veranstalter Senioren ausdrücklich nennt */ if (k === "Modenschau") return e.category === "Modenschau" || (e.tags||[]).includes("fashion"); /* Thomas 25.10.2026: Reiter Fashion Shows */ if (k === "Parade") return (e.tags||[]).includes("parade"); if (k === "Autotreff") return e.category === "Autotreff" || (e.tags||[]).includes("autotreff"); /* Thomas 01.11.2026: Reiter Autotreffs – Oldtimer-, US-Car-, Tuning-Treffen, Cars & Coffee */ if (k === "Markt") return isMarkt(e); if (k === "Fest" && e.category === "Markt" && /weihnacht|advent|christkind|nikolaus|lucia|winter/i.test(e.title||"")) return true; /* Thomas 25.10.2026: Reiter Märkte – Wochenmärkte, Weihnachtsmärkte, Flohmärkte u. ä. */ if (k === "Kirche") { const kv = V[e.venueId]; return (e.tags||[]).includes("kirche") || (!!kv && kv.kind === "kirche" && e.category !== "Messe" && !(e.tags||[]).includes("disco")); } /* Thomas 25.10.2026: Reiter Kirchen (kirchliche Veranstaltungen) */ if (k === "Demo") return e.category === "Demonstration" || (e.tags||[]).includes("demo"); if (k === "Singles") return (e.tags||[]).includes("singles"); /* Thomas 06.11.2026: Reiter Singles */ if (k === "Volksfest") return (e.tags||[]).includes("volksfest") || ((e.category||"") === "Fest" && VF_RX.test(e.title||"") && !VF_NO.test(e.title||"")); /* Thomas 02.11.2026: Reiter Volksfeste */ if (k === "Freilicht") { const fv = V[e.venueId]; return (e.tags||[]).includes("freilicht") || (!!fv && !!fv.freilicht); } /* Thomas 02.11.2026: Reiter Freilichtbühnen */ if (k === "Kneipe") { const qv = V[e.venueId]; return (e.tags||[]).includes("kneipe") || (!!qv && !!qv.kneipe); } /* Thomas 02.11.2026: Reiter Kneipen/Gaststätten */ /* Thomas 25.10.2026: Reiter Demonstrationen (Kundgebungen, Demos, CSD) */ /* Thomas 25.10.2026: Reiter Paraden – Musik-Paraden wie Schlagermove, Street Parade */ /* v327 Thomas: Reiter Frauen – nur Termine, die der Veranstalter ausdrücklich an Frauen richtet */ if (k === "Konzert") return isKonzert(e); const c = e.category || "Musik"; if (c === k) return true; const kinds = KIND_CAT[k]; if (!kinds) return false;
    const v = V[e.venueId]; return !!(v && kinds.includes(v.kind) && (k !== "Kunst" || c === "Ausstellung") && (k !== "Museum" || ["Ausstellung","Führung","Kinder"].includes(c))); }
  // Ü30 bis Ü60: erkannt am Titel, an der Beschreibung oder am Tag (z. B. "Ü30", "Ü-30", "50plus", "Club40up")
  const AGES = ["30","40","50","60"];
  const AGE_RX = /(?:^|[^a-z0-9])(?:ü|ue)\s?-?\s?(30|40|50|60)(?![0-9])|(?:^|[^0-9])(30|40|50|60)\s?(?:plus|up|\+)/gi;
  // v233 Merkmale "ab 16" und "kostenlos": nur bei ausdruecklicher Angabe der Quelle (Preisfeld bzw. Beschreibung)
const A16_RX = /(?<!Begleitung )\bab 16 Jahren\b|\(16\+\)|Ü16(?!\d)|kein Zutritt unter 16/i;
function isA16(e){ return A16_RX.test([e.title, e.description].join(" ")); }
const FREE_P_RX = /^\s*(eintritt:? ?(ist )?frei|freier eintritt|kostenlos(?! für)|kostenfrei|frei\b|free\b|gratis|kostenlose[s]? (besucher)?tickets?)/i;
const FREE_D_RX = /eintritt (ist )?frei|freie[rn]? eintritt|kostenlose[rn]? eintritt|eintritt kostenlos|free admission|admission is free|free entry/i;
function isFree(e){ const p = e.priceInfo || ""; if (p) return FREE_P_RX.test(p); const d = e.description || ""; return FREE_D_RX.test(d) && !/hunde|eröffnung|vernissage/i.test(d); }
function agesOf(e){ const out = new Set(); const t = [e.title, e.description, (e.tags||[]).join(" ")].join(" "); let m; AGE_RX.lastIndex = 0; while ((m = AGE_RX.exec(t))) out.add(m[1]||m[2]); return out; }
  // v246 Thomas: Planetarien = Haeuser, die selbst Planetarium sind (venue.planetarium), plus Termine, die die Quelle ausdruecklich als Planetariumsvorstellung nennt
  function isPlanet(e){ const v = V[e.venueId]; return !!(v && v.planetarium) || /planetari/i.test((e.title||"")+" "+(e.description||"")); }
  const CATS = [["Musik","Musik"],["Ausstellung","Ausstellungen"],["Führung","Führungen"],["Tag der offenen Tür","Tag der offenen Tür"],["Messe","Messen"],["Jobbörse","Jobbörsen"],["Kinder","Für Kinder"],["Bühne","Theater & Bühne"],["Fest","Feste"],["Festival","Festivals"],["Flohmarkt","Flohmärkte"],["Kunst","Kunst"],["Kino","Kino"],["Sternwarte","Sternwarten"],["Planetarium","Planetarien"],["Flughafen","Flughäfen & Flugplätze"],["Sport","Sport"],["Museum","Museen"],["Freizeitpark","Freizeitparks"],["Hofladen","Hofläden"],["Science","Science Center"],["Schloss","Schlösser & Burgen"],["Bergwerk","Bergwerke"],["Shopping","Shoppingcenter"],["Hund","Hundetreffs"],["Lesung","Lesungen"],["Turnier","Turniere"],["Disco","Disco"],["Konzert","Konzerte"],["Frauen","Für Frauen"],["Senioren","Für Senioren"],["Modenschau","Fashion Shows"],["Parade","Paraden"],["Demo","Demonstrationen"],["Kirche","Kirchen"],["Markt","Märkte"],["Autotreff","Autotreffs"],["Kneipe","Kneipen/Gaststätten"],["Freilicht","Freilichtbühnen"],["Volksfest","Volksfeste"],["Singles","Singles"]];

  // --- Kopf
  const USED = new Set(upcoming.map(e => e.venueId));
  const VBYCITY = {}; C.venues.forEach(v => (VBYCITY[v.city] = VBYCITY[v.city] || []).push(v)); /* v423 Ladezeit: Orte je Stadt einmal gruppieren */
  const USED_CITIES = CITIES.filter(c => (VBYCITY[c] || []).some(v => USED.has(v.id)));
  const UNUSED_N = C.venues.filter(v => !USED.has(v.id)).length;
  function tsd(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,".")}
  const _vs = upcoming.map(e=>e.verifiedAt).filter(Boolean).sort(); const vMin=_vs[0]||C.dataAsOf, vMax=_vs[_vs.length-1]||C.dataAsOf;
  document.getElementById("stand").innerHTML =
    "<strong>"+tsd(upcoming.length)+" Events gefunden</strong>" /* v523 Thomas 30.10.: „Events“ statt „Veranstaltungen“ (SEO) */ /* v360 Thomas: „für Dich“ gestrichen */ /* v422 Thomas 25.10.: „Letztes Update …“ nicht mehr anzeigen */; /* v290 Thomas: „Veranstaltungen für Dich gefunden“ statt Einträge */

  // --- Filter aufbauen
  const venueSel = document.getElementById("venue");
  function fillVenues(){
    const cs = CITIES.filter(c => cityMatch(state.city, c) && USED_CITIES.includes(c));
    venueSel.innerHTML = '<option value="">Alle Locations mit Terminen</option>' + cs.map(c =>
      '<optgroup label="'+esc(c)+'">'+(VBYCITY[c] || []).filter(v => USED.has(v.id)).sort((a,b)=>a.name.localeCompare(b.name,"de"))
        .map(v => '<option value="'+esc(v.id)+'">'+esc(v.name)+'</option>').join("")+'</optgroup>').join("");
    venueSel.value = state.venue;
  }
  fillVenues();
  const cityEl = document.getElementById("cityfilter");
  const NO_EVENTS = ["Bad Salzuflen", "Bergheim", "Bocholt", "Einbeck", "Erftstadt", "Euskirchen", "Gladbeck", "Gummersbach", "Gütersloh", "Heilbronn", "Hürth", "Kerpen", "Laatzen", "Ludwigshafen am Rhein", "Recklinghausen", "Remscheid", "Salzgitter", "Sankt Augustin", "Vechta", "Viersen", "Wesel", "Willich", "Wolfenbüttel"].filter(c => !USED_CITIES.includes(c));
  // Bundesland aus dem Feld "state" der Location (Adresse laut Veranstalter), falls die Stadt oben fehlt
  C.venues.forEach(v => { if (v.state && !STATE[v.city] && !AUSLAND.has(v.city)) STATE[v.city] = v.state; });
  let openSt = "";
  const ST_LABEL = {"Mecklenburg-Vorpommern":"Meck-Pom","Nordrhein-Westfalen":"NRW"};
  const stOf = c => { const st = STATE[c] || "Weitere"; return ["Berlin","Bremen","Hamburg"].includes(st) ? "Stadtstaaten" : st; };
  const ABROAD_N = {}; upcoming.forEach(e => { const c = V[e.venueId] && V[e.venueId].city; if (AUSLAND.has(c)) ABROAD_N[c] = (ABROAD_N[c]||0) + 1; });
  const NON_EU = new Set(["USA"]);
  const EUROPE = ABROAD.filter(c => !NON_EU.has(COUNTRY[c]));
  const USA_C = ABROAD.filter(c => COUNTRY[c] === "USA");
  const ABROAD_GROUPS = [["Europa", EUROPE], ["USA", USA_C]].concat(ABROAD.filter(c => !EUROPE.includes(c) && !USA_C.includes(c)).length ? [["Welt", ABROAD.filter(c => !EUROPE.includes(c) && !USA_C.includes(c))]] : []);
  const EU_OPEN_BTN = () => { if (!EUROPE.length) return []; const o = openSt === "Europa" || EUROPE.includes(state.city); return ['<button type="button" class="chip stb'+(o ? ' open' : '')+'" data-st="Europa" aria-expanded="'+o+'">Europa</button>']; };
  function fillCities(){ const ortF = document.getElementById("ortform"), ortM = document.getElementById("ortmsg"), plzF = document.getElementById("plzform"); const radF = document.getElementById("georad"), gmsF = document.getElementById("geomsg"); /* UMKREIS-OBEN Thomas 15.11.2026: km-Knöpfe direkt unter Ortsfeld/Postleitzahl, Großstädte darunter */ /* ORT-FELD, PLZ-FELD: Formulare vor dem Neuaufbau festhalten */
    const WO_KURZ = true; const WO_GROSS = ["Berlin","Hamburg","Köln","Düsseldorf","Frankfurt am Main","Leipzig","Dresden","München","Nürnberg"]; /* WO-NUERNBERG Thomas 14.11.2026 hinter München; WO-GROSSSTAEDTE Thomas 09.11.2026: zweite Zeile unter Wo? mit diesen 8 Städten (Rest bleibt ausgeblendet) */ /* WO-KURZ Thomas 08.11.2026: unter Wo? nur Alle Städte, In meiner Nähe, Nach Postleitzahl, Ort eingeben; Stadt-/Bundesland-Knöpfe ausgeblendet (Daten, GEO, Ortssuche, KI-Suche, SEO-Seiten unverändert). Zurück = false */
    const showAbroad = state.city === AUS || AUSLAND.has(state.city);
    const selSt = state.city && !AUSLAND.has(state.city) && state.city !== AUS && state.city !== NEAR ? stOf(state.city) : "";
    const by = {}; HOME.filter(c => USED_CITIES.includes(c) && c !== "Bremerhaven").concat(NO_EVENTS).forEach(c => { const st = stOf(c); (by[st] = by[st] || []).push(c); });
    let lbl = 0; const parts = Object.keys(by).sort((a,b) => (b==="Stadtstaaten") - (a==="Stadtstaaten") || a.localeCompare(b,"de")).flatMap(st => {
      const open = st === "Stadtstaaten" || st === openSt || st === selSt;
      const head = st === "Stadtstaaten" ? ''
        : '<button type="button" class="chip stb'+(open ? ' open' : '')+'" data-st="'+esc(st)+'" aria-expanded="'+open+'">'+esc(ST_LABEL[st] || st)+'</button>'; /* v470 Thomas 25.10.: Kurzformen Meck-Pom, NRW */
      const chips = open ? by[st].sort((a,b)=>a.localeCompare(b,"de")).map(c => NO_EVENTS.includes(c)
          ? '<button class="chip sub none stcity" data-city="'+esc(c)+'" aria-pressed="false" title="Noch keine Termine mit gesicherter Quelle">'+esc(c)+'</button>'
          : '<button class="chip'+(st !== "Stadtstaaten" ? ' sub stcity' : '')+(NEW_CITIES.has(c) ? ' newcity' : '')+'" data-city="'+esc(c)+'" aria-pressed="false">'+esc(c)+'</button>') : [];
      return (st !== "Stadtstaaten" && !lbl++ ? ['<span class="stbr"></span>'] : st === "Mecklenburg-Vorpommern" ? ['<span class="stbr mvbr"></span>'] : []).concat(head ? [head] : [], chips, st !== "Stadtstaaten" && open ? ['<span class="stbr"></span>'] : []);
    });
    cityEl.innerHTML = ['<button class="chip" data-city="" aria-pressed="false">Alle Städte</button>', '<button type="button" class="chip geonear" id="geonear" aria-pressed="'+(state.city === NEAR && !nearPlz && String(nearLbl).startsWith("Ihren Standort"))+'" title="Alle Termine im Umkreis von 10, 20, 50 oder 100 km um Ihren Standort (nur nach Ihrer Zustimmung, wird nicht gespeichert)">📍 In meiner Nähe</button>' /* v317, v318 100 km */] /* PLZ-FELD Thomas 08.11.2026: Knopf „Nach Postleitzahl“ (v506) ersetzt durch das Feld #plzform direkt in der Zeile */.concat(WO_KURZ ? ['<span class="stbr wogrbr"></span>'].concat(WO_GROSS.filter(c => USED_CITIES.includes(c)).map(c => '<button class="chip wogr" data-city="'+esc(c)+'" aria-pressed="false">'+esc(c === "Frankfurt am Main" ? "Frankfurt" : c)+'</button>')) : parts)
      .concat(!WO_KURZ && ABROAD.length ? ['<span class="stbr"></span>'] : [])
      .concat((WO_KURZ ? [] : ABROAD_GROUPS).flatMap(([g, list]) => { if (!list.length) return []; const o = openSt === g || list.includes(state.city);
        return ['<button type="button" class="chip stb'+(o ? ' open' : '')+'" data-st="'+esc(g)+'" aria-expanded="'+o+'">'+esc(g)+'</button>']
          .concat(o ? list.map(c => '<button class="chip sub stcity" data-city="'+esc(c)+'" aria-pressed="false" title="'+esc(COUNTRY[c]||"")+'">'+esc(c)+'</button>').concat(['<span class="stbr"></span>']) : []); })).join("");
    const gnB = document.getElementById("geonear"); /* PLZ-FELD; ORT-VOR-PLZ Thomas 08.11.2026: erst Ortsfeld, dann Postleitzahl, Hinweis darunter */
    if (ortF) { if (gnB) gnB.after(ortF); else cityEl.appendChild(ortF); } if (plzF) { if (ortF) ortF.after(plzF); else if (gnB) gnB.after(plzF); else cityEl.appendChild(plzF); } if (ortM) (plzF || ortF || cityEl.lastChild).after(ortM); /* ORT-FELD: Hinweis direkt unter dem Feld */ { let at = ortM || plzF || ortF || cityEl.lastChild; if (radF && at) { at.after(radF); at = radF; } if (gmsF && at) at.after(gmsF); } /* UMKREIS-OBEN */ cityEl.querySelectorAll(".wogrbr,.wogr").forEach(el => cityEl.appendChild(el)); /* WO-GROSSSTAEDTE: immer letzte Zeile */
    if (WO_KURZ) { const oi = document.getElementById("ortin"); /* WO-KURZ: gewählte Stadt bzw. gewähltes Bundesland (z. B. aus „Suche mit KI“) im Ortsfeld anzeigen, da es keine Stadt-Knöpfe mehr gibt */
      if (oi && document.activeElement !== oi) { const real = state.city && state.city !== NEAR && state.city !== AUS && !WO_GROSS.includes(state.city) ? state.city : "" /* WO-GROSSSTAEDTE: gedrückter Stadt-Knopf reicht */, sel = real || (state.st ? (ST_LABEL[state.st] || state.st) : "");
        if (sel && (!oi.value || oi.dataset.auto === "1")) { oi.value = sel; oi.dataset.auto = "1"; } else if (!sel && oi.dataset.auto === "1") { oi.value = ""; oi.dataset.auto = ""; } else if (sel && oi.value && oi.dataset.auto !== "1") { /* selbst getippt: stehen lassen */ } } }
  }
  if (state.city === "Bremerhaven") state.city = "Bremen";
  fillCities();

  /* v317 Thomas: Standort -> nächste Stadt mit Terminen. Nur nach Klick und Zustimmung im Browser; Berechnung nur hier im Browser, nichts wird gespeichert oder gesendet. Stadtmitten ungefähr (eigene Angaben). */
  const geoMsg = document.getElementById("geomsg");
  const geoSay = t => { geoMsg.classList.remove("geohelp"); geoMsg.textContent = t; geoMsg.hidden = !t; if (!t) { geoRad.hidden = true; geoFail = false; } };
  const geoRad = document.getElementById("georad");
  let geoFail = false; /* IPAD-STANDORT: nach Fehler bleiben die km-Knöpfe sichtbar; Klick fragt den Standort erneut ab */
  function geoApply(){
    geoRad.querySelectorAll("[data-km]").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.km === NEAR_KM)));
    if (state.city !== NEAR || !nearMe) return;
    geoMsg.classList.remove("geohelp"); geoFail = false; /* IPAD-STANDORT */
    const used = USED_CITIES.filter(c => GEO[c] && geoKm(nearMe, GEO[c]) <= NEAR_KM);
    if (state.venue && !cityMatch(state.city, V[state.venue].city)) state.venue = "";
    fillCities(); fillVenues(); render();
    if (!used.length) { let best = "", bd = Infinity; USED_CITIES.forEach(c => { if (!GEO[c]) return; const d = geoKm(nearMe, GEO[c]); if (d < bd) { bd = d; best = c; } });
      geoMsg.textContent = "Im Umkreis von " + NEAR_KM + " km um " + nearLbl + " liegen noch keine Termine vor." + (best ? " Nächste Stadt mit Terminen: " + best + " (ca. " + Math.round(bd) + " km)." : ""); geoMsg.hidden = false; return; }
    geoMsg.textContent = "Termine im Umkreis von " + NEAR_KM + " km um " + nearLbl + " (" + used.length + (used.length === 1 ? " Ort" : " Orte") + ")."; geoMsg.hidden = false;
  }
  function geoCenter(city, km){ nearGps = false; nearPlz = ""; nearMe = GEO[city]; nearLbl = city; NEAR_KM = km; openSt = ""; state.st = ""; state.city = NEAR; geoRad.hidden = false; geoApply(); } /* v324: Umkreis um eine Stadt (Intelligente Suche) */
  /* v506 Thomas 27.10.: Umkreis um eine Postleitzahl. Mittelpunkt nur aus den eigenen Orten im Katalog mit dieser PLZ (keine fremde PLZ-Datenbank):
     genaue PLZ, sonst die längste übereinstimmende Anfangsfolge (mind. 3 Ziffern); Koordinaten des Ortes bzw. der Stadtmitte aus GEO. */
  function plzCenter(p){
    const de = C.venues.filter(v => !v.country && /^\d{5}$/.test(String(v.postalCode||"")));
    for (let n = p.length; n >= 3; n--) { const pre = p.slice(0, n);
      const hit = de.filter(v => String(v.postalCode).startsWith(pre)); const pts = [], cities = new Set();
      hit.forEach(v => { const g = (typeof v.latitude === "number" && typeof v.longitude === "number") ? [v.latitude, v.longitude] : GEO[v.city]; if (g) { pts.push(g); cities.add(v.city); } });
      if (pts.length) return { c: [pts.reduce((a,g) => a + g[0], 0) / pts.length, pts.reduce((a,g) => a + g[1], 0) / pts.length], pre, exact: n === 5, cities: [...cities].sort((a,b) => a.localeCompare(b,"de")) };
    }
    return null;
  }
  plzForm.addEventListener("submit", e => { e.preventDefault(); const p = plzIn.value.replace(/\D/g, "");
    if (p.length !== 5) { geoMsg.textContent = "Bitte eine fünfstellige Postleitzahl eingeben."; geoMsg.hidden = false; plzIn.focus(); return; }
    const r = plzCenter(p);
    if (!r) { geoRad.hidden = true; geoMsg.textContent = "Für die Postleitzahl " + p + " kennen wir noch keine Orte. Bitte wählen Sie eine Stadt aus."; geoMsg.hidden = false; return; }
    const cs = r.cities.length > 3 ? r.cities.slice(0, 3).join(", ") + " …" : r.cities.join(", ");
    nearGps = false; nearPlz = p; nearMe = r.c; nearLbl = (r.exact ? "PLZ " + p : "PLZ " + p + " (Gebiet " + r.pre + "…)") + (cs ? " – " + cs : "");
    openSt = ""; state.st = ""; state.city = NEAR; geoRad.hidden = false; kisHome = { t: "rad", c: r.c, km: NEAR_KM, lbl: nearLbl, plz: p }; /* NAEHE-OHNE-ORT */ geoApply(); });
  cityEl.addEventListener("click", e => {
    if (e.target.closest("#geoplz")) { plzForm.hidden = !plzForm.hidden; const b = document.getElementById("geoplz"); if (b) b.setAttribute("aria-expanded", String(!plzForm.hidden)); if (!plzForm.hidden) plzIn.focus(); return; }
    if (e.target.closest("[data-city],[data-st]")) { geoWant = false; /* GEO-ABBRUCH */ nearPlz = ""; plzForm.hidden = true; kisHome = null; /* NAEHE-OHNE-ORT */ } });
  geoRad.addEventListener("click", e => { const b = e.target.closest("[data-km]"); if (!b) return; NEAR_KM = +b.dataset.km; if (nearGps || geoFail) { const g = document.getElementById("geonear"); if (g) { g.click(); return; } } geoApply(); }); /* v440 Thomas: auch beim Umkreis-Wechsel Standort neu abfragen */
  geoMsg.addEventListener("click", e => { if (!e.target.closest("#geotoplz")) return; plzForm.hidden = false; const b = document.getElementById("geoplz"); if (b) b.setAttribute("aria-expanded", "true"); plzIn.focus(); }); /* IPAD-STANDORT */
  cityEl.addEventListener("click", e => { if (!e.target.closest("#geonear")) return;
    if (!navigator.geolocation) { geoSay("Ihr Browser kann den Standort nicht ermitteln. Bitte wählen Sie eine Stadt aus."); return; }
    geoSay("Standort wird ermittelt …");
    geoRad.hidden = false;
    /* v438 Thomas 25.10.: Standort bei JEDEM Klick neu abfragen, nichts zwischenspeichern (vorher maximumAge 10 Min. und ungenaue Ortung) */
    nearMe = null; geoWant = true; /* GEO-ABBRUCH */
    const geoOk = pos => {
      if (!geoWant) { geoSay(""); kisGeoCb = null; return; } /* GEO-ABBRUCH: Nutzer hat inzwischen anders gewählt */
      geoFail = false; geoMsg.classList.remove("geohelp"); nearMe = [pos.coords.latitude, pos.coords.longitude]; nearGps = true; kisHome = null; kisGeoDenied = false; /* NAEHE-OHNE-ORT */ nearPlz = ""; plzForm.hidden = true;
      let nc = "", nd = Infinity; Object.keys(GEO).forEach(c => { const d = geoKm(nearMe, GEO[c]); if (d < nd) { nd = d; nc = c; } });
      nearLbl = "Ihren Standort" + (nc && nd <= 30 ? " bei " + nc : "");
      openSt = ""; state.st = ""; state.city = NEAR;
      geoApply();
      if (kisGeoCb) { const f = kisGeoCb; kisGeoCb = null; f.ok(); } /* Thomas 01.11.2026: Suche mit KI „in der Nähe“ nach Standortfreigabe neu auswerten */
    };
    const geoErr = err => { const viaKis = !!kisGeoCb;
      if (viaKis) { geoRad.hidden = true; geoSay(err && err.code === 1 ? "Standort nicht freigegeben. Bitte wählen Sie eine Stadt aus." : "Standort konnte nicht ermittelt werden. Bitte wählen Sie eine Stadt aus."); }
      else { /* IPAD-STANDORT Thomas 02.11.2026: vorher verschwanden die km-Knöpfe ohne Erklärung, wenn Safari den Standort nicht freigab */
        geoFail = true; geoRad.hidden = false;
        const ua = navigator.userAgent || "", ios = /iP(ad|hone|od)/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1), dev = /iPhone|iPod/.test(ua) ? "iPhone" : "iPad";
        const again = " Danach noch einmal auf „📍 In meiner Nähe“ oder einen Umkreis tippen.";
        let h = err && err.code === 1
          ? (ios ? "<strong>Ihr " + dev + " gibt den Standort für diese Seite nicht frei.</strong> So schalten Sie ihn ein:<ol><li><em>Einstellungen → Datenschutz &amp; Sicherheit → Ortungsdienste</em>: Ortungsdienste einschalten, dann <em>Safari-Websites</em> antippen und „Beim Verwenden der App“ wählen (nicht „Nie“).</li><li>In Safari links in der Adressleiste auf das Symbol „aA“ bzw. das Seitenmenü tippen → <em>Website-Einstellungen</em> → <em>Standort</em> → „Fragen“ oder „Erlauben“.</li></ol>" + again
                 : "<strong>Ihr Browser gibt den Standort für diese Seite nicht frei.</strong> Bitte erlauben Sie den Standort in den Website-Einstellungen (meist über das Symbol links in der Adressleiste)." + again)
          : "<strong>Ihr Standort konnte nicht ermittelt werden.</strong> " + (ios ? "Bitte prüfen Sie, ob unter <em>Einstellungen → Datenschutz &amp; Sicherheit → Ortungsdienste</em> die Ortungsdienste eingeschaltet sind." : "Eventuell sind die Ortungsdienste des Geräts ausgeschaltet.") + again;
        geoMsg.innerHTML = h + ' Oder einfach: <button type="button" class="geobig" id="geotoplz">Postleitzahl eingeben</button>'; geoMsg.classList.add("geohelp"); geoMsg.hidden = false; }
      if (state.city === NEAR && !nearMe) { state.city = ""; fillCities(); fillVenues(); render(); } /* 01.11.: vorher blieb „In meiner Nähe“ ohne Standort aktiv = leere Liste */
      if (kisGeoCb) { const f = kisGeoCb; kisGeoCb = null; f.fail(err); } };
    { const pre = window.__ezGeoPre; window.__ezGeoPre = null; /* NAEHE-SOFORT Thomas 15.11.2026: Standort wurde schon beim Tippen (vor dem Laden der Termine) abgefragt – Ergebnis übernehmen statt ohne Fingertipp neu zu fragen (Safari) */
      if (pre && Date.now() - pre.t < 90000) { const use = () => { if (pre.pos) geoOk(pre.pos); else if (pre.err && pre.err.code === 1) geoErr(pre.err); else navigator.geolocation.getCurrentPosition(geoOk, geoErr, { enableHighAccuracy:false, timeout:15000, maximumAge:0 }); }; if (pre.done) use(); else pre.cbs.push(use); return; } }
    navigator.geolocation.getCurrentPosition(geoOk, err => {
      if (err && err.code === 1) return geoErr(err);
      navigator.geolocation.getCurrentPosition(geoOk, geoErr, { enableHighAccuracy:false, timeout:15000, maximumAge:0 });
    }, { enableHighAccuracy:true, timeout:15000, maximumAge:0 });
  });
  cityEl.addEventListener("click", e => { const t = e.target.closest("[data-st]"); if (t) { openSt = openSt === t.dataset.st ? "" : t.dataset.st; state.st = openSt; if (state.st) { state.city = ""; state.venue = ""; store.set("mb-city", ""); } fillCities(); render(); return; } const b = e.target.closest("[data-city]"); if(!b) return; openSt = ""; state.st = "";
    state.city = b.dataset.city; store.set("mb-city", state.city); geoSay("");
    if (state.venue && !cityMatch(state.city, V[state.venue].city)) state.venue = "";
    fillCities(); fillVenues(); render(); });
  const rangesEl = document.getElementById("ranges");
  rangesEl.innerHTML = Object.entries(RANGES).map(([k,r]) => '<button class="chip" data-range="'+k+'" aria-pressed="'+(k===state.range)+'">'+r.label+'</button>').join(""); /* WANN-MEHR Thomas 27.11.2026: 60/90/120/180 Tage hinter „Mehr“ direkt nach „30 Tage“ (wie „Mehr“ bei Was?) */ { const RM = ["w60","w90","w120","w180"], mbs = [...rangesEl.querySelectorAll("[data-range]")].filter(b => RM.includes(b.dataset.range)); if (mbs.length) { const btn = document.createElement("button"); btn.type = "button"; btn.className = "chip catmore-btn rangemore-btn"; btn.id = "rangemore-btn"; btn.setAttribute("aria-pressed","false"); btn.setAttribute("aria-expanded","false"); btn.setAttribute("aria-controls","rangemore"); btn.title = mbs.map(b => b.textContent.trim()).join(", "); btn.innerHTML = 'Mehr<span class="cm-pf" aria-hidden="true">▾</span>'; const box = document.createElement("div"); box.id = "rangemore"; box.className = "rangemore"; box.hidden = true; box.setAttribute("aria-label","Weitere Zeiträume"); mbs.forEach(b => box.appendChild(b)); const w30 = rangesEl.querySelector('[data-range="w30"]'); (w30 || rangesEl.lastElementChild).after(btn); btn.after(box); btn.addEventListener("click", e => { e.stopPropagation(); window.__rmOpen = !window.__rmOpen; render(); }); } }
  const CATERERS = C.venues.filter(v => v.kind === "catering");
  const SPIELPARKS = C.venues.filter(v => v.kind === "indoorspielpark");
  const catEl = document.getElementById("cats");
  catEl.innerHTML = '<button class="chip" data-cat="" aria-pressed="true">Alles</button>' +
    CATS.filter(([k]) => upcoming.some(e => catMatch(e, k)) || (k === "Flughafen" && C.venues.some(v => v.kind === "flughafen")) || (k === "Freizeitpark" && C.venues.some(v => v.kind === "freizeitpark")) || (k === "Hofladen" && C.venues.some(v => v.kind === "hofladen")) || (k === "Science" && C.venues.some(v => v.sciencecenter))).slice().sort((a,b) => a[1].localeCompare(b[1],"de")) /* v305 Thomas: Musik alphabetisch einordnen */.map(([k,l]) => '<button class="chip" data-cat="'+esc(k)+'" aria-pressed="false">'+esc(l)+'</button>').join("") +
    /* v239 Thomas: Catering wieder gelöscht */
    '' + /* Thomas 25.10.2026: Reiter Indoor-Spielparks aufgelöst, Spielparks und ihre Termine stehen unter Für Kinder */
    '<span class="agebr" aria-hidden="true"></span>' + AGES.filter(a => upcoming.some(e => agesOf(e).has(a))).map(a => '<button class="chip" data-age="'+a+'" aria-pressed="false">Ü'+a+'</button>').join("") +
    (upcoming.some(isA16) ? '<button class="chip" data-flag="a16" aria-pressed="false" title="Nur Termine, bei denen der Veranstalter ausdrücklich ab 16 Jahren angibt">ab 16</button>' : '') +
    (upcoming.some(isFree) ? '<button class="chip" data-flag="free" aria-pressed="false" title="Nur Termine, bei denen der Veranstalter ausdrücklich freien Eintritt angibt">Kostenlos</button>' : '');
  { const sp = catEl.querySelector('[data-cat="Spielpark"]'); if (sp) { const nx = [...catEl.querySelectorAll("[data-cat]")].find(x => x !== sp && x.dataset.cat && x.textContent.trim().localeCompare(sp.textContent.trim(),"de") > 0); if (nx) nx.before(sp); } } // v306 Thomas: Indoor-Spielparks alphabetisch
  { const fb = catEl.querySelector('[data-flag="free"]'), kb = [...catEl.querySelectorAll("[data-cat]")].find(x => x.textContent.trim() === "Konzerte"); if (fb && kb) kb.after(fb); } // v235 kostenlos hinter Konzerte
  /* MEHR-REITER Thomas 01.11.2026: diese Rubriken stehen unter „Mehr“, bleiben einzeln wählbar */
  const CAT_MORE = ["Kino" /* KINO-MEHR Thomas 13.11.2026: Kino unter „Mehr“ */,"Bergwerk","Demo","Flughafen","Hofladen","Hund","Jobbörse","Kirche","Shopping","Turnier","Senioren","Parade","Sternwarte","Autotreff","Modenschau","Freizeitpark","Schloss","Frauen","Lesung","Planetarium","Tag der offenen Tür","Science","Kneipe","Freilicht","Volksfest","Singles"]; /* MEHR-REITER7 Thomas 01.11. 22:18: auch Tag der offenen Tür, Science Center */ /* MEHR-REITER6 Thomas 01.11. 22:13: auch Lesungen, Planetarien */ /* MEHR-REITER5 Thomas 01.11. 22:07: auch Für Frauen und Kostenlos */ /* MEHR-REITER4 Thomas 01.11. 22:06: auch Autotreffs, Fashion Shows, Freizeitparks, Schlösser & Burgen */ /* MEHR-REITER2 Thomas 01.11. 21:57: auch Für Senioren, Paraden, Sternwarten, Ü60, ab 16 */ let catMoreOpen = false, catMoreLast = "";
  { const mb = CAT_MORE.map(k => catEl.querySelector('[data-cat="'+k+'"]')).filter(Boolean).sort((a,b) => a.textContent.trim().localeCompare(b.textContent.trim(),"de")).concat([catEl.querySelector('[data-flag="free"]'), catEl.querySelector('[data-age="40"]'), catEl.querySelector('[data-age="50"]'), catEl.querySelector('[data-age="60"]'), /* MEHR-REITER8 Thomas 01.11. 22:24: auch Ü40, Ü50 */ catEl.querySelector('[data-flag="a16"]')].filter(Boolean));
    if (mb.length) { const btn = document.createElement("button"); btn.type = "button"; btn.className = "chip catmore-btn"; btn.id = "catmore-btn"; btn.dataset.more = "1"; btn.setAttribute("aria-pressed","false"); btn.setAttribute("aria-expanded","false"); btn.setAttribute("aria-controls","catmore"); btn.title = mb.map(b => b.textContent.trim()).join(", "); btn.innerHTML = 'Mehr<span class="cm-pf" aria-hidden="true">▾</span>';
      const box = document.createElement("div"); box.id = "catmore"; box.className = "catmore"; box.hidden = true; box.setAttribute("aria-label","Weitere Rubriken"); mb.forEach(b => box.appendChild(b));
      catEl.appendChild(btn); btn.after(box); /* MEHR-REITER3 Thomas 01.11. 22:00: „Mehr“ ganz ans Ende unter Was? */ } }
  catEl.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.more) { catMoreOpen = !catMoreOpen; render(); return; } /* MEHR-REITER */
    if (b.dataset.cat !== undefined && !CAT_MORE.includes(b.dataset.cat)) catMoreOpen = false; /* MEHR-REITER: Hauptrubrik gewählt → „Mehr“ zuklappen */
    if (b.dataset.flag) { state[b.dataset.flag] = !state[b.dataset.flag]; } else if (b.dataset.age) { state.age = state.age === b.dataset.age ? "" : b.dataset.age; } else if (b.dataset.dm) { const an = state.dm; state.genres.clear(); state.sz = false; state.dm = !an; /* MUSIK-EINZELN */ } else if (b.dataset.sz) { const an = state.sz; state.genres.clear(); state.dm = false; state.sz = !an; /* MUSIK-EINZELN */ } else { state.cat = b.dataset.cat; if (state.cat !== "Musik") state.genres.clear(); }
    render();
  });
  const present = new Set(upcoming.map(e => e.genre).filter(Boolean)); Object.entries(TAGG).forEach(([g,t]) => { if (upcoming.some(e => (e.tags||[]).includes(t))) present.add(g); });
  const genresEl = document.getElementById("genres");
  genresEl.innerHTML = GENRES.concat(Object.keys(TAGG)).filter(g => present.has(g)).sort((a,b) => (a==="Sonstiges") - (b==="Sonstiges") || a.localeCompare(b,"de")).map(g => '<button class="chip" data-genre="'+esc(g)+'" aria-pressed="false">'+esc(g)+'</button>').join("") +
    (upcoming.some(e => (e.tags||[]).includes("depeche-mode")) ? '<button class="chip dm" data-dm="1" aria-pressed="false">Depeche Mode</button>' : '') +
    (upcoming.some(e => (e.tags||[]).includes("schwarze-szene")) ? '<button class="chip dm" data-sz="1" aria-pressed="false">Schwarze Szene</button>' : '');

  document.getElementById("q").addEventListener("input", e => { state.q = e.target.value; render(); });
  const ftIn = ["ftwann","ftwas","ftwo"].map(id => document.getElementById(id)), ftMsg = document.getElementById("ftmsg"); let ftT = 0;
  const fmtD = d => WD[d.getDay()]+" "+d.getDate()+"."+(d.getMonth()+1)+"."+d.getFullYear();
  function ftApply(){
    const w = ftWhen(ftIn[0].value); ft.b = Array.isArray(w) ? w : null;
    ft.what = ftWords(ftIn[1].value);
    ft.where = nz(ftIn[2].value).replace(/\s+/g," ").trim(); ft.whereW = nz(ftIn[2].value).split(/[^a-z0-9|-]+/).filter(w => w && !FT_STOP.has(w));
    if (ft.where && !ft.whereW.length) ft.where = "";
    const msg = w === "?" ? "„"+ftIn[0].value.trim()+"“ als Zeitangabe nicht erkannt. Beispiele: heute, morgen, Wochenende, Samstag, 24.12., 1.11.–15.11., November, 14 Tage."
      : (w ? "Wann: "+(w[0].getTime() === w[1].getTime() ? fmtD(w[0]) : fmtD(w[0])+" bis "+fmtD(w[1])) : "");
    ftMsg.textContent = msg; ftMsg.hidden = !msg; render();
  }

  /* v322 Thomas: Intelligente Suche = ein Freitextfeld für Wann, Was und Wo. Zerlegt den Satz im Browser und sucht NUR im eigenen Katalog (keine Internet-Ergebnisse, keine erfundenen Termine). */
  const kisIn = document.getElementById("kisq"), kisMsg = document.getElementById("kismsg");
  /* KIS-NAEHE Thomas 01.11.2026: alle üblichen Umschreibungen für „in der Nähe“ (Gegend, Umgebung, umzu, bei mir, ums Eck, nicht weit, hier …) = erst Standort abfragen */
  const KIS_NEAR_S = "(?:^|\\s)(?:in\\s+der\\s+naechsten\\s+umgebung|in\\s+der\\s+naeheren\\s+umgebung|in\\s+meiner\\s+nachbarschaft|in\\s+der\\s+naeheren\\s+gegend|bei\\s+mir\\s+in\\s+der\\s+naehe|bei\\s+uns\\s+in\\s+der\\s+naehe|in\\s+der\\s+nachbarschaft|nicht\\s+weit\\s+entfernt|in\\s+meinem\\s+stadtteil|in\\s+unserer\\s+umgebung|hier\\s+in\\s+der\\s+gegend|um\\s+meinen\\s+standort|an\\s+meinem\\s+standort|in\\s+unserem\\s+viertel|in\\s+meiner\\s+umgebung|zu\\s+fuss\\s+erreichbar|ganz\\s+in\\s+der\\s+naehe|wo\\s+ich\\s+gerade\\s+bin|in\\s+unserer\\s+region|hier\\s+in\\s+der\\s+naehe|nicht\\s+so\\s+weit\\s+weg|in\\s+unserer\\s+gegend|in\\s+meinem\\s+viertel|bei\\s+uns\\s+zu\\s+hause|in\\s+meiner\\s+region|in\\s+meinem\\s+umfeld|in\\s+unserer\\s+naehe|bei\\s+mir\\s+zu\\s+hause|in\\s+meiner\\s+gegend|von\\s+zu\\s+hause\\s+aus|meinem\\s+standort|in\\s+meiner\\s+naehe|in\\s+meiner\\s+stadt|bei\\s+uns\\s+zuhause|in\\s+unserer\\s+ecke|von\\s+zuhause\\s+aus|bei\\s+mir\\s+zuhause|in\\s+der\\s+umgebung|in\\s+deiner\\s+naehe|in\\s+meiner\\s+ecke|in\\s+meinem\\s+kiez|nicht\\s+weit\\s+weg|in\\s+ihrer\\s+naehe|wo\\s+wir\\s+wohnen|in\\s+der\\s+gegend|in\\s+der\\s+region|um\\s+mich\\s+herum|nahe\\s+zu\\s+hause|nicht\\s+zu\\s+weit|in\\s+meinem\\s+ort|in\\s+reichweite|nicht\\s+so\\s+weit|mein\\s+standort|nachbarschaft|nahe\\s+bei\\s+uns|in\\s+laufweite|hier\\s+vor\\s+ort|nahe\\s+zuhause|in\\s+der\\s+naehe|um\\s+uns\\s+herum|wo\\s+ich\\s+wohne|nahe\\s+bei\\s+mir|rund\\s+um\\s+mich|fusslaeufig|um\\s+zu\\s+hause|von\\s+mir\\s+aus|um\\s+die\\s+ecke|in\\s+der\\s+ecke|um\\s+mich\\s+rum|im\\s+umkreis|um\\s+zuhause|im\\s+viertel|nicht\\s+weit|um\\s+uns\\s+rum|wo\\s+ich\\s+bin|ringsherum|kurze\\s+wege|im\\s+umland|drumherum|im\\s+umfeld|umgegend|nah\\s+dran|umgebung|und\\s+umzu|in\\s+naehe|standort|nahebei|ringsum|umkreis|bei\\s+mir|vor\\s+ort|rund\\s+um|ums\\s+eck|im\\s+kiez|bei\\s+uns|um\\s+mich|unweit|gegend|um\\s+uns|umland|naehe|nahe|hier|umzu|nah|um\\s+zu|naechstgelegene?[nrs]?|umliegende?[nrs]?)(?=\\s|$)"; const KIS_NEAR = new RegExp(KIS_NEAR_S), KIS_NEAR_G = new RegExp(KIS_NEAR_S, "g");
  let _kisA = null; const kisAlias = () => _kisA || (_kisA = (() => { const n = {}; upcoming.forEach(e => { const v = V[e.venueId]; if (v) n[v.city] = (n[v.city]||0) + 1; });
    const m = new Map(); const put = (a, c) => { a = a.trim(); if (a.length < 3) return; const o = m.get(a); if (!o || (n[c]||0) > (n[o]||0)) m.set(a, c); };
    CITIES.forEach(c => { if (!(n[c] > 0)) return; const z = nz(c); put(z, c); put(z.replace(/\s*\(.*\)\s*/g," ").replace(/\s+(am|an der|an|im|in der|ob der|vor der)\s.*$/,""), c); });
    [...new Set(Object.values(STATE))].forEach(st => { put(nz(st), st); if (!CITIES.includes(st)) m.set(nz(st), st); }); /* v548: Bundesland vor Stadtkurzform („Brandenburg“ ≠ Brandenburg an der Havel) */
    /* v547 Thomas 31.10.: Abkürzungen der Bundesländer („Techno NRW“) */
    const LAND = {"nrw":"Nordrhein-Westfalen","nds":"Niedersachsen","bw":"Baden-Württemberg","bawue":"Baden-Württemberg","rlp":"Rheinland-Pfalz","mv":"Mecklenburg-Vorpommern","meck-pom":"Mecklenburg-Vorpommern","meckpom":"Mecklenburg-Vorpommern","macpom":"Mecklenburg-Vorpommern","mac-pom":"Mecklenburg-Vorpommern","mac pom":"Mecklenburg-Vorpommern","mackpom":"Mecklenburg-Vorpommern","mackpomm":"Mecklenburg-Vorpommern","meckpomm":"Mecklenburg-Vorpommern","meck-pomm":"Mecklenburg-Vorpommern","meck pom":"Mecklenburg-Vorpommern","meck pomm":"Mecklenburg-Vorpommern","maeckpom":"Mecklenburg-Vorpommern","maeckpomm":"Mecklenburg-Vorpommern","maeck-pomm":"Mecklenburg-Vorpommern","mecpom":"Mecklenburg-Vorpommern","mec-pom":"Mecklenburg-Vorpommern","mecpomm":"Mecklenburg-Vorpommern","mecklenburg vorpommern":"Mecklenburg-Vorpommern","m-v":"Mecklenburg-Vorpommern","nordrhein westfalen":"Nordrhein-Westfalen","nordrheinwestfalen":"Nordrhein-Westfalen","n-r-w":"Nordrhein-Westfalen","niedersachen":"Niedersachsen","schleswig holstein":"Schleswig-Holstein","rheinland pfalz":"Rheinland-Pfalz","sachsen anhalt":"Sachsen-Anhalt","baden-wuertemberg":"Baden-Württemberg","baden wuertemberg":"Baden-Württemberg","bawu":"Baden-Württemberg","mecklenburg":"Mecklenburg-Vorpommern","vorpommern":"Mecklenburg-Vorpommern","sh":"Schleswig-Holstein","holstein":"Schleswig-Holstein","lsa":"Sachsen-Anhalt","nordrhein-westfalen":"Nordrhein-Westfalen","nordrhein westfalen":"Nordrhein-Westfalen","baden wuerttemberg":"Baden-Württemberg","bayern":"Bayern","freistaat bayern":"Bayern"};
    const stv = new Set(Object.values(STATE)); Object.entries(LAND).forEach(([a, st]) => { if (stv.has(st) && !m.has(a)) m.set(a, st); }); return [...m.entries()].sort((a,b) => b[0].length - a[0].length); })());
  const KIS_WHEN = [
    /\b(?:von\s+|vom\s+|ab\s+)?(?:heute|morgen|uebermorgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\s+bis\s+(?:heute|morgen|uebermorgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\b/, /* v549 Thomas 31.10.: „heute und morgen“, „Samstag und Sonntag“ als ein Zeitraum */
    /\b\d{1,2}\.\d{1,2}\.?(?:\d{2,4})?\s*(?:-|–|bis)\s*\d{1,2}\.\d{1,2}\.?(?:\d{2,4})?/,
    /\b(?:(?:ab|von|vom)\s+(?:\d{1,2}\.\d{1,2}\.?(?:\d{2,4})?|\d{1,2}\.?\s*(?:januar|februar|maerz|april|mai|juni|juli|august|september|oktober|november|dezember)|(?:januar|februar|maerz|april|mai|juni|juli|august|september|oktober|november|dezember)|heute|morgen)\s+)?bis\s+(?:zum\s+|zur\s+|einschliesslich\s+|inklusive\s+|ende\s+(?:des\s+|der\s+)?)?(?:\d{1,2}\.\d{1,2}\.?(?:\d{2,4})?|\d{1,2}\.?\s*(?:januar|februar|maerz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\s+(?:20)?\d\d)?|(?:januar|februar|maerz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\s+(?:20)?\d\d)?|(?:kw|kalenderwoche)\s*\d{1,2}|(?:diese[nrs]?\s+|naechste[nrs]?\s+|kommende[nrs]?\s+)?(?:wochenende|woche|monat|monatsende|jahr|jahresende|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|(?:in\s+)?\d{1,3}\s*(?:tagen|tage|tag|wochen|woche)|heute|morgen|uebermorgen|silvester|heiligabend|weihnachten)\b/, /* v423 Thomas: „bis …“ = von heute bis einschließlich */
    /\b\d{1,2}\.\d{1,2}\.(?:\d{4}|\d{2}\b)?/,
    /\b(?:am\s+)?(?:diese[ns]?\s+|naechste[ns]?\s+|kommende[ns]?\s+)?(?:wochenende|woche|monat)\b/,
    /\b(?:heute|morgen|uebermorgen)(?:\s+(?:abend|nachmittag|vormittag|frueh|mittag|nacht))?\b/, /\b(?:heute abend|jetzt|gleich|tonight|today)\b/,
    /\b(?:am\s+)?(?:naechste[ns]?\s+|kommende[ns]?\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)(?:abend|nachmittag)?\b/,
    /\b(?:in\s+den\s+)?(?:naechsten\s+)?\d{1,3}\s*(?:tagen|tage|tag|wochen|woche)\b/,
    /\b(?:\d{1,2}\.?\s*)?(?:im\s+)?(?:januar|februar|maerz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\s+(?:20)?\d\d)?\b/, /\b(?:kw|kalenderwoche)\s*\d{1,2}\b/,
    /\b(?:an\s+)?(?:silvester|heiligabend|weihnachten)\b/ ];
  const KIS_PLZ1 = /(?:\b(?:im|in|aus|dem|den|der|zwischen)\s+)*\b(?:postleitzahl(?:en)?|plz)(?:[\s-]*(?:bereichs?|bereichen|gebiets?|gebieten|raum|zonen?|regionen?))?(?:\s+(?:von|ab|mit|beginnend mit|zwischen))?\s*(\d{1,5})(?:er|x{1,4})?(?:\s*(-|–|bis|und|oder|\/)\s*(\d{1,5})(?:er|x{1,4})?)?(?![0-9a-z])/;
  const KIS_PLZ2 = /(?:\b(?:im|in|aus|dem|den|der|zwischen)\s+)*\b(\d{1,5})(?:er|x{1,4})?(?:\s*(-|–|bis|und|oder|\/)\s*(\d{1,5})(?:er|x{1,4})?)?(?:\s*|-)(?:postleitzahl(?:en)?|plz)(?:[\s-]*(?:bereichs?|bereichen|gebiets?|gebieten|raum|zonen?|regionen?))?(?![0-9a-z])/;
  /* KIS-ORTE Thomas 01.11.2026 („Kinderveranstaltungen in Fisbek“ = Visbek, 5.977 Einwohner im Ortskern, fand nichts): eigenes Ortsverzeichnis
     (Städte/Gemeinden + Stadtteile großer Städte, aus eigenem Wissen, keine fremde Datenbank) im Block #ezorte. Schreibweisen/Tippfehler über einen Lautschlüssel
     („Fisbek“, „Fisbeck“ → Visbek). Kleiner Ort ohne eigene Termine = Umkreis 20 km, dann 50/100/200 km (nie leer). Stadtteil = seine Stadt („Fischbek“ → Hamburg). */
  const KIS_ST = {NI:"Niedersachsen",HB:"Bremen",HH:"Hamburg",SH:"Schleswig-Holstein",MV:"Mecklenburg-Vorpommern",BB:"Brandenburg",BE:"Berlin",ST:"Sachsen-Anhalt",SN:"Sachsen",TH:"Thüringen",NW:"Nordrhein-Westfalen",HE:"Hessen",RP:"Rheinland-Pfalz",SL:"Saarland",BW:"Baden-Württemberg",BY:"Bayern"};
  /* häufige Wörter, die nur mit „in/bei/aus …“ davor als Ort gelten („Kirchen“ = Reiter, nicht Kirchen (Sieg)) */
  const KIS_OSTOP = /^(?:berg|lage|sinn|much|haar|korb|mauer|wehr|moos|rain|lauf|halle|hof|murr|elz|lam|kall|owen|titz|laer|horn|buch|list|lind|eil|poll|brueck|thon|quelle|werden|weiss|kalk|rath|reform|senne|erle|hassel|viertel|wik|pries|vorwerk|lehen|bult|hamm|neuland|eller|hafen|zentrum|mitte|altstadt|innenstadt|neustadt|stadtmitte|tiergarten|westend|ostend|nordend|lindenhof|gartenstadt|weiden|wahn|lehe|heide|bergen|essen|kirchen|weil|senden|kamen|kirchheim|garten|markt|sommer|winter|linden|kreuz|brand|forst|insel|stein)$/;
  /* Lautschlüssel: v=f, ph=f, ck/c=k, dt/th=t, tz=z, y/ie=i, stummes h, Doppelbuchstaben */
  const kisKey = s => nz(s).replace(/[^a-z0-9 ]+/g, " ").replace(/ph/g, "f").replace(/v/g, "f").replace(/ck/g, "k").replace(/c(?=[aouklrt]|$)/g, "k").replace(/dt|th/g, "t").replace(/tz/g, "z").replace(/y/g, "i").replace(/ie/g, "i").replace(/([aeiou])h(?![aeiou])/g, "$1").replace(/(.)\1+/g, "$1").replace(/\s+/g, " ").trim();
  let _kisO = null, _kisOP = null;
  function kisOrteLoad(){ if (_kisO) return Promise.resolve(_kisO); if (_kisOP) return _kisOP;
    const el = document.getElementById("ezorte"), src = el && el.getAttribute("data-src");
    _kisOP = (el && src && !el.textContent.trim() ? fetch(src).then(r => r.ok ? r.text() : "").catch(() => "") : Promise.resolve(el ? el.textContent : "")).then(t => (_kisO = kisOrteParse(t)));
    return _kisOP; }
  function kisOrteParse(txt){
    const cat = new Set(kisAlias().map(x => x[1])), catA = new Set(kisAlias().map(x => x[0])), stv = new Set(Object.values(STATE)); /* Orte mit Terminen kennt kisAlias schon */
    const ent = [], put = new Map(), keys = new Map(), byN = new Map();
    /* Rang: 3 voller Gemeindename, 2 Stadtteil ohne Zusatz, 1 Kurzform (ohne Klammer/„am …“), 0 Stadtteil-Zusatzform */
    const add = (a, e, r) => { a = a.replace(/\s+/g, " ").trim(); if (a.length < 3 || catA.has(a)) return; const o = put.get(a); if (!o || r > o.r) put.set(a, { e, r }); };
    const short = n => nz(n).replace(/\s*\(.*\)\s*/g, " ").replace(/\/.*$/, "").replace(/\s+(am|an der|an|im|in der|in|ob der|vor der|vorm|bei|auf der|unter|ob)\s.*$/, "").trim();
    let sec = "O";
    String(txt || "").split("\n").forEach(l => { l = l.trim(); if (!l) return; if (l === "#T") { sec = "T"; return; } const p = l.split("|");
      if (sec === "O") { const n = p[0]; if (cat.has(n)) return; const e = { n, c: [+p[1], +p[2]], st: KIS_ST[p[3]] || "" }; ent.push(e); byN.set(n, e); add(nz(n), e, 3); add(nz(n).replace(/-/g, " "), e, 3); add(short(n), e, 1); }
      else { const n = p[0], city = p[1]; if (!cat.has(city)) { const pe = byN.get(city) || (GEO[city] && STATE[city] ? { c: GEO[city], st: STATE[city] } : null); if (!pe) return; /* Ortsteil eines Ortes ohne Termine: Umkreis um den Ort */
          const e = { n: n.replace(/\s*\(.*\)\s*$/, "") + " (" + city + ")", c: pe.c, st: pe.st }; ent.push(e); const b = nz(n.replace(/\s*\(.*\)\s*$/, ""));
          if (/\(/.test(n)) { add(b + " " + nz(city), e, 0); add(nz(city) + "-" + b, e, 0); } else add(b, e, 2); return; } const e = { n: n.replace(/\s*\(.*\)\s*$/, ""), city }; ent.push(e); const b = nz(e.n), cz = nz(city);
        if (/\(/.test(n)) { add(b + " " + cz, e, 0); add(cz + " " + b, e, 0); add(cz + "-" + b, e, 0); } else { add(nz(n), e, 2); add(nz(n).replace(/-/g, " "), e, 2); add(cz + "-" + b, e, 0); add(cz + " " + b, e, 0); } } });
    /* Orte des eigenen Katalogs ohne aktuelle Termine (Stadtmitte aus GEO) */
    CITIES.forEach(c => { if (cat.has(c) || !GEO[c] || !STATE[c] || AUSLAND.has(c) || COUNTRY[c]) return; if (put.has(nz(c)) && put.get(nz(c)).r >= 3) return; const e = { n: c, c: GEO[c], st: STATE[c] }; ent.push(e); add(nz(c), e, 3); add(short(c), e, 1); });
    put.forEach((v, a) => { const k = kisKey(a); if (k.length >= 4 && (!keys.has(k) || v.r > keys.get(k).r)) keys.set(k, { e: v.e, r: v.r, a }); });
    /* Orte mit Terminen auch per Lautschlüssel („Oldenbrug“, „Vechtha“) */
    kisAlias().forEach(([a, c]) => { if (stv.has(c)) return; const k = kisKey(a); if (k.length >= 4 && !keys.has(k)) keys.set(k, { e: { n: c, cat: c }, r: 4, a }); });
    const gram = new Map(); put.forEach((v, a) => { const g = a.split(/[^a-z0-9]+/).filter(Boolean).join(" "); const o = gram.get(g); if (g.length >= 3 && (!o || v.r > o.r)) gram.set(g, v); });
    return { gram, keys, n: ent.length };
  }
  const kisRx = a => new RegExp("(^|[^a-z0-9])" + a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?=$|[^a-z0-9])");
  const kisPrep = /(?:^|\s)(?:in|bei|aus|nach|um|rund um|von|im raum|raum|gegend|naehe von|umgebung von|ort)\s*$/;
  const kisCommon = w => kisVocab().has(w) || FT_SYN.some(([rx]) => rx.test(w)) || KIS_GEN.test(w) || KIS_FILL.test(w) || KIS_OSTOP.test(w);
  /* genaue Ortsangabe aus dem Verzeichnis (längster Treffer) */
  function kisPlace(t){ if (!_kisO) return null; const tk = t.split(/[^a-z0-9]+/).filter(Boolean); /* Wortgruppen nachschlagen statt tausender Suchmuster (Ladezeit) */
    for (let n = Math.min(6, tk.length); n >= 1; n--) for (let i = 0; i + n <= tk.length; i++) { const g = tk.slice(i, i + n).join(" "), v = _kisO.gram.get(g); if (!v) continue;
      const rx = new RegExp("(^|[^a-z0-9])" + tk.slice(i, i + n).join("[^a-z0-9]+") + "(?=$|[^a-z0-9])"), m = t.match(rx); if (!m) continue;
      if (n === 1 && kisCommon(g) && !kisPrep.test(t.slice(0, m.index + m[1].length))) continue;
      return { a: g, e: v.e, rx }; }
    return null; }
  /* ähnliche Schreibweise: gleicher Lautschlüssel, sonst Lautschlüssel mit 1 Abweichung (ab 6 Zeichen, eindeutig, kein ähnliches Suchwort) */
  function kisPlaceFuzzy(t){ if (!_kisO) return null;
    const ws = t.split(/[^a-z0-9-]+/).filter(Boolean), cand = [];
    ws.forEach((w, i) => { cand.push(w); if (i + 1 < ws.length) cand.push(w + " " + ws[i + 1]); });
    let best = null;
    for (const w of cand) { const one = !w.includes(" "); if (w.replace(/[\s-]/g, "").length < 5 || /\d/.test(w)) continue;
      if (one && (kisCommon(w) || KIS_NEAR.test(" " + w + " "))) continue;
      if (!one && w.split(" ").some(x => kisCommon(x) && x !== "bad" && x !== "st")) continue;
      const k = kisKey(w), hit = _kisO.keys.get(k);
      if (hit) { if (!best || best.d > 0 || w.length > best.w.length) best = { e: hit.e, w, d: 0 }; continue; }
      const vf = one ? kisFuzzy(w) : ""; if (vf) { const vh = _kisO.keys.get(kisKey(vf)); if (vh && (!best || best.d > 1)) best = { e: vh.e, w, d: 1 }; continue; } /* ähnliches Wort ist selbst ein Ortsname („Oldenbrug“) */
      if (k.length < 6 || !one) continue;
      let bd = 2, bh = null, amb = false; _kisO.keys.forEach((h, kk) => { if (Math.abs(kk.length - k.length) > 1) return; const d = kisLev(k, kk, 1); if (d < bd) { bd = d; bh = h; amb = false; } else if (d === bd && bh && h.e !== bh.e) amb = true; });
      if (bh && bd <= 1 && !amb && (!best || best.d > bd)) best = { e: bh.e, w, d: bd }; }
    return best; }
  /* unbekannter Ort hinter „in …“: ehrlich sagen statt still weglassen */
  function kisUnknownPlace(t, words){ const m = t.match(/(?:^|\s)(?:in|bei|aus|nach)\s+([a-z][a-z-]{3,})(?=\s|$)/); if (!m) return ""; const w = m[1];
    return words.includes(w) && !kisCommon(w) && !kisFuzzy(w) ? w : ""; }
  /* ORT-FELD Thomas 07.11.2026: unter Wo? hinter „Nach Postleitzahl“ ein Freifeld für den Ort. Sucht wie „Suche mit KI“ im eigenen Katalog und im eigenen Ortsverzeichnis #ezorte
     (kleine Orte, Stadtteile, Tippfehler über den Lautschlüssel). Ort mit Terminen = Stadt auswählen; Stadtteil = seine Stadt; kleiner Ort ohne Termine = Umkreis 20 km, sonst 50/100 km.
     Nichts gefunden: „Versuche es bitte über die Umkreissuche oder die Postleitzahl.“ Nichts wird gespeichert. Zurück = Formular #ortform, diesen Block und die zwei ORT-FELD-Zeilen in fillCities löschen. */
  { const ortForm = document.getElementById("ortform"), ortIn = document.getElementById("ortin");
    if (ortForm && ortIn) {
      const ortAbroad = c => AUSLAND.has(c) || !!COUNTRY[c];
      const ortFind = v => { const q = nz(v).replace(/[,;!?.]/g, " ").replace(/\s+/g, " ").trim(); if (!q) return null; const z = " in " + q + " ", stv = new Set(Object.values(STATE));
        let ca = null; for (const [a, c] of kisAlias()) { if (a === q) { ca = [a, c]; break; } }
        if (!ca) for (const [a, c] of kisAlias()) { if (kisRx(a).test(z)) { ca = [a, c]; break; } }
        const g = kisPlace(z);
        if (g && (!ca || g.a.length > ca[0].length)) return { e: g.e };
        if (ca) return stv.has(ca[1]) && !CITIES.includes(ca[1]) ? { st: ca[1] } : { e: { n: ca[1], cat: ca[1] } };
        const f = kisPlaceFuzzy(" " + q + " "); if (f) return { e: f.e, fz: true };
        const h = _kisO && _kisO.keys.get(kisKey(q)); if (h) return { e: h.e, fz: true };
        return null; };
      let ortKmCity = null; /* ORT-UMKREIS: Klick auf einen km-Knopf = Umkreis um die eingegebene Stadt (kein Standort nötig) */
      geoRad.addEventListener("click", ev => { const b = ev.target.closest("[data-km]"); if (!b || !ortKmCity || state.city !== ortKmCity || !GEO[ortKmCity]) return; ev.stopImmediatePropagation();
        const c0 = ortKmCity, km = +b.dataset.km; ortKmCity = null; nearGps = false; nearPlz = ""; geoFail = false; nearMe = GEO[c0]; nearLbl = c0; NEAR_KM = km; openSt = ""; state.st = ""; state.city = NEAR; kisHome = { t: "rad", c: GEO[c0], km, lbl: c0 }; geoRad.hidden = false; ortShow(""); geoApply(); }, true);
      cityEl.addEventListener("click", ev => { if (ortKmCity && ev.target.closest("[data-city],[data-st]")) { ortKmCity = null; geoRad.hidden = true; } });
      const ortMsg = document.getElementById("ortmsg"); const ortShow = (txt) => { ortMsg.textContent = txt; ortMsg.hidden = !txt; };
      const ortCity = (c, note) => { nearPlz = ""; nearGps = false; kisHome = null; plzForm.hidden = true; openSt = ""; state.st = ""; state.city = c; store.set("mb-city", c); geoSay("");
        if (state.venue && !cityMatch(state.city, V[state.venue].city)) state.venue = "";
        fillCities(); fillVenues(); render(); ortShow(note || ""); if (GEO[c]) { ortKmCity = c; geoRad.querySelectorAll("[data-km]").forEach(x => x.setAttribute("aria-pressed", "false")); geoRad.hidden = false; } /* ORT-UMKREIS Thomas 14.11.2026: nach „Ort eingeben“ (z. B. Bremen) Umkreis 10/20/50/100 km anbieten */ };
      const ortGo = () => { const v = ortIn.value.trim();
        if (!v) { ortShow("Bitte gib einen Ort ein."); ortIn.focus(); return; }
        if (/^\d{5}$/.test(v.replace(/\s+/g, ""))) { plzIn.value = v.replace(/\s+/g, ""); plzForm.requestSubmit ? plzForm.requestSubmit() : plzForm.dispatchEvent(new Event("submit", { cancelable: true })); return; } /* Postleitzahl ins Ortsfeld getippt */
        const r = ortFind(v);
        const no = "„" + v + "“ haben wir nicht gefunden. Versuche es bitte über die Umkreissuche oder die Postleitzahl.";
        if (!r) { ortShow(no); return; }
        if (r.st) { nearPlz = ""; kisHome = null; plzForm.hidden = true; geoRad.hidden = true; openSt = r.st; state.st = r.st; state.city = ""; state.venue = ""; store.set("mb-city", ""); geoSay(""); fillCities(); render(); ortShow(""); return; }
        const e = r.e, fz = r.fz ? "„" + v + "“ haben wir als " + (e.city ? e.n + " (" + e.city + ")" : e.cat || e.n) + " erkannt. " : "";
        if (e.cat) { if (ortAbroad(e.cat)) { ortShow(no); return; } ortCity(e.cat, fz.trim()); return; }
        if (e.city) { if (ortAbroad(e.city)) { ortShow(no); return; } ortCity(e.city, fz + e.n + " gehört zu " + e.city + ", darum zeigen wir die Termine in " + e.city + "."); return; }
        if (!e.c) { ortShow(no); return; }
        const near = km => USED_CITIES.some(c => GEO[c] && !ortAbroad(c) && geoKm(e.c, GEO[c]) <= km);
        const km = [20, 50, 100].find(near) || 100;
        nearGps = false; nearPlz = ""; nearMe = e.c; nearLbl = e.n; NEAR_KM = km; openSt = ""; state.st = ""; state.city = NEAR; plzForm.hidden = true; geoRad.hidden = false;
        kisHome = { t: "rad", c: e.c, km, lbl: e.n }; /* NAEHE-OHNE-ORT: gilt nur für diesen Seitenbesuch */
        ortShow(""); geoApply();
        geoMsg.textContent = fz + "In " + e.n + " selbst haben wir noch keine Termine. " + geoMsg.textContent; geoMsg.hidden = false; };
      ortForm.addEventListener("submit", ev => { ev.preventDefault(); ev.stopPropagation(); ortIn.blur();
        if (!_kisO) { ortShow("Suche läuft …"); kisOrteLoad().then(ortGo); return; } ortGo(); });
      ortIn.addEventListener("focus", () => { kisOrteLoad(); }, { once: true }); /* Ortsverzeichnis rechtzeitig laden */ ortIn.addEventListener("input", () => { ortIn.dataset.auto = ""; }); /* WO-KURZ */ ortIn.addEventListener("input", () => { if (/haben wir nicht gefunden|Bitte gib einen Ort/.test(ortMsg.textContent)) ortShow(""); }); /* UMKREIS-OBEN Thomas 15.11.2026: alte Meldung („Holvede“ nicht gefunden) nicht stehen lassen, während schon „Hannover“ getippt wird */
      plzForm.addEventListener("submit", () => { ortIn.value = ""; ortIn.dataset.auto = ""; ortShow(""); }); ortForm.addEventListener("submit", () => { if (ortIn.value.trim()) plzIn.value = ""; }); /* PLZ-FELD: immer nur eines der beiden Felder gefüllt */ ortIn.addEventListener("input", () => { cityEl.dataset.wolast = "ort"; }); plzIn.addEventListener("input", () => { cityEl.dataset.wolast = "plz"; }); /* EIN-KNOPF: zuletzt getipptes Feld gewinnt */ cityEl.addEventListener("submit", ev => { if (ev.target !== plzForm) return; const pv = plzIn.value.trim(), ov = ortIn.value.trim(); /* EIN-KNOPF Thomas 08.11.2026: nur noch ein „Suchen“-Knopf (nach der Postleitzahl); er sucht das Feld, das gefüllt ist */ if (ov && (!pv || cityEl.dataset.wolast === "ort")) { ev.preventDefault(); ev.stopImmediatePropagation(); if (ortForm.requestSubmit) ortForm.requestSubmit(); else ortForm.dispatchEvent(new Event("submit", { cancelable: true })); return; } if (!pv && !ov) { ev.preventDefault(); ev.stopImmediatePropagation(); geoSay(""); ortShow("Bitte gib einen Ort oder eine Postleitzahl ein."); ortIn.focus(); } }, true);
      cityEl.addEventListener("click", ev => { if (ev.target.closest("[data-city],[data-st],#geonear,#geoplz")) { ortIn.value = ""; ortShow(""); plzIn.value = ""; } }); } }
  function kisRun(opt){ opt = opt || {}; /* v324: Umkreisangaben ("Umkreis 100 km", "bis 20 km um Bremen", "100km") verstehen; Füllwörter ignorieren */
    const raw = kisIn.value.trim(); kisGeoCb = null; if (!opt.keepBox) kisGeoBox.hidden = true; if (!raw) { kisMsg.hidden = true; return; }
    if (!_kisO) { kisMsg.textContent = "Suche läuft …"; kisMsg.hidden = false; kisOrteLoad().then(() => kisRun(opt)); return; } /* KIS-ORTE: Ortsverzeichnis erst laden */
    let t = " " + nz(raw).replace(/[,;!?]/g," ").replace(/(\d)(km|kilometer)/g,"$1 $2").replace(/\s+/g," ") + " ";
    let km = 0; const rm = t.match(/\b(?:im\s+|in\s+einem\s+)?(?:umkreis|radius)(?:\s+von)?\s+(?:bis\s+(?:zu\s+)?)?(\d{1,3})\s*(?:km|kilometer\w*)\b|\b(?:bis\s+(?:zu\s+)?|max(?:imal)?\s+|hoechstens\s+)?(\d{1,3})\s*(?:km|kilometer\w*)(?:\s+(?:im\s+)?(?:umkreis|radius|entfernt|entfernung))?(?:\s+(?:um|rund um|von))?\b/);
    if (rm) { km = Math.min(500, Math.max(1, +(rm[1] || rm[2]))); t = t.replace(rm[0], " "); }
    let near = false; if (KIS_NEAR.test(t)) { near = true; t = t.replace(KIS_NEAR_G, " ").replace(KIS_NEAR_G, " "); }
    t = t.replace(/\b(?:im\s+)?(?:umkreis|radius)(?:\s+von)?\b/g, " ");
    /* v547 Thomas 31.10.: PLZ-Bereiche verstehen („PLZ 2“, „Postleitzahlenbereich 28“, „PLZ-Bereich 27-28“, „PLZ 2 und 3“, „28er PLZ“, „28xxx“, „28195“) */
    let gpl = null, gfz = "", small = null, kisNote = "";
    let wo = "", woTxt = "", plz = t.match(KIS_PLZ1) || t.match(KIS_PLZ2) || t.match(/\b(\d{1,4})x{1,4}\b()()/) || t.match(/\b(\d{5})\b()()/);
    if (plz) { const a = plz[1], b = plz[3], rng = b && (/^(?:-|–|bis)$/.test(plz[2]) || /zwischen/.test(plz[0]));
      wo = b ? a + (rng ? "-" : "|") + b : a; t = t.replace(plz[0], " ");
      woTxt = a.length === 5 && !b ? "Postleitzahl " + a : "Postleitzahlbereich " + (b ? a + "…" + (rng ? " bis " : " und ") + b + "…" : a + "…"); }
    else { let ca = null; for (const [a, c] of kisAlias()) { const rx = new RegExp("(^|[^a-z0-9])" + a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?=$|[^a-z0-9])"); if (rx.test(t)) { ca = [a, c, rx]; break; } }
      /* KIS-ORTE: Ortsverzeichnis; der längere Treffer gewinnt („Hagen im Bremischen“ ≠ Hagen) */
      const g = kisPlace(t); if (g && (!ca || g.a.length > ca[0].length)) { gpl = g.e; t = t.replace(g.rx, "$1 "); } else if (ca) { wo = ca[1]; t = t.replace(ca[2], "$1 "); } }
    t = t.replace(/\b(heute|morgen|uebermorgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\s+(?:und|oder|&|\+|-|–)\s+(heute|morgen|uebermorgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\b/g, "$1 bis $2");
    const wann = []; KIS_WHEN.forEach(rx => { const m = t.match(rx); if (m) { wann.push(m[0].trim()); t = t.replace(m[0], " "); } });
    t = t.replace(/\bu(?:e)?\s?-?\s?(30|40|50|60)(?![0-9])/g, "ue$1").replace(/\bdis([ck])o[\s-]+fox\b/g, "dis$1ofox"); /* KIS-DISCOFOX: „Disco Fox“ = ein Begriff */ KIS_JOIN.forEach(([rx, r]) => { t = t.replace(rx, r); });
    t = t.replace(/\b([a-z0-9]{2,}?)-?(?:veranstaltungen|veranstaltung|events?|termine?|angebote?)\b/g, "$1 ").replace(/(^|\s)-+|-+(?=\s|$)/g, "$1 ");
    /* KIS-ORTE: Ort in anderer Schreibweise („Fisbek“, „Fisbeck“ → Visbek; „Oldenbrug“ → Oldenburg) */
    if (!wo && !gpl && !plz) { const f = kisPlaceFuzzy(t); if (f) { gpl = f.e; gfz = f.w; t = t.replace(kisRx(f.w), "$1 "); } }
    if (gpl) { if (gpl.city) { wo = gpl.city; woTxt = gpl.n + " (" + gpl.city + ")"; } else if (gpl.cat) wo = gpl.cat; else small = gpl;
      const nm = gpl.city ? gpl.n + " (Stadtteil von " + gpl.city + ")" : gpl.cat ? gpl.cat : gpl.n + (gpl.st ? " (" + gpl.st + ")" : "");
      if (gfz) kisNote = "„" + (raw.match(new RegExp(gfz.replace(/[-\s]+/g, "[\\s-]+"), "i")) || [gfz])[0] + "“ haben wir als " + nm + " erkannt.";
      if (small) kisNote = (kisNote + " In " + gpl.n + " selbst haben wir noch keine Termine – wir zeigen Ihnen Veranstaltungen aus der Umgebung.").trim(); }
    const was = t.replace(/\b(postleitzahl\w*|plz\w*|bereichs?|gebiets?|zwischen|saemtliche\w*|jede[nrs]?|angebote?|sachen|zeig\w*|mir|finde\w*|liste\w*|moechte|will|in|im|am|um|ab|bis|fuer|mit|und|oder|was|wo|wann|ich|suche|suchen|gibt|es|welche|veranstaltungen|veranstaltung|events?|termine?|von|vom|der|die|das|den|dem|ein|eine|einen|bitte|gerne|gern|mal|alle|alles|nur|auch|etwas|irgendwas|irgendwo|so|zu|zum|zur|rund|nah|nahe|naehe|entfernt|km|kilometer\w*|max|maximal|hoechstens|\d{1,4})\b/g," ").replace(/(^|\s)[.:\-–]+(?=\s|$)/g," ").replace(/\s+/g," ").trim();
    const center = wo && GEO[wo] && (km || near) ? wo : "";
    const useGeo = !center && !small && (km || near);
    /* KIS-LOCKERN Thomas 01.11.2026: „Es ist nicht gut, wenn nichts erscheint.“ Nie eine leere Trefferliste, wenn der eigene Katalog etwas Passendes hat:
       1) volle Anfrage, 2) Gattungs-/Füllwörter (Party, Event, Veranstaltung …) weglassen, 3) ähnliche Schreibweise / zusammengesetztes Wort zerlegen,
       4) Umkreis erweitern, Zeitraum weglassen, ganz Deutschland, 5) einzelne Wörter, 6) zuletzt alle Termine für Ort/Zeit. NUR Termine aus dem eigenen Katalog. */
    let words = ftWords(was).filter(w => !KIS_FILL.test(w));
    /* KIS-ORTE: unbekannter Ort („in Xyzdorf“) wird nicht still weggelassen */
    if (!wo && !small && !plz && !center) { const u = kisUnknownPlace(t, words); if (u) { words = words.filter(w => w !== u); const uo = (raw.match(new RegExp("\\b" + u.replace(/-/g, "[-\\s]"), "i")) || [u])[0];
      kisNote = "„" + uo + "“ kennen wir als Ort noch nicht – wir zeigen Ihnen Ergebnisse aus ganz Deutschland."; kisGeoAsk(50, "„" + uo + "“ kennen wir noch nicht. Tippen Sie die nächstgrößere Stadt oder Ihre Postleitzahl ein, dann suchen wir im Umkreis von 50 km:"); } }
    let p0 = { t: "none" };
    if (center) p0 = { t: "rad", c: GEO[center], km: km || 50, lbl: center };
    else if (small && !opt.place) p0 = { t: "rad", c: small.c, km: km || (near ? 50 : 20), lbl: small.n, small: true };
    else if (opt.place) p0 = opt.place;
    else if (wo) p0 = { t: "wo", wo, txt: woTxt || wo };
    if (useGeo && !opt.place) {
      /* „in der Nähe“ / „Umkreis 20 km“ ohne Ort: Standort abfragen; bis dahin bzw. ohne Freigabe Ergebnisse aus ganz Deutschland, nie eine leere Liste */
      const kmW = km || 50;
      kisGeoAsk(kmW, "Für „in der Nähe“ brauchen wir Ihren Standort. Bitte erlauben Sie die Standortabfrage Ihres Browsers – oder tippen Sie Ihre Stadt bzw. Postleitzahl ein:");
      kisGeoCb = { ok: () => { kisGeoBox.hidden = true; kisLadder(raw, words, wann, { t: "rad", c: nearMe, km: kmW, lbl: nearLbl, gps: true }, { t: "rad", km: kmW, lbl: "Ihren Standort" }); const r = document.querySelector("#p-termine .resultline"); if (r) r.scrollIntoView({ behavior: "smooth", block: "start" }); },
        fail: err => { kisGeoAsk(kmW, (err && err.code === 1 ? "Ihr Standort wurde nicht freigegeben (oder ist im Browser gesperrt)." : "Ihr Standort konnte nicht ermittelt werden.") + " Tippen Sie einfach Ihre Stadt oder Postleitzahl ein, dann suchen wir im Umkreis von " + kmW + " km:");
          kisLadder(raw, words, wann, { t: "none" }, { t: "rad", km: kmW, lbl: "Ihren Standort" }, "Ohne Standort zeigen wir vorerst Ergebnisse aus ganz Deutschland.");
          kisGeoBox.scrollIntoView({ behavior: "smooth", block: "center" }); } };
      kisMsg.textContent = "📍 Bitte erlauben Sie zuerst die Standortabfrage Ihres Browsers – danach zeigen wir Ihnen passende Veranstaltungen in Ihrer Nähe."; kisMsg.hidden = false; /* KIS-NAEHE Thomas 01.11.: erst Standort, dann Vorschläge */
      NEAR_KM = kmW; const g = document.getElementById("geonear"); if (g) g.click(); else if (kisGeoCb) { const f = kisGeoCb; kisGeoCb = null; f.fail(null); }
      return;
    }
    /* NAEHE-OHNE-ORT Thomas 03.11.2026: „Wenn jemand eine Veranstaltung ohne Ort eingibt, kannst du ihm dann automatisch Veranstaltungen in seiner Nähe anzeigen?
       Frage nach der Standortfreigabe, wenn diese nicht eingeschaltet ist.“ Gilt, wenn im Satz kein Ort/PLZ steht und unter Wo? keine Stadt, kein Bundesland,
       keine Location und kein PLZ-Bereich gewählt ist. Ablauf: sofort Ergebnisse aus ganz Deutschland (wie bisher), gleichzeitig Standortabfrage des Browsers
       (bei schon erteilter Freigabe ohne Rückfrage); nach Freigabe Umkreis 50 km, bei zu wenig Treffern 100/200 km, dann ganz Deutschland.
       Abgelehnt: ganz Deutschland + Kasten Stadt/PLZ; danach wird in diesem Seitenbesuch nicht bei jeder Suche neu gefragt.
       Standort wird nur im Browser verwendet (Abstand zu den Orten), weder gespeichert noch gesendet. */
    if (p0.t === "none" && !opt.place && !kisNote && !state.st && !state.venue && !state.plz && (!state.city || state.city === NEAR)) {
      const hint = "Ohne Ortsangabe zeigen wir zuerst Veranstaltungen in Ihrer Nähe – für einen anderen Ort einfach mit eintippen, z. B. „" + raw + " in Hamburg“.";
      const toList = () => { const r = document.querySelector("#p-termine .resultline"); if (r) r.scrollIntoView({ behavior: "smooth", block: "start" }); };
      if (kisHome && !opt.ask) { const ph = { ...kisHome, km: 50 }; kisLadder(raw, words, wann, ph, ph, undefined, hint); return; }
      const gn = document.getElementById("geonear");
      if (navigator.geolocation && gn && (!kisGeoDenied || opt.ask)) {
        const kmS = 50, first = !kisGeoDenied || !!opt.ask;
        kisLadder(raw, words, wann, p0, p0); /* bis zur Antwort: ganz Deutschland */
        kisMsg.textContent = "📍 Ihr Standort wird abgefragt (bitte im Browser erlauben), damit wir Ihnen zuerst Veranstaltungen in Ihrer Nähe zeigen können. Bis dahin: " + kisMsg.textContent;
        kisGeoCb = { ok: () => { kisGeoBox.hidden = true; const pg = { t: "rad", c: nearMe, km: kmS, lbl: nearLbl, gps: true }; kisLadder(raw, words, wann, pg, pg, undefined, hint); toList(); },
          fail: err => { geoSay(""); if (err && err.code === 1) kisGeoDenied = true;
            kisLadder(raw, words, wann, { t: "none" }, { t: "none" });
            kisMsg.textContent = (err && err.code === 1 ? "Ihr Standort ist nicht freigegeben" : "Ihr Standort konnte nicht ermittelt werden") + " – darum zeigen wir Ergebnisse aus ganz Deutschland. " + kisMsg.textContent;
            kisGeoAsk(50, "Für Veranstaltungen in Ihrer Nähe tippen Sie einfach Ihre Stadt oder Postleitzahl ein (Umkreis 50 km):");
            if (first) kisGeoBox.scrollIntoView({ behavior: "smooth", block: "center" }); else toList(); } };
        NEAR_KM = kmS; const gn2 = document.getElementById("geonear"); if (gn2) gn2.click(); else { const f = kisGeoCb; kisGeoCb = null; f.fail(null); } return; /* Knopf neu holen: kisLadder baut die Wo?-Knöpfe neu auf */
      }
      kisLadder(raw, words, wann, p0, p0);
      kisMsg.textContent = "Ohne Standort zeigen wir Ergebnisse aus ganz Deutschland. " + kisMsg.textContent;
      kisGeoAsk(50, navigator.geolocation ? "Für Veranstaltungen in Ihrer Nähe: Stadt oder Postleitzahl eintippen (Umkreis 50 km) oder Standort freigeben:" : "Für Veranstaltungen in Ihrer Nähe: Stadt oder Postleitzahl eintippen (Umkreis 50 km):");
      return;
    }
    kisLadder(raw, words, wann, p0, p0, kisNote || undefined);
  }

  kisIn.addEventListener("focus", () => { kisOrteLoad(); }, { once: true }); setTimeout(() => { (window.requestIdleCallback || setTimeout)(() => kisOrteLoad()); }, 4000); /* KIS-ORTE */
  const kisGeoBox = document.getElementById("kisgeo"), kisGeoT = document.getElementById("kisgeot"), kisGeoIn = document.getElementById("kisgeoin");
  let kisGeoKm = 50;
  function kisGeoAsk(kmW, txt){ kisGeoKm = kmW; kisGeoT.textContent = "📍 " + txt; kisGeoBox.hidden = false; }
  document.getElementById("kisgeoloc").addEventListener("click", () => { const g = document.getElementById("geonear"); if (!g) return; NEAR_KM = kisGeoKm; kisRun({ keepBox: true, ask: true }); /* NAEHE-OHNE-ORT */ });
  document.getElementById("kisgeof").addEventListener("submit", e => { e.preventDefault(); const v = kisGeoIn.value.trim(); if (!v) { kisGeoIn.focus(); return; }
    const p = v.replace(/\s+/g, ""); let place = null;
    if (/^\d{5}$/.test(p)) { const r = plzCenter(p); if (r) place = { t: "rad", c: r.c, km: kisGeoKm, lbl: (r.exact ? "PLZ " + p : "PLZ " + p + " (Gebiet " + r.pre + "…)"), plz: p }; }
    else { const z = " " + nz(v).replace(/[,;!?]/g, " ").replace(/\s+/g, " ") + " ";
      for (const [a, c] of kisAlias()) { const rx = new RegExp("(^|[^a-z0-9])" + a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?=$|[^a-z0-9])"); if (rx.test(z)) { place = GEO[c] ? { t: "rad", c: GEO[c], km: kisGeoKm, lbl: c } : { t: "wo", wo: c, txt: c }; break; } }
      if (!place) { const g = kisPlace(z) || kisPlaceFuzzy(z) || (_kisO && (() => { const k = kisKey(z), h = _kisO.keys.get(k); return h ? { e: h.e } : null; })()); /* KIS-ORTE */
        if (g) { const e = g.e, cc = e.city || e.cat; place = cc ? (GEO[cc] ? { t: "rad", c: GEO[cc], km: kisGeoKm, lbl: e.city ? e.n + " (" + cc + ")" : cc } : { t: "wo", wo: cc, txt: cc }) : { t: "rad", c: e.c, km: kisGeoKm, lbl: e.n }; } } }
    if (!place) { kisGeoT.textContent = "📍 „" + v + "“ kennen wir noch nicht. Bitte die nächstgrößere Stadt oder eine fünfstellige Postleitzahl eingeben:"; kisGeoIn.focus(); return; }
    kisGeoBox.hidden = true; kisGeoCb = null; geoSay(""); if (place.t === "rad") kisHome = place; /* NAEHE-OHNE-ORT */ kisRun({ place, keepBox: true });
    const r = document.querySelector("#p-termine .resultline"); if (r) r.scrollIntoView({ behavior: "smooth", block: "start" }); });

  /* Gattungs- und Füllwörter, die bei Bedarf wegfallen („Halloween Party“ → „Halloween“, „80er Party“ → „80er“) */
  const KIS_GEN = /^(?:party|partys|parties|partie|fete|feten|feier|feiern|sause|event|events|veranstaltung\w*|termin\w*|abend|abende|nacht|naechte|night|special|specials|programm|highlight\w*|aktion\w*|location\w*)$/;
  /* reine Füllwörter („Was ist los in Bremen heute“), fallen immer weg */
  const KIS_FILL = /^(?:mich|meine[mnrs]?|mein|unsere[mnrs]?|herum|rum|ecke|weg|weit|wohne|wohnen|bin|zuhause|hause|gerade|ort|umgebung|naehe|gegend|ist|sind|los|geht|gehen|ausgehen|unternehmen|machen|erleben|besuchen|hingehen|kann|koennen|man|wir|uns|schoene?[nrs]?|gute?[nrs]?|tolle?[nrs]?|coole?[nrs]?|interessante?[nrs]?|naechste[nrs]?|kommende[nrs]?|demnaechst|bald|aktuelle?[nrs]?|tipps?|angebote?|ganz|deutschland|leute|freunde|hin|da|dort|hier|heut|jemand|irgendwelche|gibts|gibt\'?s)$/;
  const kisCnt = () => { kisNoSort = true; try { return filtered().reduce((n, e) => n + (e.status !== "abgesagt"), 0); } finally { kisNoSort = false; } };
  function kisSet(wann, ws, pl){
    const w = wann ? ftWhen(wann) : null; ft.b = Array.isArray(w) ? w : null; ft.what = ws.slice();
    const wo = pl.t === "wo" ? pl.wo : ""; ft.where = nz(wo).replace(/\s+/g, " ").trim(); ft.whereW = nz(wo).split(/[^a-z0-9|-]+/).filter(x => x && !FT_STOP.has(x)); if (ft.where && !ft.whereW.length) ft.where = "";
    if (pl.t === "rad") { nearMe = pl.c; NEAR_KM = pl.km; state.city = NEAR; } else if (state.city === NEAR) state.city = "";
  }
  function kisTry(wann, ws, pl){
    const sv = { b: ft.b, what: ft.what, where: ft.where, whereW: ft.whereW, city: state.city, me: nearMe, km: NEAR_KM };
    kisSet(wann, ws, pl); const n = kisCnt();
    ft.b = sv.b; ft.what = sv.what; ft.where = sv.where; ft.whereW = sv.whereW; state.city = sv.city; nearMe = sv.me; NEAR_KM = sv.km; return n;
  }
  /* Wortschatz aus den eigenen Terminen für ähnliche Schreibweisen („Halowen“ → „Halloween“) */
  let _kisV = null;
  const kisVocab = () => _kisV || (_kisV = (() => { const m = new Map(); upcoming.forEach(e => { if (e.status === "abgesagt") return; new Set(nz([e.title, e.genre, e.category, (e.tags||[]).join(" "), (e.artists||[]).join(" ")].join(" ")).split(/[^a-z0-9]+/)).forEach(w => { if (w.length >= 4 && !/^\d+$/.test(w)) m.set(w, (m.get(w) || 0) + 1); }); }); return m; })());
  function kisLev(a, b, max){ if (Math.abs(a.length - b.length) > max) return max + 1; let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const c = [i]; let lo = i; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j-1] + 1, p[j-1] + (a[i-1] === b[j-1] ? 0 : 1)); if (i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1]) c[j] = Math.min(c[j], p[j-2] + 1); if (c[j] < lo) lo = c[j]; } if (lo > max) return max + 1; p = c; } return p[b.length]; }
  function kisFuzzy(w){ if (w.length < 5 || /\d/.test(w)) return ""; const max = w.length >= 6 ? 2 : 1; let best = "", bd = 9, bc = 0;
    kisVocab().forEach((c, v) => { if (v === w) return; const d = kisLev(w, v, max); if (d <= max && (d < bd || (d === bd && c > bc))) { best = v; bd = d; bc = c; } }); return best; }
  function kisLadder(raw, words, wann, p0, pOrig, note, soft){ /* NAEHE-OHNE-ORT: soft = Suche ohne Ortsangabe; Ort war nicht verlangt, darum gehen Suchwort und Zeit vor Nähe */
    const wannS = wann.join(" ");
    /* Ortsstufen: Ausgangsort, dann größerer Umkreis (bis 200 km), zuletzt ganz Deutschland */
    const places = [p0];
    if (p0.t === "rad") (p0.small ? [50, 100, 200] : [100, 200]).filter(k => k > p0.km).forEach(k => places.push({ ...p0, km: k })); /* KIS-ORTE: kleiner Ort 20 → 50 → 100 → 200 km */
    if (p0.t === "wo" && GEO[p0.wo]) [50, 100, 200].forEach(k => places.push({ t: "rad", c: GEO[p0.wo], km: k, lbl: p0.wo }));
    /* Zeit nicht zu früh opfern, Ort aber auch nicht zu weit: erst Ort + nächste Umkreisstufe mit Zeitangabe, dann ohne Zeitangabe, dann weitere Umkreise */
    const steps = [], near2 = places.slice(0, 2), far = places.slice(2);
    if (soft) { const pl2 = places.concat(p0.t !== "none" ? [{ t: "none" }] : []); pl2.forEach(p => steps.push([wannS, p])); if (wannS) pl2.forEach(p => steps.push(["", p])); } else { /* NAEHE-OHNE-ORT: erst alle Umkreise mit Zeitangabe */
    near2.forEach(p => steps.push([wannS, p])); if (wannS) near2.forEach(p => steps.push(["", p]));
    far.forEach(p => { steps.push([wannS, p]); if (wannS) steps.push(["", p]); });
    if (p0.t !== "none") { steps.push([wannS, { t: "none" }]); if (wannS) steps.push(["", { t: "none" }]); } }
    /* 1) volle Anfrage: trifft sie, bleibt alles wie bisher (schnell, ohne weitere Prüfungen) */
    let pick = kisTry(wannS, words, p0) > 0 ? { st: { k: words.length ? "full" : "none" }, wn: wannS, pl: p0, ws: words } : null;
    if (!pick) {
    /* Wortstufen */
    /* KIS-ALLE-WOERTER Thomas 12.12.2026: „Wenn man Billy Idol eingibt, muss in der Treffersuche auch Billy und Idol vorkommen … Es müssen alle Wörter vorkommen und nicht nur ein Wort oder ein ähnliches Wort.“
       Nur noch UND über alle Was-Wörter: kein Weglassen von Wörtern, keine ähnliche Schreibweise, kein Zerlegen, keine verwandte Musikrichtung, keine Einzelwörter, kein „alle Termine“.
       Gelockert werden dürfen nur Umkreis und Zeitraum (Ort/Zeit sind keine Pflichtwörter). Ohne Treffer: ehrlich „Keine Treffer“ (+ „Meinten Sie …?“ als Vorschlag, nie automatisch). */
    const stages = [words.length ? { k: "full", v: [words] } : { k: "none", v: [[]] }];
    outer: for (const [wn, pl] of steps) for (const st of stages) for (const ws of st.v) { if (kisTry(wn, ws, pl) > 0) { pick = { st, wn, pl, ws }; break outer; } }
    if (!pick) pick = { st: { k: words.length ? "nohit" : "none" }, wn: wannS, pl: p0, ws: words };
    }
    /* anwenden (gleiche Wege wie vorher: unsichtbare Felder Wann/Was/Wo, Umkreis über „In meiner Nähe“) */
    ftIn[0].value = pick.wn; ftIn[1].value = pick.ws.join(" "); ftIn[2].value = pick.pl.t === "wo" ? pick.pl.wo : "";
    if (pick.pl.t !== "rad" && state.city === NEAR) { state.city = ""; geoSay(""); fillCities(); fillVenues(); }
    if (pick.pl.t === "rad") { nearMe = pick.pl.c; NEAR_KM = pick.pl.km; nearLbl = pick.pl.gps ? nearLbl : pick.pl.lbl; nearGps = !!pick.pl.gps; nearPlz = pick.pl.plz || ""; openSt = ""; state.st = ""; state.city = NEAR; geoRad.hidden = false; }
    ftApply(); if (pick.pl.t === "rad") geoApply();
    /* Anzeige: was gesucht wurde und was gelockert wurde */
    const tok = raw.split(/[\s,;!?]+/).filter(Boolean), orig = w => { const t = tok.find(x => nz(x).replace(/[^a-z0-9-]/g, "") === w); if (t) return t.replace(/[.,;:!?„“"']+$/g, "").replace(/^[„“"']+/, ""); /* KIS-ANZEIGE: zusammengefasste Begriffe so zeigen, wie eingegeben („Heavy Metal“, „R&B“) */ const rr = new RegExp(w.split("").map(c => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[\\s\\-'’&]*"), "i"), mm = raw.match(rr); return mm ? mm[0] : ({ rnb: "R&B", ndw: "Neue Deutsche Welle", drumandbass: "Drum and Bass", rocknroll: "Rock ’n’ Roll" })[w] || w.charAt(0).toUpperCase() + w.slice(1); };
    const wTxt = ws => ws.map(orig).join(" ");
    const plTxt = pl => pl.t === "rad" ? "im Umkreis von " + pl.km + " km um " + (pl.gps ? nearLbl : pl.lbl) : pl.t === "wo" ? pl.txt || pl.wo : "";
    const prt = []; if (pick.wn) prt.push("Wann: " + ftIn[0].value); if (pick.ws.length) prt.push("Was: " + (pick.st.k === "parent" ? pick.ws.map(w => KIS_PLBL[w] || orig(w)).join(" ") : wTxt(pick.ws))); const pt = plTxt(pick.pl); if (pt) prt.push("Wo: " + pt);
    let msg = prt.length ? "Gesucht wird in unseren geprüften Terminen nach " + prt.join(" · ") + "." : "";
    const nohit = pick.st.k === "nohit", relaxed = !nohit && ((pick.st.k !== "full" && pick.st.k !== "none") || pick.wn !== wannS || pick.pl !== p0);
    if (soft && relaxed && (pick.st.k === "full" || pick.st.k === "none") && pick.wn === wannS) msg = "Im Umkreis von " + p0.km + " km um " + (p0.gps ? nearLbl : p0.lbl) + " gibt es dazu bei uns gerade nichts – wir zeigen Ihnen " + (pick.pl.t === "none" ? "Ergebnisse aus ganz Deutschland" : "Ergebnisse im Umkreis von " + pick.pl.km + " km") + ". " + msg; /* NAEHE-OHNE-ORT */
    else if (relaxed) { const ch = [];
      if (pick.st.k === "all") ch.push("alle Termine (zu „" + wTxt(words) + "“ gibt es bei uns leider nichts)");
      else if (pick.st.k !== "full" && pick.st.k !== "none" && pick.ws.join(" ") !== words.join(" ")) { const dropped = words.filter(w => !pick.ws.includes(w));
        ch.push(pick.st.k === "parent" ? "verwandte Musikrichtung „" + pick.ws.map(w => KIS_PLBL[w] || orig(w)).join(" ") + "“" : "nur „" + wTxt(pick.ws) + "“" + (pick.st.k === "fuzzy" ? " (ähnliche Schreibweise)" : pick.st.k === "split" ? " (Wort zerlegt)" : dropped.length && pick.st.k !== "single" ? " ohne „" + wTxt(dropped) + "“" : "")); }
      if (wannS && !pick.wn) ch.push("an allen Tagen statt „" + wannS + "“");
      if (pick.pl !== p0) { if (pick.pl.t === "none") ch.push("in ganz Deutschland" + (plTxt(pOrig) ? " statt " + plTxt(pOrig) : "")); else if (pick.pl.t === "rad" && p0.t === "rad") ch.push("im Umkreis von " + pick.pl.km + " km statt " + p0.km + " km"); else ch.push(plTxt(pick.pl) + " statt nur " + plTxt(p0)); }
      msg = "Keine Treffer für „" + raw + "“. Wir zeigen Ihnen stattdessen: " + ch.join(", ") + ". " + msg; }
    if (nohit) msg = "Keine Treffer für „" + raw + "“. Es gibt in unseren Terminen keine Veranstaltung, bei der alle Suchwörter (" + wTxt(words) + ") vorkommen" + (p0.t !== "none" || wannS ? ", auch nicht mit größerem Umkreis oder ohne Zeitangabe" : "") + "."; /* KIS-ALLE-WOERTER */
    if (note && !(nohit && /Ergebnisse aus ganz Deutschland/.test(note))) msg = (note + " " + msg).trim();
    if (soft && !nohit) msg = (msg + " " + soft).trim(); /* NAEHE-OHNE-ORT */
    kisMsg.textContent = msg || "Bitte geben Sie ein, wann, was oder wo Sie suchen, z. B. „Samstag Jazz in Bremen“."; kisMsg.hidden = false;
    if (nohit) { /* nur Vorschlag „Meinten Sie …?“, nie automatisch; nur wenn der korrigierte Satz wirklich Treffer hätte */
      const sg = words.map(w => (kisTry("", [w], { t: "none" }) > 0 || FT_SYN.some(([rx]) => rx.test(w))) ? w : (kisFuzzy(w) || w));
      if (sg.join(" ") !== words.join(" ") && kisTry("", sg, { t: "none" }) > 0) { const a = document.createElement("a"); a.href = "#"; a.textContent = "„" + wTxt(sg) + "“"; a.style.cssText = "font-weight:700;color:inherit;text-decoration:underline";
        a.addEventListener("click", ev => { ev.preventDefault(); kisIn.value = [...tok.filter(x => { const n = nz(x).replace(/[^a-z0-9-]+/g, ""); return n && !words.includes(n); }), wTxt(sg)].join(" "); kisRun(); });
        kisMsg.appendChild(document.createTextNode(" Meinten Sie ")); kisMsg.appendChild(a); kisMsg.appendChild(document.createTextNode("?")); } }
    return pick;
  }

  document.getElementById("kis").addEventListener("submit", e => { e.preventDefault(); kisRun(); document.activeElement && document.activeElement.blur && document.activeElement.blur(); const r = kisGeoCb ? null : document.querySelector("#p-termine .resultline"); if (r) r.scrollIntoView({behavior:"smooth", block:"start"}); });
  document.getElementById("fts").addEventListener("submit", e => { e.preventDefault(); ftApply(); document.activeElement && document.activeElement.blur && document.activeElement.blur(); const r = document.querySelector("#p-termine .resultline"); if (r) r.scrollIntoView({behavior:"smooth", block:"start"}); });
  venueSel.addEventListener("change", e => { state.venue = e.target.value; render(); });
  // PLZ-Bereiche: erste zwei Ziffern (nur deutsche Orte); US-Orte gesammelt unter "USA"
  const plzSel = document.getElementById("plz");
  const plzOf = v => !v ? "" : (COUNTRY[v.city] || String(v.postalCode||"").slice(0,2));
  const isDE = k => /^\d\d$/.test(k);
  (function(){
    const m = {};
    C.venues.forEach(v => { const k = plzOf(v); if (!k) return; (m[k] = m[k] || new Set()).add(v.city); });
    const keys = Object.keys(m).filter(isDE).sort().concat(Object.keys(m).filter(k => !isDE(k)).sort((a,b)=>a.localeCompare(b,"de")));
    plzSel.innerHTML = '<option value="">Alle PLZ-Bereiche</option>' + keys.map(k =>
      '<option value="'+k+'">'+(isDE(k) ? "PLZ "+k+"…" : esc(k))+' ('+esc([...m[k]].sort((a,b)=>a.localeCompare(b,"de")).join(", "))+')</option>').join("");
  })();
  plzSel.addEventListener("change", e => { state.plz = e.target.value; render(); });
  rangesEl.addEventListener("click", e => { const b = e.target.closest("[data-range]"); if(!b) return; state.range = b.dataset.range; state.ki = null; kiMsg(""); render(); });
  /* MUSIK-EINZELN Thomas 24.11.2026: immer nur EINE Musikrichtung aktiv (inkl. Depeche Mode / Schwarze Szene); neuer Klick ersetzt die vorige, Klick auf die aktive wählt sie ab */
  const musikEinzeln = k => { const an = k === "dm" ? state.dm : k === "sz" ? state.sz : state.genres.has(k) && state.genres.size === 1 && !state.dm && !state.sz; state.genres.clear(); state.dm = false; state.sz = false; if (!an) { if (k === "dm") state.dm = true; else if (k === "sz") state.sz = true; else state.genres.add(k); } };
  genresEl.addEventListener("click", e => { if (e.target.closest("[data-dm]")) { musikEinzeln("dm"); render(); return; } if (e.target.closest("[data-sz]")) { musikEinzeln("sz"); render(); return; } const b = e.target.closest("[data-genre]"); if(!b) return;
    musikEinzeln(b.dataset.genre); render(); });
  document.getElementById("reset").addEventListener("click", () => {
    ezGo = false; geoWant = false; /* GEO-ABBRUCH */ state.ki = null; kiMsg(""); geoSay(""); kisGeoCb = null; kisHome = null; /* NAEHE-OHNE-ORT */ { const kg = document.getElementById("kisgeo"); if (kg) kg.hidden = true; } state.age = ""; state.venue = ""; state.city = ""; state.st = ""; openSt = ""; state.cat = ""; state.dm = false; state.sz = false; state.a16 = false; state.free = false; state.plz = ""; plzSel.value = ""; store.set("mb-city", ""); state.range = "alle"; state.genres.clear(); ftIn.forEach(el => el.value = ""); { const oi = document.getElementById("ortin"), om = document.getElementById("ortmsg"); if (oi) oi.value = ""; if (om) om.hidden = true; } /* ORT-FELD */ { const kq = document.getElementById("kisq"), km = document.getElementById("kismsg"); if (kq) { kq.value = ""; kq.dispatchEvent(new Event("input")); } if (km) { km.textContent = ""; km.hidden = true; } } /* KI-RESET Thomas 09.11.2026: „Filter zurücksetzen“ leert auch „Suche mit KI“ */ ft.b = null; ft.what = []; ft.where = ""; ft.whereW = []; ftMsg.hidden = true; fillCities(); fillVenues(); render();
  });
  // Klick auf das Bild oben: zurück zur Startseite (Termine, alle Filter zurück, nach oben)
  (function(){ const h = document.getElementById("hero-home"); if (!h) return;
    const go = () => { if (location.hash && location.hash !== "#") { location.hash = ""; } document.getElementById("reset").click(); const q = document.getElementById("q"); if (q) { q.value = ""; state.q = ""; render(); }
      const t = document.querySelector('nav.tabs [data-tab]'); if (t) t.click(); window.scrollTo({top:0, behavior:"smooth"}); };
    h.addEventListener("click", go); const th = document.getElementById("title-home"); if (th) th.addEventListener("click", e => { e.preventDefault(); go(); }); const rt = document.getElementById("reset-top"); if (rt) rt.addEventListener("click", e => { e.preventDefault(); go(); }); const hl = document.getElementById("home-link"); if (hl) hl.addEventListener("click", e => { e.preventDefault(); go(); }); document.querySelectorAll("h1 small.by, #stand").forEach(el => { el.style.cursor = "pointer"; el.title = "Zur Startseite"; el.setAttribute("role", "link"); el.addEventListener("click", e => { e.preventDefault(); go(); }); }); document.addEventListener("click", e => { const g = e.target.closest && e.target.closest("a.go-home"); if (g) { e.preventDefault(); go(); } }); h.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }); })();



  // --- KI-Freitextsuche (fragt Claude auf dem Konto der Person, die die Seite ansieht; setzt nur die vorhandenen Filter)
  const kiEl = document.getElementById("ki"), kiQ = document.getElementById("kiq"), kiGo = document.getElementById("kigo"), kiStop = document.getElementById("kistop"), kiM = document.getElementById("kimsg");
  function kiMsg(t){ kiM.textContent = t; kiM.hidden = !t; }
  let kiSample = null, kiCtl = null;
  try { if (window.claude && claude.use) claude.use("sample").then(f => { kiSample = f; }).catch(() => {}); } catch(e){}
  const KI_ERR = { not_granted:"Die KI Suche wurde nicht erlaubt.", sampling_disabled:"Die KI Suche ist für dieses Konto nicht verfügbar.", rate_limited:"Zu viele Anfragen, bitte später noch einmal.", session_expired:"Bitte neu bei Claude anmelden.", refused:"Diese Anfrage kann die KI nicht beantworten.", invalid_json:"Die KI-Antwort war unklar, bitte anders formulieren." };
  kiStop.addEventListener("click", () => kiCtl && kiCtl.abort());
  kiEl.addEventListener("submit", async e => {
    e.preventDefault();
    const text = kiQ.value.trim(); if (!text) return;
    if (!kiSample) { kiMsg("Die KI Suche funktioniert nur, wenn die Seite angemeldet in Claude geöffnet ist. Ich suche stattdessen nach dem Text."); state.ki = null; state.q = text; document.getElementById("q").value = text; render(); return; }
    const cities = HOME.filter(c => USED_CITIES.includes(c)).concat(ABROAD);
    const prompt = "Du übersetzt eine Suchanfrage für einen Veranstaltungskalender in Filter. Heute ist " + iso(TODAY) + " (" + TODAY.toLocaleDateString("de-DE",{weekday:"long"}) + ").\n"
      + "Erlaubte Städte: " + cities.join(", ") + "\nErlaubte Kategorien: " + CATS.map(c => c[0]).join(", ") + "\nErlaubte Musik-Genres: " + GENRES.concat(Object.keys(TAGG)).join(", ") + "\n"
      + "Antworte nur mit einem JSON-Objekt: {\"city\": Stadt aus der Liste oder \"\", \"category\": Kategorie aus der Liste oder \"\", \"genres\": [Genres aus der Liste], \"from\": \"JJJJ-MM-TT\" oder \"\", \"to\": \"JJJJ-MM-TT\" oder \"\", \"text\": kurzer Suchbegriff für Künstler, Ort oder Titel oder \"\", \"schwarzeSzene\": true/false, \"depecheMode\": true/false, \"erklaerung\": ein kurzer deutscher Satz, was gefiltert wird}.\n"
      + "Erfinde nichts; lass Felder leer, wenn die Anfrage dazu nichts sagt. Wochenende = Freitag bis Sonntag. „bis X“ heißt immer von heute bis einschließlich zum Ende von X (z. B. „bis Januar 27“ = heute bis 31.01.2027, „bis nächste Woche“ = bis Sonntag nächster Woche).\n\nAnfrage: " + text.slice(0, 500);
    kiCtl = new AbortController(); kiGo.disabled = true; kiStop.hidden = false; kiMsg("Suche läuft …");
    try {
      const r = await kiSample.json(prompt, { modelTier:"quick", signal: kiCtl.signal });
      const ok = d => typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d);
      state.city = cities.includes(r.city) ? r.city : "";
      state.cat = CATS.some(c => c[0] === r.category) ? r.category : "";
      state.genres = new Set((Array.isArray(r.genres) ? r.genres : []).filter(g => GENRES.includes(g) || TAGG[g]));
      state.sz = r.schwarzeSzene === true; state.dm = r.depecheMode === true;
      state.range = "alle";
      state.ki = (ok(r.from) || ok(r.to)) ? [new Date((ok(r.from) ? r.from : iso(TODAY)) + "T00:00"), new Date((ok(r.to) ? r.to : (ok(r.from) ? r.from : iso(TODAY))) + "T00:00")] : null;
      state.q = typeof r.text === "string" ? r.text.slice(0, 80) : ""; document.getElementById("q").value = state.q;
      state.venue = ""; state.plz = ""; document.getElementById("plz").value = "";
      fillCities(); fillVenues(); render();
      kiMsg((r.erklaerung ? String(r.erklaerung).slice(0, 200) + " " : "") + filtered().length + " Treffer.");
    } catch (err) {
      kiMsg(err && err.code === "cancelled" ? "" : (KI_ERR[err && err.code] || "Die KI Suche hat gerade nicht geklappt, bitte noch einmal versuchen."));
    } finally { kiGo.disabled = false; kiStop.hidden = true; }
  });
  // --- Erinnert werden (Thomas 25.10.2026: Kalender-Abo ohne Anmeldung). Die .ics-Dateien und kalender/index.json
  // erzeugt build_ics.js bei jedem Veröffentlichen mit denselben Rubriken (catMatch/CATS) wie diese Seite.
  const ER_SITE = "https://www.myeventhub.de";
  const ER_WORKER = "https://myeventhub-kalender.patient-disk-2848.workers.dev"; /* Thomas 31.10.2026: Adresse des Cloudflare Workers (z. B. https://….workers.dev); leer = feste Dateien wie bisher */
  const ER_KM = true; /* ER-UMKREIS Thomas 17.11.2026: Umkreis-Feld eingeschaltet (Worker kann km seit 31.10.) */ const ER_KM80 = false; /* ER-UMKREIS: 80 km erst true, wenn der neue Worker-Code (KM mit 80) bei Cloudflare läuft */
  const ER_VOR = [["1h","1 Stunde"],["3h","3 Stunden"],["1d","1 Tag"],["1w","1 Woche"],["2w","2 Wochen"],["4w","4 Wochen"]];
  let erIdx = null, erLoading = false;
  function renderErinnern(){
    const box = document.getElementById("erinnern");
    const intro = '<div class="erkopf"><p class="h2x">Automatisch in Deinen Kalender</p>' /* TITEL-DEINEN Thomas 29.11.2026: „Deinen“ groß, mit n */ /* Thomas 31.10.2026 15:22/15:31 (ohne „deinen“) */ + '<p>Neue Termine und Veranstaltungen werden zukünftig vollautomatisch in deinen Kalender eingetragen. Wähle den Ort und die Rubrik und abonniere den Kalender. Neue Veranstaltungen erscheinen vollautomatisch in deinem Kalender auf deinem Smartphone, deinem Tablet oder deinem PC. <strong>Ohne Anmeldung, ohne E-Mail-Adresse. It’s magic! Verpasse in Zukunft keine Events mehr.</strong></p></div>'; /* ER-MAGIC Thomas 08.11.2026 */ /* ER-KOPF Thomas 02.11.2026: Einleitung genau so breit wie die Überschrift */
    if (!erIdx) {
      box.innerHTML = intro + '<p id="ermsg">Abos werden geladen …</p>';
      if (erLoading) return; erLoading = true;
      const url = /(^|\.)myeventhub\.de$/.test(location.hostname) ? "/kalender/index.json" : ER_SITE + "/kalender/index.json";
      fetch(url, {cache: "no-cache"}).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(j => { erIdx = j; renderErinnern(); })
        .catch(() => { erLoading = false; const m = document.getElementById("ermsg"); if (m) m.innerHTML = 'Die Abos konnten hier nicht geladen werden. Sie finden sie auf <a href="'+ER_SITE+'/#erinnern" target="_blank" rel="noopener">www.myeventhub.de</a> im Reiter „Erinnert werden“.'; });
      return;
    }
    const cities = Object.keys(erIdx.staedte);
    const grp = c => AUSLAND.has(c) ? "Ausland" : (stOf(c) === "Stadtstaaten" ? "Berlin, Bremen, Hamburg" : stOf(c));
    const groups = {}; cities.forEach(c => (groups[grp(c)] = groups[grp(c)] || []).push(c));
    const order = Object.keys(groups).sort((a,b) => (b==="Berlin, Bremen, Hamburg") - (a==="Berlin, Bremen, Hamburg") || (a==="Ausland") - (b==="Ausland") || a.localeCompare(b,"de"));
    let city = store.get("mb-erin-city", "");
    if (!erIdx.staedte[city]) city = erIdx.staedte[state.city] ? state.city : (erIdx.staedte["Bremen"] ? "Bremen" : cities[0]);
    box.innerHTML = intro +
      '<div class="erform"><label><span class="fhead"><strong>Wo?</strong></span>' + /* Thomas 31.10.2026: Stadt eintippen statt lange scrollen */
      '<input type="search" id="ercityq" list="ercitylist" autocomplete="off" value="'+esc(city)+'" placeholder="Stadt eintippen, z.&nbsp;B. Oldenburg" aria-label="Stadt für das Kalender-Abo eintippen"><span id="ercitymsg" class="erhint" aria-live="polite"></span>' + (ER_WORKER && ER_KM ? '<button type="button" class="chip ernear" id="ernear" aria-pressed="false" title="Umkreis um den nächsten Ort bei deinem Standort (nur nach deiner Zustimmung, der Standort bleibt auf deinem Gerät)">📍 In meiner Nähe</button><span id="ernearmsg" class="erhint" aria-live="polite"></span>' : '') + /* ER-NAEHE Thomas 17.11.2026 */
      '<datalist id="ercitylist">' + cities.slice().sort((a,b)=>a.localeCompare(b,"de")).map(c => '<option value="'+esc(c)+'"></option>').join("") + '</datalist>' +
      '<select id="ercity" hidden tabindex="-1" aria-hidden="true">' +
      order.map(g => '<optgroup label="'+esc(ST_LABEL[g] || g)+'">'+groups[g].sort((a,b)=>a.localeCompare(b,"de")).map(c => '<option value="'+esc(c)+'"'+(c===city?" selected":"")+'>'+esc(c)+'</option>').join("")+'</optgroup>').join("") +
      '</select></label>' + (ER_WORKER && ER_KM ? '<label id="erkmlab"><span class="fhead"><strong>Umkreis</strong></span><select id="erkm" aria-label="Umkreis um den Ort">' + /* Thomas 31.10.2026: Umkreissuche */
        [["","nur dieser Ort"],["10","+ 10 km"],["20","+ 20 km"],["50","+ 50 km"],["80","+ 80 km"],["100","+ 100 km"]].filter(o => o[0] !== "80" || ER_KM80).map(([v,l]) => '<option value="'+v+'">'+l+'</option>').join("") + '</select></label>' : '') +
      '<label><span class="fhead"><strong>Was?</strong></span><select id="ercat" aria-label="Rubrik für das Kalender-Abo"></select></label>' +
      '<label id="ergenlab" hidden><span class="fhead"><strong>Musikrichtung</strong></span><select id="ergen" aria-label="Musikrichtung für das Kalender-Abo"></select></label>' + /* Thomas 31.10.2026: Musikrichtungen wie Techno, Schlager */
      (ER_WORKER ? '<label><span class="fhead"><strong>oder Postleitzahl</strong></span><input type="text" id="erplz" inputmode="numeric" autocomplete="off" placeholder="z.&nbsp;B. 28195 oder 28" aria-label="Postleitzahl (mit Umkreis) oder Postleitzahl-Bereich für das Kalender-Abo, 2 bis 5 Ziffern"></label>' +
        '<label><span class="fhead"><strong>Stichwort</strong></span><input type="text" id="erq" autocomplete="off" placeholder="z.&nbsp;B. Physik (freiwillig)" aria-label="Stichwort für das Kalender-Abo"></label>' : '') +
      '<label' + (ER_WORKER ? ' hidden' : '') + '><span class="fhead"><strong>Erinnerung</strong></span><select id="eralarm" aria-label="Erinnerung vor dem Termin"><option value="">Keine</option><option value="1tag">1 Tag vorher</option></select></label></div>' + /* Thomas 31.10.2026: Vorlaufzeit */
      (ER_WORKER ? '<div class="eral" role="group" aria-label="Erinnerung vor dem Termin"><span class="fhead"><strong>Erinnerung</strong></span><span class="eralbox">' + ER_VOR.map(([k,l]) => '<label><input type="checkbox" value="'+k+'"> '+l+' vorher</label>').join("") + '</span></div>' : '') + /* Thomas 31.10.2026: 1 Std, 3 Std, 1 Tag, 1 Woche, 2 Wochen, 4 Wochen */
      '<div id="erout"></div>' +
      '<p class="erhint"><strong>So funktioniert es:</strong> Ihr Kalender holt neue und geänderte Termine selbst ab, je nach Kalender-App alle paar Stunden bis einmal am Tag. Abgesagte Termine bleiben bis zum Termin mit „ABGESAGT“ im Kalender stehen, damit Sie die Absage sehen. Bei einer neuen Absage zeigen iPhone, iPad und Mac zusätzlich einmal einen Hinweis (am Folgetag um 18 Uhr, spätestens 2 Stunden vor Beginn); Google Kalender zeigt solche Hinweise nicht, dort steht die Absage nur im Termin. Laufende Ausstellungen und mehrtägige Angebote stehen am ersten und am letzten Tag im Kalender.</p>' +
      '<p class="erhint"><strong>Erinnerung vorab:</strong> Mit einer Auswahl unter „Erinnerung“ meldet sich Ihr Kalender zur gewählten Zeit vor jedem Termin (bei ganztägigen Terminen gerechnet ab Mitternacht).' + (ER_WORKER ? ' Mehrere Zeiten gleichzeitig sind möglich. <strong>Umkreis:</strong> Termine bis zur gewählten Entfernung um die Stadtmitte, um die eingegebene fünfstellige Postleitzahl oder bei „📍 In meiner Nähe“ um den nächsten Ort bei deinem Standort (Luftlinie). Ins Abo kommt nur die Ortsmitte, nie dein genauer Standort. <strong>Stichwort und PLZ-Bereich:</strong> Durchsucht werden Titel, Beschreibung, Mitwirkende und Ort; neue passende Termine kommen von selbst dazu.' : '') + '  <strong>iPhone, iPad, Mac:</strong> beim Abonnieren den Schalter „Hinweise entfernen“ ausschalten, sonst zeigt das Gerät keine Erinnerung. Google Kalender übernimmt Erinnerungen aus abonnierten Kalendern in der Regel nicht.</p>' +
      '<p class="erhint"><strong>Abo beenden:</strong> den abonnierten Kalender in Ihrer Kalender-App löschen, dann verschwinden alle seine Termine. iPhone/iPad: Kalender-App → unten „Kalender“ → ⓘ neben dem Abo → „Kalender löschen“. Mac: Rechtsklick auf den Kalender → „Löschen“ bzw. „Abonnement beenden“. Google Kalender (am PC): links unter „Weitere Kalender“ beim Abo auf ⋮ → „Abo beenden“ bzw. „Entfernen“. Outlook: Rechtsklick auf den Kalender → „Entfernen“.</p>' +
      '<p class="erhint"><strong>Android (z.&nbsp;B. Samsung):</strong> Tippen Sie auf „Google Kalender“, dann erscheint eine kurze Anleitung. Die Google-Kalender-App kann Abos nicht selbst anlegen, das geht nur über die Google-Kalender-Webseite (im Smartphone-Browser als Desktop-Website oder am PC). Den Knopf „iPhone, iPad, Mac“ auf Android nicht verwenden: Er legt nur eine einmalige Kopie im Samsung-Kalender an, ohne neue Termine und ohne Verbindung zum Google-Kalender.</p><p class="erhint"><strong>Am PC abonniert, aber nicht auf dem Smartphone?</strong> Android: Google-Kalender-App → Menü → Einstellungen → bei Ihrem Konto ggf. „Mehr anzeigen“ → das Abo antippen → „Synchronisieren“ einschalten. iPhone mit Google-Konto im Apple-Kalender: im Browser des Smartphones <a href="https://calendar.google.com/calendar/syncselect" target="_blank" rel="noopener">calendar.google.com/calendar/syncselect</a> öffnen und das Abo anhaken. Google holt neue Termine eines Abos nur alle paar Stunden ab, manchmal erst nach bis zu 24 Stunden.</p>' +
      '<p class="erhint">Angaben ohne Gewähr. Jeder Termin enthält den Link zur Quelle beim Veranstalter, bitte vor dem Besuch prüfen.</p>';
    const cityEl2 = document.getElementById("ercity"), catEl = document.getElementById("ercat"), genEl = document.getElementById("ergen"), genLab = document.getElementById("ergenlab"), alEl = document.getElementById("eralarm");
    const AL_TXT = {"1tag":"1 Tag vorher"}; /* 31.10.2026: vorerst nur 1 Tag (Dateimenge) */
    const plzEl = document.getElementById("erplz"), qEl = document.getElementById("erq"), vorEls = [...box.querySelectorAll(".eral input")];
    const plzList = () => { const v = (plzEl && plzEl.value || "").split(/[\s,;]+/).filter(Boolean); return v.length && v.length <= 5 && v.every(x => /^\d{2,5}$/.test(x)) ? v : (v.length ? null : []); };
    const kmEl = document.getElementById("erkm"), kmLab = document.getElementById("erkmlab");
    let erNear = null; /* ER-NAEHE Thomas 17.11.2026: Mittelpunkt Stadt, fünfstellige PLZ oder nächster Ort beim Standort (nur Ortsmitte, Standort bleibt im Browser, wird nicht gespeichert) */
    const erPlzC = pz => { const de = C.venues.filter(v => !v.country && /^\d{5}$/.test(String(v.postalCode||"")));
      for (let n = pz.length; n >= 3; n--) { const pre = pz.slice(0, n), pts = [], cs = new Set();
        de.filter(v => String(v.postalCode).startsWith(pre)).forEach(v => { const g = (typeof v.latitude === "number" && typeof v.longitude === "number") ? [v.latitude, v.longitude] : GEO[v.city]; if (g) { pts.push(g); cs.add(v.city); } });
        if (pts.length) return { c: [pts.reduce((a,g) => a + g[0], 0) / pts.length, pts.reduce((a,g) => a + g[1], 0) / pts.length], lbl: "PLZ " + pz + (cs.size ? " (" + [...cs].sort((a,b) => a.localeCompare(b,"de")).slice(0, 2).join(", ") + (cs.size > 2 ? " …" : "") + ")" : "") }; }
      return null; };
    const erCenter = () => { const pl = plzList(); if (pl === null) return null; if (pl.length) return pl.length === 1 && /^\d{5}$/.test(pl[0]) ? erPlzC(pl[0]) : null; if (erNear) return erNear; const g = GEO[cityEl2.value]; return g ? { c: g, lbl: cityEl2.value } : null; };
    const kmOn = () => !!(kmEl && kmEl.value && erCenter());
    const erWide = () => ER_WORKER && ((plzList() || []).length || kmOn()); /* PLZ-Bereich oder Umkreis: Rubriken ohne Anzahl */
    if (ER_WORKER && kmEl) { kmEl.value = ["10","20","50","100"].concat(ER_KM80 ? ["80"] : []).includes(store.get("mb-erin-km", "")) ? store.get("mb-erin-km", "") : ""; kmLab.hidden = !erCenter(); }
    if (ER_WORKER) { plzEl.value = store.get("mb-erin-plz", ""); qEl.value = store.get("mb-erin-q", ""); const sv = store.get("mb-erin-vor", []); vorEls.forEach(x => x.checked = Array.isArray(sv) && sv.includes(x.value)); }
    alEl.value = AL_TXT[store.get("mb-erin-alarm", "")] ? store.get("mb-erin-alarm", "") : "";
    function fillGen(keep){
      const anyPlz = erWide(), n = erIdx.staedte[cityEl2.value].n, mus = (erIdx.musik || []).filter(g => anyPlz || n["musik:"+g[0]]);
      genLab.hidden = catEl.value !== "Musik" || !mus.length;
      genEl.innerHTML = '<option value="">Alle Musikrichtungen</option>' + mus.sort((a,b) => (a[0]==="Sonstiges") - (b[0]==="Sonstiges") || a[1].localeCompare(b[1],"de")).map(g => '<option value="'+esc(g[0])+'">'+esc(g[1]+(anyPlz ? "" : " ("+n["musik:"+g[0]]+")"))+'</option>').join("");
      genEl.value = mus.some(g => g[0] === keep) ? keep : "";
    }
    function fillCats(keep){
      const n = erIdx.staedte[cityEl2.value].n, anyPlz = erWide(); /* PLZ-Bereich: alle Rubriken ohne Anzahl */
      const opts = [["alle","Alle Rubriken"]].concat(erIdx.rubriken.filter(r => anyPlz || n[r[0]]).map(r => [r[0], r[1]+(anyPlz ? "" : " ("+n[r[0]]+")")]).sort((a,b)=>a[1].localeCompare(b[1],"de")));
      catEl.innerHTML = opts.map(([k,l]) => '<option value="'+esc(k)+'">'+esc(l)+'</option>').join("");
      catEl.value = opts.some(o => o[0] === keep) ? keep : "alle";
    }
    function out(){
      const c = cityEl2.value, k = catEl.value, cs = erIdx.staedte[c].s;
      const r = erIdx.rubriken.find(x => x[0] === k), g = k === "Musik" && !genLab.hidden && genEl.value ? (erIdx.musik || []).find(x => x[0] === genEl.value) : null, al = alEl.value;
      const file = (g ? g[2] : k === "alle" ? "alle" : r[2]) + (al ? "-" + al : ""), label = g ? g[1] : k === "alle" ? "Alle Termine" : r[1];
      let https = ER_SITE + "/kalender/" + cs + "/" + file + ".ics", name = label + " in " + c + " · my Event Hub" + (al ? " (Erinnerung " + AL_TXT[al] + ")" : ""), selTxt = esc(label)+' in '+esc(c), alTxt = al ? AL_TXT[al] : "";
      store.set("mb-erin-city", c); store.set("mb-erin-cat", k); store.set("mb-erin-gen", genEl.value); store.set("mb-erin-alarm", al);
      if (ER_WORKER) { /* Thomas 31.10.2026: Abo wird beim Abruf vom Worker zusammengestellt */
        const pl = plzList(), q = qEl.value.trim().replace(/\s+/g, " ").slice(0, 80), vor = vorEls.filter(x => x.checked).map(x => x.value);
        store.set("mb-erin-plz", plzEl.value.trim()); store.set("mb-erin-q", q); store.set("mb-erin-vor", vor);
        if (pl === null) { document.getElementById("erout").innerHTML = '<p class="ersel erbad">PLZ-Bereich bitte als 2 bis 5 Ziffern eingeben, mehrere mit Komma (höchstens 5), z.&nbsp;B. 28 oder 27, 28.</p>'; return; }
        const ctr = erCenter(), km = kmOn() ? kmEl.value : "", where = km ? ctr.lbl + " + " + km + " km" : pl.length ? "PLZ " + pl.join(", ") : c, p = new URLSearchParams(); /* ER-NAEHE */
        if (kmEl) store.set("mb-erin-km", kmEl.value);
        if (km) { p.set("lat", ctr.c[0].toFixed(3)); p.set("lon", ctr.c[1].toFixed(3)); p.set("km", km); } else if (pl.length) p.set("plz", pl.join(",")); else p.set("ort", cs);
        p.set("r", g ? "musik" : k === "alle" ? "alle" : r[2]); if (g) p.set("g", g[2]); if (q) p.set("q", q); if (vor.length) p.set("vor", vor.join(","));
        alTxt = vor.map(v => ER_VOR.find(x => x[0] === v)[1]).join(", ") + (vor.length ? " vorher" : "");
        name = label + (q ? " „" + q + "“" : "") + " · " + where + " · my Event Hub"; p.set("t", name);
        https = ER_WORKER.replace(/\/$/, "") + "/abo.ics?" + p.toString(); selTxt = esc(label) + (q ? ' mit „'+esc(q)+'“' : '') + ' in ' + esc(where);
      }
      const webcal = https.replace(/^https:/, "webcal:");
      document.getElementById("erout").innerHTML = '<p class="ersel">Abo: <strong>'+selTxt+'</strong>'+(alTxt ? ', Erinnerung '+esc(alTxt) : '')+'</p><div class="merkline erkalline"><p class="favcal-head"><strong>Erinnerung in deinen Kalender eintragen</strong></p><div class="erbtns">' + /* ER-KALZEILE Thomas 02.11.2026: Überschrift wie in der Merkliste, Knöpfe rechts daneben */
        gAboBtn(webcal, "erbtn") + /* GOOGLE-ANDROID */
        '<a class="erbtn" href="'+esc(webcal)+'">iPhone, iPad, Mac</a>' +
        '<a class="erbtn" href="'+esc("https://outlook.live.com/calendar/0/addfromweb?url="+encodeURIComponent(https)+"&name="+encodeURIComponent(name))+'" target="_blank" rel="noopener">Outlook</a></div></div>'; /* Thomas 01.11.2026 08:52: Knopf „Link kopieren“ und Hinweis „Andere Kalender-Programme …“ entfernt; Reihenfolge Google, iPhone, Outlook */
    }
    cityEl2.addEventListener("change", () => { fillCats(catEl.value); fillGen(genEl.value); out(); });
    { /* Thomas 31.10.2026: Freitext unter „Wo?“ – passende Stadt wird sofort gewählt (genauer Name oder eindeutiger Anfang) */
      const cq = document.getElementById("ercityq"), nz = t => String(t||"").toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
      const all = Object.keys(erIdx.staedte);
      /* Thomas 31.10.2026: PLZ-Bereich und Ort schließen sich aus – mit PLZ ist „Wo?“ leer, wer wieder eine Stadt eintippt, leert die PLZ */
      const plzOn = () => !!(ER_WORKER && plzEl && plzEl.value.trim());
      const nearB = document.getElementById("ernear"), nearM = document.getElementById("ernearmsg");
      const syncCity = () => { if (plzOn() && erNear) { erNear = null; if (nearM) nearM.textContent = ""; } if (nearB) nearB.setAttribute("aria-pressed", String(!!erNear)); if (kmLab) kmLab.hidden = !erCenter(); if (document.activeElement !== cq) cq.value = plzOn() || erNear ? "" : cityEl2.value; cq.placeholder = plzOn() ? "leer, es gilt die Postleitzahl" : erNear ? "📍 bei " + erNear.lbl : "Stadt eintippen, z. B. Oldenburg"; }; /* ER-NAEHE */
      if (ER_WORKER && plzEl) plzEl.addEventListener("input", syncCity);
      cityEl2.addEventListener("change", syncCity);
      if (kmEl) kmEl.addEventListener("change", () => { if (!kmEl.value && erNear) { erNear = null; if (nearM) nearM.textContent = ""; syncCity(); } fillCats(catEl.value); fillGen(genEl.value); out(); }); /* ER-NAEHE: „nur dieser Ort“ beendet „In meiner Nähe“ */
      if (nearB) nearB.addEventListener("click", () => { /* ER-NAEHE Thomas 17.11.2026: Standort nur nach Klick und Zustimmung; Berechnung im Browser, ins Abo kommt nur die Ortsmitte des nächsten Ortes */
        if (!navigator.geolocation) { nearM.textContent = "Dein Browser kann den Standort nicht ermitteln. Bitte tippe eine Stadt oder Postleitzahl ein."; return; }
        nearM.textContent = "Standort wird ermittelt …";
        const el = document.getElementById("ezorte"), src = el && el.getAttribute("data-src");
        const orteP = (el && src && !el.textContent.trim() ? fetch(src).then(r => r.ok ? r.text() : "").catch(() => "") : Promise.resolve(el ? el.textContent : ""))
          .then(t => String(t || "").split("#T")[0].split("\n").map(l => l.trim().split("|")).filter(q => q.length >= 3 && q[1] !== "" && isFinite(+q[1]) && isFinite(+q[2])).map(q => [q[0], +q[1], +q[2]]));
        navigator.geolocation.getCurrentPosition(pos => { const me = [pos.coords.latitude, pos.coords.longitude];
          orteP.then(list => { let best = null, bd = Infinity;
            list.concat(Object.keys(GEO).map(n => [n, GEO[n][0], GEO[n][1]])).forEach(o => { const d = geoKm(me, [o[1], o[2]]); if (d < bd) { bd = d; best = o; } });
            if (!best || bd > 60) { nearM.textContent = "Für deinen Standort kennen wir keinen Ort in der Nähe. Bitte tippe eine Stadt oder Postleitzahl ein."; return; }
            erNear = { c: [best[1], best[2]], lbl: best[0] }; if (plzEl && plzEl.value) plzEl.value = ""; if (!kmEl.value) kmEl.value = "50";
            syncCity(); nearM.textContent = "Nächster Ort bei deinem Standort: " + best[0] + ". Ins Abo kommt nur die Ortsmitte, nicht dein Standort.";
            fillCats(catEl.value); fillGen(genEl.value); out(); }); },
          err => { nearM.textContent = err && err.code === 1 ? "Dein Browser gibt den Standort für diese Seite nicht frei. Bitte erlaube ihn in den Website-Einstellungen oder tippe eine Stadt oder Postleitzahl ein." : "Dein Standort konnte nicht ermittelt werden. Bitte tippe eine Stadt oder Postleitzahl ein."; },
          { enableHighAccuracy: false, timeout: 15000, maximumAge: 0 }); });
      syncCity();
      cq.addEventListener("focus", () => cq.select());
      cq.addEventListener("blur", () => setTimeout(() => { if (document.activeElement !== cq) { syncCity(); document.getElementById("ercitymsg").textContent = ""; } }, 200)); /* nach dem Verlassen steht die gewählte Stadt im Feld */
      cq.addEventListener("keydown", ev => { if (ev.key === "Enter") { ev.preventDefault(); cq.blur(); } });
      cq.addEventListener("input", () => {
        const msg = document.getElementById("ercitymsg"), q0 = nz(cq.value), q = q0 === "bremerhaven" || (q0.length >= 6 && "bremerhaven".startsWith(q0) && q0 !== "bremer") ? "bremen" : q0; /* Bremerhaven steht unter Bremen */
        msg.textContent = ""; if (q.length < 2) return;
        let hit = all.find(c => nz(c) === q), pre = [];
        if (!hit) { pre = all.filter(c => nz(c).startsWith(q)); if (pre.length === 1) hit = pre[0]; else if (pre.length > 1) { const ex = pre.filter(c => nz(c).split(" ")[0] === q); if (ex.length === 1) hit = ex[0]; } }
        if (hit) { const wasNear = !!erNear; if (wasNear) { erNear = null; if (nearM) nearM.textContent = ""; } if (plzOn()) { plzEl.value = ""; plzEl.dispatchEvent(new Event("input")); } if (hit !== cityEl2.value || wasNear) { cityEl2.value = hit; cityEl2.dispatchEvent(new Event("change")); } if (q0 !== q) msg.textContent = "Bremerhaven steht unter Bremen."; }
        else msg.textContent = pre.length ? "Passt zu " + pre.length + " Orten: " + pre.slice(0, 6).join(", ") + (pre.length > 6 ? " …" : "") + ". Bitte weitertippen." : "Für diesen Ort gibt es noch kein Abo.";
      });
    }
    catEl.addEventListener("change", () => { fillGen(genEl.value); out(); });
    genEl.addEventListener("change", out); alEl.addEventListener("change", out);
    if (ER_WORKER) { let tm = 0; const later = () => { clearTimeout(tm); tm = setTimeout(() => { fillCats(catEl.value); fillGen(genEl.value); out(); }, 300); };
      plzEl.addEventListener("input", later); qEl.addEventListener("input", later); vorEls.forEach(x => x.addEventListener("change", out)); }
    fillCats(store.get("mb-erin-cat", "") || state.cat || "alle"); fillGen(store.get("mb-erin-gen", "") || (state.genres && state.genres.size === 1 ? [...state.genres][0] : "")); out();
    if (!box.dataset.cl) box.dataset.cl = "1", box.addEventListener("click", ev => { const b = ev.target.closest(".ercopy"); if (!b) return;
      const ok = () => { b.textContent = "Kopiert ✓"; setTimeout(() => b.textContent = "Link kopieren", 2000); };
      const fb = () => { const t = document.createElement("textarea"); t.value = b.dataset.url; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); ok(); } catch(e){ window.prompt("Link zum Abonnieren:", b.dataset.url); } t.remove(); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(b.dataset.url).then(ok, fb); else fb(); });
  }
  if (location.hash === "#erinnern") setTimeout(() => showTab("erinnern"), 0);

  // --- Tabs
  const tabs = [...document.querySelectorAll("nav.tabs [data-tab]")];
  function showTab(name){
    tabs.forEach(t => t.setAttribute("aria-current", String(t.dataset.tab === name)));
    ["termine","locations","merkliste","erinnern","quellen"].forEach(p => document.getElementById("p-"+p).hidden = p !== name);
    if (name === "merkliste") renderFavs();
    if (name === "erinnern") renderErinnern();
    store.set("mb-tab", name);
  }
  tabs.forEach(t => t.addEventListener("click", () => showTab(t.dataset.tab)));
  /* Thomas 31.10.2026: Locations nur noch über die Fußzeile (#locations) */
  const goLoc = () => { showTab("locations"); window.scrollTo({top:0}); };
  document.addEventListener("click", ev => { const a = ev.target.closest && ev.target.closest("a.go-loc"); if (a && location.hash === "#locations") goLoc(); });
  window.addEventListener("hashchange", () => { if (location.hash === "#locations") goLoc(); });
  /* DATEN-ANKER Thomas 29.11.2026: „Über die Daten“ hat die Adresse myeventhub.de/#daten; Aufruf von /#daten öffnet den Reiter, Zurück-Knopf führt zum vorherigen Reiter (Termine). Zurück = Block + Zeile DATEN-ANKER-START löschen. */
  tabs.forEach(t => t.addEventListener("click", () => {
    try {
      if (t.dataset.tab === "quellen") { if (location.hash !== "#daten") history.pushState(null, "", "#daten"); }
      else if (location.hash === "#daten") history.replaceState(null, "", location.pathname + location.search);
    } catch(e){}
  }));
  const datenSync = () => {
    if (location.hash === "#daten") { showTab("quellen"); window.scrollTo({top:0}); }
    else if (!document.getElementById("p-quellen").hidden && location.hash !== "#locations") showTab("termine");
  };
  window.addEventListener("popstate", datenSync);
  window.addEventListener("hashchange", datenSync);

  // --- Filterlogik
  // --- Freie Suche mit drei Feldern (Wann / Was / Wo), ohne KI, direkt im Browser
  const ft = { b:null, what:[], where:"", whereW:[] };
  const nz = s => String(s ?? "").toLowerCase().replace(/ß/g,"ss").replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").normalize("NFD").replace(/[̀-ͯ]/g,"");
  const FT_STOP = new Set(["in","im","am","an","auf","und","oder","ein","eine","einen","einer","eines","der","die","das","den","dem","des","mit","fuer","zum","zur","von","vom","bei","ich","suche","was","gibt","es","etwas","irgendwas","bis","ab","ueber","um","nach","naehe","umgebung","stadt","welche","wo","wann","plz","postleitzahl"]);
  const MONTHS_N = ["januar","februar","maerz","april","mai","juni","juli","august","september","oktober","november","dezember"];
  const WD_N = ["sonntag","montag","dienstag","mittwoch","donnerstag","freitag","samstag"];
  function ftDate(dd, mm, yy){
    let y = yy == null ? TODAY.getFullYear() : (yy < 100 ? 2000 + yy : yy);
    let d = new Date(y, mm-1, dd);
    if (d.getMonth() !== mm-1 || d.getDate() !== dd) return null;
    if (yy == null && d < TODAY) d = new Date(y+1, mm-1, dd);
    return d;
  }
  function ftWhen(raw){ /* v423 Thomas 25.10.: „bis X“ heißt immer von heute bis einschließlich Ende von X (Tag, Woche, KW, Monat, „Januar 27“ = 2027) */
    const t0 = nz(raw).replace(/\s+/g," ").trim(); if (!t0) return null;
    if (!/\d{1,2}\.\d{1,2}\.?(\d{2,4})?\s*(?:-|–|bis)\s*\d{1,2}\.\d{1,2}/.test(t0)) { const bm = t0.match(/^(.*?)\bbis\b\s*(?:zum\s+|zur\s+|einschliesslich\s+|inklusive\s+|inkl\.?\s+)?(.+)$/);
      if (bm) { const r = ftWhen1(bm[2].replace(/^(?:ende|zum ende)\s+(?:des\s+|der\s+)?/, "")); if (Array.isArray(r) && r[1] >= TODAY) { const pre = bm[1].replace(/\b(?:ab|von|vom|seit)\b/g," ").trim(); const a = pre ? ftWhen1(pre) : null;
        return [Array.isArray(a) && a[0] <= r[1] ? a[0] : TODAY, r[1]]; } } }
    return ftWhen1(t0);
  }
  function ftWhen1(t){
    const T = TODAY, dow = T.getDay();
    const weekend = next => { let sun = addDays(T, (7 - dow) % 7); if (next && (dow === 5 || dow === 6 || dow === 0)) sun = addDays(sun, 7); const fri = addDays(sun, -2); return [fri < T ? T : fri, sun]; };
    let m;
    if (m = t.match(/(\d{1,2})\.(\d{1,2})\.?(\d{2,4})?\s*(?:-|–|bis)\s*(\d{1,2})\.(\d{1,2})\.?(\d{2,4})?/)) {
      const a = ftDate(+m[1], +m[2], m[3] ? +m[3] : (m[6] ? +m[6] : null)), b = ftDate(+m[4], +m[5], m[6] ? +m[6] : (m[3] ? +m[3] : null));
      if (a && b) return b < a ? [a, ftDate(+m[4], +m[5], a.getFullYear()+1)] : [a, b];
    }
    if (m = t.match(/(\d{1,2})\.(\d{1,2})\.?(\d{2,4})?/)) { const d = ftDate(+m[1], +m[2], m[3] ? +m[3] : null); if (d) return [d, d]; }
    if (m = t.match(/\b(\d{1,2})\.?\s*(januar|februar|maerz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\s+(20\d\d|\d\d)\b)?/)) { const d = ftDate(+m[1], MONTHS_N.indexOf(m[2])+1, m[3] ? +m[3] : null); if (d) return [d, d]; } /* v423 */
    if (m = t.match(/\b(?:kw|kalenderwoche)\s*(\d{1,2})(?:\s+(20\d\d|\d\d)\b)?/)) { const w = +m[1]; let y = m[2] ? (+m[2] < 100 ? 2000 + +m[2] : +m[2]) : T.getFullYear();
      const monOf = yy => { const j4 = new Date(yy, 0, 4); return addDays(j4, -((j4.getDay() + 6) % 7) + 7*(w-1)); }; let a = monOf(y); if (!m[2] && addDays(a, 6) < T) a = monOf(y+1);
      if (w >= 1 && w <= 53) return [a < T ? T : a, addDays(a, 6)]; } /* v423: Kalenderwoche (ISO) */
    if (/jahresende|ende des jahres|jahresschluss/.test(t)) return [T, new Date(T.getFullYear(), 11, 31)];
    if (/uebermorgen/.test(t)) return [addDays(T,2), addDays(T,2)];
    if (/morgen/.test(t)) return [addDays(T,1), addDays(T,1)];
    if (/heute|jetzt|gleich|tonight|today/.test(t)) return [T, T];
    if (/wochenende|weekend/.test(t)) return weekend(/naechst|kommend/.test(t));
    if (/naechste\w* woche|kommende\w* woche/.test(t)) { const mon = addDays(T, ((8 - dow) % 7) || 7); return [mon, addDays(mon, 6)]; }
    if (m = t.match(/(\d{1,3})\s*(tage|tagen|tag)/)) { const n = Math.max(1, +m[1]); return [T, addDays(T, n-1)]; }
    if (m = t.match(/(\d{1,2})\s*(wochen|woche)/)) return [T, addDays(T, 7*(+m[1])-1)]; /* v423: vor „woche“ prüfen, sonst wird „in 3 Wochen“ zu „diese Woche“ */
    if (/woche/.test(t)) return [T, addDays(T, (7 - dow) % 7)];
    if (/silvester/.test(t)) { const d = ftDate(31,12,null); return [d,d]; }
    if (/heiligabend/.test(t)) { const d = ftDate(24,12,null); return [d,d]; }
    if (/weihnacht/.test(t)) return [ftDate(24,12,null), ftDate(26,12,null)];
    if (/naechste\w* monat|kommende\w* monat/.test(t)) return [new Date(T.getFullYear(), T.getMonth()+1, 1), new Date(T.getFullYear(), T.getMonth()+2, 0)];
    if (/monat/.test(t)) return [T, new Date(T.getFullYear(), T.getMonth()+1, 0)];
    const mi = MONTHS_N.findIndex(n => t.includes(n) || (n.length > 4 && t.includes(n.slice(0,3)+" ")) || t === n.slice(0,3));
    if (mi >= 0) { const ym = t.match(/(20\d\d)/) || t.match(new RegExp("(?:" + MONTHS_N[mi] + "|" + MONTHS_N[mi].slice(0,3) + ")\\.?\\s+(\\d\\d)\\b")); let y = ym ? (+ym[1] < 100 ? 2000 + +ym[1] : +ym[1]) : T.getFullYear(); /* v423: „Januar 27“ = Januar 2027 */ if (!ym && mi < T.getMonth()) y++;
      const a = new Date(y, mi, 1), b = new Date(y, mi+1, 0); return [a < T ? T : a, b]; }
    const wi = WD_N.findIndex(n => t.includes(n) || t === n.slice(0,2));
    if (wi >= 0) { let d = addDays(T, (wi - dow + 7) % 7); if (/naechst|kommend/.test(t) && d.getTime() === T.getTime()) d = addDays(d, 7); return [d, d]; }
    return "?";
  }
  /* KIS-SCHLAGER/KIS-SAMMELTOPF Thomas 01.11.2026: Text des Termins OHNE Rubrik/Genre-Namen (sonst trifft „schlager“ jeden Termin der Rubrik „Schlager/Party“) */
  const _ftt = new Map();
  function ftTxt(e){ let h = _ftt.get(e); if (h == null) { h = nz([e.title, e.description, (e.artists||[]).join(" "), e.recurrence, (e.tags||[]).join(" "), (V[e.venueId]||{}).name].join(" ")); _ftt.set(e, h); } return h; }
  /* Wort selbst im Termintext (ohne Rubrik-Namen) zählt immer; „true“ im Eintrag verhindert, dass der Rubrik-Name „Rock/Pop“, „Schlager/Party“ … allein trifft */
  const ftOr = f => (e, m) => f(e, m) || [m.input, m.input.replace(/(en|n|s|e)$/, "")].some(x => x.length >= 3 && ftTxt(e).includes(x)); /* nur Mehrzahl abschneiden: „schlager“ soll nicht „Schlagzeug“ treffen */
  function ftSib(e, yes, no){ const t = ftTxt(e); return !(no.test(t) && !yes.test(t)); }
  const SCHL_KW = /apres|ballermann|mallorca|\bmalle\b|huettengaudi|oktoberfest|wiesn|volksmusik|volkstuem|stimmungs(?:musik|hits|party|kapelle)|karneval|fasching|fastnacht|kamelle/;
  const SCHL_PT = new Set(["disco","tanzschule","tanzparty","eisdisco","ue30","ue40","ue50","ue60","silvester","party","schwarze-szene","depeche-mode","frauen","linedance","tanz","discofox","senioren","wave","gothic","ebm"]);
  const SCHL_PW = /party|disco|disko|\bclub|tanz|fete|(?:^|[^h])nacht|night|\bdj|revival|throwback|\d0er|\d0'?s\b|kohlfahrt|sing ?-?along|rudel/;
  function ftSchlager(e){ const t = ftTxt(e); if (t.includes("schlager")) return true;
    if (e.genre === "Volksmusik" || e.genre === "Schlager") return true; if (e.genre !== "Schlager/Party" && e.genre !== "Party") return false; if (e.genre === "Party") return SCHL_KW.test(t); /* GENRE-SPLIT 08.11.2026 */
    if (SCHL_KW.test(t)) return true; /* Après-Ski, Ballermann, Oktoberfest, Karneval … */
    /* sonst nur Konzerte und Shows, keine allgemeinen Partys, Tanzabende oder Clubnächte */
    const v = V[e.venueId] || {};
    if ((e.tags||[]).some(x => SCHL_PT.has(x))) return false;
    if (/\btour|tournee|konzert|in concert|die show\b/.test(nz(e.title))) return true; /* „Beatrice Egli – Tanzen, Lachen, Leben – Die Tournee“, „WAHNSINN! – Die Show“ */
    return !SCHL_PW.test(t) && v.kind !== "club" && v.kind !== "tanzschule" && !((e.startTime||"") >= "22:00"); }
  // Begriffe, die eine Rubrik, ein Genre oder ein Alter meinen (Wortanfang genügt, z. B. "konzerte", "theaterstueck")
  const FT_SYN = [
    [/^kostenlos|^gratis|^umsonst/, e => isFree(e)],
    [/^kunstausstell|^vernissage|^ausstell|^exhibit/, e => catMatch(e,"Ausstellung") || catMatch(e,"Kunst")],
    [/^kunst|^galerie|^malerei|^skulptur|^fotograf/, e => catMatch(e,"Kunst") || catMatch(e,"Ausstellung")],
    [/^konzert|^live|^gig|^band|^concert/, e => isKonzert(e)],
    [/^musik/, e => catMatch(e,"Musik")],
    [/^dis[ck]o-?fox/, e => /dis[ck]o-?fox/.test(ftHay(e))], /* KIS-DISCOFOX Thomas 01.11.2026: Discofox nur, wenn der Veranstalter ihn nennt (vorher alle Disco-Termine) */
    [/^dis[ck]o(?!-?fox)|^diskothek|^discothek/, e => (e.tags||[]).includes("disco")],
    [/^frauen|^für frauen|^ladies|^mädels|^damen$/, e => (e.tags||[]).includes("frauen")], [/^senior|^ü ?60|^rentner|^ältere/, e => (e.tags||[]).includes("senioren")],
    [/^kirch|^gottesdienst|^orgel|^gospel|^kantorei|^christvesper|^taiz/, e => catMatch(e,"Kirche")],
    [/^demo$|^demos$|^demonstr|^demozug|^kundgebung|^protest|^klimastreik|^klimademo|^mahnwache|^lichtergang|^laternendemo|^aufzug|^aufzüge/, e => catMatch(e,"Demo")], /* Thomas 01.11.2026: Reiter Demonstrationen wieder da */
    [/^csd|^pride/, e => catMatch(e,"Parade") || catMatch(e,"Demo")],
    [/^mode$|^modensch|^modesch|^modeshow|^fashion|^catwalk|^laufsteg|^brautmode/, e => catMatch(e,"Modenschau")],
    [/^tanzschul/, e => (e.tags||[]).includes("tanzschule") || ((V[e.venueId]||{}).kind === "tanzschule"), true, "own"], /* KIS-TANZSCHULE (eigener Begriff, geht vor ^tanz) Thomas 01.11.2026 */     [/^party|^tanz|^feier|^club/, e => catMatch(e,"Musik") && (["Elektronisch","Techno","Schlager/Party","Party","Hip-Hop/Rap"].includes(e.genre) || /party|disco|tanz|club/.test(ftHay(e)))],
    [/^theater|^buehne|^schauspiel|^oper|^musical|^kabarett|^comedy|^ballett|^impro|^variete|^show/, e => catMatch(e,"Buehne".replace("ue","ü")) || /theater|oper|musical|kabarett|comedy|ballett/.test(ftHay(e))],
    [/^fuehrung|^stadtfuehrung|^rundgang|^tour/, e => catMatch(e,"Führung")],
    [/^kind|^familie|^kids|^baby|^spielpark|^indoor|^trampolin|^spielplatz/, e => catMatch(e,"Kinder")],
    [/^weihnachtsm|^adventsm|^christkind|^nikolausm|^wintermarkt|^wintermaerkt/, e => catMatch(e,"Markt") && /weihnacht|advent|christkind|nikolaus|lucia|wintermarkt|wintermaerkt|winterlich|winterzauber/.test(nz(e.title+" "+(e.description||"")))],
    [/^wochenm|^bauernm|^oekom|^biom|^frischem/, e => catMatch(e,"Markt") && /wochenm|bauernm|oekom|biom|frischem|erzeugerm|landmarkt|markttag/.test(nz(e.title+" "+(e.recurrence||"")))],
    [/^markt|^maerkt|^kunsthandwerkerm|^handwerkerm|^toepferm/, e => catMatch(e,"Markt")],
    [/^single$|^singles$|^singleparty|^singlepartys|^singlewander|^singletreff|^singleboerse|^singlebörse|^speeddating|^speed-dating|^dating$|^partnersuche/, e => catMatch(e,"Singles")], /* Thomas 06.11.2026 */
    [/^volksfest|^jahrmarkt|^jahrmaerkt|^kirmes|^kirmess|^rummel|^kirchweih|^kerwe|^kerwa|^kaerwa|^dult|^freimarkt|^schaustell/, e => catMatch(e,"Volksfest")], /* Thomas 02.11.2026 */
    [/^fest$|^feste$|^volksfest|^stadtfest|^jahrmarkt|^kirmes|^dult|^schuetzenfest/, e => catMatch(e,"Fest")],
    [/^festival/, e => catMatch(e,"Festival")],
    [/^flohmarkt|^troedel|^flohmaerkt/, e => catMatch(e,"Flohmarkt")],
    [/^kino|^film/, e => catMatch(e,"Kino")],
    [/^planetari/, e => catMatch(e,"Planetarium")],
    [/^sternwart|^astronom|^sterne|^teleskop/, e => catMatch(e,"Sternwarte")],
    [/^flughaf|^flugplatz|^flugpl|^airport|^flugtag|^flieger|^segelflug|^luftfahrt/, e => catMatch(e,"Flughafen")],
    [/^hofl[aä]d|^bauernhof|^hoffest|^obsthof/, e => catMatch(e,"Hofladen")],
    [/^science|^wissenschaftszentr|^mitmachmuse/, e => catMatch(e,"Science")],
    [/^sport|^fussball|^handball|^eishockey|^basketball|^spiel/, e => catMatch(e,"Sport") || catMatch(e,"Turnier")],
    [/^museum|^museen/, e => catMatch(e,"Museum")],
    [/^freizeitpark|^erlebnispark|^vergnuegungspark/, e => catMatch(e,"Freizeitpark")],
    [/^schloss|^schloesser|^burg/, e => catMatch(e,"Schloss")],
    [/^bergwerk|^mine|^stollen/, e => catMatch(e,"Bergwerk")],
    [/^shopping|^einkauf|^shoppingcenter|^mall/, e => catMatch(e,"Shopping")],
    [/^caravan|^wohnmobil|^reisemobil|^camper|^autotreff|^auto-treff|^autos$|^auto$|^oldtimer|^youngtimer|^tuning|^uscar|^us-car|^carmeet|^car-meet|^carsandcoffee|^karossen|^autoliebhaber|^automesse|^classiccar|^classic-car|^sportwagen|^muscle|^hotrod|^hot-rod/, e => catMatch(e,"Autotreff")], /* Thomas 01.11.2026 */
    [/^kneipe|^kneipen|^gaststätt|^gaststaett|^gasthaus|^gasthäuser|^gasthof|^wirtshaus|^wirtschaft$|^pub$|^pubs$|^irish|^brauhaus|^braugasthaus|^musikkneipe|^eckkneipe/, e => catMatch(e,"Kneipe")], /* Thomas 02.11.2026 */
    [/^freilichtbühne|^freilichtbuehne|^freilichttheater|^freilichtspiel|^freilichtbuhne|^waldbühne|^waldbuehne|^naturbühne|^naturbuehne|^naturtheater|^seebühne|^freiluftbühne|^freiluftthea|^open-air-thea|^openair-thea/, e => catMatch(e,"Freilicht")], /* Thomas 02.11.2026 */
    [/^hund/, e => catMatch(e,"Hund")],
    [/^lesung|^literatur|^buch|^autor/, e => catMatch(e,"Lesung")],
    [/^turnier/, e => catMatch(e,"Turnier")],
    [/^messe/, e => catMatch(e,"Messe")],
    [/^job|^karriere|^ausbildung/, e => catMatch(e,"Jobbörse")],
    [/^jazz|^swing/, e => e.genre === "Jazz"], [/^latin$|^weltmusik$/, e => e.genre === "Weltmusik/Folk"], [/^reggae$/, e => /reggae|\bska\b|dancehall|\bdub\b/.test(ftHay(e))], [/^country$/, e => /country|bluegrass|americana/.test(ftHay(e))], [/^oldies$/, e => /oldie|60er|70er|rock ?n ?roll|rocknroll/.test(ftHay(e))],
    [/^rock/, ftOr(e => e.genre === "Rock/Pop" && ftSib(e, /rock/, /\bpop/)), true], [/^pop/, ftOr(e => e.genre === "Rock/Pop" && ftSib(e, /\bpop/, /rock/)), true] /* KIS-SAMMELTOPF Thomas 01.11.2026: nicht den Nachbarstil zeigen, wenn nur der im Termin steht */,
    [/^indie|^alternative/, e => e.genre === "Indie/Alternative"],
    [/^punk|^hardcore/, ftOr(e => e.genre === "Punk/Metal" && ftSib(e, /punk|hardcore/, /metal/)), true], [/^metal/, ftOr(e => e.genre === "Punk/Metal" && ftSib(e, /metal/, /punk/)), true],
    [/^hiphop|^hip-hop|^rap/, e => e.genre === "Hip-Hop/Rap"],
    [/^elektro|^electro|^house|^edm/, e => e.genre === "Elektronisch" || e.genre === "Techno"],
    [/^techno/, e => e.genre === "Techno"],
    [/^rave/, e => e.genre === "Techno" || /\brave/.test(ftHay(e))], /* 01.11.2026 Search Console: „haselünne rave“, „elmshorn rave“ */
    [/^blues/, e => e.genre === "Blues"],
    [/^klassik|^klassisch|^orchester|^sinfonie|^symphonie|^kammermusik/, e => e.genre === "Klassik"],
    [/^schlager/, ftOr(ftSchlager), true] /* KIS-SCHLAGER Thomas 01.11.2026: „Schlager/Party“ ist ein Sammeltopf für alle Partys; Schlager nur, wenn der Termin ihn nennt oder es ein Schlager-Konzert ist (vorher kam z. B. die Depeche-Mode-Party) */,
    [/^weltmusik/, e => e.genre === "Weltmusik/Folk"], [/^folk/, ftOr(e => e.genre === "Weltmusik/Folk" && ftSib(e, /folk/, /latin|salsa|bachata|kizomba|tango|milonga|reggae|dancehall|\bska\b|afro|balkan|klezmer|caribbean|karibi|samba|bossa|flamenco|cumbia|reggaeton|orient|arabisch|tuerk|bollywood|fado/)), true],
    [/^singer|^liedermacher/, e => e.genre === "Singer-Songwriter"],
    [/^wave/, e => (e.tags||[]).includes("wave")], [/^gothic|^grufti/, e => (e.tags||[]).includes("gothic")], [/^ebm/, e => (e.tags||[]).includes("ebm")],
    [/^(?:ue|u)-?(30|40|50|60)$/, (e, m) => agesOf(e).has(m[1])],
  ];
  /* KIS-MUSIK Thomas 01.11.2026: „Wenn jemand Musikrichtungen eingibt … möglichst mit einem geeigneten Treffer bedienen.“
     Je Musikrichtung: Suchwort-Anfänge | Stichwörter im Termin (Titel, Beschreibung, Künstler, Ort) | verwandte Hauptrichtung (Ersatz, wenn nichts genau passt) | Genre/Tags im Katalog */
  const KIS_MUSIK = [
    ["deephouse|deep-house","deep ?-?house","elektro"], ["techhouse|tech-house","tech ?-?house","elektro"], ["progressivehouse","progressive ?house","elektro"], ["afrohouse|afro-house","afro ?-?house","elektro"],
    ["trance|psytrance|psy-trance|goa","trance|\\bgoa\\b","elektro"], ["drumandbass|dnb|jungle","drum ?(?:and|&|n|'n') ?bass|drumandbass|\\bdnb\\b|jungle","elektro"],
    ["dubstep|bassmusic|bass-music","dubstep|bass ?music","elektro"], ["hardstyle|hardtechno|hard-techno|gabber|frenchcore|schranz|hardcoretechno","hardstyle|hard ?-?techno|gabber|frenchcore|schranz","techno"],
    ["minimal","minimal","techno"], ["acid$|acidhouse|acid-house","\\bacid","techno"], ["rave","\\brave","techno"],
    ["ambient|chillout|chill-out|lounge|downtempo|chillen","ambient|chill ?-?out|lounge|downtempo","elektro"],
    ["synthpop|synth-pop|electropop|elektropop|futurepop","synth ?-?pop|electro ?pop|elektropop|futurepop","wave"],
    ["italo|eurodance|euro-dance|90er|neunziger|90s","italo|eurodance|90er|neunziger|90s|90's","disco"], ["80er|achtziger|80s","80er|achtziger|80s|80's","disco"],
    ["70er|siebziger|70s","70er|siebziger|70s|70's","disco"], ["2000er|nullerjahre","2000er|2000s|nullerjahre","disco"], ["60er|sechziger|60s","60er|sechziger|60s|60's","oldies"],
    ["oldie","oldie|60er|70er|rock ?(?:n|'n'|and|&) ?roll|rocknroll|schlager der","rock"], ["ndw","\\bndw\\b|neue deutsche welle","disco"],
    ["industrial|darkwave|dark-wave|postpunk|post-punk|neofolk|darkelectro|dark-electro|aggrotech|coldwave|minimalwave|batcave|deathrock","industrial|dark ?-?wave|post ?-?punk|neofolk|dark ?-?electro|aggrotech|cold ?wave|minimal ?wave|batcave|deathrock","gothic"],
    ["electroswing|elektroswing","electro ?-?swing|elektro ?-?swing","swing"], ["nudisco|nu-disco|funkydisco","nu ?-?disco|funky disco","disco"],
    ["charts|chartmusik|partyhits|party-hits|mixedmusic|blackmusic|black-music|urban","charts|party ?hits|mixed music|black ?music|urban","party"],
    ["hardrock|hard-rock","hard ?-?rock","rock"], ["classicrock|classic-rock","classic ?-?rock","rock"], ["bluesrock|blues-rock","blues ?-?rock","blues"], ["southernrock","southern ?rock","rock"],
    ["stoner","stoner","rock"], ["krautrock","kraut ?rock","rock"], ["progrock|prog-rock|prog$|progressiverock|progressive","prog","rock"], ["psychedelic|psych","psychedel|\\bpsych","rock"],
    ["garagerock|garage","garage","rock"], ["surf","\\bsurf","rock"], ["rockabilly|psychobilly","rockabilly|psychobilly","rock"], ["rocknroll|rock-n-roll|rockandroll","rock ?(?:n|'n'|and|&) ?roll|rocknroll|rock'n'roll","rock"],
    ["grunge","grunge","rock"], ["deutschrock|deutsch-rock","deutsch ?-?rock","rock"], ["britpop|brit-pop","brit ?-?pop","indie"], ["shoegaze|dreampop|dream-pop","shoegaze|dream ?-?pop","indie"],
    ["postrock|post-rock|mathrock|math-rock","post ?-?rock|math ?-?rock","indie"], ["indierock|indie-rock|indiepop|indie-pop","indie","indie"],
    ["heavymetal|heavy-metal","heavy ?-?metal","metal"], ["deathmetal|death-metal|deathcore","death ?-?metal|deathcore","metal"], ["blackmetal|black-metal","black ?-?metal","metal"],
    ["thrash","thrash","metal"], ["doom","\\bdoom","metal"], ["metalcore","metalcore","metal"], ["numetal|nu-metal","nu ?-?metal","metal"], ["powermetal|power-metal|symphonicmetal","power ?-?metal|symphonic","metal"],
    ["folkmetal|pagan|viking|mittelalterrock","folk ?-?metal|pagan|viking|mittelalter ?-?rock","metal"], ["grindcore|sludge|crust","grindcore|sludge|crust","metal"],
    ["emo$|screamo|posthardcore|post-hardcore","\\bemo\\b|screamo|post ?-?hardcore","punk"], ["skapunk|ska-punk|deutschpunk|oi$|streetpunk|poppunk|pop-punk","ska ?-?punk|deutschpunk|\\boi\\b|street ?punk|pop ?-?punk","punk"],
    ["deutschpop|deutsch-pop","deutsch ?-?pop","pop"], ["kpop|k-pop","\\bk-pop|\\bkpop|\\bk-hip","pop"], ["jpop|j-pop","\\bj-pop|\\bjpop","pop"], ["popmusik|pop-musik|popsong","\\bpop","pop"],
    ["deutschrap|deutsch-rap","deutsch ?-?rap","hiphop"], ["trap$|grime|drill","\\btrap\\b|grime|\\bdrill\\b","hiphop"], ["rnb|r-n-b|rhythmandblues","\\br ?(?:&|'n'|n) ?b\\b|\\brnb\\b|rhythm ?(?:and|&) ?blues","hiphop"],
    ["soul|neosoul|neo-soul|motown","\\bsoul|motown","funk"], ["funk$|funky","\\bfunk(?:y|\\b)","soul"],
    ["reggae|roots","reggae|\\broots","weltmusik"], ["ska$","\\bska\\b","reggae"], ["dub$","\\bdub\\b","reggae"], ["dancehall","dancehall","reggae"], ["afrobeat|afrobeats|afro$","afro ?-?beat|\\bafro","weltmusik"],
    ["salsa","salsa","latin"], ["bachata","bachata","latin"], ["kizomba","kizomba","latin"], ["merengue","merengue","latin"], ["cumbia","cumbia","latin"], ["reggaeton|latintrap","reggaeton|latin ?trap","latin"],
    ["latin|latino|latina|lateinamerikanisch","latin|latino|lateinamerik|salsa|bachata|kizomba|samba|bossa|tango|cumbia|merengue|reggaeton|son cubano|cuba","weltmusik"],
    ["tango|milonga","tango|milonga","latin"], ["flamenco","flamenco","latin"], ["bossanova|bossa","bossa","jazz"], ["samba","samba","latin"], ["fado","\\bfado","weltmusik"],
    ["klezmer","klezmer","weltmusik"], ["balkan|gypsybrass","balkan|gypsy brass","weltmusik"], ["irish|irishfolk|celtic|keltisch|schottisch|scottish","irish|irland|celtic|keltisch|schottisch|scottish|dudelsack","folk"],
    ["bluegrass","bluegrass","country"], ["country|americana|western","country|americana|\\bwestern ?(?:musik|party|abend)","folk"], ["linedance|line-dance","line ?-?danc","country"], ["mittelalter|medieval","mittelalter|medieval","folk"],
    ["shanty|shantys|seemannslied","shanty|seemannsl|seemannsch","folk"], ["chanson","chanson","singer"], ["arabisch|orientalisch|oriental","arabisch|orient","weltmusik"], ["tuerkisch|turkish","tuerk|turk","weltmusik"],
    ["persisch|iranisch","persisch|iran","weltmusik"], ["bollywood|indisch|indian","bollywood|indisch|indian|sitar|raga","weltmusik"], ["afrikanisch|african","afrika|african","weltmusik"],
    ["griechisch|sirtaki","griech|sirtaki|bouzouki","weltmusik"], ["italienisch","italien","weltmusik"], ["russisch","russisch|russian","weltmusik"], ["polnisch","polnisch|polish","weltmusik"],
    ["volksmusik|volkstuemlich|volkslied","volksmusik|volkstuem|volkslied","schlager", ["Volksmusik","Blasmusik"]], ["blasmusik|blaskapelle|blasorchester|brassband|brass","blasmusik|blaskapelle|blasorchester|brass","schlager", ["Blasmusik"]],
    ["polka|marschmusik|marsch$","polka|marsch","blasmusik"], ["oktoberfest|wiesn","oktoberfest|wiesn","schlager"], ["jodel","jodel","volksmusik"], ["zither","zither","volksmusik"], ["alpenrock","alpen ?-?rock","schlager"], ["bayerisch","bayerische? (?:abend|musik|blasmusik)","volksmusik"],
    ["apresski|apres-ski","apres","schlager"], ["ballermann|mallorca|malle$","ballermann|mallorca|\\bmalle\\b","schlager"], ["stimmungsmusik|stimmung","stimmungs(?:musik|hits|party|kapelle)","schlager"], ["partyschlager","SCHLAGER","schlager"], ["karneval|fasching|fastnacht|kamelle","karneval|fasching|fastnacht|kamelle|11\\.11","schlager"],
    ["foxtrott|fox$","dis[ck]o ?-?fox|foxtrott","schlager", null, true], ["tanzmusik|tanzparty|tanzabend|tanztee|gesellschaftstanz|standardtanz","tanzmusik|tanz ?-?party|tanzabend|tanztee|tanz-tee|gesellschaftstanz|standardtanz|tanzball|ball der","party"],
    ["bigband|big-band","big ?-?band","jazz"], ["dixieland|dixie","dixie","jazz"], ["bebop|hardbop","bebop|hard ?bop","jazz"], ["freejazz|free-jazz","free ?-?jazz","jazz"], ["acidjazz|acid-jazz","acid ?-?jazz","jazz"],
    ["smoothjazz|smooth-jazz","smooth ?-?jazz","jazz"], ["latinjazz|latin-jazz","latin ?-?jazz","jazz"], ["jazzrock|jazz-rock|fusion","jazz ?-?rock|fusion","jazz"], ["boogiewoogie|boogie","boogie","jazz"],
    ["ragtime","ragtime","jazz"], ["gypsyjazz|gypsy|manouche|djangos","gypsy|manouche|django","jazz"], ["jamsession|jam-session","jam ?-?session|jamsession|offene buehne|open stage","jazz"], ["vocaljazz","vocal ?jazz","jazz"],
    ["barock|baroque","barock|baroque|\\bbach\\b|haendel|\\bhandel\\b|vivaldi|telemann","klassik"], ["renaissance|altemusik|alte-musik|fruehbarock","renaissance|alte musik|fruehbarock|historische auffuehrungspraxis","klassik", ["Alte Musik"]],
    ["romantik|romantisch","romantik|romantisch|brahms|schumann|chopin|tschaikowsk|mendelssohn","klassik"], ["wienerklassik|mozart|beethoven|haydn","mozart|beethoven|haydn|wiener klassik","klassik"],
    ["neuemusik|neue-musik|zeitgenoessisch|avantgarde","neue musik|neuemusik|zeitgenoessische musik|avantgard","klassik"], ["experimentell","experimentelle? musik|experimental","elektro", ["Experimentell"]],
    ["klavier|piano|pianist","klavier|piano|pianist","klassik"], ["cello|violin|violine|geige|bratsche|harfe|gitarrenkonzert|gitarre|querfloete|floete","cello|violin|geige|bratsche|harfe|gitarre|floete|flute","klassik"],
    ["streichquartett|quartett","streichquartett|string quartet|quartett","klassik"], ["liederabend|kunstlied","liederabend|kunstlied","klassik"], ["arien|arie$","\\barie","klassik"],
    ["kantate","kantate","klassik"], ["oratorium|weihnachtsoratorium","oratori","klassik"], ["requiem","requiem","klassik"], ["messias","messias|messiah","klassik"], ["matthaeuspassion|johannespassion","passion","klassik"],
    ["chor|choral|chormusik|acappella|a-cappella|vokalensemble|kammerchor","chor|a ?-?cappella|vokal|vocal ensemble","klassik", ["Chor","Chormusik"]], ["gospel|spiritual","gospel|spiritual","kirche", ["Gospel"]],
    ["orgel|organ","orgel|organ","kirche"], ["kirchenmusik|geistlich","kirchenmusik|geistlich|kantorei|kirchen","kirche"],
    ["filmmusik|soundtrack|gamemusik|videospielmusik|filmkonzert","filmmusik|soundtrack|film ?konzert|game music|videospiel","klassik"], ["musical","musical","theater"], ["operette","operette","oper"],
    ["akustik|acoustic|unplugged","akustik|acoustic|unplugged","singer"], ["tribute|coverband|cover","tribute|cover","rock"], ["kinderlieder|kinderkonzert|kindermusik|kinderdisco|kinderdisko","kinderlied|kinderkonzert|kindermusik|kinderdis[ck]o|familienkonzert","kinder"],
    ["weihnachtslieder|weihnachtskonzert|adventskonzert|weihnachtsmusik|weihnachtssingen|adventssingen","weihnachtslied|weihnachtskonzert|adventskonzert|weihnachtsmusik|weihnachtssingen|adventssingen|christmas","konzert"],
    ["deutschschlager|schlagerparty|schlagerabend","SCHLAGER","schlager"], ["electronic|elektronik|electronica|idm","electronic|elektronik|electronica","elektro", ["Elektronisch"]],
  ];
  const KIS_PARENT = []; /* [Wortanfang, Ersatzwort] für die Lockerung */
  KIS_MUSIK.forEach(([a, h, p, g, strict]) => { const rx = new RegExp("^(?:" + a + ")"), hr = new RegExp(h);
    FT_SYN.push([rx, h === "SCHLAGER" ? ftSchlager : (e => hr.test(ftHay(e)) || !!(g && g.includes(e.genre))), true, "own"]); if (p) KIS_PARENT.push([rx, p]); });
  /* Mehrwortbegriffe vor dem Zerlegen zusammenfassen („Heavy Metal“ = heavymetal, „Drum and Bass“ = drumandbass, „R&B“ = rnb …) */
  const KIS_JOIN = [[/\b(heavy|death|black|power|thrash|doom|nu|folk|symphonic)[\s-]+metal\b/g, "$1metal"], [/\b(hard|classic|blues|southern|prog|post|indie|kraut|deutsch|garage|alpen|mittelalter)[\s-]+rock\b/g, "$1rock"],
    [/\bpost[\s-]+punk\b/g, "postpunk"], [/\b(indie|synth|electro|elektro|dream|brit|deutsch|k|j|pop)[\s-]+pop\b/g, "$1pop"], [/\b(deep|tech|progressive|afro|acid)[\s-]+house\b/g, "$1house"],
    [/\bdrum[\s-]*(?:and|&|n|'n'|’n’|und)[\s-]*bass\b/g, "drumandbass"], [/\bhip[\s-]+hop\b/g, "hiphop"], [/\br\s*(?:&|n|'n'|’n’|and|und)\s*b\b/g, "rnb"], [/\brhythm\s*(?:and|&|n)\s*blues\b/g, "rnb"],
    [/\brock[\s-]*(?:n|'n'|’n’|and|&|und|'n)[\s-]*roll\b/g, "rocknroll"], [/\bneue[\s-]+deutsche[\s-]+welle\b/g, "ndw"], [/\bbig[\s-]+band\b/g, "bigband"], [/\bbossa[\s-]+nova\b/g, "bossanova"],
    [/\b(free|acid|smooth|latin|gypsy|vocal)[\s-]+jazz\b/g, "$1jazz"], [/\bjazz[\s-]+rock\b/g, "jazzrock"], [/\bboogie[\s-]+woogie\b/g, "boogiewoogie"], [/\bjam[\s-]+session\b/g, "jamsession"],
    [/\ba[\s-]+cappella\b/g, "acappella"], [/\balte[\s-]+musik\b/g, "altemusik"], [/\bneue[\s-]+musik\b/g, "neuemusik"], [/\bwiener[\s-]+klassik\b/g, "wienerklassik"], [/\b(electro|elektro)[\s-]+swing\b/g, "electroswing"],
    [/\bdeutsch[\s-]+rap\b/g, "deutschrap"], [/\birish[\s-]+folk\b/g, "irishfolk"], [/\bapres[\s-]+ski\b/g, "apresski"], [/\bsinger[\s-]+songwriter\b/g, "singer"], [/\bdark[\s-]+(wave|electro)\b/g, "dark$1"],
    [/\bline[\s-]+dance\b/g, "linedance"], [/\bnu[\s-]+disco\b/g, "nudisco"], [/\bsoul[\s-]+(?:und|&|and)[\s-]+funk\b/g, "soul funk"], [/\bbrass[\s-]+band\b/g, "brassband"], [/\bblack[\s-]+music\b/g, "blackmusic"], [/\bparty[\s-]+hits\b/g, "partyhits"]];
  const KIS_PLBL = {elektro:"Elektronische Musik",techno:"Techno",rock:"Rock",metal:"Metal",punk:"Punk",pop:"Pop",indie:"Indie",jazz:"Jazz",swing:"Swing",hiphop:"Hip-Hop",folk:"Folk",weltmusik:"Weltmusik",latin:"Latin",reggae:"Reggae",schlager:"Schlager",klassik:"Klassik",singer:"Singer-Songwriter",wave:"Wave",gothic:"Gothic",disco:"Disco",party:"Party",kinder:"Kinder",konzert:"Konzerte",kirche:"Kirche",oper:"Oper",theater:"Theater",blues:"Blues",country:"Country",soul:"Soul",funk:"Funk",oldies:"Oldies",blasmusik:"Blasmusik"};

  const _fth = new Map();
  /* v551 Thomas 31.10.: Schreibweise mit/ohne Bindestrich oder Leerzeichen gleich finden („Computermuseum“ = „Computer-Museum“ = „Computer Museum“): benachbarte Wörter zusätzlich zusammengeschrieben */
  const ftJoin = h => { const w = h.split(/[^a-z0-9]+/).filter(Boolean); return h + " " + w.slice(1).map((x, i) => w[i] + x).join(" "); };
  function ftHay(e){ let h = _fth.get(e); if (h == null) { const v = V[e.venueId] || {}; const cl = (CATS.find(c => c[0] === (e.category||"Musik")) || [])[1];
    h = nz([e.title, e.genre, e.category, cl, (e.tags||[]).join(" "), e.description, (e.artists||[]).join(" "), e.recurrence, v.name].join(" ")); h = ftJoin(h); _fth.set(e, h); } return h; }
  const ftWords = s => nz(s).split(/[^a-z0-9-]+/).filter(w => w && !FT_STOP.has(w));
  const ftStems = w => [w, w.replace(/(en|ern|er|e|n|s)$/,"")].filter(x => x.length >= 3 || x === w);
  const _ftsyn = new Map(); /* KIS-MUSIK: passende Einträge je Suchwort einmal bestimmen (Ladezeit) */
  function ftOne(e, w){ let L = _ftsyn.get(w); if (!L) { L = { m: [], st: false }; for (const [rx, f, s, o] of FT_SYN) { const m = w.match(rx); if (m) { L.m.push([f, m, o]); if (s) L.st = true; } } if (L.m.some(x => x[2])) { L.m = L.m.filter(x => x[2]); L.st = true; } _ftsyn.set(w, L); } /* eigene Musikrichtung geht vor allgemeinen Wortanfängen (Rockabilly ≠ alles Rock/Pop) */
    for (const [f, m] of L.m) if (f(e, m)) return true; if (L.st) return false;
    const h = ftHay(e); return ftStems(w).some(x => h.includes(x)); }
  /* v551: Wort mit Bindestrich: erst ganz oder zusammengeschrieben („kunst-museum“ = „kunstmuseum“); nur wenn das nirgends vorkommt, reicht es, wenn alle Teile treffen („techno-party“) */
  const _fthy = new Map();
  function ftHyJoin(w){ let r = _fthy.get(w); if (r == null) { const j = w.replace(/-/g, ""); r = upcoming.some(e => ftOne(e, w) || ftOne(e, j)); _fthy.set(w, r); } return r; }
  function ftWhat(e){
    return ft.what.every(w => ftOne(e, w) || (w.includes("-") && (ftHyJoin(w) ? ftOne(e, w.replace(/-/g, "")) : w.split("-").filter(x => x.length >= 2).every(x => ftOne(e, x)))));
  }
  const _fvh = new Map();
  function ftVenueHay(v){ let h = _fvh.get(v.id); if (h == null) { const f = FOREIGN[v.city];
    h = nz([v.city, v.district, v.name, v.street, STATE[v.city], f && f.country, AUSLAND.has(v.city) ? "ausland" : "deutschland"].join(" ")); h = ftJoin(h); _fvh.set(v.id, h); } return h; }
  /* v547: PLZ-Anfang, Bereich „27-28“ oder Liste „2|4“; kurze Anfänge und Bereiche nur für deutsche Orte (ausländische Postleitzahlen haben andere Systeme) */
  function ftPlzIn(v, w){ const p = String(v.postalCode||"").trim(); if (!/^\d+$/.test(p)) return false;
    if ((w.length < 5 || /[|-]/.test(w)) && (v.country || COUNTRY[v.city] || AUSLAND.has(v.city))) return false;
    return w.split("|").some(r => { const [a, b] = r.split("-"); if (!b) return p.startsWith(a);
      const L = Math.max(a.length, b.length), x = p.slice(0, L); return p.length >= L && x >= a.padEnd(L, "0") && x <= b.padEnd(L, "9"); }); }
  let _fwk = "", _fwm = new Map(); /* KIS-LOCKERN 01.11.: Ladezeit, Ergebnis je Ort und Suchbegriff gleich */
  function ftWhere(v){
    if (!ft.where) return true; if (!v) return false;
    const k = ft.where + "" + ft.whereW.join(""); if (k !== _fwk) { _fwk = k; _fwm = new Map(); }
    let r = _fwm.get(v); if (r === undefined) { r = ftWhere0(v); _fwm.set(v, r); } return r;
  }
  function ftWhere0(v){
    const c = nz(v.city); if (c === ft.where || nz(STATE[v.city]) === ft.where) return true;
    if (CITIES.some(x => nz(x) === ft.where)) return false;
    return ft.whereW.every(w => /^\d+(?:-\d+)?(?:\|\d+(?:-\d+)?)*$/.test(w) ? ftPlzIn(v, w) : ftVenueHay(v).includes(w));
  }
  function ftOn(){ return !!(ft.b || ft.what.length || ft.where); }

  function filtered(){
    const b = state.ki || ft.b || RANGES[state.range].b();
    const lo = b && iso(b[0]), hi = b && iso(b[1]);
    const n = state.q.trim().toLowerCase();
    const _fr = upcoming.filter(e => {
      if (b && (endOf(e) < lo || e.date > hi || !wdIn(e, lo, hi))) return false;
      if (state.cat && !catMatch(e, state.cat)) return false; if (state.age && !agesOf(e).has(state.age)) return false;
      if (state.a16 && !isA16(e)) return false; if (state.free && !isFree(e)) return false;
      if (state.dm && !(e.tags||[]).includes("depeche-mode")) return false;
      if (state.sz && !(e.tags||[]).includes("schwarze-szene")) return false;
      if (state.plz && plzOf(V[e.venueId]) !== state.plz) return false;
      if (state.city && !cityMatch(state.city, (V[e.venueId]||{}).city)) return false;
      if (state.st && !state.city) { const c = (V[e.venueId]||{}).city, g = ABROAD_GROUPS.find(x => x[0] === state.st); if (g ? !g[1].includes(c) : stOf(c) !== state.st) return false; }
      if (state.venue && e.venueId !== state.venue) return false;
      if (ft.where && !ftWhere(V[e.venueId])) return false;
      if (ft.what.length && !ftWhat(e)) return false;
      if (state.genres.size && !state.genres.has(e.genre) && ![...state.genres].some(g => TAGG[g] && (e.tags||[]).includes(TAGG[g]))) return false;
      if (n) {
        const v = V[e.venueId] || {};
        const hay = [e.title, e.genre, e.category, e.recurrence, (e.tags||[]).join(" ").replace("depeche-mode","depeche mode").replace("schwarze-szene","schwarze szene gothic wave"), e.description, (e.artists||[]).join(" "), v.name, v.district, v.city].join(" ").toLowerCase();
        if (!hay.includes(n) && !hay.replace(/[\s\-–]+/g,"").includes(n.replace(/[\s\-–]+/g,""))) return false;
      }
      return true;
    }); if (kisNoSort) return _fr; /* KIS-LOCKERN: nur zählen */
    /* SORT-TRANSITIV 04.12.2026: fester Sortierschlüssel statt Vergleich nur bei zwei Zeitraum-Terminen – der alte Vergleich war nicht transitiv, dadurch rutschten einzelne Termine mit Uhrzeit zwischen Termine ohne Uhrzeit (SORT-TEST Hamburg) */ const _sk = e => { const r = isRanged(e); return [r ? (e.date > todayIso ? e.date : todayIso) : e.date, r ? "0" : "1", r ? endOf(e) : "", e.date]; }; const _skc = (a,b) => { const ka = _sk(a), kb = _sk(b); for (let i = 0; i < 4; i++) { const c = ka[i].localeCompare(kb[i]); if (c) return c; } return 0; }; return _fr.sort((a,b) => _skc(a,b) /* ZEITRAUM-KUENFTIG 20.11.2026: laufende nach Ende, noch nicht begonnene nach Beginn */ || (a.startTime||a.doorsTime||"").localeCompare(b.startTime||b.doorsTime||"") /* SORT-UHRZEIT Thomas 28.11.2026: nach angezeigter Uhrzeit (Beginn, sonst Einlass), ohne Uhrzeit zuerst */ || a.title.localeCompare(b.title,"de"));
  }

  // --- Darstellung eines Termins
  const heart = on => '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="'+(on?"currentColor":"none")+'" stroke="currentColor" stroke-width="2" d="M12 20.5s-7.5-4.4-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.8-7.5 10.2-7.5 10.2z"/></svg>';
  /* GOOGLE-ANDROID Thomas 01.11.2026: Auf Android kann die Google-Kalender-App keine Abos aufnehmen; ein webcal-/ics-Link landet als einmalige Kopie im Samsung-Kalender. Daher zeigt der Google-Knopf auf Android eine Anleitung mit „In Chrome öffnen“ (Desktop-Website) und „Link per E-Mail“. PC/iPhone unverändert. */
  const IS_ANDROID = /Android/i.test(navigator.userAgent || "");
  const gAboUrl = webcal => "https://calendar.google.com/calendar/render?cid=" + encodeURIComponent(webcal);
  const gAboBtn = (webcal, cls) => IS_ANDROID
    ? '<a class="'+cls+'" href="#" role="button" aria-expanded="false" data-gabo="'+esc(gAboUrl(webcal))+'">Google Kalender</a>'
    : '<a class="'+cls+'" href="'+esc(gAboUrl(webcal))+'" target="_blank" rel="noopener">Google Kalender</a>';
  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-gabo]"); if (!b) return; ev.preventDefault();
    const row = b.closest(".erbtns") || b.parentNode, old = row.nextElementSibling;
    if (old && old.classList.contains("gabo-box")) { old.remove(); b.setAttribute("aria-expanded", "false"); return; }
    const g = b.getAttribute("data-gabo"), noS = g.replace(/^https:\/\//, "");
    const chrome = "intent://" + noS + "#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(g) + ";end";
    const mail = "mailto:?subject=" + encodeURIComponent("my Event Hub: Kalender-Abo für Google Kalender") + "&body=" + encodeURIComponent("Diesen Link am PC öffnen (mit dem Google-Konto, das auch auf dem Handy eingerichtet ist) und auf „Hinzufügen“ klicken:\n\n" + g + "\n");
    const box = document.createElement("div"); box.className = "gabo-box"; box.setAttribute("role", "note");
    /* GOOGLE-SOFORT Thomas 14.11.2026: In der Merkliste zuerst „Sofort eintragen“ – je Termin ein fertig ausgefüllter Google-Kalender-Termin (action=TEMPLATE, kommt ohne Abo sofort an); die Abo-Anleitung steht darunter aufklappbar. Knöpfe im Kasten bekommen die Klasse des auslösenden Knopfs (vorher klebten sie in der Merkliste ohne Abstand aneinander). */
    const bc = b.className || "erbtn";
    const aboHtml = '<p><strong>Google Kalender auf dem Android-Handy:</strong> Die Google-Kalender-App kann selbst keine Abos hinzufügen. Der Samsung-Kalender legt nur eine einmalige Kopie auf dem Handy an, die nicht im Google-Kalender ankommt und keine neuen Termine bekommt. Das Abo daher einmal auf der Google-Kalender-Webseite anlegen:</p>' +
      '<ol><li>Auf „In Chrome öffnen“ tippen.</li><li>In Chrome oben rechts auf ⋮ tippen und „Desktop-Website“ anhaken (Samsung Internet: unten ≡ → „Desktop-Version“).</li><li>Im Fenster „Kalender hinzufügen“ auf „Hinzufügen“ tippen. Oben rechts muss dasselbe Google-Konto angemeldet sein wie auf dem Handy.</li><li>In der Google-Kalender-App: ☰ → Einstellungen → das neue Abo antippen → „Synchronisieren“ einschalten. Danach erscheint es auch im Samsung-Kalender.</li></ol>' +
      '<div class="erbtns"><a class="'+bc+'" href="'+esc(chrome)+'">In Chrome öffnen</a><a class="'+bc+'" href="'+esc(mail)+'">Link per E-Mail senden</a></div>' +
      '<small>Einfacher geht es am PC: Link per E-Mail an sich selbst senden, dort öffnen und auf „Hinzufügen“ klicken. Google holt neue Termine eines Abos alle paar Stunden ab, manchmal erst nach bis zu 24 Stunden.</small>';
    const inMerk = !!b.closest(".favcal-btns");
    /* ALLE-WEBCAL – NICHT ZURÜCKBAUEN (Thomas 14.11.2026: „stelle sicher, dass das so bleibt“). push_site.sh bricht ab, wenn dieser Knopf fehlt. */
    /* ALLE-WEBCAL Thomas 14.11.2026: „Alle auf einmal“ ohne Download – derselbe webcal-Link wie „iPhone, iPad, Mac“ (öffnet auf Samsung direkt den Kalender, so lief es vor dem 01.11.) */
    const wcA = inMerk && b.closest(".favcal-btns").querySelector('a[href^="webcal:"]'), wc0 = wcA ? wcA.getAttribute("href") : "";
    if (inMerk) {
      const done = new Set(store.get("mb-gq", []));
      const list = upcoming.filter(e => favs.has(e.id)).sort((x,y)=>(isRanged(x)?todayIso:x.date).localeCompare(isRanged(y)?todayIso:y.date)||(x.startTime||x.doorsTime||"").localeCompare(y.startTime||y.doorsTime||"") /* SORT-UHRZEIT */);
      const wann = e => { const t = e.startTime || e.doorsTime; return isRanged(e) ? (e.startUnknown && e.date <= todayIso ? "bis "+de(endOf(e)) : de(e.date)+" bis "+de(endOf(e))) : WD[parse(e.date).getDay()]+", "+de(e.date)+(t ? ", "+t+" Uhr" : ""); };
      const items = list.map((e,i) => { const ok = done.has(e.id); return '<li><a class="gq'+(ok?" gq-ok":"")+'" data-gq="'+esc(e.id)+'" href="'+esc(gcal(e, V[e.venueId]))+'" target="_blank" rel="noopener"><span>'+(i+1)+". "+esc((e.status==="abgesagt"?"ABGESAGT: ":"")+e.title)+'<br><small>'+esc(wann(e))+'</small></span><span class="gq-r">'+(ok?"✓ eingetragen":"Eintragen ›")+'</span></a></li>'; }).join("");
      box.innerHTML = '<p><strong>Sofort in deinen Google Kalender:</strong> Alle '+list.length+' Termine auf einmal oder jeden einzeln.</p>'+
        (wc0 ? '<div class="gq-alle"><a class="'+bc+'" href="'+esc(wc0)+'">Alle '+list.length+' auf einmal eintragen</a><small>Öffnet direkt deinen Kalender (Samsung-Kalender) mit allen gemerkten Terminen – ohne Datei-Download. Dort nur noch bestätigen.</small><small class="icsx5"><!-- ICSX5-HINWEIS Thomas 14.11.2026 --><strong>Tipp:</strong> Der Samsung-Kalender übernimmt die Termine nur einmal. Soll sich die Liste selbst aktualisieren (Absagen und Änderungen kommen nach), installiere einmalig die App <a href="https://play.google.com/store/apps/details?id=at.bitfire.icsdroid" target="_blank" rel="noopener">ICSx⁵</a> und tippe danach wieder auf „Alle auf einmal eintragen“ – die App legt dann ein Abo an, das auch im Samsung-Kalender erscheint.</small></div>' : '<div class="gq-alle"><button type="button" class="'+bc+'" data-favics="1">Alle '+list.length+' auf einmal eintragen</button><small>Lädt eine Kalenderdatei mit allen Terminen. Unten bei „Download abgeschlossen“ auf „Öffnen“ tippen, im Samsung-Kalender dein Google-Konto als Kalender wählen und speichern – dann stehen alle Termine auch im Google-Kalender.</small></div>')+'<p style="margin:12px 0 4px"><strong>Oder einzeln:</strong> Google Kalender öffnet den fertig ausgefüllten Termin – nur noch auf „Speichern“ tippen und zurück zu my Event Hub wechseln.</p>'+'<ol class="gq-list">'+items+'</ol>'+
        '<details><summary>Lieber als Abo, das sich selbst aktualisiert</summary>'+aboHtml+'<small>Beim Abo kommen Absagen und Änderungen automatisch nach. Es muss aber einmal über die Google-Kalender-Webseite angelegt werden.</small></details>';
    } else box.innerHTML = aboHtml;
    row.after(box); b.setAttribute("aria-expanded", "true");
  });
  document.addEventListener("click", evq => { /* GOOGLE-SOFORT: eingetragene Termine abhaken (nur in diesem Browser) */
    const q = evq.target.closest("a.gq[data-gq]"); if (!q) return;
    const d = new Set(store.get("mb-gq", [])); d.add(q.getAttribute("data-gq")); store.set("mb-gq", [...d].slice(-300));
    setTimeout(() => { q.classList.add("gq-ok"); const r = q.querySelector(".gq-r"); if (r) r.textContent = "✓ eingetragen"; }, 300);
  });
  function gcal(e, v){
    const first = isRanged(e) && e.date < todayIso ? todayIso : e.date;
    const d = first.replace(/-/g,"");
    const t = e.startTime || e.doorsTime;
    let dates;
    if (t) {
      const s = parse(first); const [h,m] = t.split(":").map(Number); s.setHours(h, m);
      const end = new Date(s.getTime() + 2*3600*1000);
      const f = x => iso(x).replace(/-/g,"")+"T"+String(x.getHours()).padStart(2,"0")+String(x.getMinutes()).padStart(2,"0")+"00";
      dates = f(s)+"/"+f(end);
    } else {
      dates = d+"/"+iso(addDays(parse(first),1)).replace(/-/g,"");
    }
    const p = new URLSearchParams({action:"TEMPLATE", text:e.title, dates, ctz:tzOf(v),
      location: e.locationOverride || (v ? v.name+", "+addr(v) : ""), details:"Quelle: "+e.sourceUrl});
    return "https://calendar.google.com/calendar/render?"+p.toString();
  }
  // Städte außerhalb Deutschlands: Zeitzone und Adressformat
  const FOREIGN = { "Charlotte": { tz:"America/New_York", tzLabel:"Ortszeit Charlotte, US-Ostküste", region:"NC", country:"USA" },
                    "New York": { tz:"America/New_York", tzLabel:"Ortszeit New York, US-Ostküste", region:"NY", country:"USA" },
                    "London": { tz:"Europe/London", tzLabel:"Ortszeit London, 1 Stunde hinter Deutschland", country:"Großbritannien" },
                    "Paris": { tz:"Europe/Paris", tzLabel:"Ortszeit Paris, wie Deutschland", country:"Frankreich" },
                    "Wien": { tz:"Europe/Vienna", tzLabel:"Ortszeit Wien, wie Deutschland", country:"Österreich" },
                    "Prag": { tz:"Europe/Prague", tzLabel:"Ortszeit Prag, wie Deutschland", country:"Tschechien" },
                    "Warschau": { tz:"Europe/Warsaw", tzLabel:"Ortszeit Warschau, wie Deutschland", country:"Polen" } };
  const tzOf = v => (v && FOREIGN[v.city]) ? FOREIGN[v.city].tz : "Europe/Berlin";
  const addr = v => { const j = (...a) => a.filter(Boolean).join(", "), sp = (...a) => a.filter(Boolean).join(" "), F = FOREIGN[v.city]; /* v321: fehlende Straße/PLZ nicht als "null" zeigen */
    return !F ? j(v.street, sp(v.postalCode, v.city)) : (F.region ? j(v.street, v.city, sp(F.region, v.postalCode), F.country) : j(v.street, sp(v.postalCode, v.city), F.country)); };
  function mapUrl(v){ /* v426 Thomas 25.10.: „Karte“ öffnet Google Maps mit Route vom eigenen Standort (setzt Google selbst ein) zur Adresse des Veranstaltungsorts */
    return gRoute(v.street ? v.name+", "+addr(v) : [v.name, v.city].filter(Boolean).join(", "));
  }
  const gRoute = dest => "https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(dest);
  function timeText(e){
    const f = FOREIGN[(V[e.venueId]||{}).city];
    const tz = f ? " ("+f.tzLabel+")" : "";
    if (e.timeUnlabeled && e.startTime) return e.startTime+" Uhr"+tz+" (die Quelle sagt nicht, ob Einlass oder Beginn)";
    const p = [];
    if (e.doorsTime) p.push("Einlass "+e.doorsTime);
    if (e.startTime) p.push("Beginn "+e.startTime);
    return p.length ? p.join(" · ")+tz : null;
  }
  /* v326 Thomas: bei jeder gefundenen Veranstaltung ein WhatsApp-Link, um nur diesen Termin zu teilen (in der Merkliste per CSS ausgeblendet, dort nur ganze Liste) */
  function waEvLink(e){ return '<a class="wa-ev" target="_blank" rel="noopener" aria-label="Diese Veranstaltung per WhatsApp teilen" title="Per WhatsApp teilen" href="'+esc("https://wa.me/?text="+encodeURIComponent((function(t,s,k){if(s&&t.slice(-s.length-1)==="\n"+s)t=t.slice(0,-s.length-1);return t+"\n\nGefunden auf my Event Hub: https://www.myeventhub.de/teilen/"+k+"/"+(s?"\nInfos beim Veranstalter: "+s:"")})(waLine(e),e.sourceUrl||"",((typeof rbKey==="function"&&typeof RB_IDS!=="undefined"&&RB_IDS[rbKey(e)])||"ri-stadt").slice(3))))+'">'+'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.5-.3z"/></svg></a>'; } /* v464 Thomas 25.10.: nur noch WhatsApp-Symbol direkt hinter „Karte“, ohne Text */
  /* RUBRIKBILDER Thomas 02.11.2026: Bild je Rubrik; gewählte Rubrik hat Vorrang, sonst Kategorie des Termins */
  const RB_IDS = {"Musik": "ri-musik", "Ausstellung": "ri-ausstellung", "Führung": "ri-fuehrung", "Tag der offenen Tür": "ri-tag-der-offenen-tuer", "Messe": "ri-messe", "Jobbörse": "ri-jobboerse", "Kinder": "ri-kinder", "Bühne": "ri-buehne", "Fest": "ri-fest", "Festival": "ri-festival", "Flohmarkt": "ri-flohmarkt", "Kunst": "ri-kunst", "Kino": "ri-kino", "Sternwarte": "ri-sternwarte", "Planetarium": "ri-planetarium", "Flughafen": "ri-flughafen", "Sport": "ri-sport", "Museum": "ri-museum", "Freizeitpark": "ri-freizeitpark", "Hofladen": "ri-hofladen", "Science": "ri-science", "Schloss": "ri-schloss", "Bergwerk": "ri-bergwerk", "Shopping": "ri-shopping", "Hund": "ri-hund", "Lesung": "ri-lesung", "Turnier": "ri-turnier", "Disco": "ri-disco", "Konzert": "ri-konzert", "Frauen": "ri-frauen", "Senioren": "ri-senioren", "Modenschau": "ri-modenschau", "Parade": "ri-parade", "Demo": "ri-demo", "Kirche": "ri-kirche", "Markt": "ri-markt", "Autotreff": "ri-autotreff", "Volksfest": "ri-volksfest"};
  function rbKey(e){ if (state.cat && RB_IDS[state.cat] && catMatch(e, state.cat)) return state.cat; if ((e.tags||[]).includes("volksfest")) return "Volksfest"; const c = e.category || "Musik"; if (c === "Gottesdienst") return "Kirche"; if (c === "Demonstration") return "Demo"; if (c === "Musik") { if ((e.tags||[]).includes("disco")) return "Disco"; return isKonzert(e) ? "Konzert" : "Musik"; } return RB_IDS[c] ? c : ""; }
  function rbImg(e){ return '<svg class="rbild" width="60" height="40" viewBox="0 0 120 80" aria-hidden="true" focusable="false"><use href="#'+(RB_IDS[rbKey(e)]||"ri-stadt")+'"/></svg>'; }
  function evHtml(e, withDate){
    const v = V[e.venueId];
    const on = favs.has(e.id);
    const t = e.startTime || e.doorsTime;
    const cat = e.category || "Musik";
    const ranged = isRanged(e);
    const badge = (cat !== "Musik" ? '<span class="catbadge">'+esc(cat)+'</span>' : '') +
      (e.status !== "geplant" ? '<span class="badge b-'+esc(e.status)+'">'+esc(e.status)+'</span>' : "");
    const shortD = s => esc(de(s).replace(/\.\d{4}$/,""));
    /* ZEITRAUM-KUENFTIG Thomas 20.11.2026: „bis …“ nur, wenn der Termin schon läuft; noch nicht begonnen → Zeitraum „22.1.–24.1.“ */
    const timeCell = ranged ? (e.date > todayIso ? '<span class="time zr">'+shortD(e.date)+'.–<br>'+shortD(endOf(e))+'.</span>' : '<span class="time">bis <br>'+shortD(endOf(e))+'</span>')
      : '<span class="time'+(e.timeUnlabeled?" q":"")+'">'+(withDate? shortD(e.date)+' <br>' : "")+(t?esc(t):"–")+'</span>';
    const tt = timeText(e);
    const dateRow = ranged
      ? '<dt>'+(cat==="Ausstellung"?"Laufzeit":"Zeitraum")+'</dt><dd>'+(e.startUnknown && e.date <= todayIso ? 'läuft bereits, bis '+de(endOf(e))+' (Beginn laut Quelle nicht angegeben)' : de(e.date)+' bis '+de(endOf(e)))+'</dd>'+(e.recurrence?'<dt>Termine</dt><dd>'+esc(e.recurrence)+'</dd>':'')
      : '<dt>Datum</dt><dd>'+WD[parse(e.date).getDay()]+', '+de(e.date)+(e.endDate && e.endDate!==e.date ? ' bis '+de(e.endDate) : '')+'</dd>';
    const artists = (e.artists||[]).filter(a => a && a !== e.title);
    return '<details class="ev'+(e.status==="abgesagt"?" cancel":"")+'" data-id="'+esc(e.id)+'">'+
      '<summary>'+timeCell+
      '<span class="evrow"><span class="evtx"><span class="ttl">'+esc(e.title)+'</span>'+badge+
      '<div class="meta"><span class="v">'+esc(e.locationOverride ? e.locationOverride.split(",")[0] : (v?v.name:e.venueId))+'</span>'+(e.locationOverride && v ? ' ('+esc(v.name)+')' : '')+(v?', '+esc(v.city):'')+(e.genre?' · '+esc(e.genre):'')+(cat==="Kino"&&artists.length?' · mit '+esc(artists.slice(0,2).join(", ")):'')+(e.priceInfo?' · '+esc(e.priceInfo):'')+'</div></span>'+rbImg(e)+'</span>'+
      '<button class="fav" data-fav="'+esc(e.id)+'" aria-pressed="'+on+'" aria-label="'+(on?"Von der Merkliste entfernen":"Merken")+'">'+heart(on)+'</button>'+
      '</summary><div class="body">'+
      (e.description ? '<div>'+esc(e.description)+'</div>' : '')+
      '<dl>'+
        dateRow+
        (tt ? '<dt>Uhrzeit</dt><dd>'+esc(tt)+'</dd>' : (ranged ? '' : '<dt>Uhrzeit</dt><dd>In der Quelle nicht angegeben</dd>'))+
        (artists.length ? '<dt>'+(cat==="Kino"?"Darsteller":"Mit")+'</dt><dd>'+esc(artists.join(", "))+(e.castUrl&&/^https:\/\//.test(e.castUrl)?' <a href="'+esc(e.castUrl)+'" target="_blank" rel="noopener">(laut Kinoseite)</a>':'')+'</dd>' : '')+
        (e.locationOverride ? '<dt>Ort</dt><dd>'+esc(e.locationOverride)+(v?' (Veranstalter: '+esc(v.name)+')':'')+'</dd>'
          : v ? '<dt>Ort</dt><dd>'+esc(v.name)+', '+esc(addr(v))+'</dd>' : '')+
        (e.priceInfo ? '<dt>Preis</dt><dd>'+esc(e.priceInfo)+'</dd>' : '')+
      '</dl><div class="actions">'+
        (e.ticketUrl && e.status!=="abgesagt" ? '<a class="btn primary" href="'+esc(e.ticketUrl)+'" target="_blank" rel="noopener">Tickets</a>' : '')+
        '<a class="btn" href="'+esc(e.sourceUrl)+'" target="_blank" rel="noopener">Quelle öffnen</a>'+
        '<a class="btn" href="'+esc(gcal(e,v))+'" target="_blank" rel="noopener">In Google Kalender</a>'+
        '<a class="btn ics1" href="#" role="button" data-ev="'+esc(e.id)+'">iPhone/Outlook</a>'+ /* ICS-EINZEL Thomas 02.11.2026 14:19: Kalenderdatei je Termin wie auf den Städteseiten */
        (e.locationOverride ? '<a class="btn" href="'+esc(gRoute(e.locationOverride))+'" target="_blank" rel="noopener">Google Maps</a>'
          : v ? '<a class="btn" href="'+esc(mapUrl(v))+'" target="_blank" rel="noopener">Google Maps</a>' : '')+
        waEvLink(e)+ /* v328: WhatsApp in der Link-Zeile neben Quelle, Kalender, Karte */
      '</div><div class="src">Quelle: '+esc(e.sourceUrl)+' · geprüft am '+de(e.verifiedAt)+'</div></div></details>';
  }

  function venueCard(v, withCity){
    const n = counts[v.id] || 0;
    return '<article class="venue">'+(withCity ? '<div class="city">'+esc(v.city)+'</div>' : '')+'<h3>'+esc(v.name)+'</h3>'+
    '<div class="addr">'+esc(addr(v))+(v.district?' · '+esc(v.district):'')+'</div>'+
    (v.description?'<p>'+esc(v.description)+'</p>':'')+
    '<div class="n'+(n?'':' none')+'">'+(n ? n+(n===1?' kommender Termin':' kommende Termine') : 'Keine Termine erfasst')+'</div>'+
    '<div class="actions">'+
      (n ? '<button class="btn" data-showvenue="'+esc(v.id)+'">Termine zeigen</button>' : '')+
      (v.programUrl?'<a class="btn" href="'+esc(v.programUrl)+'" target="_blank" rel="noopener">Aktuelles Programm</a>':(v.website?'<a class="btn" href="'+esc(v.website)+'" target="_blank" rel="noopener">Website</a>':''))+
      '<a class="btn" href="'+esc(mapUrl(v))+'" target="_blank" rel="noopener">Google Maps</a>'+
    '</div><div class="src">Adresse laut '+esc(v.sourceUrl)+'</div></article>';
  }

  function plCard(v){ /* SPIELPLAETZE_V1: Outdoor-Spielplatz ohne Termine; Karte mit Adresse oder Name + Lage */
    const lage = [v.street, [v.postalCode, v.city].filter(Boolean).join(" ")].filter(Boolean).join(", ");
    const dest = v.latitude != null && v.longitude != null ? v.latitude+","+v.longitude : [v.name, v.street, v.district, v.postalCode, v.city].filter(Boolean).join(", ");
    return '<article class="venue"><div class="city">'+esc(v.city)+'</div><h3>'+esc(v.name)+'</h3>'+
    '<div class="addr">'+esc(lage)+(v.district?' · '+esc(v.district):'')+'</div>'+(v.description?'<p>'+esc(v.description)+'</p>':'')+(v.note?'<p style="margin-top:6px">'+esc(v.note)+'</p>':'')+
    '<div class="actions">'+(v.website?'<a class="btn" href="'+esc(v.website)+'" target="_blank" rel="noopener">Website</a>':'')+
    '<a class="btn" href="'+esc(gRoute(dest))+'" target="_blank" rel="noopener">Google Maps</a>'+
    '</div><div class="src">Angaben laut '+esc(v.sourceUrl)+'</div></article>';
  }
  function catCard(v){
    return '<article class="venue"><div class="city">'+esc(v.city)+'</div><h3>'+esc(v.name)+'</h3>'+
    '<div class="addr">'+esc(addr(v).replace(/(, )?null ?/g, m => m.startsWith(",") ? ", " : ""))+'</div>'+(v.description?'<p>'+esc(v.description)+'</p>':'')+
    '<div class="actions">'+(v.website?'<a class="btn" href="'+esc(v.website)+'" target="_blank" rel="noopener">Website</a>':'')+
    (v.street?'<a class="btn" href="'+esc(mapUrl(v))+'" target="_blank" rel="noopener">Google Maps</a>':'')+
    '</div><div class="src">Angaben laut '+esc(v.sourceUrl)+'</div></article>';
  }
  function renderCatering(pool, one, many, none){
    pool = pool || CATERERS; one = one || "1 Catering-Anbieter"; many = many || " Catering-Anbieter"; none = none || "Für diese Auswahl ist noch kein Catering-Anbieter erfasst.";
    const n = (state.q||"").trim().toLowerCase();
    const list = pool.filter(v => {
      if (state.city && !cityMatch(state.city, v.city)) return false;
      if (state.st && !state.city) { const g = ABROAD_GROUPS.find(x => x[0] === state.st); if (g ? !g[1].includes(v.city) : stOf(v.city) !== state.st) return false; }
      if (state.plz && plzOf(v) !== state.plz) return false;
      if (ft.where && !ftWhere(v)) return false;
      if (n && ![v.name, v.city, v.district, v.description, v.street].join(" ").toLowerCase().includes(n)) return false;
      return true;
    }).sort((a,b) => a.city.localeCompare(b.city,"de") || a.name.localeCompare(b.name,"de"));
    document.getElementById("resultcount").textContent = list.length === 1 ? one : tsd(list.length)+many;
    paintGen++; document.getElementById("list").innerHTML = list.length ? '<div class="venues">'+list.map(catCard).join("")+'</div>' : '<div class="empty">'+esc(none)+'</div>';
  }

  /* v408 (Ladezeit): erst die ersten Tage bauen und einsetzen, den Rest in kleinen Paketen nachbauen und anhängen; ein neuer Aufruf bricht den alten ab */
  let paintGen = 0;
  /* v414 Thomas 25.10. (Ladezeit): weitere Tage erst anhängen, wenn man in die Nähe des Listenendes scrollt */
  let _more = null, _moreEl = null, _moreIO = null;
  const _nearEnd = () => { if (!_moreEl || !_moreEl.offsetParent) return false; const r = _moreEl.getBoundingClientRect(); return r.top < (innerHeight || 800) * 2; /* v425: erst eine Bildschirmhöhe vor dem Listenende nachladen */ };
  function _paint(parts, done, each){
    const L = document.getElementById("list"), g = ++paintGen; let i = 0;
    if (!_moreEl) { _moreEl = document.createElement("div"); _moreEl.id = "listmore"; _moreEl.setAttribute("aria-hidden", "true"); _moreEl.style.height = "1px"; L.after(_moreEl);
      if ("IntersectionObserver" in window) { _moreIO = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting) && _more) _more(); }, { rootMargin: "0px 0px 100% 0px" }); _moreIO.observe(_moreEl); }
      addEventListener("scroll", () => { if (_more && _nearEnd()) _more(); }, { passive: true }); }
    /* v414: Teile sind Text/Funktion (an die Liste anhängen) oder {sub, sel} (in das zuletzt angehängte Element bzw. dessen sel-Kind); ein Teil darf {h, more} liefern (weitere Teile direkt dahinter) */
    const take = lim => { const ops = []; let n = 0; while (i < parts.length && (!n || n < lim)) { const x = parts[i++]; const sub = !!(x && x.sub); let h = sub ? x.sub() : typeof x === "function" ? x() : x;
      if (h && typeof h === "object") { if (h.more && h.more.length) parts.splice(i, 0, ...h.more); h = h.h; } n += h.length;
      if (!sub && ops.length && !ops[ops.length-1][0]) ops[ops.length-1][1] += h; else ops.push([sub, h, x && x.sel]); } return ops; };
    const put = (ops, first) => { if (first) L.innerHTML = ops.length && !ops[0][0] ? ops.shift()[1] : "";
      ops.forEach(([sub, h, sel]) => { const d = sub && L.lastElementChild, t = d && (sel ? d.querySelector(sel) : d); (t || L).insertAdjacentHTML("beforeend", h); }); };
    put(take(40000), true); if (each) each();
    let busy = false;
    const step = () => { busy = false; if (g !== paintGen) return; if (i >= parts.length) { _more = null; done(); return; } put(take(1)) /* v425 Thomas 25.10.: beim Weiterscrollen jeweils nur ein Stück (höchstens 30 Termine) */; if (each) each(); if (i >= parts.length) { _more = null; done(); return; } if (_moreIO) { _moreIO.unobserve(_moreEl); _moreIO.observe(_moreEl); } else if (_nearEnd()) { busy = true; setTimeout(step, 0); } }; /* v423: Beobachter statt erzwungener Layout-Messung */
    _more = () => { if (!busy && g === paintGen) { busy = true; setTimeout(step, 0); } };
    if (i >= parts.length) { _more = null; done(); } else if (_moreIO) { _moreIO.unobserve(_moreEl); _moreIO.observe(_moreEl); } else if (_nearEnd()) _more();
  }
  var ezGo = false; /* v447: true, sobald jemand bei Wann/Was/Wo oder in der Intelligente Suche etwas gewählt hat */
  (function(){ const f = document.querySelector("#p-termine .filters"); if (!f) return; const on = e => { if (e.type === "click" && (!e.target.closest("button,a,[data-city],[data-range],[data-cat],[data-genre]") || e.target.closest("#reset"))) return; ezGo = true; }; ["click","submit","change"].forEach(t => f.addEventListener(t, on, true)); })();
  function render(){
    cityEl.querySelectorAll("[data-city]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.city === state.city && !(b.dataset.city === "" && state.st)))); /* ALLE-GRAU: bei gewähltem Bundesland „Alle Städte“ nicht markiert */ { const gn = document.getElementById("geonear"); if (gn) gn.setAttribute("aria-pressed", String(state.city === NEAR && !nearPlz && String(nearLbl).startsWith("Ihren Standort"))); } /* UMKREIS-OBEN Thomas 15.11.2026: „In meiner Nähe“ nur markiert, wenn wirklich um den eigenen Standort gesucht wird – nicht bei Umkreis um eine eingegebene Stadt (z. B. Hannover) */
    rangesEl.querySelectorAll("[data-range]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.range === state.range && !state.ki))); { const mb = document.getElementById("rangemore-btn"), mx = document.getElementById("rangemore"); if (mb && mx) { const act = ["w60","w90","w120","w180"].includes(state.range) && !state.ki; if (state.range !== window.__rmPrev) window.__rmOpen = act; window.__rmPrev = state.range; mb.setAttribute("aria-pressed", String(act)); mb.setAttribute("aria-expanded", String(!!window.__rmOpen)); mx.hidden = !window.__rmOpen; } } /* WANN-MEHR: aktiv → „Mehr“ markiert + aufgeklappt */
    genresEl.querySelectorAll("[data-genre]").forEach(b => b.setAttribute("aria-pressed", String(state.genres.has(b.dataset.genre))));
    catEl.querySelectorAll("[data-cat]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.cat === state.cat))); { const mb = document.getElementById("catmore-btn"), mx = document.getElementById("catmore"); if (mb && mx) { const act = CAT_MORE.includes(state.cat) || ["40","50","60"].includes(state.age) || !!state.a16 || !!state.free, ak = act ? state.cat+"|"+state.age+"|"+!!state.a16+"|"+!!state.free : ""; if (act && ak !== catMoreLast) catMoreOpen = true; catMoreLast = ak; mb.setAttribute("aria-pressed", String(act)); mb.setAttribute("aria-expanded", String(catMoreOpen)); mx.hidden = !catMoreOpen; } } /* MEHR-REITER: aktiv → „Mehr“ markiert */ catEl.querySelectorAll("[data-age]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.age === state.age))); catEl.querySelectorAll("[data-flag]").forEach(b => b.setAttribute("aria-pressed", String(!!state[b.dataset.flag])));
    genresEl.querySelectorAll("[data-dm]").forEach(b => b.setAttribute("aria-pressed", String(state.dm)));
    genresEl.querySelectorAll("[data-sz]").forEach(b => b.setAttribute("aria-pressed", String(state.sz)));
    genresEl.hidden = state.cat !== "Musik" && !state.genres.size; document.getElementById("genreshead").hidden = genresEl.hidden;
    const all = filtered();
    let ongoing = all.filter(isRanged);
    let list = all.filter(e => !isRanged(e));
    /* v263 Thomas: "Alle mehrtägigen Veranstaltungen sollen immer an jedem Tag aufgeführt werden" – bei Datumsfilter an jedem Tag der Laufzeit */
    const spB = state.ki || ft.b || RANGES[state.range].b();
    const spDays = [];
    if (spB) { let d = parse(iso(spB[0])); if (d < TODAY) d = new Date(TODAY); const end = parse(iso(spB[1])); for (let i = 0; d <= end && i < 400; i++, d = addDays(d,1)) spDays.push(iso(d)); }
    else if (!["Ausstellung","Führung","Messe","Jobbörse","Kunst","Museum"].includes(state.cat) && !ft.what.length) [...new Set([todayIso, iso(addDays(TODAY,1)), ...list.map(e => e.date)])].filter(d => d >= todayIso).sort().forEach(d => spDays.push(d));
    const spread = spDays.length > 0;
    /* LAUFEND-NUR-BEGONNEN Thomas 29.11.2026 („Warum steht der Termin im September hier noch drin?“): oben als „laufend“ nur, was schon begonnen hat; noch nicht begonnene mehrtägige Termine (z. B. Festival 3.–4.9.2027) stehen chronologisch an ihrem ersten Tag mit Jahr */
    const ongoingFut = ongoing.filter(e => e.date > todayIso);
    if (!spread && ongoingFut.length) { ongoing = ongoing.filter(e => e.date <= todayIso); list = list.concat(ongoingFut).sort((a,b) => { const tk = e => isRanged(e) ? "" : (e.startTime||e.doorsTime||""); /* mehrtägige zeigen den Zeitraum statt Uhrzeit → wie „ohne Uhrzeit“ zuerst */ return a.date.localeCompare(b.date) || tk(a).localeCompare(tk(b)) || a.title.localeCompare(b.title,"de"); }); }
    const laufN = ongoing.filter(e => e.date <= todayIso).length, futN = ongoing.length - laufN; /* LAUFEND-NUR-BEGONNEN: Zähler „laufend“ nur für begonnene */
    const spOn = (() => { /* v423 Ladezeit: welche Tage Laufendes haben, per Durchlauf; Liste je Tag erst beim Anzeigen (gleiches Ergebnis wie vorher) */
      const m = new Map(), hs = new Set(); if (spread) { const os = ongoing.filter(e => !e.weekdays).map(e => [e.date, endOf(e)]).sort((a,b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0); let j = 0, mx = "";
        [...spDays].sort().forEach(d => { while (j < os.length && os[j][0] <= d) { if (os[j][1] > mx) mx = os[j][1]; j++; } if (mx >= d) hs.add(d); }); const ow = ongoing.filter(e => e.weekdays); if (ow.length) spDays.forEach(d => { if (!hs.has(d) && ow.some(e => e.date <= d && endOf(e) >= d && onWd(e, d))) hs.add(d); }); }
      const has = [...new Set(spDays)].filter(d => hs.has(d));
      const calc = d => { if (!m.has(d)) m.set(d, ongoing.filter(e => e.date <= d && endOf(e) >= d && onWd(e, d)).sort((x,y) => y.date.localeCompare(x.date) || endOf(x).localeCompare(endOf(y)) || x.title.localeCompare(y.title,"de"))); return m.get(d); };
      return { size: has.length, get: d => hs.has(d) ? calc(d) : undefined, forEach: f => has.forEach(d => f(undefined, d)) }; })();
    const filtersOn = state.age || state.a16 || state.free || state.ki || state.venue || state.city || state.st || state.cat || state.dm || state.sz || state.plz || state.range !== "alle" || state.genres.size || ftOn();
    document.getElementById("reset").hidden = !filtersOn;
    if (state.cat === "Catering") { renderCatering(); return; }
    /* v447 Thomas 25.10.: beim Öffnen keine Termine, erst nach einer Auswahl bei Wann/Was/Wo oder der Intelligente Suche (schnellere erste Ladezeit) */
    /* v505 Thomas 26.10.: beim Öffnen wieder 7 Veranstaltungen zeigen, aber nichts beim Scrollen nachladen (Ladezeit) */
    if (!ezGo && !filtersOn) { document.getElementById("resultcount").textContent = ""; paintGen++;
      const seven = list.filter(e => e.status !== "abgesagt").slice(0, 7), g7 = new Map(); seven.forEach(e => { if (!g7.has(e.date)) g7.set(e.date, []); g7.get(e.date).push(e); });
      const _t = new Date(parse(todayIso)); _t.setDate(_t.getDate()+1); const tmr = iso(_t);
      document.getElementById("list").innerHTML = [...g7].map(([d, evs]) => { const dt = parse(d); const rel = d === todayIso ? "Heute" : d === tmr ? "Morgen" : "";
        return '<div class="day"><div class="date"><span class="wd">'+WD[dt.getDay()]+'</span><span class="num">'+dt.getDate()+'</span><span class="mo">'+MO[dt.getMonth()]+' '+dt.getFullYear()+'</span>'+(rel?'<span class="rel'+(rel==="Heute"?" today":"")+'">'+rel+'</span>':'')+'</div><div class="events">'+evs.map(e => evHtml(e,false)).join("")+'</div></div>'; }).join(""); /* Thomas 31.10.: Hinweis „Mehr Events: Wähle oben …“ entfernt */ return; }
    /* v250 Thomas: Indoor-Spielparks nicht nur auflisten, ihre Termine stehen im Kalender; Liste der Spielparks darunter */
    const openOngoing = state.cat === "Ausstellung" || state.cat === "Führung" || state.cat === "Messe" || state.cat === "Jobbörse" || state.cat === "Kunst" || state.cat === "Museum" || ft.what.length > 0 || !list.length;
    const showOngoing = () => true; /* v261 Thomas: laufende Ausstellungen und Veranstaltungen immer aufnehmen */
    document.getElementById("resultcount").textContent = [
      list.length + futN || !laufN ? (list.length + futN === 1 ? "1 Termin" : tsd(list.length + futN)+" Termine") : "",
      laufN && showOngoing() ? tsd(laufN)+" laufend (Ausstellungen, Messen, regelmäßige Führungen)" : ""].filter(Boolean).join(" · ");
    const ongoingHtml = ongoing.length && openOngoing && !spread ? '<div class="events ongoing-plain">'+ongoing.map(e => evHtml(e,false)).join("")+'</div>' : '';
    const plzVenues = state.plz ? C.venues.filter(v => plzOf(v) === state.plz && cityMatch(state.city, v.city) && (!state.venue || v.id === state.venue))
      .sort((a,b) => a.city.localeCompare(b.city,"de") || a.name.localeCompare(b.name,"de")) : [];
    const plzNone = plzVenues.filter(v => !counts[v.id]).length;
    const plzHtml = plzVenues.length ? '<details class="ongoing"'+((!all.length || plzVenues.length <= 12) ? ' open' : '')+'><summary>Locations im Bereich '+(isDE(state.plz) ? "PLZ "+esc(state.plz)+"…" : esc(state.plz))+': '+plzVenues.length+
      (plzNone ? ' (davon '+plzNone+' ohne erfasste Termine)' : '')+'</summary><div class="venues">'+plzVenues.map(v => venueCard(v, true)).join("")+'</div></details>' : '';
    const byDay = new Map();
    list.forEach(e => { if(!byDay.has(e.date)) byDay.set(e.date, []); byDay.get(e.date).push(e); });
    if (spread) { spOn.forEach((a, d) => { if (!byDay.has(d)) byDay.set(d, []); }); if (!(state.st && !state.city && !ABROAD_GROUPS.some(x => x[0] === state.st)) && spDays.length >= 2 && spDays.length <= 3 && (list.length || spOn.size)) spDays.forEach(d => { if (!byDay.has(d)) byDay.set(d, []); }); /* WOCHENENDE-LEER Thomas 17.11.2026: beim Wochenende (2–3 Tage) jeden Tag zeigen, leere Tage mit Hinweis */ const ks = [...byDay.keys()].sort(); const nb = new Map(ks.map(k => [k, byDay.get(k)])); byDay.clear(); nb.forEach((v,k) => byDay.set(k,v)); }
    const spLazy = new Map(); let spRows = 0;
    const spHtml = (d, lim) => { const a = spOn.get(d); if (!a) return ''; const open = spDays.length <= 3 || d === spDays[0] || (a.length <= 60 && spRows + a.length <= 2500); if (open) spRows += a.length;
      if (!open) spLazy.set(d, a);
      return '<details class="ongoing laufend-tag" data-day="'+d+'"'+(open?' open':'')+'><summary>'+(byDay.get(d).length ? '<span class="kino-big">Außerdem</span> laufend' : '<span class="kino-big">Laufend</span>')+' an diesem Tag: '+tsd(a.length)+' (Ausstellungen und mehrtägige Veranstaltungen)</summary><div class="events">'+(open ? (lim ? a.slice(0, lim) : a).map(e => evHtml(e,false)).join("") : '')+'</div></details>'; };
    const spSplit = d => { const a = spOn.get(d), N = 30, h = spHtml(d, N); /* v414: offene Laufend-Klappe großer Tage in Stücken füllen (gleiches Ergebnis) */
      if (!a || a.length <= N || !/^<details class="ongoing laufend-tag" data-day="[^"]*" open>/.test(h)) return { h };
      const more = []; for (let m = N; m < a.length; m += N) { const b = a.slice(m, m + N); more.push({ sub: () => b.map(e => evHtml(e,false)).join(""), sel: ":scope > details.laufend-tag > .events" }); }
      return { h, more }; };
    /* v291 Thomas: Kinovorstellungen eines Tages als eigener aufklappbarer Punkt */
    const kinoGroup = state.cat !== "Kino" && !(state.q||"").trim(); const kinoLazy = new Map();
    const isKinoEv = e => e.category === "Kino";
    const kinoOf = evs => kinoGroup ? evs.filter(isKinoEv) : [];
    const evsMain = evs => { const k = kinoOf(evs); return k.length >= 2 ? evs.filter(e => !isKinoEv(e)) : evs; };
    const kinoHtml = (d, evs) => { const k = kinoOf(evs); if (k.length < 2) return ''; kinoLazy.set(d, k);
      return '<details class="ongoing kino-tag" data-day="'+d+'"><summary><span class="kino-big">Kino</span> an diesem Tag: '+tsd(k.length)+' Vorstellungen <a href="#" class="kino-hinweis" role="button">Hinweis hier klicken</a></summary><div class="events"></div></details>'; };
    const tomorrow = iso(addDays(TODAY,1));
    const plzMode = state.st && !state.city && !ABROAD_GROUPS.some(x => x[0] === state.st);
    if (plzMode) { const pk = e => { const v = V[e.venueId] || {}; return (String(v.postalCode||"").match(/^\d{5}$/) ? v.postalCode : "99999~") + "|" + (v.city||""); };
      ongoing.sort((a,b) => pk(a).localeCompare(pk(b)) || a.date.localeCompare(b.date)); }
    const byPlz = new Map();
    if (plzMode) [...list].sort((a,b) => { const va = V[a.venueId]||{}, vb = V[b.venueId]||{}; const pa = /^\d{5}$/.test(va.postalCode||"") ? va.postalCode : "99999~", pb = /^\d{5}$/.test(vb.postalCode||"") ? vb.postalCode : "99999~";
      return pa.localeCompare(pb) || (va.city||"").localeCompare(vb.city||"","de") || a.date.localeCompare(b.date) || (a.startTime||a.doorsTime||"").localeCompare(b.startTime||b.doorsTime||"") /* SORT-UHRZEIT */ || a.title.localeCompare(b.title,"de"); })
      .forEach(e => { const v = V[e.venueId]||{}; const k = (/^\d{5}$/.test(v.postalCode||"") ? "PLZ "+v.postalCode : "ohne PLZ")+" · "+(v.city||""); if (!byPlz.has(k)) byPlz.set(k, []); byPlz.get(k).push(e); });
    const ongoingHtml2 = plzMode && ongoing.length && openOngoing ? '<div class="events ongoing-plain">'+ongoing.map(e => evHtml(e,true)).join("")+'</div>' : ongoingHtml;
    const _parts = [plzHtml + ongoingHtml2].concat(plzMode && list.length ? [...byPlz].map(([k, evs]) => () =>
      '<div class="day plzgrp"><div class="date plzhead"><span class="num">'+esc(k.split(" · ")[0])+'</span><span class="mo">'+esc(k.split(" · ")[1]||"")+'</span></div><div class="events">'+evs.map(e => evHtml(e,true)).join("")+'</div></div>') : (list.length || spOn.size) ? [...byDay].flatMap(([d, evs]) => { const em = evsMain(evs), N = 30; /* v414: große Tage in Stücken zu 30 Terminen */
      const subs = []; for (let k = N; k < em.length; k += N) { const a = em.slice(k, k + N); subs.push({ sub: () => a.map(e => evHtml(e,false)).join(""), sel: ":scope > .events" }); }
      return [() => {
      const dt = parse(d);
      const rel = d === todayIso ? "Heute" : d === tomorrow ? "Morgen" : "";
      return '<div class="day"><div class="date"><span class="wd">'+WD[dt.getDay()]+'</span><span class="num">'+dt.getDate()+'</span><span class="mo">'+MO[dt.getMonth()]+' '+dt.getFullYear()+'</span>'+(rel?'<span class="rel'+(rel==="Heute"?" today":"")+'">'+rel+'</span>':'')+'</div>'+
        '<div class="events">'+em.slice(0, N).map(e => evHtml(e,false)).join("")+'</div>'+(!evs.length && !spOn.get(d) ? '<p class="day-leer">Für deine Auswahl gibt es an diesem Tag keine Termine.</p>' : '')+'</div>';
    }, ...subs, { sub: () => { const k = kinoHtml(d, evs), r = spSplit(d); return { h: k + r.h, more: r.more }; } }]; }) : (ongoing.length && openOngoing && !spread ? '' : '<div class="empty">'+(plzVenues.length ? 'Für diese Auswahl sind noch keine Termine erfasst. Das laufende Programm steht bei jeder Location hinter „Aktuelles Programm“.' : (NO_EVENTS.includes(state.city) ? 'Für '+esc(state.city)+' liegen noch keine Termine vor, deren Datum auf der eigenen Seite eines Veranstalters oder einer Spielstätte vollständig mit Jahr steht.' : 'Keine Termine für diese Auswahl.'))+'</div>'));
    _paint(_parts, () => { /* v408: Liste in Stücken aufbauen, damit die Seite sofort erscheint */
    if (ongoing.length && !openOngoing && (!spread || plzMode)) { /* v261 Thomas: laufende Ausstellungen und Veranstaltungen immer aufnehmen, unter den Einzelterminen */
      const L = document.getElementById("list"); L.insertAdjacentHTML("beforeend", '<details class="ongoing laufend" open><summary>Laufende Ausstellungen und Veranstaltungen in diesem Zeitraum: '+tsd(ongoing.length)+'</summary><div class="events">'+ongoing.map(e => evHtml(e,plzMode)).join("")+'</div></details>'); }
    if (state.cat === "Flughafen" || state.cat === "Spielpark" || state.cat === "Kinder" || state.cat === "Freizeitpark" || state.cat === "Hofladen" || state.cat === "Science") { /* v259 Thomas: Freizeitparks mit Terminen + Parkliste */ /* v239 Thomas: Flughäfen & Flugplätze in einem Reiter, auch ohne Termine; v250 ebenso Indoor-Spielparks */
      const n = (state.q||"").trim().toLowerCase(), isSp = state.cat === "Spielpark" || state.cat === "Kinder", isFp = state.cat === "Freizeitpark", isHl = state.cat === "Hofladen", isSc = state.cat === "Science";
      const fl = C.venues.filter(v => isSc ? !!v.sciencecenter : v.kind === (isSp ? "indoorspielpark" : isFp ? "freizeitpark" : isHl ? "hofladen" : "flughafen")).filter(v => {
        if (state.city && !cityMatch(state.city, v.city)) return false;
        if (state.st && !state.city) { const g = ABROAD_GROUPS.find(x => x[0] === state.st); if (g ? !g[1].includes(v.city) : stOf(v.city) !== state.st) return false; }
        if (state.plz && plzOf(v) !== state.plz) return false;
        if (ft.where && !ftWhere(v)) return false;
        if (n && ![v.name, v.city, v.district, v.description, v.street].join(" ").toLowerCase().includes(n)) return false;
        return true; }).sort((a,b) => a.city.localeCompare(b.city,"de") || a.name.localeCompare(b.name,"de"));
      if (fl.length) { const L = document.getElementById("list"); L.innerHTML = L.innerHTML.replace(/<div class="empty">[\s\S]*$/, "") +
        '<details class="ongoing flplaetze" open><summary>'+(isSp ? 'Indoor-Spielparks' : isFp ? 'Freizeitparks' : isHl ? 'Hofläden' : isSc ? 'Science Center' : 'Flughäfen &amp; Flugplätze')+' in dieser Auswahl: '+fl.length+'</summary><div class="venues">'+fl.map(v => venueCard(v, true)).join("")+'</div></details>'; }
    }
    if (state.cat === "Kinder") { /* SPIELPLAETZE_V1 Thomas 25.10.2026: beliebte Outdoor-Spielplätze als eigene Liste unter Für Kinder */
      const n = (state.q||"").trim().toLowerCase();
      const pl = C.venues.filter(v => v.kind === "spielplatz").filter(v => {
        if (state.city && !cityMatch(state.city, v.city)) return false;
        if (state.st && !state.city) { const g = ABROAD_GROUPS.find(x => x[0] === state.st); if (g ? !g[1].includes(v.city) : stOf(v.city) !== state.st) return false; }
        if (state.plz && plzOf(v) !== state.plz) return false;
        if (ft.where && !ftWhere(v)) return false;
        if (n && ![v.name, v.city, v.district, v.description, v.street].join(" ").toLowerCase().includes(n)) return false;
        return true; }).sort((a,b) => a.city.localeCompare(b.city,"de") || a.name.localeCompare(b.name,"de"));
      if (pl.length) { const L = document.getElementById("list"); L.innerHTML = L.innerHTML.replace(/<div class="empty">[\s\S]*$/, "") +
        '<details class="ongoing flplaetze spielplaetze" open><summary>Outdoor-Spielplätze in dieser Auswahl: '+pl.length+'</summary><div class="venues">'+pl.map(plCard).join("")+'</div></details>'; }
    }
    }, () => { /* v414: Kino-/Laufend-Klappen nach jedem angehängten Stück verdrahten (vorher erst am Ende) */
    if (kinoLazy.size) document.querySelectorAll("#list details.kino-tag:not([data-b])").forEach(el => { el.dataset.b = "1"; el.addEventListener("toggle", () => { const a = kinoLazy.get(el.dataset.day); const box = el.querySelector(".events"); if (el.open && a && !box.childElementCount) box.innerHTML = a.map(e => evHtml(e,false)).join(""); }); });
    if (spLazy.size) document.querySelectorAll("#list details.laufend-tag:not([open]):not([data-b])").forEach(el => { el.dataset.b = "1"; el.addEventListener("toggle", () => { const a = spLazy.get(el.dataset.day); const box = el.querySelector(".events"); if (el.open && a && !box.childElementCount) box.innerHTML = a.map(e => evHtml(e,false)).join(""); }); });
    document.querySelectorAll("#list details.kino-tag[open], #list details.laufend-tag[open]").forEach(el => { const box = el.querySelector(".events"); if (box && !box.childElementCount) el.dispatchEvent(new Event("toggle")); });
    });
  }

  /* v303 Thomas: Merkliste über WhatsApp teilen */
  const SITE_URL = "https://www.myeventhub.de";
  const WA_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.5-.3z"/></svg>';
  function waLine(e, plain){
    const v = V[e.venueId] || {};
    const ort = (e.locationOverride ? e.locationOverride : [v.name, v.city].filter(Boolean).join(", "));
    const t = e.startTime || e.doorsTime;
    const wann = isRanged(e) ? (e.startUnknown && e.date <= todayIso ? "läuft bis "+de(endOf(e)) : de(e.date)+" bis "+de(endOf(e)))
      : WD[parse(e.date).getDay()]+", "+de(e.date)+(t ? ", "+t+" Uhr" : "");
    return (plain ? e.title : "*"+e.title+"*")+(e.status && e.status !== "geplant" ? " ("+e.status+")" : "")+"\n"+wann+"\n"+ort+(e.sourceUrl ? "\n"+e.sourceUrl : "");
  }
  const waHref = txt => "https://wa.me/?text="+encodeURIComponent(txt);
  /* v307 Thomas: auch per E-Mail teilen */
  const MAIL_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2.4V17h16V7.4l-8 5.3-8-5.3zM5.2 7l6.8 4.5L18.8 7H5.2z"/></svg>';
  const mailHref = (subj, body) => "mailto:?subject="+encodeURIComponent(subj)+"&body="+encodeURIComponent(body);
  function waOneHtml(e){
    return '<div class="share-row"><a class="wa-btn wa-one" target="_blank" rel="noopener" href="'+esc(waHref((function(t,s,k){if(s&&t.slice(-s.length-1)==="\n"+s)t=t.slice(0,-s.length-1);return t+"\n\nGefunden auf my Event Hub: https://www.myeventhub.de/teilen/"+k+"/"+(s?"\nInfos beim Veranstalter: "+s:"")})(waLine(e),e.sourceUrl||"",((typeof rbKey==="function"&&typeof RB_IDS!=="undefined"&&RB_IDS[rbKey(e)])||"ri-stadt").slice(3))))+'">'+WA_ICON+'<span>Per WhatsApp teilen</span></a>'+
      '<a class="wa-btn mail-btn" href="'+esc(mailHref("Veranstaltungstipp: "+e.title, waLine(e,true)+"\n\nGefunden auf "+SITE_URL))+'">'+MAIL_ICON+'<span>Per E-Mail teilen</span></a></div>';
  }
  function waAllHtml(list){
    const MAX = 25, part = list.slice(0, MAX);
    const txt = "Meine Merkliste von my Event Hub:\n\n"+part.map(waLine).join("\n\n")+(list.length > MAX ? "\n\n… und "+(list.length-MAX)+" weitere" : "")+"\n\n"+SITE_URL;
    const MMAX = 12, mpart = list.slice(0, MMAX); /* mailto-Links dürfen nicht zu lang werden */
    const mtxt = "Meine Merkliste von my Event Hub:\n\n"+mpart.map(e => waLine(e,true)).join("\n\n")+(list.length > MMAX ? "\n\n… und "+(list.length-MMAX)+" weitere auf "+SITE_URL : "\n\n"+SITE_URL);
    return favCalHtml(list) /* Thomas 31.10.2026 15:32: Kalender oben, Teilen darunter */ + /* Thomas 02.11.2026: eigene Überschrift fürs Teilen, Knöpfe kürzer */ '<div class="wa-all-row share-row merkline"><p class="favcal-head favshare-head"><strong>Meine Merkliste mit Freunden teilen</strong></p><a class="wa-btn wa-all" target="_blank" rel="noopener" href="'+esc(waHref(txt))+'">'+WA_ICON+'<span>WhatsApp</span></a>'+ /* MERK-ZEILE: „oder“ entfernt */
      '<a class="wa-btn mail-btn" href="'+esc(mailHref("Meine Merkliste von my Event Hub", mtxt))+'">'+MAIL_ICON+'<span>per E-Mail</span></a></div>'; /* Kalender-Abo: favCalHtml (14:31/14:49) */
  }
  const MERK_ABO = true; /* eingeschaltet 31.10.2026 15:20, Worker-Code deployt und getestet */ /* Thomas 31.10.2026: true, sobald der Worker-Code mit merk= bei Cloudflare läuft */
  const hid = id => { let h = 0x811c9dc5; for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
  let merkIdxLoading = false;
  function merkAboUrl(list){
    if (!erIdx) return null;
    const by = {};
    list.forEach(e => { const v = V[e.venueId] || {}, st = erIdx.staedte[v.city] || (v.city === "Bremerhaven" ? erIdx.staedte["Bremen"] : null); if (st && st.s) (by[st.s] = by[st.s] || []).push(hid(e.id)); });
    const keys = Object.keys(by).slice(0, 10); let n = 0; const parts = [];
    keys.forEach(k => { const ks = by[k].slice(0, Math.max(0, 80 - n)); n += ks.length; if (ks.length) parts.push(k+":"+ks.join(".")); });
    if (!parts.length) return null;
    return {https: ER_WORKER+"/abo.ics?merk="+parts.join(",")+"&t="+encodeURIComponent("my Event Hub Merkliste"), n};
  }
  function favCalHtml(list){
    const dl = '<button type="button" class="wa-btn cal-btn" id="favics">'+CAL_ICON+'<span>Alle '+list.length+' Termine in meinen Kalender</span></button>';
    if (MERK_ABO && ER_WORKER) {
      if (!erIdx && !merkIdxLoading) { merkIdxLoading = true;
        fetch(/(^|\.)myeventhub\.de$/.test(location.hostname) ? "/kalender/index.json" : ER_SITE + "/kalender/index.json", {cache:"no-cache"}).then(r => r.ok ? r.json() : Promise.reject()).then(j => { erIdx = erIdx || j; renderFavs(); }).catch(() => {}); }
      const u = merkAboUrl(list);
      if (u) {
        const webcal = u.https.replace(/^https:/, "webcal:");
        return '<div class="favcal-row"><div class="merkline"><p class="favcal-head"><strong>Merkliste in deinen Kalender eintragen'+(u.n < list.length ? ' ('+u.n+' von '+list.length+' Terminen)' : '')+'</strong></p><div class="erbtns favcal-btns">'+
          gAboBtn(webcal, "wa-btn cal-btn")+ /* GOOGLE-ANDROID */
          '<a class="wa-btn cal-btn" href="'+esc(webcal)+'">iPhone, iPad, Mac</a>'+
          '<a class="wa-btn cal-btn" href="'+esc("https://outlook.live.com/calendar/0/addfromweb?url="+encodeURIComponent(u.https)+"&name="+encodeURIComponent("my Event Hub Merkliste"))+'" target="_blank" rel="noopener">Outlook</a></div></div>'+ /* MERK-ZEILE Thomas 02.11.2026: Knöpfe rechts neben der Überschrift */
          '<small class="favcal-hint">Dein Kalender übernimmt alle gemerkten Termine vollautomatisch. Absagen und Änderungen kommen zukünftig automatisch nach. Termine, die du dir später merkst, brauchen einen neuen Klick.</small></div>';
      }
      return '<div class="favcal-row"><small class="favcal-hint">Kalender wird vorbereitet …</small></div>';
    }
    return '<div class="favcal-row">'+dl+'<small class="favcal-hint">iPhone, iPad und Mac fragen direkt „Alle hinzufügen“. Android und PC laden eine Kalenderdatei herunter: antippen bzw. doppelklicken, dann übernimmt Ihr Kalender (Outlook, Samsung-Kalender u.&nbsp;a.) alle Termine. Google Kalender am PC: Einstellungen › Importieren.</small></div>';
  }
  const CAL_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 13v5M9.5 15.5h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  function favIcs(list, one){ /* ICS-EINZEL: one = einzelner Termin (Knopf iPhone/Outlook) */
    const z = n => String(n).padStart(2,"0"), now = new Date();
    const stamp = now.getUTCFullYear()+z(now.getUTCMonth()+1)+z(now.getUTCDate())+"T"+z(now.getUTCHours())+z(now.getUTCMinutes())+z(now.getUTCSeconds())+"Z";
    const tx = t => String(t ?? "").replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n");
    const fold = l => { const enc = new TextEncoder(), out2 = []; let cur = "", n = 0; for (const c of l) { const b = enc.encode(c).length; if (n + b > (out2.length ? 74 : 75)) { out2.push(cur); cur = ""; n = 0; } cur += c; n += b; } out2.push(cur); return out2.join("\r\n "); }; /* ICS-VTIMEZONE: ≤75 Bytes, ohne Emojis zu zerteilen */
    const tzs = new Set();
    const dt = d => d.replace(/-/g,"");
    const out = one ? ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//my Event Hub//DE","CALSCALE:GREGORIAN","METHOD:PUBLISH"] : ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//my Event Hub//Merkliste//DE","CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:my Event Hub Merkliste"];
    const ev = (uid, title, start, end, allDay, e, v) => {
      out.push("BEGIN:VEVENT",fold("UID:"+uid+"@myeventhub.de"),"DTSTAMP:"+stamp); /* ICS-VTIMEZONE: lange UIDs falten */
      if (allDay) out.push("DTSTART;VALUE=DATE:"+start, "DTEND;VALUE=DATE:"+end); else { tzs.add(tzOf(v)); out.push("DTSTART;TZID="+tzOf(v)+":"+start, "DTEND;TZID="+tzOf(v)+":"+end); }
      out.push(fold("SUMMARY:"+tx((e.status==="abgesagt"?"ABGESAGT: ":"")+title)));
      const loc = e.locationOverride || (v ? v.name+", "+addr(v) : "");
      if (loc) out.push(fold("LOCATION:"+tx(loc)));
      out.push(fold("DESCRIPTION:"+tx((e.priceInfo ? e.priceInfo+"\n" : "")+"Quelle: "+e.sourceUrl+(one ? "\nGefunden auf " : "\nGemerkt auf ")+SITE_URL)));
      if (e.sourceUrl) out.push(fold("URL:"+e.sourceUrl));
      out.push("END:VEVENT");
    };
    list.forEach(e => {
      const v = V[e.venueId];
      const first = isRanged(e) && e.date < todayIso ? todayIso : e.date, t = e.startTime || e.doorsTime;
      if (t) {
        const s = parse(first); const [h,m] = t.split(":").map(Number); s.setHours(h, m); const en = new Date(s.getTime() + 2*3600*1000);
        const f = x => dt(iso(x))+"T"+z(x.getHours())+z(x.getMinutes())+"00";
        ev(e.id, e.title, f(s), f(en), false, e, v);
      } else if (e.endDate && e.endDate !== e.date) { /* laufend: Beginn (falls noch kommend) und letzter Tag, wie beim Kalender-Abo */
        if (e.date >= todayIso) ev(e.id+"-b", "Beginn: "+e.title, dt(e.date), dt(iso(addDays(parse(e.date),1))), true, e, v);
        ev(e.id+"-e", "Letzter Tag: "+e.title, dt(e.endDate), dt(iso(addDays(parse(e.endDate),1))), true, e, v);
      } else {
        ev(e.id, e.title, dt(first), dt(iso(addDays(parse(first),1))), true, e, v);
      }
    });
    /* ICS-VTIMEZONE Thomas 14.11.2026: Zeitzonen-Beschreibung mitliefern (RFC 5545; ohne sie lesen Samsung-Kalender u. a. Uhrzeiten falsch oder verwerfen Termine) */
    const EUTZ = (id, std, dst, sn, dn) => ["BEGIN:VTIMEZONE","TZID:"+id,"BEGIN:DAYLIGHT","TZOFFSETFROM:"+std,"TZOFFSETTO:"+dst,"TZNAME:"+dn,"DTSTART:19700329T"+(std==="+0000"?"01":std==="+0100"?"02":"03")+"0000","RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU","END:DAYLIGHT","BEGIN:STANDARD","TZOFFSETFROM:"+dst,"TZOFFSETTO:"+std,"TZNAME:"+sn,"DTSTART:19701025T"+(std==="+0000"?"02":std==="+0100"?"03":"04")+"0000","RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU","END:STANDARD","END:VTIMEZONE"];
    const VT = {"Europe/London": ["+0000","+0100","GMT","BST"], "Europe/Helsinki": ["+0200","+0300","EET","EEST"], "Europe/Athens": ["+0200","+0300","EET","EEST"], "Europe/Lisbon": ["+0000","+0100","WET","WEST"]};
    const hdr = out.indexOf("METHOD:PUBLISH") + 1 + (one ? 0 : 1), blocks = [];
    tzs.forEach(z0 => { if (/^Europe\//.test(z0)) blocks.push(...EUTZ(z0, ...(VT[z0] || ["+0100","+0200","CET","CEST"]))); });
    out.splice(hdr, 0, ...blocks);
    out.push("END:VCALENDAR");
    return out.join("\r\n")+"\r\n";
  }
  document.addEventListener("click", ev1 => { /* ICS-EINZEL Thomas 02.11.2026: Kalenderdatei für einen Termin (iPhone/iPad/Mac, Outlook) */
    const b1 = ev1.target.closest("a.ics1"); if (!b1) return; ev1.preventDefault();
    const id = b1.getAttribute("data-ev"), e = upcoming.find(x => x.id === id) || C.events.find(x => x.id === id); if (!e) return;
    const blob = new Blob([favIcs([e], true)], {type:"text/calendar;charset=utf-8"}), url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = (e.title.replace(/[^\wäöüÄÖÜß -]+/g, "").replace(/\s+/g, " ").trim().slice(0, 60) || "termin") + ".ics"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
  });
  document.addEventListener("click", ev0 => {
    if (!ev0.target.closest("#favics,[data-favics]")) return; /* GOOGLE-ALLE-ICS Thomas 14.11.2026: auch Knopf im Android-Kasten */
    const list = upcoming.filter(e => favs.has(e.id)); if (!list.length) return;
    const blob = new Blob([favIcs(list)], {type:"text/calendar;charset=utf-8"}), url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = "my-event-hub-merkliste.ics"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
  });
  function renderFavs(){
    const list = upcoming.filter(e => favs.has(e.id)).sort((a,b)=>(isRanged(a)?todayIso:a.date).localeCompare(isRanged(b)?todayIso:b.date)||(a.startTime||a.doorsTime||"").localeCompare(b.startTime||b.doorsTime||"") /* SORT-UHRZEIT */);
    document.getElementById("favlist").innerHTML = list.length
      ? /* MERK-REIHENFOLGE Thomas 03.11.2026: gemerkte Termine oben, darunter Kalender, dann Teilen (vorher waAllHtml zuerst) */ '<p class="favcal-head favlist-head"><strong>Deine gemerkten Events</strong></p><div class="events favevents">'+list.map(e => evHtml(e,true)).join("") /* v309 Thomas: nur die ganze Merkliste teilen */+'</div>'+waAllHtml(list)+ /* MERK-LEEREN Thomas 14.11.2026 */ '<div class="merk-leeren"><button type="button" class="wa-btn cal-btn" data-merkleer="1">Merkliste leeren</button></div>'
      : '<p class="favcal-head favlist-head"><strong>Deine gemerkten Events</strong></p><div class="empty">Noch nichts gemerkt. Tippe bei einem Termin auf das Herz.<br><small>Die Merkliste wird nur in diesem Browser gespeichert.</small></div>';
  }
  document.addEventListener("click", evl => { /* MERK-LEEREN Thomas 14.11.2026: zweistufig mit Sicherheitsabfrage (kein Browser-Dialog) */
    const a = evl.target.closest("[data-merkleer]"); if (!a) return; evl.preventDefault();
    const box = a.closest(".merk-leeren"), v = a.getAttribute("data-merkleer");
    if (v === "1") { const n = upcoming.filter(e => favs.has(e.id)).length;
      box.innerHTML = '<p><strong>Wirklich alle '+n+' gemerkten Termine löschen?</strong> Das lässt sich nicht rückgängig machen. Termine, die du schon in deinen Kalender eingetragen hast, bleiben dort.</p><div class="erbtns"><button type="button" class="wa-btn cal-btn merk-leeren-ja" data-merkleer="ja">Ja, alles löschen</button><button type="button" class="wa-btn cal-btn" data-merkleer="nein">Abbrechen</button></div>'; return; }
    if (v === "nein") { box.innerHTML = '<button type="button" class="wa-btn cal-btn" data-merkleer="1">Merkliste leeren</button>'; return; }
    favs.clear(); store.set("mb-favs", []);
    document.querySelectorAll("[data-fav]").forEach(x => { x.setAttribute("aria-pressed", "false"); x.innerHTML = heart(false); x.setAttribute("aria-label", "Merken"); });
    updateFavCount(); renderFavs();
  });
  function updateFavCount(){ document.getElementById("favcount").textContent = "(" + upcoming.filter(e => favs.has(e.id)).length + ")"; }

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-fav]"); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const id = b.dataset.fav;
    favs.has(id) ? favs.delete(id) : favs.add(id);
    store.set("mb-favs", [...favs]);
    document.querySelectorAll('[data-fav="'+CSS.escape(id)+'"]').forEach(x => {
      const on = favs.has(id);
      x.setAttribute("aria-pressed", String(on)); x.innerHTML = heart(on);
      x.setAttribute("aria-label", on ? "Von der Merkliste entfernen" : "Merken");
    });
    updateFavCount();
    if (!document.getElementById("p-merkliste").hidden) renderFavs();
  });

  // --- Locations
  const counts = {};
  upcoming.forEach(e => { if (e.status !== "abgesagt") counts[e.venueId] = (counts[e.venueId]||0) + 1; });
  setTimeout(() => { /* v408: Reiter Locations nach dem ersten Bild füllen */ document.getElementById("venuelist").innerHTML = CITIES.map(c => '<h2 class="cityhead">'+esc(c)+'</h2>'+
    (VBYCITY[c] || []).filter(v => v.kind !== "catering" && v.kind !== "indoorspielpark" && v.kind !== "spielplatz").sort((a,b)=>a.name.localeCompare(b.name,"de")).map(v => venueCard(v, false)).join("")).join(""); }, 400);
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-showvenue]"); if (!b) return;
    state.venue = b.dataset.showvenue; state.city = V[state.venue].city; state.range = "alle"; fillCities(); fillVenues();
    showTab("termine"); render(); window.scrollTo({top:0});
  });

  // --- Über die Daten
  setTimeout(() => { /* v408: Reiter Quellen nach dem ersten Bild füllen */ document.getElementById("about").innerHTML =
    /* v504 Thomas 30.10.: Texte zu Herkunft und Lücken nicht veröffentlichen, nur die Locations-Tabelle */
    /* v510 Thomas 30.10.: Haftungshinweis */
    '<div class="aboutnote"><p class="h2x">Hinweis zu den Daten</p><p>Alle Termine stellen wir automatisch und redaktionell von den eigenen Websites der Veranstalter, Spielstätten und Museen zusammen. Bei jedem Termin ist die Quelle verlinkt.</p><p>Für die Richtigkeit, Vollständigkeit und Aktualität der Angaben übernehmen wir keine Gewähr und keine Haftung. Termine, Uhrzeiten, Preise und Absagen können sich kurzfristig ändern, auch nach unserer letzten Aktualisierung'+(function(){var u=document.getElementById("mb-update");return u&&u.textContent.trim()?" (Stand: "+esc(u.textContent.trim())+" Uhr)":"";})()+'. Bitte prüfen Sie die Angaben vor Ihrem Besuch auf der verlinkten Seite des Veranstalters.</p><p>Momentan ist es uns zu Recht nicht gestattet, Termine von anderen Veranstaltungsseiten aufzunehmen. Es ist derzeit nur gestattet, Termine direkt von den Veranstaltern zu übernehmen, sofern dies nicht ausdrücklich verboten ist. Somit kann es vorkommen, dass nicht alle Veranstaltungen in Ihrem Ort in unserer Übersicht angezeigt werden. Wir werden hierzu Kontakt zu den Betreibern der Veranstaltungsseiten aufnehmen und nachfragen, ob dies zukünftig erlaubt sein wird.</p><p>Bisher sind vor allem Städte ab 20.000 Einwohnern erfasst, dazu einzelne kleinere Orte. Die Suche kennt aber auch kleinere Orte und Stadtteile: Gibt es dort noch keine Termine, zeigen wir Ihnen Veranstaltungen aus der Umgebung. Weitere Orte nehmen wir nach und nach auf.</p></div>'+ /* Thomas 01.11.2026 09:33: Hinweis Orte ab 20.000 Einwohnern */ /* Thomas 31.10.2026 15:24, Wortlaut 15:29: Absatz „Momentan ist es uns zu Recht nicht gestattet …“ */
    /* v518 Thomas 30.10.: Hinweis für Veranstalter (vor Abmahnung bitte Kontakt) */
    '<div class="aboutnote"><p class="h2x">Hinweis für Veranstalter</p><p>Sie möchten nicht, dass Ihre Termine hier erscheinen, oder eine Angabe stimmt nicht? Schreiben Sie uns bitte einfach an <a href="mailto:hello@myEventHub.de">hello@myEventHub.de</a>. Wir entfernen oder korrigieren die betreffenden Termine umgehend.</p><p>Bitte kontaktieren Sie uns zuerst direkt, bevor Sie eine Abmahnung aussprechen oder einen Rechtsanwalt einschalten. Das ist dafür nicht nötig.</p><p>Übrigens: Jeder Eintrag verlinkt direkt auf Ihre eigene Seite und bringt Ihrer Veranstaltung kostenlos zusätzliche Aufmerksamkeit und Besucher. Vielleicht möchten Sie Ihre Termine deshalb doch lieber hier behalten?</p><p>Wir haben diese Seite erstellt, um Menschen die Suche nach Veranstaltungen zu erleichtern. Es ist ein reines Hobbyprojekt. Wir verdienen damit kein Geld. Wir bitten um Ihre Nachsicht, falls wir uns rechtlich nicht ganz sauber verhalten haben sollten.</p></div>'+
    '<div class="locsearch"><input type="search" id="aboc" placeholder="Ort, z.&nbsp;B. Hamburg" aria-label="Stadt suchen" autocomplete="off"><input type="search" id="aboq" placeholder="Location suchen, z.&nbsp;B. Fabrik" aria-label="Location suchen" autocomplete="off"></div>'+
    '<p class="h2x">'+/* ABOUT-LOCZAHL Thomas 29.11.2026: Anzahl vor „Locations“, automatisch aus dem Katalog */C.venues.length.toLocaleString("de-DE")+' Locations</p><div class="tablewrap"><table id="abotab"><thead><tr><th>Location</th><th>Stadt</th><th>Termine</th><th>Programm</th></tr></thead><tbody>'+
    C.venues.slice().sort((a,b)=>a.city.localeCompare(b.city,"de")||a.name.localeCompare(b.name,"de")).map(v => '<tr><td>'+esc(v.name)+'</td><td>'+esc(v.city)+'</td><td class="num">'+(counts[v.id]||0)+'</td><td><a href="'+esc(v.programUrl||v.website||v.sourceUrl)+'" target="_blank" rel="noopener">'+esc((v.programUrl||v.website||v.sourceUrl||"").replace(/^https?:\/\/(www\.)?/,""))+'</a></td></tr>').join("")+
    '</tbody></table></div>'; }, 400);

  updateFavCount();
  render();
  const t = store.get("mb-tab", "termine");
  if (["termine","locations","merkliste","erinnern","quellen"].includes(t)) showTab(t);
  if (location.hash === "#locations") showTab("locations");
  if (location.hash === "#daten") showTab("quellen"); /* DATEN-ANKER-START */
})();
