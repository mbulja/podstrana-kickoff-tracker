import React, { useState } from 'react';
import Navigation from '../components/Navigation';
import { FileText, Scale } from 'lucide-react';

const Regulations = () => {
  const [activeCategory, setActiveCategory] = useState('seniori');

  const categories = [
    { id: 'seniori', name: 'Seniori' },
    { id: 'mladi', name: 'Mladi' },
    { id: 'veterani', name: 'Veterani' }
  ];

  const regulations = {
    seniori: `18. malonogometni turnir PODSTRANA 2025.
PROPOZICIJE NATJECANJA-SENIORI

ČLANAK 1. 
Organizator turnira: UHBDDR Podstrana , MNU Podstrana, MNK Bili 9

ČLANAK 2.
 Sukladno odredbama Zakona o javnom okupljanju, turnir je prijavljen PU Split.

ČLANAK 3. 
Turnirom rukovodi organizator.

ČLANAK 4.
 Turnir se održava na igralištu ŠRC Petričevo-Podstrana

ČLANAK 5.
 Turnir sadrži onoliko momčadi koliko ih je na vrijeme uplatilo svoju kotizaciju u visini od 100,00 eura. Prijava i ulazak u ždrijeb vrijedi kada je uplaćena kotizacija.

ČLANAK 6. 
Prijave se primaju do 20. lipnja 2025. u 20:00 sati, a turnir počinje 23. lipnja.

ČLANAK 7.
 Termini utakmica koje odredi organizator su fiksni, osim ako sam organizator iz opravdanih razloga ne odredi drugačije. Organizator ne mijenja satnicu prema zahtjevima momčadi koja nastupa.

ČLANAK 8.
 Prije prve utakmice svaka momčad mora dati popis od najmanje 6 igrača. Konačan popis može brojati maksimalno 14 igrača. Nitko sa popisa se ne može brisati, dok se nakon utakmica osmine finala zapisnik zaključuje. 
Za naknadno upisanog igrača (do kvote 14) ekipa plaća:
- 150 eura po igraču za utakmicu 1/2 finala (maksimalno se može prijaviti 2 nova igrača za polufinale)
 - 200 eura za utakmicu finala (maksimalno se može prijaviti 1 novi igrač za finale)
 Igrač može biti prijavljen i nastupati na turniru isključivo za jednu ekipu. Nije moguće u zapisnik prijaviti igrača koji fizički nije prisutan na utakmici, osim ako se igrač osobno ne javi povjereniku natjecanja.

Na kraju članka 8:
Igrač koji je isključen zbog dobivene 2 opomene na istoj utakmici, može nastupiti na sljedećoj utakmici uz uplatu kotizacije od 50,00€.
Ukoliko kotizacija nije uplaćena, igrač ne može nastupiti na sljedećoj utakmici svoje momčadi.

ČLANAK 9.
 U svrhu utvrđivanja identiteta Organizator zadržava pravo na provjeru osobne iskaznice pojedinog ili svih igrača neke momčadi, kao i voditelja.

ČLANAK 10. 
Igrači koji nisu u sportskoj opremi ne mogu biti na klupi, niti u zapisniku utakmice. Osim igrača, na klupi mogu biti i još dva voditelja. 

ČLANAK 11. 
Pobjednik turnira osvaja 4.000,00 eura, drugoplasirana momčad 1.700,00 eura, a dva poražena polufinalista osvajaju po 400,00 eura. Momčad koja nije nastupila u završnici nema pravo na nagradu u rangu svog plasmana (ostvarenog bez borbe). Na kraju turnira se dodjeljuju medalje, kao i nagrade za najboljeg strijelca, igrača te vratara turnira. 

ČLANAK 12.
 Pravo nastupa imaju svi igrači stariji od 16 godina, dok svaka momčad mora imati barem jednu punoljetnu osobu u momčadi (igrač ili voditelj).

ČLANAK 13.
 Turnir se igra po sistemu 5+1 uz futsal pravila HNS-a. Utakmica traje 2 * 20 minuta bez zaustavljanja do zadnje minute utakmice. Zadnja minuta utakmice se zaustavlja,u skladu sa futsal pravilima. Vrijeme može zaustaviti sudac u iznimnim situacijama (izvođenje kaznenog udarca, izvođenje akumuliranog udarca, dugotrajni prekid itd...).

ČLANAK 14.
 Voditelji ekipe imaju pravo zatražiti jednominutni odmor u svakom poluvremenu tako što će  najaviti 1. sucu utakmice. Momčad će dobiti odmor u prvom sljedećem prekidu igre dok je lopta u njihovom posjedu.

ČLANAK 15.
 Nakon 6.i svakog sljedećeg akumuliranog prekršaja jedne momčadi u jednom poluvremenu izvodi se slobodni udarac bez obrambenog zida sa oznake 10m od vrata ili sa mjesta prekršaja, prema volji izvođača.

ČLANAK 16.
 U slučaju neodlučenog rezultata, odmah se pristupa izvođenju šesteraca te svaka momčad puca po tri šesterca. Ako nemamo pobjednika ni nakon prve tri serije, slijedi raspucavanje (svaka serija raspucavanja je eliminirajuća) . 
Raspucavanje se izvodi na način da raspucava  jedan igrač iz svake momčadi do dobivanja pobjednika. Strijelci koji izvode udarce za dobivanje pobjednika utakmice se ne evidentiraju u listu za najboljeg strijelca turnira.

ČLANAK 17.
 Zbog direktnog crvenog kartona dobivenog nakon nesportskog ponašanja, igrač može dobiti veću zabranu, ovisnu o težini učinjenog prekršaja, za što odluku donosi Disciplinski sudac. U slučaju težeg prekršaja, voditelj natjecanja može izreći zabranu nastupa pojedincu do kraja turnira ili na duži period. Organizator ima pravo momentalno isključiti sa turnira momčad čiji pojedinac počini teže prekršaje. Na odluku organizatora, igrači i momčadi nemaju pravo žalbe.

ČLANAK 18.
 Disciplinski prekršaji igrača i voditelja momčadi u nadležnosti su disciplinskog suca, kao i vođenje disciplinskih postupaka protiv istih.
Igrači i službene osobe koje su na turnirima prijavljenim NSŽSD kažnjeni zbog težih disciplinskih prekršaja mogu biti suspendirani i sa turnira PODSTRANA 2025 do isteka izrečene kazne.

ČLANAK 19. 
U slučaju nanošenja materijalne štete, pojedinca ili momčadi, ista se mora odmah nadoknaditi ili će se poduzeti zakonske mjere protiv počinitelja, shodno Zakonu o javnom okupljanju te osiguranja natjecanja za što je nadležan organizator sukladno pravu pokretanja prekršajno-krivičnog postupka nadležnom sudu Republike Hrvatske.

ČLANAK 20.
 Svi igrači i voditelji momčadi nastupaju na vlastitu odgovornost. Za sve osobne stvari korisnici preuzimaju vlastitu odgovornost, jer organizator ne odgovara za izgubljeno, ostavljeno ili otuđeno.

ČLANAK 21.
 U slučaju iste boje dresova, domaćinom se smatra momčad koja ima garnituru dresova sa brojevima.

ČLANAK 22. 
Momčadi moraju napustiti svlačionicu najkasnije 15 minuta nakon završetka utakmice.

ČLANAK 23.
 Najbolji strijelac turnira je onaj igrač koji postigne najveći broj pogodaka na turniru, računajući od utakmice prvog kola pa nadalje. U slučaju istog broja postignutih pogodaka od strane dva ili više igrača, najboljim strijelcem turnira biti će proglašen onaj igrač koji je pogotke postigao u manje odigranih utakmica na turniru. Ukoliko i tada dva ili više igrača imaju identičan omjer postignutih pogodaka i odigranih utakmica na turniru, najbolji strijelac turnira utvrditi će se prema većem broju postignutih pogodaka počevši od finalne utakmice pa unatrag.

ČLANAK 24.
 Organizator turnira zadržava pravo odluke o zabrani nastupa pojedincu ili momčadi za koje smatraju da mogu narušiti red i program turnira te sve one koji su ranije imali prekršaje na turniru ili druge vrste prekršaja usko vezanih za organizatora.

ČLANAK 25.
 Ukoliko turnir sadrži prijenos uživo ili bilo kakav drugi oblik snimanja događaja na terenu, nijedan se ne uvažava kao segment za donošenja odluke i ne odobrava za pregledavanje tijekom utakmica. U slučaju incidenta, narušavanja reda turnira, ili bilo kakvih težih prekršaja vezanih za turnir, organizator zadržava pravo naknadno donijeti odluku o sankcijama koristeći sve dostupne videozapise.

ČLANAK 26. 
Zapisnički stol zadužen je za vođenje programa, mjerenje vremena i vođenje zapisnika te ne sudjeluje u donošenju sudačkih odluka. Zapisnički stol može upozoriti suce utakmice na nesportsko ponašanje sudionika utakmice, ali konačne odluke donose isključivo suci utakmica.

ČLANAK 27.
 Sve ekipe koje sudjeluju na turniru dužne su se upoznati sa Propozicijama natjecanja te se tokom natjecanja ne mogu pravdati o nepoznavanju istih.

ČLANAK 28.
 Organizator turnira zadržava pravo na izmjene ovih propozicija, o čemu će momčadi biti pravovremeno obaviještene. Sve ono što nije obuhvaćeno ovim propozicijama, tumačit će se prema procjeni organizatora turnira a u skladu sa FUTSAL PNI.

ČLANAK 29.
Ove propozicije objavljene su na službenim stranicama turnira (Instagram ,Facebook). Smatra se da su momčadi koje su se prijavile i platile kotizaciju upoznate sa propozicijama turnira.



Podstrana, 01.06.2025.`,

    mladi: `18. malonogometni turnir PODSTRANA 2025.
PROPOZICIJE NATJECANJA-MLADI

ČLANAK 1. 
Organizator turnira: UHBDDR Podstrana , MNU Podstrana, MNK Bili 9

ČLANAK 2.
 Sukladno odredbama Zakona o javnom okupljanju, turnir je prijavljen PU Split.

ČLANAK 3. 
Turnirom rukovodi organizator.

ČLANAK 4.
 Turnir se održava na igralištu ŠRC Petričevo-Podstrana

ČLANAK 5.
 Na turniru sudjeluje 8 momčadi koje se prve prijave i na vrijeme uplate kotizaciju u visini od 80,00 eura. Prijava i ulazak u ždrijeb vrijedi kada je uplaćena kotizacija.

ČLANAK 6. 
Prijave se primaju do 20. lipnja 2025. u 20:00 sati ili do popunjavanja slobodnih mjesta, a turnir počinje 23. lipnja.

ČLANAK 7.
 Termini utakmica koje odredi organizator su fiksni, osim ako sam organizator iz opravdanih razloga ne odredi drugačije. Organizator ne mijenja satnicu prema zahtjevima momčadi koja nastupa.

ČLANAK 8.
 Prije prve utakmice svaka momčad mora dati popis od najmanje 6 igrača. Konačan popis može brojati maksimalno 14 igrača. Nitko sa popisa se ne može brisati, dok se nakon utakmica osmine finala zapisnik zaključuje. 
Za naknadno upisanog igrača (do kvote 14) ekipa plaća:
- 150 eura po igraču za utakmicu 1/2 finala (maksimalno se može prijaviti 2 nova igrača za polufinale)
 - 200 eura za utakmicu finala (maksimalno se može prijaviti 1 novi igrač za finale)
 Igrač može biti prijavljen i nastupati na turniru isključivo za jednu ekipu. Nije moguće u zapisnik prijaviti igrača koji fizički nije prisutan na utakmici, osim ako se igrač osobno ne javi povjereniku natjecanja.

Na kraju članka 8:
Igrač koji je isključen zbog dobivene 2 opomene na istoj utakmici, može nastupiti na sljedećoj utakmici uz uplatu kotizacije od 50,00€.
Ukoliko kotizacija nije uplaćena, igrač ne može nastupiti na sljedećoj utakmici svoje momčadi.

ČLANAK 9.
 U svrhu utvrđivanja identiteta Organizator zadržava pravo na provjeru osobne iskaznice pojedinog ili svih igrača neke momčadi, kao i voditelja.

ČLANAK 10. 
Igrači koji nisu u sportskoj opremi ne mogu biti na klupi, niti u zapisniku utakmice. Osim igrača, na klupi mogu biti i još dva voditelja. 

ČLANAK 11. 
Pobjednik turnira osvaja 800,00 eura. Na kraju turnira se dodjeljuju medalje, kao i nagrade za najboljeg strijelca, igrača te vratara turnira. 

ČLANAK 12.
 Pravo nastupa imaju svi igrači rođeni 2007. godine i mlađi,ali ne mlađi od 14 godina. Svaka momčad mora imati barem jednu punoljetnu osobu u momčadi (igrač ili voditelj).

ČLANAK 13.
 Turnir se igra po sistemu 5+1 uz futsal pravila HNS-a. Utakmica traje 2 * 20 minuta bez zaustavljanja do zadnje minute utakmice. Zadnja minuta utakmice se zaustavlja,u skladu sa futsal pravilima. Vrijeme može zaustaviti sudac u iznimnim situacijama (izvođenje kaznenog udarca, izvođenje akumuliranog udarca, dugotrajni prekid itd...).

ČLANAK 14.
 Voditelji ekipe imaju pravo zatražiti jednominutni odmor u svakom poluvremenu tako što će  najaviti 1. sucu utakmice. Momčad će dobiti odmor u prvom sljedećem prekidu igre dok je lopta u njihovom posjedu.

ČLANAK 15.
 Nakon 6.i svakog sljedećeg akumuliranog prekršaja jedne momčadi u jednom poluvremenu izvodi se slobodni udarac bez obrambenog zida sa oznake 10m od vrata ili sa mjesta prekršaja, prema volji izvođača.

ČLANAK 16.
 U slučaju neodlučenog rezultata, odmah se pristupa izvođenju šesteraca te svaka momčad puca po tri šesterca. Ako nemamo pobjednika ni nakon prve tri serije, slijedi raspucavanje (svaka serija raspucavanja je eliminirajuća) . 
Raspucavanje se izvodi na način da raspucava  jedan igrač iz svake momčadi do dobivanja pobjednika. Strijelci koji izvode udarce za dobivanje pobjednika utakmice se ne evidentiraju u listu za najboljeg strijelca turnira.

ČLANAK 17.
 Zbog direktnog crvenog kartona dobivenog nakon nesportskog ponašanja, igrač može dobiti veću zabranu, ovisnu o težini učinjenog prekršaja, za što odluku donosi Disciplinski sudac. U slučaju težeg prekršaja, voditelj natjecanja može izreći zabranu nastupa pojedincu do kraja turnira ili na duži period. Organizator ima pravo momentalno isključiti sa turnira momčad čiji pojedinac počini teže prekršaje. Na odluku organizatora, igrači i momčadi nemaju pravo žalbe.

ČLANAK 18.
 Disciplinski prekršaji igrača i voditelja momčadi u nadležnosti su disciplinskog suca, kao i vođenje disciplinskih postupaka protiv istih.
Igrači i službene osobe koje su na turnirima prijavljenim NSŽSD kažnjeni zbog težih disciplinskih prekršaja mogu biti suspendirani i sa turnira PODSTRANA 2025 do isteka izrečene kazne.

ČLANAK 19. 
U slučaju nanošenja materijalne štete, pojedinca ili momčadi, ista se mora odmah nadoknaditi ili će se poduzeti zakonske mjere protiv počinitelja, shodno Zakonu o javnom okupljanju te osiguranja natjecanja za što je nadležan organizator sukladno pravu pokretanja prekršajno-krivičnog postupka nadležnom sudu Republike Hrvatske.

ČLANAK 20.
 Svi igrači i voditelji momčadi nastupaju na vlastitu odgovornost. Za sve osobne stvari korisnici preuzimaju vlastitu odgovornost, jer organizator ne odgovara za izgubljeno, ostavljeno ili otuđeno.

ČLANAK 21.
 U slučaju iste boje dresova, domaćinom se smatra momčad koja ima garnituru dresova sa brojevima.

ČLANAK 22. 
Momčadi moraju napustiti svlačionicu najkasnije 15 minuta nakon završetka utakmice.

ČLANAK 23.
 Najbolji strijelac turnira je onaj igrač koji postigne najveći broj pogodaka na turniru, računajući od utakmice prvog kola pa nadalje. U slučaju istog broja postignutih pogodaka od strane dva ili više igrača, najboljim strijelcem turnira biti će proglašen onaj igrač koji je pogotke postigao u manje odigranih utakmica na turniru. Ukoliko i tada dva ili više igrača imaju identičan omjer postignutih pogodaka i odigranih utakmica na turniru, najbolji strijelac turnira utvrditi će se prema većem broju postignutih pogodaka počevši od finalne utakmice pa unatrag.

ČLANAK 24.
 Organizator turnira zadržava pravo odluke o zabrani nastupa pojedincu ili momčadi za koje smatraju da mogu narušiti red i program turnira te sve one koji su ranije imali prekršaje na turniru ili druge vrste prekršaja usko vezanih za organizatora.

ČLANAK 25.
 Ukoliko turnir sadrži prijenos uživo ili bilo kakav drugi oblik snimanja događaja na terenu, nijedan se ne uvažava kao segment za donošenja odluke i ne odobrava za pregledavanje tijekom utakmica. U slučaju incidenta, narušavanja reda turnira, ili bilo kakvih težih prekršaja vezanih za turnir, organizator zadržava pravo naknadno donijeti odluku o sankcijama koristeći sve dostupne videozapise.

ČLANAK 26. 
Zapisnički stol zadužen je za vođenje programa, mjerenje vremena i vođenje zapisnika te ne sudjeluje u donošenju sudačkih odluka. Zapisnički stol može upozoriti suce utakmice na nesportsko ponašanje sudionika utakmice, ali konačne odluke donose isključivo suci utakmica.

ČLANAK 27.
 Sve ekipe koje sudjeluju na turniru dužne su se upoznati sa Propozicijama natjecanja te se tokom natjecanja ne mogu pravdati o nepoznavanju istih.

ČLANAK 28.
 Organizator turnira zadržava pravo na izmjene ovih propozicija, o čemu će momčadi biti pravovremeno obaviještene. Sve ono što nije obuhvaćeno ovim propozicijama, tumačit će se prema procjeni organizatora turnira a u skladu sa FUTSAL PNI.

ČLANAK 29.
Ove propozicije objavljene su na službenim stranicama turnira (Instagram ,Facebook). Smatra se da su momčadi koje su se prijavile i platile kotizaciju upoznate sa propozicijama turnira.



Podstrana, 01.06.2025.`,

    veterani: `18. malonogometni turnir PODSTRANA 2025.
PROPOZICIJE NATJECANJA-VETERANI

ČLANAK 1. 
Organizator turnira: UHBDDR Podstrana ,MNU Podstrana, MNK Bili 9
ČLANAK 2.
 Sukladno odredbama Zakona o javnom okupljanju, turnir je prijavljen PU Split.
ČLANAK 3. 
Turnirom rukovodi organizator.
ČLANAK 4.
 Turnir se održava na igralištu ŠRC Petričevo-Podstrana
ČLANAK 5.
 Turnir sadrži onoliko momčadi koliko ih je na vrijeme uplatilo svoju kotizaciju u visini od 100,00 eura. Prijava i ulazak u ždrijeb vrijedi kada je uplaćena kotizacija.
ČLANAK 6. 
Prijave se primaju do 20. lipnja 2025. u 20:00 sati, a turnir počinje 23. lipnja 2025.
ČLANAK 7.
 Termini utakmica koje odredi organizator su fiksni, osim ako sam organizator iz opravdanih razloga ne odredi drugačije. Organizator neće mijenjati termine odigravanja na zahtjev momčadi koja nastupa.
ČLANAK 8.
Na veteranskom turniru mogu nastupiti svi igrači rođeni 1990. godine i stariji.
 Prije prve utakmice svaka momčad mora dati popis od najmanje 6 igrača. Konačan popis može brojati maksimalno 14 igrača. Nitko sa popisa se ne može brisati, dok se nakon utakmica osmine finala zapisnik zaključuje. 
Za naknadno upisanog igrača (do kvote 14) ekipa plaća:
- 150 eura po igraču za utakmicu 1/2 finala (maksimalno se može prijaviti 2 nova igrača za polufinale)
 - 200 eura za utakmicu finala (maksimalno se može prijaviti 1 novi igrač za finale)
 Igrač može biti prijavljen i nastupati na turniru isključivo za jednu ekipu. Nije moguće u zapisnik prijaviti igrača koji fizički nije prisutan na utakmici, osim ako se igrač osobno ne javi povjereniku natjecanja.

Na kraju članka 8:
Igrač koji je isključen zbog dobivene 2 opomene na istoj utakmici, može nastupiti na sljedećoj utakmici uz uplatu kotizacije od 50,00€.
Ukoliko kotizacija nije uplaćena, igrač ne može nastupiti na sljedećoj utakmici svoje momčadi.
ČLANAK 9.
 U svrhu utvrđivanja identiteta i starosti, Organizator zadržava pravo na provjeru osobne iskaznice pojedinog ili svih igrača neke momčadi, kao i voditelja.
ČLANAK 10. 
Igrači koji nisu u sportskoj opremi ne mogu biti na klupi, niti u zapisniku utakmice. Osim igrača, na klupi mogu biti i još dva voditelja. 
ČLANAK 11. 
Pobjednik turnira osvaja 1.500,00 eura, drugoplasirana momčad 600,00 eura, a dva poražena polufinalista osvajaju po 200,00 eura. Momčad koja nije nastupila u završnici nema pravo na nagradu u rangu svog plasmana (ostvarenog bez borbe). Na kraju turnira se dodjeljuju medalje, kao i nagrade za najboljeg strijelca, igrača te vratara turnira. 
ČLANAK 12.
 Turnir se igra po sistemu 5+1 uz futsal pravila HNS-a. Utakmica traje 2 * 20 minuta bez zaustavljanja do zadnje minute svakog poluvremena. Zadnja minuta svakog poluvremena se zaustavljau skladu sa futsal pravilima. Vrijeme može zaustaviti sudac u iznimnim situacijama (izvođenje kaznenog udarca, izvođenje akumuliranog udarca, dugotrajni prekid itd...).
ČLANAK 13.
 Voditelji ekipe imaju pravo zatražiti jednominutni odmor u svakom poluvremenu tako što će  najaviti prvom sucu utakmice.Momčad će dobiti odmor u prvom sljedećem prekidu igre dok je lopta u njihovom posjedu.
ČLANAK 14.
 Nakon 6.i svakog sljedećeg akumuliranog prekršaja jedne momčadi u jednom poluvremenu izvodi se slobodni udarac bez obrambenog zida sa oznake 10m od vrata ili sa mjesta prekršaja,prema volji izvođača.
ČLANAK 15.
 U slučaju neodlučenog rezultata, odmah se pristupa izvođenju šesteraca te svaka momčad puca po tri šesterca. Ako nemamo pobjednika ni nakon prve tri serije, slijedi raspucavanje (svaka serija raspucavanja je eliminirajuća) . 
Raspucavanje se izvodi na način da raspucava  jedan igrač iz svake momčadi do dobivanja pobjednika. Strijelci koji izvode udarce za dobivanje pobjednika utakmice se ne evidentiraju u listu za najboljeg strijelca turnira.
ČLANAK 16.
 Zbog direktnog crvenog kartona dobivenog nakon nesportskog ponašanja, igrač može dobiti veću zabranu, ovisnu o težini učinjenog prekršaja, za što odluku donosi disciplinski sudac. U slučaju težeg prekršaja, voditelj natjecanja može izreći zabranu nastupa pojedincu do kraja turnira ili na duži period. Organizator ima pravo momentalno isključiti sa turnira momčad čiji pojedinac počini teže prekršaje. Na odluku organizatora, igrači i momčadi nemaju pravo žalbe.

ČLANAK 17.
 Disciplinski prekršaji igrača i voditelja momčadi u nadležnosti su disciplinskog suca, kao i vođenje disciplinskih postupaka protiv istih. 
Igrači i službene osobe koje su na turnirima prijavljenim NSŽSD kažnjeni zbog težih disciplinskih prekršaja mogu biti suspendirani i sa turnira PODSTRANA 2025 do isteka izrečene kazne.


ČLANAK 18. 
U slučaju nanošenja materijalne štete, pojedinca ili momčadi, ista se mora odmah nadoknaditi ili će se poduzeti zakonske mjere protiv počinitelja, shodno Zakonu o javnom okupljanju te osiguranja natjecanja za što je nadležan organizator sukladno pravu pokretanja prekršajno-krivičnog postupka nadležnom sudu Republike Hrvatske.
ČLANAK 19.
 Svi igrači i voditelji momčadi nastupaju na vlastitu odgovornost. Za sve osobne stvari korisnici preuzimaju vlastitu odgovornost, jer organizator ne odgovara za izgubljeno, ostavljeno ili otuđeno.
ČLANAK 20.
 U slučaju iste boje dresova, domaćinom se smatra momčad koja ima garnituru dresova sa brojevima.
ČLANAK 21. 
Momčadi moraju napustiti svlačionicu najkasnije 15 minuta nakon završetka utakmice.
ČLANAK 22.
 Najbolji strijelac turnira je onaj igrač koji postigne najveći broj pogodaka na turniru, računajući od utakmice prvog kola pa nadalje. U slučaju istog broja postignutih pogodaka od strane dva ili više igrača, najboljim strijelcem turnira biti će proglašen onaj igrač koji je pogotke postigao u manje odigranih utakmica na turniru. Ukoliko i tada dva ili više igrača imaju identičan omjer postignutih pogodaka i odigranih utakmica na turniru, najbolji strijelac turnira utvrditi će se prema većem broju postignutih pogodaka počevši od finalne utakmice pa unatrag.
ČLANAK 23.
 Organizator turnira zadržava pravo odluke o zabrani nastupa pojedincu ili momčadi za koje smatraju da mogu narušiti red i program turnira te sve one koji su ranije imali prekršaje na turniru ili druge vrste prekršaja usko vezanih za organizatora.
ČLANAK 24.
 Ukoliko turnir sadrži prijenos uživo ili bilo kakav drugi oblik snimanja događaja na terenu, nijedan se ne uvažava kao segment za donošenja odluke i ne odobrava za pregledavanje tijekom utakmica. U slučaju incidenta, narušavanja reda turnira, ili bilo kakvih težih prekršaja vezanih za turnir, organizator zadržava pravo naknadno donijeti odluku o sankcijama koristeći sve dostupne videozapise.
ČLANAK 25. 
Zapisnički stol zadužen je za vođenje programa, mjerenje vremena i vođenje zapisnika te ne sudjeluje u donošenju sudačkih odluka. Zapisnički stol može upozoriti suce utakmice na nesportsko ponašanje sudionika utakmice, ali konačne odluke donose isključivo suci utakmica.

ČLANAK 26.
 Sve ekipe koje sudjeluju na turniru dužne su se upoznati sa Propozicijama natjecanja te se tokom natjecanja ne mogu pravdati o nepoznavanju istih.
ČLANAK 27.
 Organizator turnira zadržava pravo na izmjene ovih propozicija, o čemu će momčadi biti pravovremeno obaviještene. Sve ono što nije obuhvaćeno ovim propozicijama, tumačit će se prema procjeni organizatora turnira a u skladu sa FUTSAL PNI.
ČLANAK 28.
Veteranski turnir se igra loptom dimenzije velikog nogometa(petica).
ČLANAK 29.
Ove propozicije objavljene su na službenim stranicama turnira (Instagram ,Facebook). Smatra se da su momčadi koje su se prijavile i platile kotizaciju upoznate sa propozicijama turnira.


Podstrana, 01.06.2025.`
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <Navigation />
      
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <FileText className="w-16 h-16 mx-auto text-blue-600 mb-4" />
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Propozicije natjecanja</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Službena pravila i propozicije za sve kategorije turnira
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex justify-center mb-12">
          <div className="bg-gray-100 p-1 rounded-lg">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`px-6 py-3 rounded-md font-medium transition-all duration-200 ${
                  activeCategory === category.id
                    ? 'bg-white text-blue-600 shadow-md'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Regulations Content */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-blue-600 text-white p-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Scale className="w-6 h-6" />
                Propozicije - {categories.find(cat => cat.id === activeCategory)?.name}
              </h2>
            </div>
            
            <div className="p-8">
              <div className="prose prose-lg max-w-none">
                <pre className="whitespace-pre-wrap text-gray-800 font-sans leading-relaxed">
                  {regulations[activeCategory as keyof typeof regulations]}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Regulations;
