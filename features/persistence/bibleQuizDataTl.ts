import { QuizQuestionRow } from './schema';
import type { Language } from '@/features/i18n/LanguageContext';

export interface QuizQuestionTranslation {
  prompt_text: string;
  choices: [string, string, string, string];
  explanation: string;
}

export const QUIZ_QUESTIONS_TL: Record<string, QuizQuestionTranslation> = {
  // GENESIS
  gen_q01: {
    prompt_text: 'Ano ang unang bagay na nilikha ng Diyos sa pamamagitan ng Kanyang salita noong Paglalang?',
    choices: ['Ang tuyong lupa at mga dagat', 'Liwanag', 'Ang araw, buwan, at mga bituin', 'Ang mga buhay na nilalang'],
    explanation: 'Sinabi ng Diyos, “Magkaroon ng liwanag,” at nagkaroon ng liwanag — pinaghiwalay ang liwanag sa kadiliman sa unang araw.',
  },
  gen_q02: {
    prompt_text: 'Sa anong araw ng Paglalang ginawa ng Diyos ang araw, buwan, at mga bituin?',
    choices: ['Ikalawang araw', 'Ikatlong araw', 'Ikaapat na araw', 'Ikaanim na araw'],
    explanation: 'Sa ikaapat na araw ginawa ng Diyos ang dalawang malaking tanglaw at ang mga bituin upang mamahala sa araw at gabi at magtakda ng mga panahon.',
  },
  gen_q03: {
    prompt_text: 'Sa larawan ng kanino nilikha ng Diyos ang sangkatauhan?',
    choices: ['Ang mga anghel', 'Ang mga bituin sa langit', 'Ang Kanyang sariling larawan', 'Ang mga nilalang sa Eden'],
    explanation: 'Sinasabi ng Genesis na nilikha ng Diyos ang sangkatauhan sa Kanyang sariling larawan, lalaki at babae ay nilikha Niya sila.',
  },
  gen_q04: {
    prompt_text: 'Ano ang ginawa ng Diyos sa ikapitong araw matapos tapusin ang Kanyang gawain ng paglalang?',
    choices: ['Nilikha ang bahaghari', 'Nagtanim ng unang ubasan', 'Nagpahinga at biniyayaan ang araw', 'Nagtayo ng altar na bato'],
    explanation: 'Sa ikapitong araw nagpahinga ang Diyos sa lahat ng Kanyang gawain, at biniyayaan at pinabanal ito.',
  },
  gen_q05: {
    prompt_text: 'Mula sa ano hinubog ng Panginoong Diyos ang unang taong si Adan?',
    choices: ['Putik ng ilog at katas ng sedro', 'Alabok ng lupa', 'Bato mula sa Bundok Eden', 'Puting ulap at liwanag'],
    explanation: 'Hinubog ng Diyos ang tao mula sa alabok ng lupa at hinihipan ang kanyang ilong ng hininga ng buhay.',
  },
  gen_q06: {
    prompt_text: 'Ilan ang pinaghatian ng ilog na dumidilig sa Hardin ng Eden?',
    choices: ['Dalawa', 'Tatlo', 'Apat', 'Pito'],
    explanation: 'May ilog na umaagos mula sa Eden upang diligan ang hardin, at nahahati ito sa apat na sanga: Pison, Gihon, Tigris, at Eufrates.',
  },
  gen_q07: {
    prompt_text: 'Anong puno sa gitna ng Eden ang ipinagbawal na kainin ni Adan?',
    choices: ['Ang sedro ng Lebanon', 'Ang puno ng kaalaman ng mabuti at masama', 'Ang puno ng olibo ng kapayapaan', 'Ang akasya ng lambak'],
    explanation: 'Inilagay ng Diyos sa gitna ng Eden ang puno ng buhay at ang puno ng kaalaman ng mabuti at masama, at ipinagbawal ang bunga ng huli.',
  },
  gen_q08: {
    prompt_text: 'Bakit pinangalanan ni Adan ang kanyang asawa na Eva?',
    choices: ['Siya ang unang nagsalita', 'Magiging ina siya ng lahat ng nabubuhay', 'Siya ang nagbantay sa silangang pintuan', 'Siya ang nag-aalaga ng kawan'],
    explanation: 'Pinangalanan ni Adan ang kanyang asawa na Eva dahil magiging ina siya ng lahat ng nabubuhay.',
  },
  gen_q09: {
    prompt_text: 'Ano ang inilagay ng Diyos sa silangang bahagi ng Eden upang bantayan ang daan patungo sa puno ng buhay?',
    choices: ['Pader na tanso', 'Mga kerubin at nagliliyab na espada', 'Malalim na ilog', 'Hanay ng mga haligi'],
    explanation: 'Matapos paalisin sina Adan at Eva sa Eden, naglagay ang Diyos ng mga kerubin at nagliliyab na espada na paikut-ikot upang bantayan ang puno ng buhay.',
  },
  gen_q10: {
    prompt_text: 'Ano ang mga hanapbuhay nina Cain at Abel?',
    choices: ['Pastol si Cain; karpintero si Abel', 'Nagbubungkal ng lupa si Cain; nag-aalaga ng kawan si Abel', 'Pareho silang mangingisda', 'Panday sa metal si Cain; eskriba si Abel'],
    explanation: 'Nag-aalaga ng kawan si Abel, at nagbubungkal ng lupa si Cain, na naghahandog mula sa kanilang pinagtatrabahuhan.',
  },
  gen_q11: {
    prompt_text: 'Anong anak na lalaki ang ipinanganak kina Adan at Eva upang pumalit kay Abel?',
    choices: ['Enoc', 'Set', 'Enos', 'Noe'],
    explanation: 'Pinangalanan ni Eva ang kanyang anak na Set, na sinasabi, “Binigyan ako ng Diyos ng ibang anak kapalit ni Abel.”',
  },
  gen_q12: {
    prompt_text: 'Sinong inapo ni Adan ang “naglakad na tapat sa Diyos” at kinuha nang hindi nakita ang kamatayan?',
    choices: ['Set', 'Enoc', 'Matusalem', 'Lamec'],
    explanation: 'Naglalakad na tapat sa Diyos si Enoc ng 300 taon matapos ipanganak si Matusalem; pagkatapos ay wala na siya, sapagkat kinuha siya ng Diyos.',
  },
  gen_q13: {
    prompt_text: 'Sino ang nakatala sa Genesis na pinakamatagal nabuhay na 969 taon?',
    choices: ['Jared', 'Noe', 'Matusalem', 'Adan'],
    explanation: 'Si Matusalem, anak ni Enoc at lolo ni Noe, ay nabuhay ng 969 taon — ang pinakamahabang buhay na nakatala sa Kasulatan.',
  },
  gen_q14: {
    prompt_text: 'Ano ang mga pangalan ng tatlong anak na lalaki ni Noe na sumakay sa arka kasama niya?',
    choices: ['Abram, Nahor, at Haran', 'Sem, Ham, at Japet', 'Cain, Abel, at Set', 'Dan, Neftali, at Gad'],
    explanation: 'May tatlong anak na lalaki si Noe: sina Sem, Ham, at Japet, na kasama ng kanilang mga asawa ay nailigtas sa arka.',
  },
  gen_q15: {
    prompt_text: 'Anong uri ng kahoy ang ipinagawa ng Diyos kay Noe sa paggawa ng arka?',
    choices: ['Kahoy ng olibo', 'Kahoy ng sedro', 'Kahoy ng sipres (gopher)', 'Kahoy ng roble'],
    explanation: 'Sinabi ng Diyos kay Noe na gawin ang arka mula sa kahoy ng sipres (gopher), na may mga silid na pinahiran ng alkitran sa loob at labas.',
  },
  gen_q16: {
    prompt_text: 'Ilang araw at gabi umulan sa daigdig noong Baha?',
    choices: ['Pitong araw at gabi', 'Tatlumpung araw at gabi', 'Apatnapung araw at gabi', 'Isandaang araw at gabi'],
    explanation: 'Umulan sa daigdig ng apatnapung araw at apatnapung gabi, habang nagtagal ang tubig ng 150 araw.',
  },
  gen_q17: {
    prompt_text: 'Sa anong bulubundukin tumigil ang arka ni Noe nang humupa ang tubig?',
    choices: ['Mga Bundok ng Ararat', 'Bundok Sinai', 'Bundok Hermon', 'Bundok Nebo'],
    explanation: 'Sa ikalabimpitong araw ng ikapitong buwan tumigil ang arka sa mga bundok ng Ararat.',
  },
  gen_q18: {
    prompt_text: 'Ano ang dinala ng kalapati pabalik kay Noe sa kanyang tuka upang ipakitang humupa na ang tubig ng baha?',
    choices: ['Sanga ng sedro', 'Sariwang pinitas na dahon ng olibo', 'Tangkay ng sebada', 'Kumpol ng igos'],
    explanation: 'Nang bumalik ang kalapati sa gabi, may sariwang pinitas na dahon ng olibo sa tuka nito — tanda ng bagong buhay.',
  },
  gen_q19: {
    prompt_text: 'Anong tanda ang inilagay ng Diyos sa mga ulap bilang kasunduan na hindi na muling babahain ang buong daigdig?',
    choices: ['Maliwanag na bituin sa umaga', 'Bahaghari', 'Haligi ng ulap', 'Singsing na ginto'],
    explanation: 'Inilagay ng Diyos ang Kanyang bahaghari sa mga ulap bilang walang hanggang tanda ng kasunduan sa pagitan Niya at ng lahat ng buhay sa lupa.',
  },
  gen_q20: {
    prompt_text: 'Bakit tinawag na Babel ang lungsod kung saan nagtayo ang mga tao ng tore patungo sa langit?',
    choices: ['Nakatayo ito sa tabi ng malaking talon', 'Doon binago ng Panginoon ang kanilang wika', 'Gawa ito sa asul na ladrilyo', 'Isang higante ang namahala sa mga pintuan nito'],
    explanation: 'Tinawag itong Babel dahil doon binago ng Panginoon ang wika ng buong daigdig at pinangalat sila.',
  },
  gen_q21: {
    prompt_text: 'Mula sa anong rehiyon tinawag ng Diyos si Abram upang umalis at pumunta sa lupaing ipapakita Niya sa kanya?',
    choices: ['Nineve', 'Ur ng mga Caldeo at Haran', 'Damasco', 'Beerseba'],
    explanation: 'Umalis ang pamilya ni Abram mula sa Ur ng mga Caldeo patungong Haran, at mula sa Haran tinawag siya ng Panginoon patungong Canaan.',
  },
  gen_q22: {
    prompt_text: 'Anong lambak na sagana sa tubig ang pinili ni Lot nang maghiwalay sila ni Abram?',
    choices: ['Ang kapatagan ng Jordan', 'Ang bulubundukin ng Hebron', 'Ang baybayin ng Tiro', 'Ang disyerto ng Paran'],
    explanation: 'Tiningnan ni Lot ang buong kapatagan ng Jordan, nakita niyang sagana ito sa tubig tulad ng hardin ng Panginoon, at pinili niyang manirahan doon.',
  },
  gen_q23: {
    prompt_text: 'Sinong hari at pari ng Salem ang naglabas ng tinapay at alak upang basbasan si Abram?',
    choices: ['Abimelec', 'Melquisedec', 'Efron', 'Bera'],
    explanation: 'Si Melquisedec, hari ng Salem at pari ng Kataas-taasang Diyos, ay nagdala ng tinapay at alak at binasbasan si Abram matapos ang kanyang tagumpay.',
  },
  gen_q24: {
    prompt_text: 'Ano ang ipinatingin ng Diyos kay Abram nang ipangako kung gaano karami ang kanyang magiging inapo?',
    choices: ['Ang mga ulap na lumulutang sa silangan', 'Ang mga bituin sa langit', 'Ang mga sedro sa burol', 'Ang mga ibong lumilipad sa lambak'],
    explanation: 'Inilabas ng Diyos si Abram at sinabing bilangin ang mga bituin — “Magiging ganyan ang iyong mga inapo.”',
  },
  gen_q25: {
    prompt_text: 'Anong bagong pangalan ang ibinigay ng Diyos kay Abram, na nangangahulugang “ama ng maraming bansa”?',
    choices: ['Israel', 'Abraham', 'Abimelec', 'Adonias'],
    explanation: 'Binago ng Diyos ang pangalan ni Abram sa Abraham dahil gagawin Niya siyang ama ng maraming bansa.',
  },
  gen_q26: {
    prompt_text: 'Ano ang nangyari sa asawa ni Lot nang lumingon siya sa Sodoma habang sila ay tumatakas?',
    choices: ['Nawalan siya ng paningin', 'Naging haligi siya ng asin', 'Nahuli siya sa bagyo', 'Bumalik siya sa Haran'],
    explanation: 'Hindi pinansin ng asawa ni Lot ang babala ng mga anghel na huwag lumingon, kaya lumingon siya at naging haligi ng asin.',
  },
  gen_q27: {
    prompt_text: 'Ano ang kahulugan ng pangalan ng ipinangakong anak nina Abraham at Sara na si Isaac?',
    choices: ['Mapayapa', 'Siya ay tumatawa', 'Bato ng kanlungan', 'Handog ng bukang-liwayway'],
    explanation: 'Ang Isaac ay nangangahulugang “siya ay tumatawa,” na nagpapaalala sa saya at pagkamangha ng kanyang kapanganakan sa katandaan nina Abraham at Sara.',
  },
  gen_q28: {
    prompt_text: 'Anong handog ang inihanda ng Diyos na nakasabit sa mga palumpong sa Bundok Moria kapalit ni Isaac?',
    choices: ['Isang batang toro', 'Isang puting kalapati', 'Isang lalaking tupa na nakasabit sa mga sungay nito', 'Isang ginintuang kambing'],
    explanation: 'Tumingala si Abraham at nakita ang lalaking tupa na nakasabit ang mga sungay sa mga palumpong, at tinawag niya ang lugar na “Ang Panginoon ang Magbibigay.”',
  },
  gen_q29: {
    prompt_text: 'Sa anong yungib sa bukirin ng Macpela malapit sa Mamre inilibing ni Abraham si Sara?',
    choices: ['Yungib ng Adullam', 'Yungib ng Macpela', 'Yungib ng Engedi', 'Yungib ng Zoar'],
    explanation: 'Binili ni Abraham ang bukirin at yungib ng Macpela mula kay Efron na Hiteo bilang libingan ng pamilya.',
  },
  gen_q30: {
    prompt_text: 'Anong kabutihang-loob ang ginawa ni Rebeca sa balon para sa lingkod ni Abraham?',
    choices: ['Binigyan siya ng mga pilak', 'Umigib ng tubig para sa kanya at sa lahat ng kanyang kamelyo', 'Nagbake ng sariwang tinapay sa uling', 'Inihatid siya sa bahay-tuluyan na bato'],
    explanation: 'Mabilis na binigyan ni Rebeca ng inumin ang lingkod at kusang nag-igib hanggang sa matapos uminom ang lahat ng kanyang mga kamelyo.',
  },
  gen_q31: {
    prompt_text: 'Ano ang mga pangalan ng kambal na anak nina Isaac at Rebeca?',
    choices: ['Cain at Abel', 'Esa at Jacob', 'Efraim at Manases', 'Perez at Zera'],
    explanation: 'Ang panganay na kambal ay pinangalanang Esa, at ang pangalawa na nakahawak sa sakong ng kapatid ay pinangalanang Jacob.',
  },
  gen_q32: {
    prompt_text: 'Kapalit ng ano ipinagbili ni Esa ang kanyang karapatan bilang panganay sa kambal niyang si Jacob?',
    choices: ['Kopa na pilak', 'Tinapay at nilagang lentihas', 'Kawan ng mga kambing', 'Lino na balabal'],
    explanation: 'Pagod na umuwi si Esa mula sa bukirin, ipinagpalit niya ang kanyang karapatan bilang panganay sa tinapay at mapulang nilagang lentihas.',
  },
  gen_q33: {
    prompt_text: 'Paano nagpanggap si Jacob upang matanggap ang basbas ng kanyang bulag na amang si Isaac?',
    choices: ['Nagsuot siya ng helmet na tanso', 'Isinuot niya ang damit ni Esa at balat ng kambing sa kanyang mga kamay at leeg', 'Bulong lamang ang kanyang pagsasalita', 'Nagdala siya ng langis ng olibo sa halip na nilaga'],
    explanation: 'Binihisan ni Rebeca si Jacob ng damit ni Esa at inilagay ang makinis na balat ng kambing sa kanyang mga kamay at leeg upang isipin ni Isaac na siya si Esa.',
  },
  gen_q34: {
    prompt_text: 'Ano ang nakita ni Jacob sa kanyang panaginip sa Bethel na nakatayo sa lupa at umaabot ang tuktok sa langit?',
    choices: ['Isang nagniningning na ilog', 'Isang hagdan na may mga anghel na umaakyat at bumababa', 'Isang nagliliyab na pintuang tanso', 'Isang karwaheng may pakpak'],
    explanation: 'Nanaginip si Jacob ng hagdan na umaabot sa langit na may mga anghel na umaakyat at bumababa, at ang Panginoon na nagpapatibay ng Kanyang kasunduan sa ibabaw nito.',
  },
  gen_q35: {
    prompt_text: 'Ano ang kahulugan ng pangalang “Bethel,” na ibinigay ni Jacob sa banal na lugar na iyon?',
    choices: ['Balon ng Kapayapaan', 'Bahay ng Diyos', 'Burol ng mga Bituin', 'Pintuan ng Bukang-liwayway'],
    explanation: 'Itinayo ni Jacob ang kanyang batong unan bilang haligi, at tinawag niya ang lugar na Bethel — “Bahay ng Diyos.”',
  },
  gen_q36: {
    prompt_text: 'Ilang taon ang kabuuang ipinagsilbi ni Jacob kay Laban upang mapakasalan si Raquel?',
    choices: ['Limang taon', 'Pitong taon', 'Labing-apat na taon', 'Dalawampung taon'],
    explanation: 'Matapos magtrabaho ng pitong taon at si Lea ang ibinigay sa kanya, nagtrabaho pa si Jacob ng pitong taon para kay Raquel — labing-apat na taon lahat.',
  },
  gen_q37: {
    prompt_text: 'Sinong anak na lalaki ang ipinanganak ni Raquel matapos ang matagal na paghihintay, na sinasabi, “Inalis ng Diyos ang aking kahihiyan”?',
    choices: ['Juda', 'Jose', 'Ruben', 'Levi'],
    explanation: 'Ipinanganak ni Raquel si Jose at nanalangin na bigyan pa siya ng Panginoon ng isa pang anak (na si Benjamin kalaunan).',
  },
  gen_q38: {
    prompt_text: 'Anong bagong pangalan ang ibinigay ng Diyos kay Jacob matapos makipagbuno buong gabi malapit sa Jaboc?',
    choices: ['Josue', 'Israel', 'Efraim', 'Caleb'],
    explanation: 'Binago ang kanyang pangalan sa Israel, na nangangahulugang “nakikipagbuno sa Diyos,” dahil nakipagbuno siya at nanalo.',
  },
  gen_q39: {
    prompt_text: 'Paano sinalubong ni Esa si Jacob nang magkita silang muli matapos ang dalawampung taong hiwalay?',
    choices: ['Humigi siya ng pilak na buwis', 'Tumakbo siya upang yakapin siya at umiyak sa tuwa', 'Tahimik siyang bumalik sa Seir', 'Inutusan niya ang kanyang mga lingkod na harangin ang ilog'],
    explanation: 'Tumakbo si Esa upang salubungin si Jacob, ipinatong ang kanyang mga bisig sa leeg nito, hinalikan siya, at kapwa umiyak ang magkapatid sa pagkakasundo.',
  },
  gen_q40: {
    prompt_text: 'Ilang anak na lalaki ang kabuuan ni Jacob (Israel), na naging mga ama ng mga lipi ng Israel?',
    choices: ['Pito', 'Sampu', 'Labindalawa', 'Labing-apat'],
    explanation: 'May labindalawang anak na lalaki si Jacob, mula kay Ruben hanggang kay Benjamin, na naging mga pinuno ng labindalawang lipi ng Israel.',
  },
  gen_q41: {
    prompt_text: 'Anong natatanging regalo ang ibinigay ni Jacob sa paborito niyang anak na si Jose?',
    choices: ['Alpa na pilak', 'Magarang damit na makulay', 'Karwahe na sedro', 'Kawan ng mga puting tupa'],
    explanation: 'Mas mahal ni Israel si Jose kaysa sa kanyang ibang mga anak at ipinagawa niya rito ang isang magarang damit, na nagdulot ng inggit sa kanyang mga kapatid.',
  },
  gen_q42: {
    prompt_text: 'Sa halagang ilang shekel na pilak ipinagbili ng mga kapatid ni Jose siya sa mga mangangalakal?',
    choices: ['Sampung shekel', 'Dalawampung shekel', 'Tatlumpung shekel', 'Limampung shekel'],
    explanation: 'Ipinagbili ng mga kapatid si Jose sa mga mangangalakal na Ismaelita sa halagang dalawampung shekel na pilak, at dinala nila siya sa Egipto.',
  },
  gen_q43: {
    prompt_text: 'Kaninong mga panaginip ang tama na ipinaliwanag ni Jose habang nakakulong nang walang sala sa bilangguan ng hari?',
    choices: ['Ang eskriba at arkitekto ni Faraon', 'Ang pinakapuno ng mga tagapagdala ng kopa at ang pinakapuno ng mga panadero ni Faraon', 'Ang kapitan ng bantay at ang kanyang asawa', 'Dalawang embahador ng Siria'],
    explanation: 'Sinasabi, “Hindi ba sa Diyos ang pagpapaliwanag ng mga panaginip?”, ipinaliwanag ni Jose ang mga panaginip ng pinakapuno ng mga tagapagdala ng kopa at ng pinakapuno ng mga panadero.',
  },
  gen_q44: {
    prompt_text: 'Paano ipinaliwanag ni Jose ang panaginip ni Faraon tungkol sa pitong matatabang baka at pitong payat na baka?',
    choices: ['Pitong liping magkakaisa at maghahati', 'Pitong taon ng kasaganaan na susundan ng pitong taon ng taggutom', 'Pitong haring sasakop sa Egipto', 'Pitong bahang aapaw sa Nilo'],
    explanation: 'Ipinakita ng Diyos sa pamamagitan ni Jose na susundan ng pitong matinding taon ng taggutom ang pitong taon ng kasaganaan, kaya nakapaghanda ang Egipto.',
  },
  gen_q45: {
    prompt_text: 'Anong tanda ng kapangyarihan ang inilagay ni Faraon sa daliri ni Jose matapos siyang hirangin upang mamahala sa Egipto?',
    choices: ['Singsing na esmeralda', 'Ang kanyang singsing na pantatak', 'Hinabing lino na pamigkis', 'Tansong selyo'],
    explanation: 'Kinuhanan ni Faraon ng singsing na pantatak ang kanyang daliri at isinuot ito kay Jose, at binihisan siya ng mamahaling lino at ginintuang kuwintas.',
  },
  gen_q46: {
    prompt_text: 'Ano ang mga pangalan ng dalawang anak na lalaki ni Jose na ipinanganak sa Egipto bago magsimula ang taggutom?',
    choices: ['Gersom at Eliezer', 'Manases at Efraim', 'Nadab at Abihu', 'Perez at Zera'],
    explanation: 'Pinangalanan ni Jose ang kanyang panganay na Manases (“nakalimutan ang hirap”) at ang pangalawa ay Efraim (“doble ang bunga”).',
  },
  gen_q47: {
    prompt_text: 'Anong bagay ang ipinalagay ni Jose sa loob ng sako ng kanyang bunso na kapatid na si Benjamin?',
    choices: ['Koronang ginto', 'Ang kanyang kopa na pilak', 'Limbag ng mga talaan ng butil', 'Nakaselyong tapayan na luwad'],
    explanation: 'Ipinalagay ni Jose ang kanyang kopa na pilak sa bibig ng sako ni Benjamin upang subukan kung ipagtatanggol ng kanyang mga kapatid ang kanilang bunso.',
  },
  gen_q48: {
    prompt_text: 'Sa anong matabang rehiyon ng Egipto nanirahan ang pamilya ni Jacob noong taggutom?',
    choices: ['Tebas', 'Gosen', 'Memphis', 'Elefantina'],
    explanation: 'Dahil mga pastol sila, ipinagkaloob ni Faraon sa pamilya ni Jacob ang pinakamagandang pastulan sa lupain ng Gosen.',
  },
  gen_q49: {
    prompt_text: 'Sinong anak ni Jacob ang tumanggap ng hula na hindi lilisan sa kanya ang setro?',
    choices: ['Ruben', 'Juda', 'Simeon', 'Zebulon'],
    explanation: 'Nagpropesiya si Jacob na ang kaharian at ang setro ay mapupunta sa angkan ni Juda.',
  },
  gen_q50: {
    prompt_text: 'Anong nakaaaliw na katotohanan ang sinabi ni Jose sa kanyang mga kapatid matapos mamatay si Jacob?',
    choices: ['Kailangan nilang umalis agad sa Egipto', 'Ang ninais nilang ikasama sa kanya, ninais ng Diyos para sa kabutihan', 'Hahatiin niya sa kanila ang kaban ng palasyo', 'Dapat nilang itayong muli ang tore sa Canaan'],
    explanation: 'Pinatawad ni Jose ang kanyang mga kapatid, na sinasabi, “Ninais ninyo akong saktan, ngunit ninais ito ng Diyos para sa kabutihan upang iligtas ang maraming buhay.”',
  },
  // EXODUS
  exo_q01: {
    prompt_text: 'Anong dalawang lungsod na imbakan ang pinilit na itayo ng mga aliping Israelita para kay Faraon?',
    choices: ['Ur at Haran', 'Pitom at Ramses', 'Jerico at Bethel', 'Nineve at Tiro'],
    explanation: 'Pinilit ng mga tagapagpaalipin ang mga Israelita na itayo ang Pitom at Ramses bilang mga lungsod na imbakan ni Faraon.',
  },
  exo_q02: {
    prompt_text: 'Sinong dalawang matatapang na komadrona ng mga Hebreo ang tumangging sumunod sa utos ni Faraon at nagligtas sa mga bagong panganak na lalaki?',
    choices: ['Miriam at Debora', 'Sifra at Pua', 'Raquel at Lea', 'Sefora at Ruth'],
    explanation: 'Nangatakot sa Diyos sina Sifra at Pua kaysa kay Faraon, kaya pinatira nila ang mga sanggol na lalaking Hebreo.',
  },
  exo_q03: {
    prompt_text: 'Ilang buwan itinago ng ina ni Moises ang kanyang anak bago ito inilagay sa tabi ng ilog?',
    choices: ['Isang buwan', 'Tatlong buwan', 'Anim na buwan', 'Labindalawang buwan'],
    explanation: 'Itinago niya ang kanyang bagong panganak na anak ng tatlong buwan; nang hindi na niya maitago, naghabi siya ng basket na papiro.',
  },
  exo_q04: {
    prompt_text: 'Saan itinago ng ina ni Moises ang sanggol sa basket na papiro?',
    choices: ['Sa loob ng kuweba na apog', 'Sa gitna ng mga tambo sa tabi ng Ilog Nilo', 'Sa ilalim ng puno ng olibo sa Midian', 'Sa loob ng kamalig na imbakan'],
    explanation: 'Inilagay niya ang sanggol sa basket na papiro na pinahiran at inilagay sa mga tambo sa tabi ng Nilo, kung saan nakita siya ng anak na babae ni Faraon.',
  },
  exo_q05: {
    prompt_text: 'Sino ang nanood mula sa malayo upang malaman kung ano ang mangyayari sa sanggol sa basket?',
    choices: ['Ang kanyang kapatid na si Aaron', 'Ang kanyang ate na si Miriam', 'Isang komadrona ng mga Hebreo', 'Ang kanyang amang si Amram'],
    explanation: 'Tumayo si Miriam malapit upang magbantay at buong tapang na nag-alok na maghanap ng babaeng Hebreo — ang kanilang sariling ina — upang mag-alaga kay Moises.',
  },
  exo_q06: {
    prompt_text: 'Bakit pinangalanan ng anak na babae ni Faraon na Moises ang nailigtas na batang Hebreo?',
    choices: ['Natagpuan niya ito sa bukang-liwayway', 'Kinuha niya ito mula sa tubig', 'Ngumiti ito sa mga tambo', 'Nakabalot ito sa lino ng hari'],
    explanation: 'Pinangalanan niya itong Moises, na sinasabi, “Kinuha ko siya mula sa tubig.”',
  },
  exo_q07: {
    prompt_text: 'Sa anong lupain tumakas si Moises matapos umalis sa Egipto, kung saan nakilala niya sina Jetro at Sefora?',
    choices: ['Canaan', 'Midian', 'Edom', 'Asiria'],
    explanation: 'Tumakas si Moises sa Midian, umupo sa tabi ng balon, ipinagtanggol ang mga anak na babae ng pari, at pinakasalan si Sefora.',
  },
  exo_q08: {
    prompt_text: 'Ano ang ibang pangalan ng biyenan ni Moises, ang pari ng Midian?',
    choices: ['Reuel (Jetro)', 'Balaam', 'Laban', 'Abimelec'],
    explanation: 'Ang pari ng Midian ay tinatawag na Reuel sa Exodus 2 at Jetro sa kabuuan ng natitirang bahagi ng aklat.',
  },
  exo_q09: {
    prompt_text: 'Ano ang ipinangalan ni Moises sa kanyang panganay na anak, na nagpapaalala na siya ay dayuhan sa ibang lupain?',
    choices: ['Gersom', 'Josue', 'Itamar', 'Caleb'],
    explanation: 'Pinangalanan ni Moises ang kanyang anak na Gersom, na nangangahulugang “isang dayuhan doon,” bilang pag-alala sa kanyang pagkakatapon mula sa Egipto.',
  },
  exo_q10: {
    prompt_text: 'Nang dumadaing ang Israel sa pagkaalipin, kaninong kasunduan ang naalala ng Diyos?',
    choices: ['Nina Noe at Enoc', 'Nina Abraham, Isaac, at Jacob', 'Ni Melquisedec', 'Nina Jose at Josue'],
    explanation: 'Narinig ng Diyos ang kanilang daing at naalala ang Kanyang kasunduan kina Abraham, Isaac, at Jacob.',
  },
  exo_q11: {
    prompt_text: 'Anong kakaibang tanawin ang pumukaw sa pansin ni Moises sa Horeb, ang bundok ng Diyos?',
    choices: ['Lumulutang na tabletang bato', 'Nagliliyab na palumpong na hindi natutupok', 'Bumubukal na asul na kumikinang', 'Agilang ginto na nagpapahinga sa bato'],
    explanation: 'Nagpakita ang anghel ng Panginoon sa nagliliyab na apoy sa loob ng palumpong; bagama’t maliwanag na nasusunog, hindi ito natupok.',
  },
  exo_q12: {
    prompt_text: 'Ano ang sinabi ng Diyos na hubarin ni Moises dahil nakatayo siya sa banal na lupa?',
    choices: ['Ang kanyang balabal', 'Ang kanyang mga sandalyas', 'Ang kanyang singsing na tanso', 'Ang kanyang tungkod'],
    explanation: 'Sinabi ng Diyos kay Moises, “Hubarin mo ang iyong sandalyas, sapagkat banal na lupa ang iyong tinutuntungan.”',
  },
  exo_q13: {
    prompt_text: 'Anong pangalan ang ipinahayag ng Diyos kay Moises nang tanungin kung sino ang nagsusugo sa kanya sa Israel?',
    choices: ['Ang Leon ng Juda', 'AKO ANG AKO', 'Ang Bituin ng Bukang-liwayway', 'Ang Hari ng Salem'],
    explanation: 'Sinabi ng Diyos kay Moises, “AKO ANG AKO. Ito ang sasabihin mo sa mga Israelita: Isinugo ako sa inyo ng AKO.”',
  },
  exo_q14: {
    prompt_text: 'Naging anong nilalang ang tungkod ni Moises nang ihagis niya ito sa lupa sa harap ng nagliliyab na palumpong?',
    choices: ['Agilang ginto', 'Ahas', 'Alakdan sa disyerto', 'Umuungol na leon'],
    explanation: 'Sinabi ng Diyos kay Moises na ihagis ang tungkod at naging ahas ito; nang hawakan niya ang buntot, naging tungkod muli ito.',
  },
  exo_q15: {
    prompt_text: 'Sinong kapatid ni Moises ang inatasang magsalita kasama niya sa harap ni Faraon?',
    choices: ['Caleb', 'Aaron', 'Hur', 'Josue'],
    explanation: 'Isinugo ng Diyos si Aaron na Levita, kapatid ni Moises, na mahusay magsalita, upang maging tagapagsalita niya.',
  },
  exo_q16: {
    prompt_text: 'Ilang taon na si Moises nang unang magsalita siya at si Aaron kay Faraon?',
    choices: ['Apatnapung taon', 'Animnapung taon', 'Walumpung taon', 'Isandaang taon'],
    explanation: 'Nakatala sa Exodus na si Moises ay walumpung taong gulang at si Aaron ay walumpu’t tatlo nang magsalita sila kay Faraon.',
  },
  exo_q17: {
    prompt_text: 'Ano ang unang salot na dumating sa Egipto?',
    choices: ['Mga langkaw na balang', 'Naging dugo ang tubig ng Nilo', 'Tatlong araw ng kadiliman', 'Yelo na may kasamang apoy'],
    explanation: 'Nang ihampas ni Aaron ang tungkod sa Nilo, naging dugo ang tubig nito sa buong Egipto.',
  },
  exo_q18: {
    prompt_text: 'Anong nilalang ang dumagsa sa mga bahay, pugon, at masahan ng masa noong ikalawang salot?',
    choices: ['Salagubang', 'Palaka', 'Putakti', 'Uwak'],
    explanation: 'Nagdala ang ikalawang salot ng mga palaka mula sa Nilo na tumakip sa mga tahanan, silid-tulugan, at kusina ng Egipto.',
  },
  exo_q19: {
    prompt_text: 'Ilang araw tinakpan ng ikasiyam na salot ng makapal na kadiliman ang lupain ng Egipto?',
    choices: ['Isang araw', 'Dalawang araw', 'Tatlong araw', 'Pitong araw'],
    explanation: 'Tinakpan ng lubos na kadiliman ang Egipto ng tatlong araw, ngunit may liwanag ang lahat ng Israelita sa kanilang tinitirhan.',
  },
  exo_q20: {
    prompt_text: 'Noong unang Paskua, ano ang sinabing ilagay ng mga Israelita sa kanilang mga pinto?',
    choices: ['Sanga ng olibo', 'Langis mula sa ilawan', 'Dugo ng korderong Paskua', 'Puting telang lino'],
    explanation: 'Pinahiran nila ng dugo ng walang kapintasang kordero ang mga gilid at tuktok ng kanilang mga pintuan bilang tanda ng proteksyon.',
  },
  exo_q21: {
    prompt_text: 'Kasama ng inihaw na kordero at mapapait na gulay, anong uri ng tinapay ang kinain sa Paskua?',
    choices: ['Tinapay na sebada na may pulot', 'Tinapay na walang lebadura', 'Tinapay na senteno na may asin', 'Matamis na keyk ng igos'],
    explanation: 'Kumain ng tinapay na walang lebadura ang Israel dahil umalis sila sa Egipto nang madalian na walang panahong umalsa ang masa.',
  },
  exo_q22: {
    prompt_text: 'Ano ang nangyari nang hampasin ni Aaron ang alabok ng lupa sa ikatlong salot?',
    choices: ['Naging pulang putik ang alabok', 'Naging niknik ang alabok sa buong Egipto', 'Nalaglag ang abo mula sa langit', 'Natuyo ang mga balon'],
    explanation: 'Nang hampasin ni Aaron ang alabok, naging niknik ang buong alabok sa Egipto — isang tanda na tinawag ng mga salamangkero ni Faraon na “daliri ng Diyos.”',
  },
  exo_q23: {
    prompt_text: 'Ano ang kasama ng matinding salot ng yelo na tumama sa mga bukirin at puno ng Egipto?',
    choices: ['Mga balang', 'Kidlat na kumikislap sa loob ng yelo', 'Mainit na hamog sa disyerto', 'Tahimik na eklipse'],
    explanation: 'Nagdala ang ikapitong salot ng pinakamatinding bagyo ng yelo sa kasaysayan ng Egipto, na may kidlat na kumikislap sa gitna ng yelo.',
  },
  exo_q24: {
    prompt_text: 'Kaninong mga buto ang tapat na dinala ni Moises palabas ng Egipto ayon sa isang panata?',
    choices: ['Kay Abraham', 'Kay Isaac', 'Kay Jose', 'Kay Aaron'],
    explanation: 'Sa pag-alala sa panata ni Jose sa Genesis 50 habang siya ay namamatay, dinala ni Moises ang mga buto ni Jose sa paglalakbay patungo sa ipinangakong lupain.',
  },
  exo_q25: {
    prompt_text: 'Paano nakikitang ginabayan ng Panginoon ang Israel sa ilang sa araw at gabi?',
    choices: ['Trumpeta sa araw at tambol sa gabi', 'Haligi ng ulap sa araw at haligi ng apoy sa gabi', 'Puting kalapati sa araw at maliwanag na bituin sa gabi', 'Bahaghari sa araw at pilak na hamog sa gabi'],
    explanation: 'Sa araw, nangunguna ang Panginoon sa haligi ng ulap, at sa gabi sa haligi ng apoy upang bigyan sila ng liwanag.',
  },
  exo_q26: {
    prompt_text: 'Anong nakapanatag na salita ang sinabi ni Moises nang lumapit ang mga karwahe ng Egipto sa likuran ng Israel?',
    choices: ['“Bumalik kayo nang tahimik sa Gosen”', '“Huwag kayong matakot. Tumindig kayo at makikita ninyo ang pagliligtas na idudulot ng Panginoon”', '“Gumawa kayo ng pader na apog”', '“Tumawid lamang pagkatapos sumikat ang araw”'],
    explanation: 'Pinatahimik ni Moises ang natatakot na kampo, na nangangakong ang Panginoon mismo ang lalaban para sa kanila.',
  },
  exo_q27: {
    prompt_text: 'Anong instrumento ang ginamit ng Panginoon buong gabi upang itulak pabalik ang Dagat na Pula para makatawid ang Israel?',
    choices: ['Malakas na hanging silangan', 'Biglang lindol', 'Ulan ng yelo', 'Umaagos na talon'],
    explanation: 'Iniunat ni Moises ang kanyang kamay sa dagat, at buong gabi itinulak ng Panginoon pabalik ang dagat sa pamamagitan ng malakas na hanging silangan.',
  },
  exo_q28: {
    prompt_text: 'Paano tumawid ang mga Israelita sa gitna ng nahating Dagat na Pula?',
    choices: ['Sa mga balsang kahoy', 'Sa tuyong lupa na may pader ng tubig sa kanan at kaliwa', 'Lumalakad sa tubig na hanggang bewang', 'Sa mga tulay na bato'],
    explanation: 'Nakatayo ang tubig na parang matayog na pader sa magkabilang panig habang tumatawid ang Israel sa tuyong lupa.',
  },
  exo_q29: {
    prompt_text: 'Sino ang nanguna sa mga kababaihan na may mga tamburin at sayaw sa awit ng papuri matapos tumawid sa dagat?',
    choices: ['Sefora', 'Miriam', 'Debora', 'Ana'],
    explanation: 'Si Miriam na propetisa, kapatid ni Aaron, ay humawak ng tamburin at nanguna sa bayan sa pag-awit ng papuri sa Panginoon.',
  },
  exo_q30: {
    prompt_text: 'Paano ginawang matamis at ligtas inumin ng Panginoon ang mapait na tubig ng Mara?',
    choices: ['Nagbuhos si Moises ng asin sa bukal', 'Inihagis ni Moises ang kahoy na ipinakita ng Diyos sa tubig', 'Umawit si Miriam sa ibabaw ng balon', 'Naghukay ang matatanda ng mas malalim na balon'],
    explanation: 'Nang dumalangin si Moises, ipinakita ng Diyos sa kanya ang isang piraso ng kahoy; nang ihagis ito sa mapait na tubig, naging ligtas itong inumin.',
  },
  exo_q31: {
    prompt_text: 'Ilang bukal at puno ng palmera ang naghihintay sa Israel sa oasis ng Elim sa disyerto?',
    choices: ['Pitong bukal at apatnapung palmera', 'Labindalawang bukal at pitumpung puno ng palmera', 'Tatlong bukal at labindalawang palmera', 'Sampung bukal at limampung palmera'],
    explanation: 'Sa Elim ay may labindalawang bukal ng tubig at pitumpung puno ng palmera, at nagkampo roon ang Israel sa tabi ng tubig.',
  },
  exo_q32: {
    prompt_text: 'Bukod sa manna sa umaga, anong karne ang ipinadala ng Diyos sa kampo sa gabi?',
    choices: ['Maiilag na kambing', 'Pugo', 'Mga kalapati', 'Sariwang isda sa ilog'],
    explanation: 'Nang gabing iyon dumating ang mga pugo at tumakip sa kampo, at sa umaga may hamog sa paligid na nagsiwalat ng manna.',
  },
  exo_q33: {
    prompt_text: 'Sa anong araw ng linggo nangolekta ang mga Israelita ng doble kaysa karaniwang manna?',
    choices: ['Unang araw', 'Ikatlong araw', 'Ikaanim na araw', 'Ikapitong araw'],
    explanation: 'Sa ikaanim na araw nangolekta sila ng dobleng bahagi upang makapagpahinga sila sa araw ng Sabbath nang hindi nangongolekta.',
  },
  exo_q34: {
    prompt_text: 'Ano ang lasa ng tinapay mula sa langit na tinatawag na manna?',
    choices: ['Inihaw na sebada at langis ng olibo', 'Mga ostiyang may pulot', 'Matamis na granada', 'Maalat na igos'],
    explanation: 'Ang manna ay maputi tulad ng buto ng kulantro at may lasang ostiyang may pulot.',
  },
  exo_q35: {
    prompt_text: 'Ano ang sinabi ni Moises na itabi ni Aaron sa isang tapayan bilang alaala para sa mga susunod na salinlahi?',
    choices: ['Tubig mula sa Elim', 'Isang omer ng manna', 'Buhangin mula sa Dagat na Pula', 'Sanga ng palmera'],
    explanation: 'Naglagay si Aaron ng isang omer ng manna sa tapayan sa harap ng Panginoon upang makita ng mga inapo ang tinapay na nagtaguyod sa kanila.',
  },
  exo_q36: {
    prompt_text: 'Ano ang nangyari nang hampasin ni Moises ng kanyang tungkod ang bato sa Horeb ayon sa utos ng Diyos?',
    choices: ['Nagliyab ang apoy', 'Bumuhos ang tubig para inumin ng bayan', 'Umaagos ang bukal ng langis ng olibo', 'Tahimik na nayanig ang bundok'],
    explanation: 'Hinampas ni Moises ang bato sa harap ng matatanda, at bumuhos ang sariwang tubig sa ilang.',
  },
  exo_q37: {
    prompt_text: 'Sinong dalawang lalaki ang umalalay sa pagod na mga braso ni Moises noong labanan sa mga Amalecita sa Refidim?',
    choices: ['Josue at Caleb', 'Aaron at Hur', 'Nadab at Abihu', 'Bezalel at Oholiab'],
    explanation: 'Itinaas nina Aaron at Hur ang mga kamay ni Moises — ang isa sa isang panig, ang isa sa kabila — hanggang lumubog ang araw upang manalo ang Israel.',
  },
  exo_q38: {
    prompt_text: 'Anong matalinong payo ang ibinigay ng biyenan ni Moises na si Jetro nang mapagod siya sa paghuhukom sa bawat away?',
    choices: ['Magsagawa ng paghuhukom isang beses lamang sa isang buwan', 'Maghirang ng may kakayahan at mapagkakatiwalaang mga pinuno sa libu-libo, daan-daan, limampu-limampu, at sampu-sampu', 'Ipaubaya lahat ng kaso kay Aaron', 'Ihinto ang paglalakbay ng isang taon'],
    explanation: 'Pinayuhan ni Jetro si Moises na ipaubaya ang mga karaniwang away sa mga matapat na hukom, at ang pinakamahirap na kaso lamang ang kanyang hawakan.',
  },
  exo_q39: {
    prompt_text: 'Paano makataong inilarawan ng Diyos ang pagdala Niya sa Israel mula sa Egipto patungo sa Kanya sa Bundok Sinai?',
    choices: ['Sa mga karwahe ng apoy', 'Sa mga pakpak ng agila', 'Sa tahimik na agos ng ilog', 'Sa mga sanga ng sedro'],
    explanation: 'Sinabi ng Diyos sa Israel, “Nakita ninyo... kung paano ko kayo dinala sa mga pakpak ng agila at inilapit sa aking sarili.”',
  },
  exo_q40: {
    prompt_text: 'Anong natatanging tungkulin ang ipinangako ng Diyos sa Israel kung susundin nila ang Kanyang kasunduan?',
    choices: ['Isang imperyo ng mga toreng bato', 'Isang kaharian ng mga pari at banal na bansa', 'Mga tagapamahala ng Egipto magpakailanman', 'Isang lumulutang na lungsod'],
    explanation: 'Ipinahayag ng Diyos na magiging pinakamamahal Niyang pag-aari ang Israel — “isang kaharian ng mga pari at isang banal na bansa.”',
  },
  exo_q41: {
    prompt_text: 'Sa anong bundok ipinahayag ng Diyos ang Sampung Utos kay Moises at sa Israel?',
    choices: ['Bundok Carmel', 'Bundok Sinai', 'Bundok Sion', 'Bundok Nebo'],
    explanation: 'Sa Bundok Sinai, sa gitna ng kulog, ulap, at tunog ng trumpeta, sinabi ng Diyos ang Sampung Utos.',
  },
  exo_q42: {
    prompt_text: 'Alin sa Sampung Utos ang una na may kasamang pangako ng mahabang buhay sa lupain?',
    choices: ['Alalahanin ang araw ng Sabbath', 'Igalang mo ang iyong ama at ina', 'Huwag kang magnakaw', 'Huwag kang magbibintang ng kasinungalingan'],
    explanation: '“Igalang mo ang iyong ama at ina, upang ikaw ay mabuhay nang matagal sa lupaing ibinibigay sa iyo ng Panginoon mong Diyos.”',
  },
  exo_q43: {
    prompt_text: 'Ilang araw at gabi nanatili si Moises sa Bundok Sinai sa loob ng ulap upang tanggapin ang mga tagubilin ng Diyos?',
    choices: ['Pitong araw at gabi', 'Dalawampung araw at gabi', 'Apatnapung araw at gabi', 'Pitumpung araw at gabi'],
    explanation: 'Pumasok si Moises sa ulap sa ibabaw ng Bundok Sinai at nanatili sa bundok ng apatnapung araw at apatnapung gabi.',
  },
  exo_q44: {
    prompt_text: 'Anong banal na kaban na binalot ng ginto ang ginawa upang lagyan ng mga tapyas ng kasunduan?',
    choices: ['Ang Altar na Tanso', 'Ang Kaban ng Tipan', 'Ang Palanggana ng Kapayapaan', 'Ang Mesa ng Handog'],
    explanation: 'Gawa sa kahoy ng akasya at binalot ng dalisay na ginto, ang Kaban ng Tipan ay inilagay sa Pinakabanal na Dako.',
  },
  exo_q45: {
    prompt_text: 'Ilan ang kabuuang sanga ng gintong ilawan (menora), kasama ang gitnang tangkay nito?',
    choices: ['Tatlo', 'Lima', 'Pito', 'Labindalawa'],
    explanation: 'Ang ilawan ay hinampas mula sa dalisay na ginto na may gitnang tangkay at tatlong sanga sa bawat panig — pitong ilaw lahat.',
  },
  exo_q46: {
    prompt_text: 'Ilang mamahaling bato ang nakalagay sa pektoral ng punong pari, na kumakatawan sa mga lipi ng Israel?',
    choices: ['Pitong bato', 'Sampung bato', 'Labindalawang bato', 'Labing-apat na bato'],
    explanation: 'Apat na hanay ng tigatlong mamahaling bato — labindalawa lahat — ang may nakaukit na mga pangalan ng labindalawang lipi ng Israel.',
  },
  exo_q47: {
    prompt_text: 'Sinong dalubhasang manggagawa ang pinuspos ng Espiritu ng Diyos upang gumawa ng Tolda at ng mga gintong yari nito?',
    choices: ['Bezalel', 'Eleazar', 'Itamar', 'Gersom'],
    explanation: 'Espesyal na tinawag ng Diyos si Bezalel na anak ni Uri (tinulungan ni Oholiab) at pinuspos siya ng husay at karunungan sa lahat ng gawain.',
  },
  exo_q48: {
    prompt_text: 'Anong diyus-diyosan ang ginawa ni Aaron mula sa mga gintong hikaw ng bayan habang nananatili si Moises sa Bundok Sinai?',
    choices: ['Pilak na agila', 'Gintong guya', 'Tansong leon', 'Haliging marmol'],
    explanation: 'Nang mainip ang bayan sa paghihintay kay Moises, humingi sila kay Aaron ng diyos na nakikita, at ginawa niya ang isang gintong guya.',
  },
  exo_q49: {
    prompt_text: 'Anong kahanga-hangang pagbabago ang lumitaw sa mukha ni Moises nang bumaba siya mula sa Bundok Sinai dala ang mga bagong tapyas na bato?',
    choices: ['Itim muli ang kanyang balbas', 'Nagningning ang kanyang mukha dahil nakipag-usap siya sa Panginoon', 'May gintong sagisag na lumitaw sa kanyang noo', 'Nakakakita siya sa lubos na kadiliman'],
    explanation: 'Hindi namalayan ni Moises na nagningning ang kanyang mukha matapos makipag-usap sa Diyos, kaya kalaunan ay nagsuot siya ng belo kapag nagsasalita sa kampo.',
  },
  exo_q50: {
    prompt_text: 'Ano ang pumuno sa natapos na Tolda nang lubos kaya hindi man lamang makapasok si Moises?',
    choices: ['Gintong liwanag at awitan', 'Ang ulap at ang kaluwalhatian ng Panginoon', 'Mabangong ulan', 'Mga pakpak ng puting kalapati'],
    explanation: 'Pagkatapos itayo ang Tolda, tinakpan ng ulap ang Tolda ng Pagpupulong at pinuno ito ng kaluwalhatian ng Panginoon.',
  },
};

export function localizeQuizQuestion(
  language: Language,
  question: QuizQuestionRow
): QuizQuestionRow {
  if (language !== 'tl') return question;
  const tl = QUIZ_QUESTIONS_TL[question.id];
  if (!tl) return question;
  return {
    ...question,
    prompt_text: tl.prompt_text,
    choices: tl.choices,
    explanation: tl.explanation,
  };
}
