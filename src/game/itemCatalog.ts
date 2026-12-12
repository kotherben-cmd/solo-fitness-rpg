// ZENTRALE ITEM-NAMEN UND GESCHICHTEN. Nur diese Datei muss vor einem Store-Release
// umbenannt werden (siehe RELEASE.md). Die Schluessel (links) sind die internen
// Namen aus der Datenbank und aendern sich NICHT; nur `name` und `lore` werden angezeigt.
// Bilder und Texte sind komplett eigene Arbeiten; die Namen lehnen sich an den Anime an.
export const ITEM_CATALOG: Record<string, { name: string; lore: string }> = {
  Schattenklinge: { name: 'Dolch des Dämonenkönigs', lore: 'Ein schmaler Dolch, der selbst im hellsten Licht keinen Schatten wirft. Wer ihn führt, hört nachts ein leises Flüstern, das Befehle zu geben scheint. Die Klinge gehorcht nur dem, der seine Angst besiegt hat.' },
  Frostzahn: { name: 'Kasakas Giftzahn', lore: 'Aus dem Fangzahn einer Tor-Bestie geschmiedet, die ein ganzes Dorf entvölkerte. Seine Spitze tropft noch immer grünes Gift. Jäger sagen, schon ein Kratzer lähme selbst einen Riesen.' },
  Donnerfaust: { name: 'Ritterkiller', lore: 'Ein schwerer Streitkolben mit eingeschlossenem Blitz im Kopf. Er wurde gegen gepanzerte Wächter gefertigt, denen keine Klinge etwas anhaben konnte. Jeder Schlag lässt Stahl wie Glas springen.' },
  Glutspeer: { name: 'Drachenzahn-Speer', lore: 'Die Spitze glüht von innen, als trüge sie das letzte Feuer eines erloschenen Drachen. Der Schaft ist mit Runen der Geduld beschrieben. Nur wer ruhig atmet, kann seine Hitze zügeln.' },
  Nachtsichel: { name: 'Sichel des Nachtmonarchen', lore: 'Eine gebogene Klinge wie der Rand eines schwarzen Mondes. Sie schneidet leise und hinterlässt keine Spur. Ihre Träger verschwinden oft, bevor man ihre Namen erfährt.' },
  Aschenpanzer: { name: 'Aschenpanzer des Torwächters', lore: 'Dieser Panzer überstand tausend Tor-Öffnungen und trägt die Brandspuren davon. Die Asche in den Rillen soll Glück bringen. Er ist schwer, doch er vergisst nie, wen er schützt.' },
  'Wolfsfell-Harnisch': { name: 'Pelz des Eisenwolfs', lore: 'Das Fell eines Wolfes, der im Dungeon allein ein Rudel anführte. Darüber liegen Platten aus kaltem Eisen. Wer ihn trägt, wittert Gefahr, bevor sie sichtbar wird.' },
  Runenwams: { name: 'Runenwams des Magiers', lore: 'Ein Wams, in das ein vergessener Magier seine Zauber stickte. Die Runen leuchten, wenn Mana in der Nähe ist. Es schützt weniger vor Hieben als vor bösen Absichten.' },
  Eisenhaut: { name: 'Eisenhaut des Riesen', lore: 'Aus den Plattenresten eines gefallenen Riesen zusammengesetzt. Die Nieten glimmen, wenn der Träger ermüdet. Es heißt, wer sie tagelang trägt, wird selbst unbeugsam.' },
  Mondgewand: { name: 'Mondgewand der Assassine', lore: 'Ein leichtes Gewand, das im Mondlicht fast durchsichtig wird. Die Stickerei zeigt eine Sichel, die den Weg weist. Gedacht für alle, die lautlos gewinnen wollen.' },
  Falkenhelm: { name: 'Falkenhelm des Spähers', lore: 'Die Flügel am Helm sind einem Falken nachempfunden, der nie ein Ziel verfehlte. Sein Visier schärft den Blick für Details. Späher wählen ihn, wenn die Karte lügt.' },
  Schädelreif: { name: 'Schädelreif der Verlorenen', lore: 'Ein bleicher Reif, gefunden in einem Tor, aus dem nie jemand zurückkam. Seine Augen glimmen, wenn Gefahr naht. Er erinnert Träger daran, wie dünn der Grat ist.' },
  Dunkelkrone: { name: 'Krone der Dunkelheit', lore: 'Eine Krone ohne König, geschmiedet aus kaltem Silber. Jeder Zacken trägt einen Stein, der Licht verschluckt. Sie verleiht Autorität, verlangt aber stille Disziplin.' },
  Sturmhaube: { name: 'Sturmhaube des Wanderers', lore: 'Eine tiefe Haube aus gewalktem Stoff und Stahlrippen. Sie hielt Stürmen stand, die ganze Lager wegrissen. Wer sie trägt, geht weiter, wenn andere umkehren.' },
  Wächtermaske: { name: 'Maske des Wächters', lore: 'Eine starre Maske, die nie Gefühle zeigt. Die Schlitze leuchten bei Dunkelheit und lassen Lügen erkennen. Wächter trugen sie, wenn sie schweigend Tore hüteten.' },
  Windläufer: { name: 'Windläufer-Stiefel', lore: 'Leichte Stiefel mit kleinen Schwingen an den Fersen. Ihre Träger laufen, als würde der Boden sie tragen. Gebaut für lange Läufe und kurze Pausen.' },
  Staubtreter: { name: 'Staubtreter', lore: 'Robuste Stiefel aus Wüstenleder, vom Sand des alten Tores gegerbt. Sie knirschen bei jedem Schritt, aber sie halten alles aus. Ideal für den langen, stetigen Weg.' },
  Schattenschritt: { name: 'Schattenschritt-Stiefel', lore: 'Dunkle Stiefel, deren Sohlen jeden Laut verschlucken. Hinter dem Träger bleibt nur ein Hauch Dunkelheit zurück. Wer sie trägt, kommt an, bevor man ihn bemerkt.' },
  Felsstampfer: { name: 'Felsstampfer', lore: 'Schwere Stiefel mit Steinplatten an den Spitzen. Jeder Tritt lässt den Boden beben. Sie sind langsam, doch nichts bringt ihren Träger aus dem Stand.' },
  Nebelsohlen: { name: 'Nebelsohlen', lore: 'Helle Stiefel, die in einem Nebelstrom zu schweben scheinen. Man sieht ihre Spuren nur im Morgengrauen. Sie sind beliebt bei Jägern, die unauffällig bleiben wollen.' },
  'Siegel der Glut': { name: 'Siegel der Glut', lore: 'Ein Ring mit einem Stein, in dem eine winzige Flamme brennt. Sie erlischt nie, solange der Träger kämpft. Wärme in kalten Tunneln, Mut in dunklen Stunden.' },
  'Band der Ausdauer': { name: 'Band der Ausdauer', lore: 'Ein schlichtes Band, in das Läufer ihre Strecken ritzten. Jede Kerbe steht für einen Tag ohne Aufgeben. Es macht den Atem ruhiger und den Schritt gleichmäßiger.' },
  'Ring des Wächters': { name: 'Ring des Wächters', lore: 'Ein Siegelring mit einem wachsamen Auge. Er warnt vor Fallen, die niemand sehen kann. Alte Torwächter gaben ihn an ihre Nachfolger weiter.' },
  'Mondstein-Reif': { name: 'Mondstein-Reif', lore: 'Ein Reif mit einem bleichen Stein, der wie der Mond leuchtet. Er ordnet die Gedanken und beruhigt das Herz. Viele Magier schwören auf seinen klaren Schein.' },
  Runenband: { name: 'Runenband', lore: 'Ein breites Band, mit Runen vollständig überzogen. Die Zeichen sind so alt, dass niemand sie lesen kann. Sie wirken trotzdem, solange man ihnen vertraut.' },
};

// Server names are ASCII (ae/oe/ue); normalise so both spellings find their entry.
export const normKey = (k: string) => k.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue');
const NORM: Record<string, { name: string; lore: string }> = {};
for (const k of Object.keys(ITEM_CATALOG)) NORM[normKey(k)] = ITEM_CATALOG[k];
export const itemInfo = (key: string) => NORM[normKey(key)] ?? { name: key, lore: 'Ein geheimnisvoller Fund aus einem Tor. Seine Herkunft ist unbekannt.' };
