# Vātūlanātha-sūtras with Anantaśakti's Vṛtti — Visarga Edition

## Prompt for the Visarga code chat

This document is the editors' draft (v0.1) of the second Visarga text: the *Vātūlanātha-sūtras* with Anantaśaktipāda's *Vṛtti*. Please import it into the embodiedphilosophy/visarga repo the same way the Pratyabhijñāhṛdaya was imported, and teach the importer to read the apparatus blocks it contains. Read BRIEF.md, HANDOFF.md, KNOWN_ISSUES.md, src/db/schema.ts and src/import/sanskrit.ts first.

- **Add the text.** Use slug vatulanatha-sutras, author Vātūlanātha, commentator Anantaśaktipāda, release v0.1 (editors' draft). Put it in whichever collection the corpus sheet assigns, and ask Jake if none is assigned. Use the segment keys from the apparatus blocks: vns.opening, vns.mangala.1–6, vns.intro, vns.1–vns.13, and vns.colophon for the closing prose, closing verse and colophons. In each sūtra, map the parts like this: **Lead-in** goes to the introduction Sanskrit block, the bold sūtra line to verse, and the **Vṛtti** paragraphs to commentary. Each unit has three paragraphs in this order: Devanāgarī, then italic IAST, then English.

- **Sanskrit source.** The italic IAST in this document is the corrected text. Import from it, and mark the Devanāgarī unproofed, because it was generated from the IAST. The source is Muktabodha e-text M00099 (from KSTS 39, ed. Madhusūdan Kaul, 1923). It carries the same CC BY-NC 4.0 restriction as M00350, so record it in content/source/README.md in the same way. Jake can supply the original e-text PDF if you want to keep it in content/source/.

- **Corrections.** Import the visarga: corrections/1 block (16 entries) into source_corrections. Its fields already match: segment, kind, from, to, note.

- **Apparatus.** Parse the 8 visarga: apparatus/1 blocks. The **Apparatus format** table near the end gives the field mapping. Locate each lemma in its segment's Sanskrit block and use its offset as the anchor. Fail the import if a lemma isn't found. Here are the schema changes I expect, but propose your own if they fit better:

- **Show it** as board 27 describes. Show the apparatus line under the Sanskrit with its sigla. Put a quiet marker on the lemma of every open item. Show on_record renderings in the margin as “Also weighed: ‘…’ · credit”. Keep declined renderings in the Desk only. open items should also appear in the Desk as waiting for the general editor's decision.

- **Notes and glossary.** Import each sūtra's **Notes** bullets as editorial notes, credited “Visarga draft · v0.1”. Don't put Jake's name on anything public; the site has no bylines from him. Leave the glossary table out for now; it can seed the lexicon later.

- **Tests.** Mirror sanskrit.test.ts. The import should give 13 sūtras, 6 maṅgala verses, 8 apparatus entries with every lemma found, and 16 corrections.

- **Git.** Do the branch, commits and pull request yourself; Jake doesn't work with git branches. Don't push to main. When the PR is ready, tell Jake in plain steps exactly what to click to review and merge it, and what he'll see on the preview site.

## Editorial note

This is the complete Visarga draft of the *Vātūlanātha-sūtras*: 13 sūtras plus Anantaśaktipāda's *Vṛtti*, from the opening verses to the colophon. It is a first translation, made with a language model, and is due for specialist revision before publication.

**Text.** The *Vātūlanātha-sūtras* are thirteen aphorisms on *sāhasa*, “the Sudden”: liberation that comes all at once and without cause. The tradition says the Yoginīs (*pīṭheśvarī*) revealed them to Vātūlanātha at the Great Gathering (*mahāmelāpa*). The commentary places the text in the Krama or Mahānaya, and it uses Krama technical terms throughout: the devouring phases *udyoga, avabhāsa, carvaṇa, alaṃgrāsa, viśrānti*; the *melāpa*; the *khecarī* and *khasvara* states. Kaul (1923) found no reference to the text in Kashmir Śaiva works of the 9th–12th centuries and dated it after the 12th century. That date should be treated as provisional.

**Witnesses.**

| Siglum | Description | Used here |

|---|---|---|

| KSTS 39 | *The Vātūlanātha-sūtras with the Vṛtti of Anantaśaktipāda*, ed. Madhusūdan Kaul Śāstrī, Kashmir Series of Texts and Studies 39 (Bombay, 1923), with Kaul's English translation and notes | Base text. The uploaded scan (55 pp.) is this printed edition, not a manuscript. It carries pencil annotations by a reader. |

| e-text | Muktabodha Indological Research Institute M00099, transcribed from KSTS 39 (rev. 0, 2006; CC BY-NC 4.0) | Working transcription. Its typos are corrected against the scan and listed in the corrections register at the end. |

| A, B, C | The three Śāradā manuscripts Kaul collated: A, about 150 years old (Mukund Ram Śāstrī); B, about 50 years old (Rājānaka Maheśvara); C, about 75 years old (Swāmī Ṛṣi Kaul, Srinagar) | Known only through Kaul's foreword. KSTS prints no apparatus, so I have not checked their readings. |

**Format.** Each unit gives the Devanagari, the IAST and the English. The sūtras are in bold so that Vātūlanātha's text stays visibly separate from Anantaśaktipāda's commentary. Each sūtra comes with the commentator's lead-in (*avataraṇikā*), then the sūtra, then the *Vṛtti* in paragraph units, then textual and interpretive notes. Words the commentary quotes from the sūtra are in ‘single quotes’, as in KSTS. Square brackets in the English mark words added for sense.

**Conventions.** The Devanagari is generated from the corrected IAST. The KSTS page breaks (pp. 1–19) are not reproduced. Recurring terms are translated the same way throughout; see the glossary at the end.

**Apparatus.** Wherever a reading or construal is uncertain, the sūtra's notes are followed by an **Apparatus** block, a visarga: apparatus/1 YAML block. It lists every Sanskrit reading with its sigla, and every English rendering on record (this draft's, Kaul's 1923 translation, and withdrawn first-draft readings), each with a status the site can display. The format, sigla and corrections register are under Glossary and textual notes.

## Maṅgala and introduction

The commentator opens with six verses of praise. A prose introduction then frames the sūtras as the Yoginīs' oral teaching.

ॐ नमः संविद्वपुषे परमशिवाय ।

*oṃ namaḥ saṃvidvapuṣe paramaśivāya |*

Oṃ. Homage to Paramaśiva, whose body is awareness.

अथ श्रीवातूलनाथसूत्राणि । श्रीमदनन्तशक्तिपादविरचितवृत्तिसमेतानि ।

*atha śrīvātūlanāthasūtrāṇi | śrīmadanantaśaktipādaviracitavṛttisametāni |*

Now the Sūtras of the glorious Vātūlanātha, with the commentary (vṛtti) composed by the venerable Anantaśaktipāda.

संघट्टघट्टनबलोदितनिर्विकारशून्यातिशून्यपदमव्ययबोधसारम् । सर्वत्र खेचरदृशा प्रविराजते यत् तन्नौमि साहसवरं गुरुवक्त्रगम्यम् ॥ १ ॥

*saṃghaṭṭaghaṭṭanabaloditanirvikāra- / śūnyātiśūnyapadam avyayabodhasāram | sarvatra khecaradṛśā pravirājate yat / tan naumi sāhasavaraṃ guruvaktragamyam || 1 ||*

I praise that supreme Sudden (sāhasa), reached only through the guru's mouth. It shines everywhere through the sky-roaming vision. It is the changeless state of the void beyond the void, risen through the force of the friction of union (saṃghaṭṭa), the essence of imperishable awakening. (1)

सर्वोल्लङ्घनवृत्त्येह निर्निकेतोऽक्रमक्रमः । कोऽप्यनुत्तरचिद्व्योमस्वभावो जयतादजः ॥ २ ॥

*sarvollaṅghanavṛttyeha nirniketo 'kramakramaḥ | ko 'py anuttaracidvyomasvabhāvo jayatād ajaḥ || 2 ||*

Victory to that Unborn One. By the mode of leaping over everything, it has no dwelling here; its sequence is no-sequence; its nature is the indescribable sky of unsurpassed consciousness. (2)

श्रीमद्वातूलनाथस्य हृदयाम्भोधिसंभवम् । पूज्यपूजकपूजाभिः प्रोज्झितं यन्नमामि तत् ॥ ३ ॥

*śrīmadvātūlanāthasya hṛdayāmbhodhisaṃbhavam | pūjyapūjakapūjābhiḥ projjhitaṃ yan namāmi tat || 3 ||*

I bow to that which rose from the ocean of the heart of the glorious Vātūlanātha, and which has cast off the worshipped, the worshipper and the worship. (3)

येनेह सर्ववृत्तीनां मध्यसंस्थोऽपि सर्वदा । महाव्योमसमाविष्टस्तिष्ठाम्यस्मिन्निराविलः ॥ ४ ॥

*yeneha sarvavṛttīnāṃ madhyasaṃstho 'pi sarvadā | mahāvyomasamāviṣṭas tiṣṭhāmy asmin nirāvilaḥ || 4 ||*

By it, though I stand always in the midst of all the functions [of awareness], I remain here unsullied, absorbed in the Great Sky. (4)

तमपूर्वमनावेशमस्पर्शमनिकेतनम् । संविद्विकल्पसंकल्पघट्टनं नौम्यनुत्तरम् ॥ ५ ॥

*tam apūrvam anāveśam asparśam aniketanam | saṃvidvikalpasaṃkalpaghaṭṭanaṃ naumy anuttaram || 5 ||*

I praise that Unsurpassed (anuttara): unprecedented, beyond absorption, beyond touch, without dwelling, the friction (ghaṭṭana) in which awareness, concept and intention are struck together. (5)

योगिनीवक्त्रसंभूतसूत्राणां वृत्तिरुत्तमा । केनापि क्रियते सम्यक् परतत्त्वोपबृंहिता ॥ ६ ॥

*yoginīvaktrasaṃbhūtasūtrāṇāṃ vṛttir uttamā | kenāpi kriyate samyak paratattvopabṛṃhitā || 6 ||*

Someone [unnamed] now composes, as it should be done, an excellent commentary on the sūtras born from the mouth of the Yoginīs, enriched by the supreme reality. (6)

**Introduction to the sūtras**

इह किल षड्दर्शनचतुराम्नायादिमेलापपर्यन्तसमस्तदर्शनोत्तीर्णमकथ्यमपि श्रीमद्वातूलनाथस्य पीठेश्वर्य उच्छुष्मपादौघमुक्त्वा तदनु परमरहस्योपबृंहितत्रयोदशकथासाक्षात्कारदृशा क्रमाक्रमास्तिनास्तितथ्यातथ्यभेदाभेदसविकल्पनिर्विकल्पभवनिर्वाणकलङ्कोज्झितं किमप्यनवकाशं परं तत्त्वं सूत्रमुखेनादिशन्ति — यत्रेदमादिसूत्रम्

*iha kila ṣaḍdarśanacaturāmnāyādimelāpaparyantasamastadarśanottīrṇam akathyam api śrīmadvātūlanāthasya pīṭheśvarya ucchuṣmapādaugham uktvā tadanu paramarahasyopabṛṃhitatrayodaśakathāsākṣātkāradṛśā kramākramāstināstitathyātathyabhedābhedasavikalpanirvikalpabhavanirvāṇakalaṅkojjhitaṃ kim apy anavakāśaṃ paraṃ tattvaṃ sūtramukhenādiśanti — yatredam ādisūtram*

Here, as is told, the Mistresses of the Seats (pīṭheśvarī) of the glorious Vātūlanātha first spoke the stream [of teaching] of Ucchuṣmapāda. Then, through the vision that directly realizes the thirteen Discourses (kathā), enriched by the supreme secret, they teach in the form of sūtras a certain supreme reality that leaves no room (anavakāśa). It transcends every system of thought, from the six philosophies and the four transmissions (āmnāya) up to the Gathering (melāpa). Though inexpressible, it is free of the stains of sequence and non-sequence, being and non-being, true and untrue, difference and non-difference, conceptual and nonconceptual, saṃsāra and nirvāṇa. The first sūtra on this is:

**Notes**

- Verse 1: *sāhasa* (“the sudden, the unprompted”) is the text's key term. Kaul's foreword glosses it as an “unexpected happening” and links it to *anupāya* and the Śāmbhava way. This edition translates it as “the Sudden”.

- Verses 4–5 work as a pair: *yena* (“by which”) in v. 4 points to *tam … anuttaram* in v. 5.

- Verse 6, *kenāpi* (“by someone”): the commentator stays anonymous, as he does again in the closing verse. Only the colophon names him.

- Introduction, *ucchuṣmapādaugham*: the printed edition reads it this way (KSTS p. 2), and a reader has circled it in the uploaded scan. Taking it as “the stream (*ogha*) of Ucchuṣmapāda”, i.e. a lineage of teaching, is provisional. *pīṭheśvarya* is the sandhi form of *pīṭheśvaryaḥ*, the subject of *ādiśanti*. You could also read the genitive *śrīmadvātūlanāthasya* with *uktvā* (“having spoken to Vātūlanātha”). The closing prose, where the transmission goes “to a certain avadhūta”, supports that reading.

- The *trayodaśakathā* (“thirteen Discourses”) are the thirteen sūtras. The commentary names several of them as *kathā*: *tulyakāla-*, *pustaka-*, *saṃghaṭṭa-*, *devīcatuṣṭaya-*, *akathana-kathā*. The *melāpa* (“Gathering”) is the Kaula/Krama assembly of yoginīs and siddhas (cf. sūtra 5).

**Apparatus** · vns.intro-a1 · construal, open

```yaml
visarga: apparatus/1
id: vns.intro-a1
segment: vns.intro
part: verse
lemma: "śrīmadvātūlanāthasya pīṭheśvarya ucchuṣmapādaugham uktvā"
kind: construal
status: open
readings:
  - text: "śrīmadvātūlanāthasya pīṭheśvarya ucchuṣmapādaugham uktvā"
    sigla: [K, M]
    note: "Printed text, checked against KSTS p. 2. Only one reading is attested; the open question is how to construe it."
renderings:
  - status: in_text
    en: "the Mistresses of the Seats of the glorious Vātūlanātha first spoke the stream [of teaching] of Ucchuṣmapāda"
    construal: "Genitive goes with pīṭheśvaryaḥ. Ucchuṣmapāda is a teacher's name, and ogha is his lineage-stream."
    credit: "Visarga draft"
  - status: on_record
    en: "the presiding deities of the monasteries instruct glorious Vātūlanātha ... after having fully explained the inexpressible tradition of Uts'ushmapāda"
    construal: "Genitive is the person taught. Ucchuṣmapāda is the name of a tradition."
    credit: "Kaul 1923, tr. p. 2"
  - status: on_record
    en: "having first spoken the flood [of teaching] that comes from the feet of Ucchuṣma[bhairava]"
    construal: "ucchuṣma-pāda read as 'the feet of Ucchuṣma', a Bhairava form. This is conjectural."
    credit: "Visarga draft (conj.)"
note: "The closing prose gives the transmission 'to a certain avadhūta', which tells somewhat in favour of Kaul's construal."
```

## Sūtras 1–4

The first four sūtras set out the Sudden and its result: all functions fused in one moment, the body's breath-currents opened like a book, and the duality of grasped and grasper devoured.

### Sūtra 1 — The Great Sudden

**Sūtra 1**

**महासाहसवृत्त्या स्वरूपलाभः ॥ १ ॥**

*mahāsāhasavṛttyā svarūpalābhaḥ || 1 ||*

**Through the mode of the Great Sudden: the attainment of one's own nature.**

**Vṛtti**

अतितीव्रातितीव्रतरविशृङ्खलशक्तिपाताघ्रातस्य स्वस्वरूपसमाविष्टस्य कस्यचित् क्वचित् कदाचिदकस्मादेव ‘महासाहसवृत्त्या’ घस्मरमहाघनतरपरनादोल्लासस्फारेण सविकल्पनिर्विकल्पात्मकसमस्तसंविन्निवहघट्टनान्निरावरणमहाशून्यतासमावेशनिष्ठया ‘स्वरूपलाभः’ समस्तकल्पनोत्तीर्णत्वादकृतकनिरवकाशनिरुत्तरनिस्तरङ्गनिरवधिनिर्निकेतास्पर्शसंवित्प्राप्तिर्भवति — इति रहस्यार्थः ।

*atitīvrātitīvrataraviśṛṅkhalaśaktipātāghrātasya svasvarūpasamāviṣṭasya kasyacit kvacit kadācid akasmād eva ‘mahāsāhasavṛttyā’ ghasmaramahāghanataraparanādollāsasphāreṇa savikalpanirvikalpātmakasamastasaṃvinnivahaghaṭṭanān nirāvaraṇamahāśūnyatāsamāveśaniṣṭhayā ‘svarūpalābhaḥ’ samastakalpanottīrṇatvād akṛtakaniravakāśaniruttaranistaraṅganiravadhinirniketāsparśasaṃvitprāptir bhavati — iti rahasyārthaḥ |*

Take someone touched by an unfettered descent of power (*śaktipāta*) more intense than the most intense, and absorbed in their own nature. For such a person, somewhere, at some time, quite without cause, it happens. ‘Through the mode of the Great Sudden’ means through the expanding surge of the all-devouring, great, ever-denser supreme Resonance (*nāda*). It means through steady absorption in the unveiled Great Voidness, which comes from the friction of the whole mass of awarenesses, conceptual and nonconceptual alike. ‘The attainment of one's own nature’ means reaching an awareness that transcends all imagining. That awareness is uncreated, leaves no room, and is unsurpassed, waveless, limitless, without dwelling and beyond touch. This is the secret meaning.

महासाहसवृत्त्यानुप्रवेशश्च वक्ष्यमाणकथितक्रमेणाधिगन्तव्यः ॥ १ ॥

*mahāsāhasavṛttyānupraveśaś ca vakṣyamāṇakathitakrameṇādhigantavyaḥ || 1 ||*

How one enters the mode of the Great Sudden is to be learned from the sequence of Discourses set out below.

**Notes**

- *ghasmara* (“all-devouring”) and *ghaṭṭana* (“friction, striking together”) recur throughout. Both belong to the Krama vocabulary of Kālī as the devourer of all distinctions.

- *akasmāt* (“without cause”) makes the *sāhasa* point: the attainment is not the product of a method. Sūtras 2–13 describe what this state is like, not steps toward it.

### Sūtra 2 — Simultaneity (tulyakāla-kathā)

**Lead-in**

झटिति सर्वोल्लङ्घनक्रमेणानिकेतस्वरूपप्राप्तिसाक्षात्कारमहासाहसचर्चासंप्रदायं निरूप्य, इदानीं तत्रैव सर्ववृत्तिमहासामरस्यमेककाले प्रचक्षते

*jhaṭiti sarvollaṅghanakrameṇāniketasvarūpaprāptisākṣātkāramahāsāhasacarcāsaṃpradāyaṃ nirūpya, idānīṃ tatraiva sarvavṛttimahāsāmarasyam ekakāle pracakṣate*

They have set out the tradition of reflection (*carcā*) on the Great Sudden. That is the direct realization of reaching one's own nature, which has no dwelling, suddenly and by leaping over everything. Now, within that same state, they proclaim the great fusion (*sāmarasya*) of all the functions in a single moment:

**Sūtra 2**

**तल्लाभाच्छुरिता युगपद्वृत्तिप्रवृत्तिः ॥ २ ॥**

*tallābhācchuritā yugapadvṛttipravṛttiḥ || 2 ||*

**Suffused by that attainment: the simultaneous operation of the functions.**

**Vṛtti**

वृत्तीनां दृगादिमरीचिरूपाणां तथा रागद्वेषाद्युन्मेषवतीनां ‘युगपत्’ तुल्यकालं क्रमपरिपाट्युल्लङ्घनेन अक्रमप्रवृत्त्या ‘तल्लाभाच्छुरिता’ तत् तेन प्रागुक्तमहासाहसदशासमावेशक्रमप्राप्येण स्वरूपलाभेन कालाकालकल्पनोत्तीर्णालंग्रासवपुषा महानिरीहेणाच्छुरिता स्पृष्टा स्वस्वरूपतां नीता ‘प्रवृत्तिः’ प्रकर्षेण वर्तमाना वृत्तिः सततमच्युततया तत्समावेशेनावस्थानमित्यर्थः ।

*vṛttīnāṃ dṛgādimarīcirūpāṇāṃ tathā rāgadveṣādyunmeṣavatīnāṃ ‘yugapat’ tulyakālaṃ kramaparipāṭyullaṅghanena akramapravṛttyā ‘tallābhācchuritā’ tat tena prāguktamahāsāhasadaśāsamāveśakramaprāpyeṇa svarūpalābhena kālākālakalpanottīrṇālaṃgrāsavapuṣā mahānirīheṇācchuritā spṛṣṭā svasvarūpatāṃ nītā ‘pravṛttiḥ’ prakarṣeṇa vartamānā vṛttiḥ satatam acyutatayā tatsamāveśenāvasthānam ity arthaḥ |*

Take the functions that are rays, sight and the rest, and those in which attachment, aversion and the like unfold. ‘Simultaneously’ means at one and the same moment, operating out of sequence and leaping over the order of succession. ‘Suffused by that attainment’ means touched by it and brought to their own nature. The attainment is that of one's own nature, reached by absorption into the state of the Great Sudden described above. It is the Great Desireless, whose body is the Sufficient Devouring (*alaṃgrāsa*) and which transcends imagining both time and timelessness. ‘Operation’ means a function at its fullest: abiding, constantly and without lapse, through absorption in that. That is the meaning.

इत्यनया उक्तिभङ्ग्या सर्ववृत्तीनां समनन्तरमेव सर्वोत्तीर्णमहाशून्यताधाम्नि धामरूपे तन्मयतया परस्परविभेदविगलनेन उदयपदव्यामेव सततमवस्थितिः स्थितेत्यर्थः ॥ २ ॥

*ity anayā uktibhaṅgyā sarvavṛttīnāṃ samanantaram eva sarvottīrṇamahāśūnyatādhāmni dhāmarūpe tanmayatayā parasparavibhedavigalanena udayapadavyām eva satatam avasthitiḥ sthitety arthaḥ || 2 ||*

The sense of this turn of phrase is as follows. All the functions, immediately, become one with that abode and their mutual distinctions melt away. They then abide constantly on the very path of their arising, in the Great Voidness beyond everything. That abode is itself pure radiance (*dhāma*).

**Notes**

- The sūtra's reading is the editor's. KSTS prints *tallābhā[cchuritā yu]gapad…* with the bracketed syllables supplied (p. 3), and a reader's pencil note in the scan accepts the correction. The commentary's gloss *‘tallābhācchuritā’* confirms it.

- *alaṃgrāsa* (“sufficient/complete devouring”) is a technical Krama term for the phase in which experience is fully reabsorbed. It returns in the four- and five-phase lists of sūtras 9–10.

**Apparatus** · vns.2-a1 · variant, settled

```yaml
visarga: apparatus/1
id: vns.2-a1
segment: vns.2
part: verse
lemma: "tallābhācchuritā yugapad"
kind: variant
status: settled
readings:
  - text: "tallābhācchuritā yugapadvṛttipravṛttiḥ"
    sigla: ["K[ ]"]
    adopted: true
    note: "Kaul's supplement. KSTS p. 3 prints tallābhā[cchuritā yu]dyugapad-, with the bracketed syllables meant to replace the -d."
  - text: "tallābhād yugapadvṛttipravṛttiḥ"
    sigla: [K]
    note: "The printed text without the bracketed syllables. Presumably this is what Kaul's manuscripts read; KSTS gives no apparatus."
renderings:
  - status: in_text
    en: "Suffused by that attainment: the simultaneous operation of the functions."
    credit: "Visarga draft"
  - status: on_record
    en: "From attaining that: the simultaneous operation of the functions."
    credit: "Visarga draft (unsupplemented text)"
  - status: on_record
    en: "The flow of operations (becomes) all of a sudden saturated, as it were, with the acquisition of that."
    credit: "Kaul 1923, tr. p. 4"
note: "The commentary quotes and glosses 'tallābhācchuritā', so it read the supplemented text."
```

### Sūtra 3 — The Book (pustaka-kathā)

**Lead-in**

इत्यनया उक्तिभङ्ग्या तुल्यकालकथनोपदेशमुक्त्वा, इदानीं पुस्तककथां निरूपयन्ति

*ity anayā uktibhaṅgyā tulyakālakathanopadeśam uktvā, idānīṃ pustakakathāṃ nirūpayanti*

That turn of phrase gave the teaching of the Discourse on Simultaneity. Now they explain the Discourse of the Book:

**Sūtra 3**

**उभयपट्टोद्धट्टनान्महाशून्यताप्रवेशः ॥ ३ ॥**

*ubhayapaṭṭoddhaṭṭanān mahāśūnyatāpraveśaḥ || 3 ||*

**From forcing open both boards: entry into the Great Voidness.**

**Vṛtti**

श्रीमन्निष्क्रियानन्दनाथानुग्रहसमये श्रीगन्धमादनसिद्धपादैरकृतकपुस्तकप्रदर्शनेन या परपदे प्राप्तिरुपदिष्टा सैव वितत्य निरूप्यते ।

*śrīmanniṣkriyānandanāthānugrahasamaye śrīgandhamādanasiddhapādair akṛtakapustakapradarśanena yā parapade prāptir upadiṣṭā saiva vitatya nirūpyate |*

When the glorious Niṣkriyānandanātha received grace, the venerable Siddha Gandhamādana taught him how to reach the supreme state by showing him the “uncreated book” (*akṛtakapustaka*). That teaching is set out here in full.

सप्तरन्ध्रक्रमोदितसप्तशिखोल्लासात्मकः प्राणप्रवाहोदयः स एवोर्ध्वपट्टकः पूर्णवृत्त्युदयः, रन्ध्रद्वयसुषिरनालिकाप्रवाहप्रसृतोऽपानरूपोऽधःपट्टकः पञ्चेन्द्रियशक्तिवेष्टितः पञ्चफणधर्मानिबन्धकोऽधःस्थितः ।

*saptarandhrakramoditasaptaśikhollāsātmakaḥ prāṇapravāhodayaḥ sa evordhvapaṭṭakaḥ pūrṇavṛttyudayaḥ, randhradvayasuṣiranālikāpravāhaprasṛto 'pānarūpo 'dhaḥpaṭṭakaḥ pañcendriyaśaktiveṣṭitaḥ pañcaphaṇadharmā** **nibandhako 'dhaḥsthitaḥ |*

The upper board is the rising current of breath. It consists of seven flames surging up one after another through the seven apertures, and it is the arising of the full function. The lower board is apāna, spreading as a current through the hollow channel of the two apertures. It lies below, wrapped in the powers of the five senses; having the nature of the five-hooded one, it binds.

तस्य वलयद्वयं जाग्रत्स्वप्नात्मकमुन्मुद्र्य ग्रन्थिनिबन्धनमपहृत्य ‘उभयपट्टोद्धट्टनात्’ प्राणापानद्वयविदारणात् मध्यवर्ती यः प्राणरूपो महाशून्यतास्वभावः कुलाकुलविकल्पदशोज्झितोऽव्यपदेश्यमहानिरावरणनिरत्ययवेद्यवेदकनिर्मुक्तो वर्णावर्णनिवर्णोत्तीर्णः स्पर्शास्पर्शप्रथापरिवर्जित उपचारात् परमाकाशाद्यभिधानैरभिधीयते ।

*tasya valayadvayaṃ jāgratsvapnātmakam unmudrya granthinibandhanam apahṛtya ‘ubhayapaṭṭoddhaṭṭanāt’ prāṇāpānadvayavidāraṇāt madhyavartī yaḥ prāṇarūpo mahāśūnyatāsvabhāvaḥ kulākulavikalpadaśojjhito 'vyapadeśyamahānirāvaraṇaniratyayavedyavedakanirmukto varṇāvarṇanivarṇottīrṇaḥ sparśāsparśaprathāparivarjita upacārāt paramākāśādyabhidhānair abhidhīyate |*

One unseals its two rings, waking and dream, and removes the binding of the knot. ‘From forcing open both boards’ means from splitting apart the pair prāṇa and apāna. What lies between them is breath in form and Great Voidness in nature. It has left behind the conceptual states of *kula* and *akula*. It is indescribable, greatly unveiled, imperishable, and free of knowable and knower. It is beyond letter, non-letter and no-letter, and free of the appearance of touch and no-touch. Figuratively, it goes by names such as “the supreme sky”.

तत्र ‘प्रवेशः’ तत्समावेशतया सामरस्यावस्थितिः, स एव प्राप्तमहोपदेशनामा आविर्भवतीत्यर्थः ॥ ३ ॥

*tatra ‘praveśaḥ’ tatsamāveśatayā sāmarasyāvasthitiḥ, sa eva prāptamahopadeśanāmā āvirbhavatīty arthaḥ || 3 ||*

‘Entry’ into it means abiding in fusion (*sāmarasya*) through absorption in it. That itself appears as what is called “the great teaching received”. That is the meaning.

**Notes**

- *paṭṭa* means a board or panel. A palm-leaf or birch-bark book (*pustaka*) is held between two wooden boards, so the “book” is the body: prāṇa and apāna are its covers, and the central channel is the text opened between them.

- Niṣkriyānandanātha and Gandhamādana are figures in the Krama lineage accounts (cf. the *Mahānayaprakāśa* and *Tantrāloka* 29 on the Krama gurus). This passage is a lineage narrative as much as a gloss.

- *unmudrya* (“unsealing”) is the KSTS reading (p. 4). The Muktabodha e-text has *unmudya*, a typo.

- *pañcaphaṇadharmānibandhakaḥ*: the edition now divides it -dharmā nibandhakaḥ (“having the nature of the five-hooded one, it binds”), as Kaul also construes it. You could also divide it *-dharma-anibandhaka-* (“not binding”), which reverses the sense. All the options are in the apparatus below.

**Apparatus** · vns.3-a1 · division, open

```yaml
visarga: apparatus/1
id: vns.3-a1
segment: vns.3
part: commentary
lemma: "pañcaphaṇadharmā nibandhako"
kind: division
status: open
readings:
  - text: "pañcaphaṇadharmā nibandhakaḥ"
    sigla: [em.]
    adopted: true
    note: "-dharmā is a bahuvrīhi, 'having the nature of the five-hooded one', followed by nibandhakaḥ, 'binding'. Kaul's translation agrees."
  - text: "pañcaphaṇadharma-anibandhakaḥ"
    sigla: [em.]
    note: "'not binding the nature of the five-hooded one'. This reverses the sense."
  - text: "pañcaphaṇadharmānibandhakaḥ"
    sigla: [K, M]
    note: "As printed (KSTS p. 4), undivided."
renderings:
  - status: in_text
    en: "having the nature of the five-hooded one, it binds"
    credit: "Visarga draft"
  - status: on_record
    en: "it does not bind the nature of the five-hooded one"
    credit: "Visarga draft"
  - status: on_record
    en: "the life-breath is coiled by the power of the five senses and shares the functions of a five-hooded serpent"
    credit: "Kaul 1923, tr. p. 5"
  - status: declined
    en: "binds the nature of the five-hooded one"
    credit: "Visarga first draft"
    note: "This would need -dharma-nibandhaka- without the long ā."
```

### Sūtra 4 — Devouring the pair (yugma-carcā)

**Lead-in**

इत्थं महानयोक्तदृशा सर्वशास्त्रप्रपञ्चोत्तीर्णत्वादवाच्यं किमपि महोपदेशसाक्षात्कारमुभयपट्टकाकारसदसद्रूपद्वयनिवारणेन निस्तरङ्गपरव्योमसमावेशं सर्वावेशविवर्जितमासूत्रितमहाशून्यतासमावेशमावेद्य, इदानीं युग्मोपसंहारात् कैवल्यफलं तन्मयतया उपवर्ण्यते

*itthaṃ mahānayoktadṛśā sarvaśāstraprapañcottīrṇatvād avācyaṃ kim api mahopadeśasākṣātkāram ubhayapaṭṭakākārasadasadrūpadvayanivāraṇena nistaraṅgaparavyomasamāveśaṃ sarvāveśavivarjitam āsūtritamahāśūnyatāsamāveśam āvedya, idānīṃ yugmopasaṃhārāt kaivalyaphalaṃ tanmayatayā upavarṇyate*

That set out, following the vision of the Mahānaya, the inexpressible direct realization of the great teaching. It is inexpressible because it transcends the whole expanse of the śāstras. It is absorption in the waveless supreme sky, reached by warding off the duality of being and non-being, which the two boards represent. It is free of every partial absorption: it is the absorption in the Great Voidness that the sūtra pointed to. Now the fruit, isolation (*kaivalya*), which comes from withdrawing the pair, is described as identity with that:

**Sūtra 4**

**युग्मग्रासान्निरवकाशसंविन्निष्ठा ॥ ४ ॥**

*yugmagrāsān niravakāśasaṃvinniṣṭhā || 4 ||*

**From devouring the pair: settledness in the awareness that leaves no room.**

**Vṛtti**

पृथिव्यादिमहाभूतपञ्चकस्य एकैकस्मिन्ग्राह्यग्राहकतया युग्मवृत्त्युदयसंव्यवस्थितिः । तत्र गन्धप्राधान्यात् धरातत्त्वस्य पायुघ्राणरूपेण द्विप्रकारता । अप्तत्त्वस्य च रसप्रधानतयोपस्थरसनारूपेण द्वैविध्यम् । तेजस्तत्त्वस्य रूपप्राधान्यात् पादनेत्रभेदेन द्वयरूपता । वायुतत्त्वस्य स्पर्शप्राधान्यात् त्वक्पाणिस्वभावतो द्विधा गतिः । आकाशतत्त्वस्य शब्दप्राधान्यात् वाक्श्रोत्रभेदेन द्विप्रकारतयैव बहुधात्वम् ।

*pṛthivyādimahābhūtapañcakasya ekaikasmin grāhyagrāhakatayā yugmavṛttyudayasaṃvyavasthitiḥ | tatra gandhaprādhānyāt dharātattvasya pāyughrāṇarūpeṇa dviprakāratā | aptattvasya ca rasapradhānatayopastharasanārūpeṇa dvaividhyam | tejastattvasya rūpaprādhānyāt pādanetrabhedena dvayarūpatā | vāyutattvasya sparśaprādhānyāt tvakpāṇisvabhāvato dvidhā gatiḥ | ākāśatattvasya śabdaprādhānyāt vākśrotrabhedena dviprakāratayaiva bahudhātvam |*

In each of the five great elements, earth and the rest, a pair functions as grasped and grasper. Smell predominates in earth, so earth is twofold as anus and nose. Taste predominates in water, so water is twofold as genital organ and tongue. Form predominates in fire, so fire is dual as feet and eye. Touch predominates in wind, so wind goes two ways as skin and hands. Sound predominates in ether, so ether is twofold as speech and ear, and through that becomes manifold.

अथवा पृथिव्यप्स्वरूपौ भोग्यस्वरूपाववस्थितौ । तेजोवाय्वाख्यौ भोक्तृस्वभावौ संस्थितौ । आकाशं चैतद्युग्मान्तरस्थं सत् सुषिरतया सर्वप्रणाडिकान्तरोदितं च बहुधा विभक्तम् । पृथिव्यादिवाय्वन्तं भूतचतुष्टयं भोग्यरूपमाकाशं च भोक्तृस्वभावमिति वा । भोग्येऽपि भोक्ता सदैव तिष्ठति; भोक्तर्यपि भोगो नित्यं विभाति । एवमुक्तयुक्त्या प्रत्येकं पृथिव्यादिमहाभूतपञ्चकं युग्मेन द्वयविभूत्या अनारतं प्रोल्लसतीत्यभिप्रायः । अथवा प्रत्येकं व्यक्ताव्यक्ततया बहिरन्तरतया शान्तोद्रिक्ततया वा विभाति ।

*athavā pṛthivyapsvarūpau bhogyasvarūpāv avasthitau | tejovāyvākhyau bhoktṛsvabhāvau saṃsthitau | ākāśaṃ caitadyugmāntarasthaṃ sat suṣiratayā sarvapraṇāḍikāntaroditaṃ ca bahudhā vibhaktam | pṛthivyādivāyvantaṃ bhūtacatuṣṭayaṃ bhogyarūpam ākāśaṃ ca bhoktṛsvabhāvam iti vā | bhogye 'pi bhoktā sadaiva tiṣṭhati; bhoktary api bhogo nityaṃ vibhāti | evam uktayuktyā pratyekaṃ pṛthivyādimahābhūtapañcakaṃ yugmena dvayavibhūtyā anārataṃ prollasatīty abhiprāyaḥ | athavā pratyekaṃ vyaktāvyaktatayā bahirantaratayā śāntodriktatayā vā vibhāti |*

Or: earth and water stand as what is enjoyed, and fire and wind as the enjoyers. Ether lies between these pairs and, being hollow, arises inside every channel and is divided many ways. Or: the four elements from earth to wind are what is enjoyed, and ether is the enjoyer. Even in the enjoyed, the enjoyer always abides; even in the enjoyer, enjoyment always shines. By this reasoning, each of the five great elements surges forth unceasingly as a pair, in a twofold display. Or: each shines as manifest and unmanifest, outer and inner, or quiescent and intensified.

एतत्पञ्चकस्थानसंस्थितयुग्मस्य ‘ग्रासात्’ संहरणात् ‘निरवकाशसंविन्निष्ठा’ निरवकाशा येयं संवित् तस्या निष्ठा सम्यगविपर्यस्ततया संस्थितिः । निरवकाशसंवित्त्वेन नापि सविकल्पसंविदुन्मेषैरवकाशो लभ्यते, नापि निर्विकल्पसंवित्स्वभावेन प्रवेशोऽधिगम्यते । इत्थमप्रमेयत्वान्निरुत्तरपरमाद्वयस्वभावत्वाच् च निरवकाशसंविदिहोच्यते ।

*etatpañcakasthānasaṃsthitayugmasya ‘grāsāt’ saṃharaṇāt ‘niravakāśasaṃvinniṣṭhā’ niravakāśā yeyaṃ saṃvit tasyā niṣṭhā samyag aviparyastatayā saṃsthitiḥ | niravakāśasaṃvittvena nāpi savikalpasaṃvidunmeṣair avakāśo labhyate, nāpi nirvikalpasaṃvitsvabhāvena praveśo 'dhigamyate | ittham aprameyatvān niruttaraparamādvayasvabhāvatvāc ca niravakāśasaṃvid ihocyate |*

‘From devouring’, that is, withdrawing, the pair located in these five places, comes ‘settledness in the awareness that leaves no room’. Its settledness is abiding in it correctly, without inversion. Because this awareness leaves no room, the unfoldings of conceptual awareness find no room in it. Nor can one enter it by being nonconceptual awareness. It is immeasurable, and its nature is unsurpassed supreme nonduality. That is why it is called here “the awareness that leaves no room”.

तस्या निष्ठा वरगुरुप्रदर्शितदृशा सततमच्युता गतिः केषांचिद् भवतीत्यर्थः । एवं द्वयात्मककुलकौलकवलनेन निरुपाधिनीरूपनिःस्वरूपतादात्म्यं भवतीत्यर्थः ॥ ४ ॥

*tasyā niṣṭhā varagurupradarśitadṛśā satatam acyutā gatiḥ keṣāṃcid bhavatīty arthaḥ | evaṃ dvayātmakakulakaulakavalanena nirupādhinīrūpaniḥsvarūpatādātmyaṃ bhavatīty arthaḥ || 4 ||*

For some, through the vision an excellent guru shows them, settledness in it becomes a constant, unfailing state. So, by swallowing the dual *kula* and *kaula*, one becomes identical with what has no limiting adjunct, no form and no own-form.

**Notes**

- *ākāśatattvasya* and *vākśrotra-* follow KSTS p. 5 (ākāśatattvasya; vākchrotra-, normalized as vākśrotra-). The e-text has typos: *ākāśatattvatya*, *vākcchrotra*.

- The elements are paired with the organs of action and of perception in the usual Sāṃkhya order, but grouped by element instead of by class of organ.

- *mahānaya* (“the Great Way”) is a standard name for the Krama. Here the commentator places the text in that tradition himself.

**Apparatus** · vns.4-a1 · emendation, open

```yaml
visarga: apparatus/1
id: vns.4-a1
segment: vns.4
part: introduction
lemma: "nistaraṅgaparavyomasamāveśaṃ sarvāveśavivarjitam"
kind: emendation
status: open
readings:
  - text: "nistaraṅgaparavyomasamāveśaṃ sarvāveśavivarjitam"
    sigla: [em.]
    adopted: true
    note: "Anusvāra supplied, making two words. Kaul's translation construes the phrase the same way."
  - text: "nistaraṅgaparavyomasamāveśasarvāveśavivarjitam"
    sigla: [K, M]
    note: "Printed as one compound (KSTS p. 5, checked)."
renderings:
  - status: in_text
    en: "It is absorption in the waveless supreme sky ... It is free of every partial absorption"
    credit: "Visarga draft"
  - status: on_record
    en: "[a realization] free of absorption in the waveless supreme sky and of every other absorption"
    credit: "Visarga draft (K as printed)"
  - status: on_record
    en: "which involves the entry into the waveless lofty ether ... which is not an outcome of any kind of obsession"
    credit: "Kaul 1923, tr. p. 6"
```

## Sūtras 5–8

Sūtras 5–8 move from the union of subject and object to its forms in the body, speech and taste: the Great Gathering, the dropping of the three sheaths, Sound within the four levels of speech, and the three rasas.

### Sūtra 5 — Union (saṃghaṭṭa-kathā)

**Lead-in**

द्वयविगलनेन परतत्त्वावस्थितिं युग्मचर्चागमनिकया इह उक्त्वा, तदनु संघट्टकथासाक्षात्कारो निरूप्यते

*dvayavigalanena paratattvāvasthitiṃ yugmacarcāgamanikayā iha uktvā, tadanu saṃghaṭṭakathāsākṣātkāro nirūpyate*

Here, by way of reflecting on the pair, he has stated abiding in the supreme reality through the melting away of duality. Next comes the direct realization of the Discourse on Union:

**Sūtra 5**

**सिद्धयोगिनीसंघट्टान्महामेलापोदयः ॥ ५ ॥**

*siddhayoginīsaṃghaṭṭān mahāmelāpodayaḥ || 5 ||*

**From the union of Siddhas and Yoginīs: the rising of the Great Gathering.**

**Vṛtti**

सिद्धाश्च योगिन्यश्च ताः सिद्धयोगिन्यः विषयकरणेश्वरीरूपाः । तासां संघट्टः संगमो ग्राह्यग्राहकोभयसंश्लेषः परस्परागूरणक्रमेणालिङ्गनम् ।

*siddhāś ca yoginyaś ca tāḥ siddhayoginyaḥ viṣayakaraṇeśvarīrūpāḥ | tāsāṃ saṃghaṭṭaḥ saṃgamo grāhyagrāhakobhayasaṃśleṣaḥ parasparāgūraṇakrameṇāliṅganam |*

Siddhas and Yoginīs together are the “Siddha-Yoginīs”: they are the goddesses who preside over objects and over the instruments of sense. Their ‘union’ is their coming together, the joining of grasped and grasper. It is an embrace in which each takes hold of the other.

तेन आलिङ्गनेन सदैव ‘महामेलापोदयः’ महामेलापस्य अहन्तेदन्तात्मकद्वयविगलनात् निरुत्तरचिद्व्योम्नि सततं महासामरस्यात्मकस्य सर्वत्र प्रत्यक्षतया उदयः समुल्लासो भवतीत्यर्थः । वेद्यवेदकद्वयाप्रथनप्रवृत्त्या परमाद्वयसमावेशः सर्वत्रावस्थित इत्युक्तं भवति ॥ ५ ॥

*tena āliṅganena sadaiva ‘mahāmelāpodayaḥ’ mahāmelāpasya ahantedantātmakadvayavigalanāt niruttaracidvyomni satataṃ mahāsāmarasyātmakasya sarvatra pratyakṣatayā udayaḥ samullāso bhavatīty arthaḥ | vedyavedakadvayāprathanapravṛttyā paramādvayasamāveśaḥ sarvatrāvasthita ity uktaṃ bhavati || 5 ||*

Through that embrace there is always ‘the rising of the Great Gathering’. As the duality of I-ness and this-ness melts away, the Great Gathering, which is great fusion, rises constantly in the unsurpassed sky of consciousness. It surges forth, directly evident everywhere. The point is that absorption in supreme nonduality is present everywhere, through a process in which the duality of knowable and knower no longer appears.

**Notes**

- The *melāpa* or *mahāmelāpa* is, outwardly, the ritual meeting of Siddhas and Yoginīs at the sacred seats (*pīṭha*). The commentary reads it inwardly: the Siddhas and Yoginīs are the powers of object and sense, and their “meeting” is the collapse of subject–object duality. The opening frame and the closing prose place the revelation of the sūtras at just such a Gathering.

- *āgūraṇa* (“taking hold, gripping”) is rendered “takes hold of”. The image is of a mutual, simultaneous embrace with no initiator.

### Sūtra 6 — The three sheaths

**Lead-in**

उभयविगलनेन सदैव महामेलापोदयमुक्त्वा, तदनु कञ्चुकत्रयोल्लङ्घनेन निरुत्तरपदप्राप्तिं कटाक्षयन्ति

*ubhayavigalanena sadaiva mahāmelāpodayam uktvā, tadanu kañcukatrayollaṅghanena niruttarapadaprāptiṃ kaṭākṣayanti*

They have spoken of the ever-present rising of the Great Gathering through the melting away of both. Next they glance at reaching the unsurpassed state by leaping beyond the three sheaths:

**Sūtra 6**

**त्रिकञ्चुकपरित्यागान्निराख्यपदावस्थितिः ॥ ६ ॥**

*trikañcukaparityāgān nirākhyapadāvasthitiḥ || 6 ||*

**From abandoning the three sheaths: abiding in the nameless state.**

**Vṛtti**

त्रिकञ्चुकस्य भाविकभौतिकशून्यभेदभिन्नस्य । तत्र भाविकं शब्दाद्यहंकारपर्यन्तं तन्मात्ररूपं, भौतिकं पृथिव्यादिरूपं, शून्यं निरीहाख्यं वासनास्वरूपं च ।

*trikañcukasya bhāvikabhautikaśūnyabhedabhinnasya | tatra bhāvikaṃ śabdādy ahaṃkāraparyantaṃ tanmātrarūpaṃ, bhautikaṃ pṛthivyādirūpaṃ, śūnyaṃ nirīhākhyaṃ vāsanāsvarūpaṃ ca |*

The three sheaths are the “existential” (*bhāvika*), the “elemental” (*bhautika*) and the “void” (*śūnya*). The existential consists of the subtle elements, from sound up to ego. The elemental consists of earth and the rest. The void, called “the desireless”, has the nature of latent impressions (*vāsanā*).

अथवा भाविकं घटाकारं बाह्यं ग्राह्यविषयरूपं, भौतिकं पुनरान्तरमिन्द्रियात्मकं ग्रहणरूपं, शून्यं तदुभयमध्यमाकाशम् । अथवा भाविकं स्वप्नावस्था सृष्टिरुच्यते, भौतिकं जाग्रत्प्रथा स्थितिर्निगद्यते, शून्यं सुषुप्तदशा संहारोऽभिधीयते ।

*athavā bhāvikaṃ ghaṭākāraṃ bāhyaṃ grāhyaviṣayarūpaṃ, bhautikaṃ punar āntaram indriyātmakaṃ grahaṇarūpaṃ, śūnyaṃ tadubhayamadhyam ākāśam | athavā bhāvikaṃ svapnāvasthā sṛṣṭir ucyate, bhautikaṃ jāgratprathā sthitir nigadyate, śūnyaṃ suṣuptadaśā saṃhāro 'bhidhīyate |*

Or: the existential is the outer object to be grasped, shaped like a pot. The elemental is inner, made of the senses: the grasping. The void is the space between the two. Or: the existential is the dream state, called emission (*sṛṣṭi*). The elemental is the appearance of waking, called maintenance (*sthiti*). The void is the condition of deep sleep, called withdrawal (*saṃhāra*).

इत्थं संस्थितस्य त्रिकञ्चुकस्य ‘परित्यागात्’ संन्यासात् ‘निराख्यपदावस्थितिः’ निर्गता आख्या अभिधानं यस्य असौ निराख्यः अव्यपदेश्यमनुत्तरं वागुत्तीर्णं परं धाम, तस्मिन्सर्वोत्तीर्णानिकेतनपरमाकाशेऽवस्थितिः सदैव अपरिच्युतस्वभावनिष्ठा भवतीति संबन्धः ॥ ६ ॥

*itthaṃ saṃsthitasya trikañcukasya ‘parityāgāt’ saṃnyāsāt ‘nirākhyapadāvasthitiḥ’ nirgatā ākhyā abhidhānaṃ yasya asau nirākhyaḥ avyapadeśyam anuttaraṃ vāguttīrṇaṃ paraṃ dhāma, tasmin sarvottīrṇāniketanaparamākāśe 'vasthitiḥ sadaiva aparicyutasvabhāvaniṣṭhā bhavatīti saṃbandhaḥ || 6 ||*

‘From abandoning’, that is, renouncing, the three sheaths so constituted, comes ‘abiding in the nameless state’. The nameless is that from which every name has gone: the indescribable, unsurpassed, supreme abode beyond speech. Abiding in that supreme sky, which transcends everything and has no dwelling, is to be settled at all times in a nature that never falls away. That is how the sentence is construed.

**Notes**

- *sthitir* is the reading of KSTS (p. 8). The Muktabodha e-text has the typo *shitir*.

- The third mapping is unusual: dream is emission and waking is maintenance, where the more common Trika scheme makes waking the field of emission.

- The lead-in calls the state reached here *turyapada*, “the Fourth”. The three sheaths correspond to the three ordinary states.

### Sūtra 7 — Sound in the fourfold speech

**Lead-in**

इत्थं कञ्चुकत्रयोल्लङ्घनेन तुर्यपदप्राप्तिं निरूप्य, इदानीं सर्ववाक्प्रथासु निरावरणासु स्वरभूतिविजृम्भैव प्रथते सदैव — इति निरूपयन्ति

*itthaṃ kañcukatrayollaṅghanena turyapadaprāptiṃ nirūpya, idānīṃ sarvavākprathāsu nirāvaraṇāsu svarabhūtivijṛmbhaiva prathate sadaiva — iti nirūpayanti*

They have explained reaching the Fourth state by leaping beyond the three sheaths. Now they explain that in every manifestation of speech, once unveiled, it is only the unfolding glory of Sound (*svara*) that always appears:

**Sūtra 7**

**वाक्चतुष्टयोदयविरामप्रथासु स्वरः प्रथते ॥ ७ ॥**

*vākcatuṣṭayodayavirāmaprathāsu svaraḥ prathate || 7 ||*

**In the manifestations of the rising and setting of the fourfold speech, Sound shines forth.**

**Vṛtti**

आदौ तावत् वाक्चतुष्टयं निर्णीयते । निरावरणनिरवकाशोदयनिरुत्तरनिस्तरङ्गपरमनभसि उच्छलत्किंचिच्चलनात्मकप्रथमस्पन्दविकासस्वभावा वर्णरचनां मयूराण्डरसन्यायेन अद्वयमहासामरस्यतया अन्तर्धारयन्ती परेति प्रथिता ।

*ādau tāvat vākcatuṣṭayaṃ nirṇīyate | nirāvaraṇaniravakāśodayaniruttaranistaraṅgaparamanabhasi ucchalatkiṃciccalanātmakaprathamaspandavikāsasvabhāvā varṇaracanāṃ mayūrāṇḍarasanyāyena advayamahāsāmarasyatayā antardhārayantī pareti prathitā |*

First, the fourfold speech is defined. In the supreme sky, which is unveiled, arises without leaving room, is unsurpassed and waveless, speech has the nature of the first vibration (*spanda*) unfolding as a slight surging movement. She holds the whole arrangement of letters within her in nondual great fusion, like the fluid in a peahen's egg. She is known as the Supreme (*parā*).

सैव च अनाहतनादस्वरूपतामवाप्ता निर्विभागधर्मिणी समस्तवर्णोदयं वटधानिकावदन्तर्धारयन्ती द्रष्टृस्वभावा पश्यन्तीति व्यपदेश्या । सैव च संकल्पविकल्पनिवहनिश्चयात्मबुद्धिभूमिं स्वीकृतवती वर्णपुञ्जं शिम्बिकाफलन्यायेन अन्तर्धारयन्ती मध्यमा इत्यभिहिता ।

*saiva ca anāhatanādasvarūpatām avāptā nirvibhāgadharmiṇī samastavarṇodayaṃ vaṭadhānikāvad antardhārayantī draṣṭṛsvabhāvā paśyantīti vyapadeśyā | saiva ca saṃkalpavikalpanivahaniścayātmabuddhibhūmiṃ svīkṛtavatī varṇapuñjaṃ śimbikāphalanyāyena antardhārayantī madhyamā ity abhihitā |*

She herself, taking on the nature of unstruck resonance (*anāhata nāda*), undivided in character, holds the arising of all letters within her like a banyan seed. Her nature is that of a seer, and she is called Seeing (*paśyantī*). She herself, taking up the ground of the intellect, whose nature is to settle the mass of intentions and concepts, holds the cluster of letters within her like the beans in a pod. She is called the Middle (*madhyamā*).

सैव हृत्कण्ठताल्वादिस्थानकरणक्रमेणाहता सती वर्णविभवमयश्लोकादिवत् भेदरूपं प्रकटयन्ती रूपादिसमस्तविश्वप्रथां च व्यक्ततामापादयन्ती वैखरीत्युक्ता । इत्थं निरवकाशात् संवित्पदात् वाक्चतुष्टयमविरतमनिरोधतया प्रथते ।

*saiva hṛtkaṇṭhatālvādisthānakaraṇakrameṇāhatā satī varṇavibhavamayaślokādivat bhedarūpaṃ prakaṭayantī rūpādisamastaviśvaprathāṃ ca vyaktatām āpādayantī vaikharīty uktā | itthaṃ niravakāśāt saṃvitpadāt vākcatuṣṭayam aviratam anirodhatayā prathate |*

She herself, struck through the sequence of places and organs (heart, throat, palate and so on), brings out differentiated form, like a verse built from the wealth of letters. She makes manifest the whole display of the world, form and the rest. She is called the Manifest (*vaikharī*). In this way the fourfold speech appears unceasingly and unobstructed from the state of awareness that leaves no room.

एवमीदृक्स्वभाववाक्चतुष्टयस्य उदयश्च विरामश्च तावुदयविरामौ सृष्टिसंहारौ, तयोः प्रथा व्यक्ताव्यक्ततया सदैव अविरतमुल्लसन्त्यः स्फुरन्त्यः, तासु ‘स्वरः’ अनाहतहतोत्तीर्णमहानादोल्लासविकासस्वभावः ‘प्रथते’ सविकल्पनिर्विकल्पसंविदुत्तीर्णपरवियदुदयमेव प्रकाशितं सततमकरणप्रवृत्त्या प्रयातीत्यर्थः ।

*evam īdṛksvabhāvavākcatuṣṭayasya udayaś ca virāmaś ca tāv udayavirāmau sṛṣṭisaṃhārau, tayoḥ prathā vyaktāvyaktatayā sadaiva aviratam ullasantyaḥ sphurantyaḥ, tāsu ‘svaraḥ’ anāhatahatottīrṇamahānādollāsavikāsasvabhāvaḥ ‘prathate’ savikalpanirvikalpasaṃviduttīrṇaparaviyadudayam eva prakāśitaṃ satatam akaraṇapravṛttyā prayātīty arthaḥ |*

The rising and setting of this fourfold speech are emission and withdrawal. Their ‘manifestations’ are what surge and pulse, manifest and unmanifest, always and without pause. In them ‘Sound’, whose nature is the expansive unfolding of the Great Resonance beyond both struck and unstruck, ‘shines forth’. That is, it proceeds constantly, needing no instrument, as the very arising of the supreme sky beyond conceptual and nonconceptual awareness, made manifest.

इत्थं नानाभेदोल्लासप्रकाशरूपेषु वर्णनिवहोदयेषु मध्यात् प्रतिवर्णान्तरे वाक्चतुष्टयक्रमेण अखण्डितवृत्त्या स्वस्वरूपमपरित्यज्य यथामुखोपदिष्टनीत्या स्वर एव प्रथते — इत्युक्तं भवति ॥ ७ ॥

*itthaṃ nānābhedollāsaprakāśarūpeṣu varṇanivahodayeṣu madhyāt prativarṇāntare vākcatuṣṭayakrameṇa akhaṇḍitavṛttyā svasvarūpam aparityajya yathāmukhopadiṣṭanītyā svara eva prathate — ity uktaṃ bhavati || 7 ||*

So the point is this. Within the risings of the mass of letters, which take the form of manifold differentiated displays, it is Sound alone that shines forth from the centre, inside each letter, through the sequence of the fourfold speech. Its function is unbroken and it never gives up its own nature. This follows the method taught by mouth.

**Notes**

- *draṣṭṛ-* is *the KSTS reading (p. 9); the e-text's draṣṭṭa- is a typo*.

- The three similes (peahen's egg-fluid, banyan seed, bean pod) are standard in Kashmir Śaiva accounts of *parā*, *paśyantī* and *madhyamā*, and mark three degrees of latent differentiation.

- *svara* means both “vowel” and “sound or tone”, and here it is the unstruck Sound beyond *āhata* and *anāhata*. Sūtra 13 develops this through the letter *a*, the first vowel. A reader's pencil note in the scan (“sound or vowel”) marks the same double sense.

### Sūtra 8 — The triad of rasas

**Lead-in**

इति वाक्चतुष्टयोदयक्रमेण निरावरणस्वरोदयः सर्वत्र सर्वकालं स्फुरति — इति निरूप्य, इदानीं रसत्रितयाभोगे सति परं धामैव निरुत्तरं चकास्ति — इति निगद्यते

*iti vākcatuṣṭayodayakrameṇa nirāvaraṇasvarodayaḥ sarvatra sarvakālaṃ sphurati — iti nirūpya, idānīṃ rasatritayābhoge sati paraṃ dhāmaiva niruttaraṃ cakāsti — iti nigadyate*

They have explained that the unveiled rising of Sound pulses everywhere, at all times, through the sequence of the fourfold speech. Now it is said that when the triad of rasas is enjoyed, only the unsurpassed supreme abode shines:

**Sūtra 8**

**रसत्रितयास्वादनेनानिच्छोच्छलितं विगतबन्धं परं ब्रह्म ॥ ८ ॥**

*rasatritayāsvādanenānicchocchalitaṃ vigatabandhaṃ paraṃ brahma || 8 ||*

**Through tasting the triad of rasas: the supreme Brahman, surging up without desire, free of bondage.**

**Vṛtti**

रसत्रयं गुरुमुखोदितदृशा मनागीषत् प्रकाश्यते । मूलाधारपयोधराधारप्रथिताकृत्रिमरसत्रितयाभोगे सति ‘अनिच्छोच्छलितं’ निष्कामतया प्रोल्लसितं ‘विगतबन्धं’ विरहितभेदप्रथात्मकसंसारावग्रहं शान्तचित्रोभयविधब्रह्मस्वरूपसमुत्तीर्णं किमपि निरुत्तरप्रकृष्टतरामर्शसंवित्स्वभावं परं ब्रह्मैव सततमनस्तमितस्थित्या विजृम्भत इत्यर्थः ।

*rasatrayaṃ gurumukhoditadṛśā manāg īṣat prakāśyate | mūlādhārapayodharādhāraprathitākṛtrimarasatritayābhoge sati ‘anicchocchalitaṃ’ niṣkāmatayā prollasitaṃ ‘vigatabandhaṃ’ virahitabhedaprathātmakasaṃsārāvagrahaṃ śāntacitrobhayavidhabrahmasvarūpasamuttīrṇaṃ kim api niruttaraprakṛṣṭatarāmarśasaṃvitsvabhāvaṃ paraṃ brahmaiva satatam anastamitasthityā vijṛmbhata ity arthaḥ |*

The triad of rasas is revealed here only a little, following the vision spoken from the guru's mouth. When one enjoys the uncontrived triad of rasas that appears in the *mūlādhāra*, the *payodhara* and the *ādhāra*, then the supreme Brahman itself unfolds constantly, in a state that never sets. It is ‘surging up without desire’, springing up with no wanting. It is ‘free of bondage’, released from the obstruction of saṃsāra, which is the appearance of difference. It transcends both forms of Brahman, the tranquil and the variegated. Its nature is an indescribable awareness, an unsurpassed and most exalted reflective awareness (*āmarśa*).

एतदेव रहस्यक्रमेणोच्यते । मूलाधारस्तु प्रथमप्रतिभोल्लासमहानादविशेषः सृष्टिस्वभावः भेदाभेदात्मकसंवित्पदार्थप्रथमाश्रयभित्तिभूतत्वात् । पयोधरस्तु पयः समस्ताप्यायकत्वात् सर्वाश्रयसंवित्स्वरूपं तदेव धारयति स्थितिप्ररोहमवलम्बयति यः स्पन्द आद्योन्मेष एव सर्वपदार्थावभासनात् स्थितिरूपः । आधारस्तु जडाजडभावपदार्थोपसंहारकत्वात् प्रत्यावृत्तिसंवित्स्वभावः संहारः ।

*etad eva rahasyakrameṇocyate | mūlādhāras tu prathamapratibhollāsamahānādaviśeṣaḥ sṛṣṭisvabhāvaḥ bhedābhedātmakasaṃvitpadārthaprathamāśrayabhittibhūtatvāt | payodharas tu payaḥ samastāpyāyakatvāt sarvāśrayasaṃvitsvarūpaṃ tad eva dhārayati sthitiprarohaṃ avalambayati yaḥ spanda ādyonmeṣa eva sarvapadārthāvabhāsanāt sthitirūpaḥ | ādhāras tu jaḍājaḍabhāvapadārthopasaṃhārakatvāt pratyāvṛttisaṃvitsvabhāvaḥ saṃhāraḥ |*

The same is now stated in the secret manner. The *mūlādhāra* (“root support”) is a particular form of the Great Resonance, the surge of the first intuition (*pratibhā*). Its nature is emission, because it is the first support and ground of all things in awareness, both differentiated and undifferentiated. In *payodhara* (“milk-bearer”), the milk (*payas*) is awareness, the support of all, because it nourishes everything. What bears (*dhārayati*) that milk and sustains the sprouting of maintenance is vibration (*spanda*), the first unfolding. It has the form of maintenance because it makes all things appear. The *ādhāra* (“support”) is withdrawal. Its nature is awareness turned back on itself, because it withdraws all things, inert and sentient.

एतत्त्रयोद्भूतं रसरूपं तत्तदनुभवचमत्कारसामरस्यमास्वाद्य स्वात्मनि अकृतकखमुद्रानुप्रवेशात् विमृश्य, तुर्यस्वभावो महासंहाराख्योऽनवरतं परमाद्वयतया विभातीति रहस्यार्थः ॥ ८ ॥

*etattrayodbhūtaṃ rasarūpaṃ tattadanubhavacamatkārasāmarasyam āsvādya svātmani akṛtakakhamudrānupraveśāt vimṛśya, turyasvabhāvo mahāsaṃhārākhyo 'navarataṃ paramādvayatayā vibhātīti rahasyārthaḥ || 8 ||*

One tastes the rasa that arises from this triad, the fusion of the wonder (*camatkāra*) of each of these experiences. One reflects on it within oneself by entering the uncreated sky-seal (*khamudrā*). Then the Fourth, called the Great Withdrawal, shines without pause as supreme nonduality. This is the secret meaning.

**Notes**

- The three loci form an emission–maintenance–withdrawal triad, with a Fourth (*mahāsaṃhāra*) beyond them. This is the same structure as the four goddesses of sūtra 9.

- *mūlādhāra*, *payodhara* (“breast”) and *ādhāra* also have bodily and Kaula-ritual senses, which the commentator calls “secret” and only partly unfolds (*manāg īṣat*). The translation keeps the terms in Sanskrit and does not decide between the bodily and the contemplative reading.

- *avagraha* is rendered “obstruction”. It can also mean “drought”, which would continue the image of the nourishing milk (*payas*).

## Sūtras 9–13

The last five sūtras turn to the Krama cycle of devouring: the four goddesses, the twelve sense-currents, the five practices, freedom from merit and demerit, and the silence of “Not-Telling” in which the whole teaching ends.

### Sūtra 9 — The four goddesses (devīcatuṣṭaya-kathā)

**Lead-in**

एवं निरवकाशभङ्ग्या रसत्रितयचर्चासंप्रदायं निरूप्य, इदानीं देवीचतुष्टयकथासाक्षात्कारः प्रकाश्यते

*evaṃ niravakāśabhaṅgyā rasatritayacarcāsaṃpradāyaṃ nirūpya, idānīṃ devīcatuṣṭayakathāsākṣātkāraḥ prakāśyate*

So, in the manner that leaves no room, they have set out the tradition of reflection on the triad of rasas. Now the direct realization of the Discourse on the Four Goddesses is revealed:

**Sūtra 9**

**देवीचतुष्टयोल्लासेन सदैव स्वविश्रान्त्यवस्थितिः ॥ ९ ॥**

*devīcatuṣṭayollāsena sadaiva svaviśrāntyavasthitiḥ || 9 ||*

**Through the surging of the four goddesses: abiding always at rest in oneself.**

**Vṛtti**

देवीचतुष्टयं क्षुत्तृडीर्ष्यामननाख्यम् । तत्र च सर्वग्रासनिरतत्वात् क्षुदेव महासंहारः । सर्वशोषकत्वात् तृडेव संहारः । ईर्ष्या द्वयप्रथापादिका ग्राह्यग्राहकपरिग्रहग्रथिता स्थितिरूपा । मनना च संकल्पविकल्पोल्लासरूपा सृष्टिः ।

*devīcatuṣṭayaṃ kṣuttṛḍīrṣyāmananākhyam | tatra ca sarvagrāsaniratatvāt kṣud eva mahāsaṃhāraḥ | sarvaśoṣakatvāt tṛḍ eva saṃhāraḥ | īrṣyā dvayaprathāpādikā grāhyagrāhakaparigrahagrathitā sthitirūpā | mananā ca saṃkalpavikalpollāsarūpā sṛṣṭiḥ |*

The four goddesses are called Hunger, Thirst, Jealousy and Thinking. Hunger delights in devouring everything, so she is the Great Withdrawal. Thirst dries everything up, so she is Withdrawal. Jealousy brings about the appearance of duality and is knotted into the grasping of grasped and grasper, so she has the form of Maintenance. Thinking is the surge of intentions and concepts, so she is Emission.

एतद्रूपस्य देवीचतुष्टयस्य च ‘उल्लासेन’ घस्मरसंवित्प्रवाहप्रवृत्त्या प्रथनेन ‘सदैव’ सर्वकालं प्रत्येकं चातुरात्म्येनोद्योगाभासचर्वणालंग्रासवपुषा स्वस्वरूपावस्थितिः पञ्चमपदातिशायिनी निरवकाशसंविन्निष्ठा स्थितेत्यर्थः ॥ ९ ॥

*etadrūpasya devīcatuṣṭayasya ca ‘ullāsena’ ghasmarasaṃvitpravāhapravṛttyā prathanena ‘sadaiva’ sarvakālaṃ pratyekaṃ cāturātmyenodyogābhāsacarvaṇālaṃgrāsavapuṣā svasvarūpāvasthitiḥ pañcamapadātiśāyinī niravakāśasaṃvinniṣṭhā sthitety arthaḥ || 9 ||*

‘Through the surging’ of these four goddesses means through their spreading out, as the current of all-devouring awareness flows. ‘Always’ means at all times. Then, in each of them, with its fourfold nature and a body made of effort (*udyoga*), appearance (*ābhāsa*), chewing (*carvaṇa*) and sufficient devouring (*alaṃgrāsa*), there is abiding in one's own nature. That is settledness in the awareness that leaves no room, and it surpasses even the fifth state.

**Notes**

- *udyoga, ābhāsa, carvaṇa, alaṃgrāsa*: the Krama phases of cognition, here applied to each goddess. Sūtra 10 adds a fifth, *viśrānti* (rest).

- *pañcamapadātiśāyinī* (“surpassing even the fifth state”) goes beyond the usual Fourth (*turya*) and the “beyond the Fourth” (*turyātīta*) of Trika.

- The four goddesses (*kṣudh, tṛṣ, īrṣyā, mananā*) are unusual in this form. They line up with the emission–maintenance–withdrawal–Great Withdrawal sequence of sūtra 8.

### Sūtra 10 — The twelve currents

**Lead-in**

इत्यनेन सूत्रेण देवीचतुष्टयकथाक्रमं प्रकाश्य, इदानीं द्वादशवाहचक्ररहस्यं निरूप्यते

*ity anena sūtreṇa devīcatuṣṭayakathākramaṃ prakāśya, idānīṃ dvādaśavāhacakrarahasyaṃ nirūpyate*

This sūtra has revealed the sequence of the Discourse on the Four Goddesses. Now the secret of the wheel of the twelve currents is explained:

**Sūtra 10**

**द्वादशवाहोदयेन महामरीचिविकासः ॥ १० ॥**

*dvādaśavāhodayena mahāmarīcivikāsaḥ || 10 ||*

**Through the rising of the twelve currents: the blossoming of the Great Rays.**

**Vṛtti**

मनःसहितं श्रोत्रादिबुद्धीन्द्रियपञ्चकं, तथा बुद्धिसहितं वागादिकर्मेन्द्रियपञ्चकम्, एतदुभयसमूहो ‘द्वादशवाहः’ ।

*manaḥsahitaṃ śrotrādibuddhīndriyapañcakaṃ, tathā buddhisahitaṃ vāgādikarmendriyapañcakam, etadubhayasamūho ‘dvādaśavāhaḥ’ |*

The five organs of perception, beginning with the ear, plus mind; and the five organs of action, beginning with speech, plus intellect. These two groups together are ‘the twelve currents’.

तस्य उल्लासः अहेतुकेन केनापि अतिविशृङ्खलतरधामनिरुत्तरनिस्तरङ्गपरस्वातन्त्र्यवृत्त्या घस्मरसंवित्प्रवाहः । तेन महामरीचीनां निरावरणक्रमेण प्रत्येकस्मिन्प्रवाहे उद्योगावभासचर्वणालंग्रासविश्रान्तिरूपाणां महासंविद्रश्मीनां ‘विकासः’ नियतानियतचिदचित्प्रथाविगलनेन नित्यविकस्वरस्वभावो महाप्रबोधः सततमविनश्वरतया सर्वत्र सर्वतः सर्वदैव स्थित इति महावाक्यार्थः ॥ १० ॥

*tasya ullāsaḥ ahetukena kenāpi ativiśṛṅkhalataradhāmaniruttaranistaraṅgaparasvātantryavṛttyā ghasmarasaṃvitpravāhaḥ | tena mahāmarīcīnāṃ nirāvaraṇakrameṇa pratyekasmin pravāhe udyogāvabhāsacarvaṇālaṃgrāsaviśrāntirūpāṇāṃ mahāsaṃvidraśmīnāṃ ‘vikāsaḥ’ niyatāniyatacidacitprathāvigalanena nityavikasvarasvabhāvo mahāprabodhaḥ satatam avinaśvaratayā sarvatra sarvataḥ sarvadaiva sthita iti mahāvākyārthaḥ || 10 ||*

Its surge is a current of all-devouring awareness. It flows by an inexplicable, causeless operation of supreme freedom, an abode utterly unfettered, unsurpassed and waveless. Through it, in an unveiled way, in each current there is the ‘blossoming’ of the Great Rays. These are the rays of great awareness, whose forms are effort, appearance, chewing, sufficient devouring and rest. As the appearance of sentient and insentient, limited and unlimited, melts away, a great awakening stands, blossoming by nature forever. It stands constantly and imperishably, everywhere, on every side, at all times. That is the meaning of the sentence as a whole.

**Notes**

- The twelve currents (five + five + mind + intellect) are the Krama wheel of twelve Kālīs, here read as the twelve sense-faculties. Each one runs the full cycle of devouring and rest.

- *mahāmarīci* (“Great Rays”) recurs in sūtra 13 as the content of the oral transmission (*satatasiddhamahāmarīcivikāsa*).

### Sūtra 11 — The five practices

**Lead-in**

इत्यकरणसिद्धं सदैव निरावरणपदसमावेशं द्वादशवाहोदयदृशा प्रकाश्य, इदानीं चर्यापञ्चकसंप्रदायं निरूपयन्ति

*ity akaraṇasiddhaṃ sadaiva nirāvaraṇapadasamāveśaṃ dvādaśavāhodayadṛśā prakāśya, idānīṃ caryāpañcakasaṃpradāyaṃ nirūpayanti*

Through the vision of the rising of the twelve currents, they have revealed absorption in the unveiled state, which is always accomplished without any instrument. Now they explain the tradition of the five practices:

**Sūtra 11**

**चर्यापञ्चकोदये निस्तरङ्गसमावेशः ॥ ११ ॥**

*caryāpañcakodaye nistaraṅgasamāveśaḥ || 11 ||*

**When the five practices arise: waveless absorption.**

**Vṛtti**

चर्यापञ्चकं त्वनाश्रितावधूतोन्मत्तसर्वभक्ष्यमहाव्यापकस्वरूपम् । तस्य उदयो नियतानियतशक्तिसमूहान्तरोदितो विकासस्वभाव उल्लासः । तस्मिन्सति ‘निस्तरङ्गसमावेशः’ आणव-शाक्त-शाम्भवोदयरूपसमस्ततरङ्गपरिवर्जितसमावेशलक्षणनिरुत्तरसमावेशधर्मैव प्रथत इत्यर्थः ।

*caryāpañcakaṃ tv anāśritāvadhūtonmattasarvabhakṣyamahāvyāpakasvarūpam | tasya udayo niyatāniyataśaktisamūhāntarodito vikāsasvabhāva ullāsaḥ | tasmin sati ‘nistaraṅgasamāveśaḥ’ āṇava-śākta-śāmbhavodayarūpasamastataraṅgaparivarjitasamāveśalakṣaṇaniruttarasamāveśadharmaiva prathata ity arthaḥ |*

The five practices are the Unsupported, the Shaken-off (*avadhūta*), the Mad, the All-eating and the Great Pervading. Their ‘rising’ is a surge that blossoms by nature, rising within the mass of powers, limited and unlimited. When that happens, ‘waveless absorption’ appears. It is an unsurpassed absorption, defined as free of every wave, the waves being the individual (*āṇava*), empowered (*śākta*) and Śāmbhava modes of absorption.

चर्यापञ्चकक्रमं च वितत्य निरूपयामि । तत्र अनाश्रिता निराधारत्वात् परमाकाशरूपा श्रोत्रसुषिरप्रदेशगमनेन स्वग्राह्यवस्तूपसंहरणाय उद्गता । अवधूता च अनियततया सर्वत्रविहरणदृक्शक्तिमार्गेण स्वसंहार्यस्वीकरणाय उन्मिषिता ।

*caryāpañcakakramaṃ ca vitatya nirūpayāmi | tatra anāśritā nirādhāratvāt paramākāśarūpā śrotrasuṣirapradeśagamanena svagrāhyavastūpasaṃharaṇāya udgatā | avadhūtā ca aniyatatayā sarvatraviharaṇadṛkśaktimārgeṇa svasaṃhāryasvīkaraṇāya unmiṣitā |*

I shall explain the sequence of the five practices in full. The Unsupported has the form of the supreme sky, since she has no support. She rises through the cavity of the ear to withdraw the things she grasps. The Shaken-off, being unrestricted, opens along the path of the power of sight, which roams everywhere, to take in what she withdraws.

उन्मत्ता च विचित्तवत् स्वतन्त्रतया ग्राह्याग्राह्यसंबन्धाविवक्षया स्वविषयग्रहणाय प्रथिता । सर्वभक्ष्या भक्ष्यसंस्कारनिखिलकवलनशीला स्वसंहार्यपदार्थग्रसनाय उदिता । सर्वव्यापिका च त्वग्वृत्तिगमनिकया निखिलव्यापकत्वादशेषस्पर्शस्वीकरणाय उन्मिषिता — इति चर्यापञ्चकोदयः ॥ ११ ॥

*unmattā ca vicittavat svatantratayā grāhy**āgrāhy**asaṃbandhāvivakṣayā svaviṣayagrahaṇāya prathitā | sarvabhakṣyā bhakṣyasaṃskāranikhilakavalanaśīlā svasaṃhāryapadārthagrasanāya uditā | sarvavyāpikā ca tvagvṛttigamanikayā nikhilavyāpakatvād aśeṣasparśasvīkaraṇāya unmiṣitā — iti caryāpañcakodayaḥ || 11 ||*

The Mad is free, like one out of her mind, and pays no heed to what should be taken and what avoided. She spreads out to seize her own objects. The All-eating, whose habit is to swallow every trace (*saṃskāra*) of what can be eaten, rises to devour the things she withdraws. The All-pervading pervades everything by way of the skin, and opens out to take in every touch. Such is the rising of the five practices.

**Notes**

- *grāhy**āgrāhya- (“what is to be taken and what avoided”) follows KSTS p. 14 and Kaul's translation. The e-text's reading and the first draft's conjecture are in the apparatus below*.

- The list says *mahāvyāpaka*, but the detailed account says *sarvavyāpikā*. They are taken as the same practice.

- *caryā* (“practice, observance”) here names five modes of uninhibited sense-activity. Four are explicitly tied to a sense: hearing, sight, taste (implied by “eating”) and touch. The Mad is given no organ, but on the pattern of the others she probably covers smell or mind.

- *nistaraṅga* (“waveless”) absorption is placed above the three classical *upāya*s of the Trika (āṇava, śākta, śāmbhava), which fits the *anupāya* reading of *sāhasa* in Kaul's foreword.

**Apparatus** · vns.11-a1 · variant, open

```yaml
visarga: apparatus/1
id: vns.11-a1
segment: vns.11
part: commentary
lemma: "grāhyāgrāhyasaṃbandhāvivakṣayā"
kind: variant
status: open
readings:
  - text: "grāhyāgrāhyasaṃbandhāvivakṣayā"
    sigla: [K, Kt]
    adopted: true
    note: "KSTS p. 14, as far as the scan can be read. Kaul's translation ('the acceptable and the avoidable') confirms the long ā."
  - text: "grāhyagrāhyasaṃbandhāvivakṣayā"
    sigla: [M]
    note: "Probably the e-text dropped the ā."
  - text: "grāhyagrāhakasaṃbandhāvivakṣayā"
    sigla: [conj.]
    note: "Conjecture in the first draft, now withdrawn."
renderings:
  - status: in_text
    en: "pays no heed to what should be taken and what avoided"
    credit: "Visarga draft"
  - status: on_record
    en: "remarkable for catching its objects without any reference of the acceptable and the avoidable"
    credit: "Kaul 1923, tr. pp. 16-17"
  - status: declined
    en: "pays no heed to any relation of grasped and grasper"
    credit: "Visarga first draft (conj.)"
note: "The Mad one (unmattā) is free 'like one out of her mind': she does not sort objects into acceptable and unacceptable."
```

### Sūtra 12 — Beyond merit and demerit

**Lead-in**

सततसिद्धचर्याक्रमं निरूप्य, इदानीं निर्निकेतपरज्ञानप्रकाशावलम्बनेन पुण्यपापनिवृत्तिकथां निरूपयन्ति

*satatasiddhacaryākramaṃ nirūpya, idānīṃ nirniketaparajñānaprakāśāvalambanena puṇyapāpanivṛttikathāṃ nirūpayanti*

They have explained the sequence of the ever-accomplished practice. Now, relying on the light of supreme knowledge that has no dwelling, they explain the Discourse on the cessation of merit and demerit:

**Sūtra 12**

**महाबोधसमावेशात् पुण्यपापासंबन्धः ॥ १२ ॥**

*mahābodhasamāveśāt puṇyapāpāsaṃbandhaḥ || 12 ||*

**From absorption in the Great Awakening: no connection with merit and demerit.**

**Vṛtti**

‘महाबोधः’ च ज्ञातृज्ञानज्ञेयविकल्पसंकल्पकालुष्यनिर्मुक्तो निःशमशमानिकेतनिर्धामधामप्रथात्मकः परतरज्ञानस्वभावः क्रमाक्रमोत्तीर्णत्वात् महागुरुभिः साक्षात्कृतः । तस्य ‘समावेशः’ अकरणक्रमेण यथास्थितसंनिवेशेन त्यागस्वीकारपरिहारतः सततमच्युतवृत्त्या तद्रूपेण स्फुरणम् ।

*‘mahābodhaḥ’ ca jñātṛjñānajñeyavikalpasaṃkalpakāluṣyanirmukto niḥśamaśamāniketanirdhāmadhāmaprathātmakaḥ paratarajñānasvabhāvaḥ kramākramottīrṇatvāt mahāgurubhiḥ sākṣātkṛtaḥ | tasya ‘samāveśaḥ’ akaraṇakrameṇa yathāsthitasaṃniveśena tyāgasvīkāraparihārataḥ satatam acyutavṛttyā tadrūpeṇa sphuraṇam |*

‘The Great Awakening’ is free of the stain of concepts and intentions about knower, knowing and known. It is the appearance of a calm beyond calm, a dwelling that is no dwelling, an abode that is no abode. Its nature is supreme knowledge. Because it transcends sequence and non-sequence, the great gurus realize it directly. ‘Absorption’ in it means shining forth in that form, constantly and without lapse. It uses no instrument, settles into things as they are, and avoids both rejecting and accepting.

तस्मात् ‘महाबोधसमावेशात्’ पुण्यपापयोः शुभाशुभलक्षणकर्मणोर्द्वयोः स्वफलद्वयवितरणशीलयोः ‘असंबन्धः’ असंश्लेषः असंयोगश्च अनवरतं जीवत एव वीरवरस्य अपश्चिमजन्मनः कस्यचित् सर्वकालमकृतकानुभवरसचर्वणसंतृप्तस्य भवभूमावेव बन्धमोक्षोभयोत्तीर्णमहामुक्तिः करतलामलकवत् स्थितेत्यर्थः ॥ १२ ॥

*tasmāt ‘mahābodhasamāveśāt’ puṇyapāpayoḥ śubhāśubhalakṣaṇakarmaṇor dvayoḥ svaphaladvayavitaraṇaśīlayoḥ ‘asaṃbandhaḥ’ asaṃśleṣaḥ asaṃyogaś ca anavarataṃ jīvata eva vīravarasya apaścimajanmanaḥ kasyacit sarvakālam akṛtakānubhavarasacarvaṇasaṃtṛptasya bhavabhūmāv eva bandhamokṣobhayottīrṇamahāmuktiḥ karatalāmalakavat sthitety arthaḥ || 12 ||*

Therefore, ‘from absorption in the Great Awakening’ there is ‘no connection’ (no clinging, no conjunction) with merit and demerit. These are the two kinds of action, auspicious and inauspicious, whose nature is to hand out their two kinds of fruit. A certain foremost hero, in his last birth, is ever satisfied with savouring the rasa of uncreated experience. For him, while still living and without pause, here on the very ground of existence, the great liberation beyond both bondage and release stands as plainly as a myrobalan fruit in the palm of his hand.

**Notes**

- *acyuta-* is *the KSTS reading (p. 15); the e-text's satatam ucyuta- is a typo*.

- *vīravara* (“foremost hero”) and *apaścimajanman* (“one in his last birth”) are standard Kaula/Krama terms for the liberated-while-living (*jīvanmukta*) adept.

### Sūtra 13 — The Discourse of Not-Telling (akathana-kathā)

**Lead-in**

स्वस्वरूपप्राप्तिपूर्वकं पुण्यपापतिरस्कारचर्चाक्रममुक्त्वा, इदानीं स्वरसिद्धमौनकथामुद्घाटयन्ति

*svasvarūpaprāptipūrvakaṃ puṇyapāpatiraskāracarcākramam uktvā, idānīṃ svarasiddhamaunakathām udghāṭayanti*

They have stated the sequence of reflection on setting merit and demerit aside, which follows from attaining one's own nature. Now they disclose the Discourse on the Silence that is accomplished by its own nature:

**Sūtra 13**

**अकथनकथाबलेन महाविस्मयमुद्राप्राप्त्या खस्वरता ॥ १३ ॥**

*akathanakathābalena mahāvismayamudrāprāptyā khasvaratā || 13 ||*

**By the power of the Discourse of Not-Telling, through attaining the Seal of Great Wonder: the state of khasvara.**

**Vṛtti**

अकथनकथाबलं गुरुमुखोपदिष्टसंप्रदायक्रमेण मनागिह चर्च्यते । अस्य अकारस्य हतानाहतानाहतहतानाहतहतोत्तीर्णतया चतुर्धोदितरूपस्य कथनं वक्त्राम्नायचर्चासंनिवेशनमित्यकथनम् ।

*akathanakathābalaṃ gurumukhopadiṣṭasaṃpradāyakrameṇa manāg iha carcyate | asya akārasya hatānāhatānāhatahatānāhatahatottīrṇatayā caturdhoditarūpasya kathanaṃ vaktrāmnāyacarcāsaṃniveśanam ity akathanam |*

‘The power of the Discourse of Not-Telling’ is discussed here briefly, following the tradition taught from the guru's mouth. This letter A (*akāra*) arises in four forms: struck, unstruck, unstruck-struck, and beyond unstruck-struck. Its ‘telling’ (*kathana*) is its placement in reflection on the oral transmission. Hence *a-kathana*, “the telling of A”.

तत्र हतस्तावत् कथ्यते — हृत्कण्ठताल्वादिस्थानकरणसंनिवेशैर्हतः अकारादिहकारपर्यन्तनानापदार्थावभासकः । अनाहतश्चास्वरमूलोल्लसितपरनादविस्फारस्तन्त्रीमध्यमास्वरसंकेतक आकण्ठकूपान्तादुपचारतः कृतप्रतिष्ठः ।

*tatra hatas tāvat kathyate — hṛtkaṇṭhatālvādisthānakaraṇasaṃniveśair hataḥ akārādihakāraparyantanānāpadārthāvabhāsakaḥ | anāhataś cāsvaramūlollasitaparanādavisphāras tantrīmadhyamāsvarasaṃketaka ākaṇṭhakūpāntād upacārataḥ kṛtapratiṣṭhaḥ |*

First, the struck is described. It is struck through the placement of places and organs (heart, throat, palate and so on), and makes the various things appear, from A to HA. The unstruck is the expansion of supreme resonance, rising from a root that has no sound (*asvara*). It is signalled by the middle tone of a [vibrating] string, and is figuratively said to be seated from the throat-well inward.

अनाहतहतश्च उभयाश्रितोन्मिषितोऽहतो विश्रान्तशष्कुलीश्रवणगोपनोद्भिन्नप्रथः श्रवणयुग्ममध्यवर्त्याकाशात् तत्त्वप्रतिबिम्बतत्त्वदेहतोऽपि हतोऽनाहतहतः । अनाहतहतोत्तीर्णश्च महानिरावरणधामसमुल्लसितोऽविकल्प ईषच्चलत्तात्मकमहास्पन्दप्रथमकोटिरूपः स्वरः संकोचविकासविरहात् परमविकासरूपः अस्पर्शधर्मानुच्चार्यमहामन्त्रप्रथात्मकः ।

*anāhatahataś ca ubhayāśritonmiṣito 'hato viśrāntaśaṣkulīśravaṇagopanodbhinnaprathaḥ śravaṇayugmamadhyavartyākāśāt tattvapratibimbatattvadehato 'pi hato 'nāhatahataḥ | anāhatahatottīrṇaś ca mahānirāvaraṇadhāmasamullasito 'vikalpa īṣaccalattātmakamahāspandaprathamakoṭirūpaḥ svaraḥ saṃkocavikāsavirahāt paramavikāsarūpaḥ asparśadharmānuccāryamahāmantraprathātmakaḥ |*

The unstruck-struck opens out resting on both. It is unstruck, yet its appearance breaks through when the ear-passages are closed and [attention] rests. It is also struck, from the space between the two ears and from the body of the principle that reflects the principles: hence “unstruck-struck”. Beyond unstruck-struck is Sound (*svara*). It rises in the great unveiled abode and is free of concepts. It is the first edge of the Great Vibration, whose nature is a slight movement. Because it has neither contraction nor expansion, it is supreme expansion. Its nature is the appearing of the great mantra that cannot be uttered, whose property is to be beyond touch.

तथा च अनाहतहतोत्तीर्णो यः स शृङ्गाटकाकारो रौद्रीस्वभावस्तुर्यः । अनाहतहतश्च अनच्ककलात्मकवक्त्रसंस्थानो वामारूपः सुषुप्तः । अनाहतश्च बाहुरूपाम्बिकाशक्तिर्या आगमे निरूपिता तत्स्वरूपः स्वप्नः । हतश्चायुधाकारो ज्येष्ठास्वभावो जाग्रत् । इत्येतच् चतुष्टयस्वभावस्य आद्यवर्णस्य कथनं पारम्पर्यमुखयुक्तिविशेषः ।

*tathā ca anāhatahatottīrṇo yaḥ sa śṛṅgāṭakākāro raudrīsvabhāvas turyaḥ | anāhatahataś ca anackakalātmakavaktrasaṃsthāno vāmārūpaḥ suṣuptaḥ | anāhataś ca bāhurūpāmbikāśaktir yā āgame nirūpitā tatsvarūpaḥ svapnaḥ | hataś cāyudhākāro jyeṣṭhāsvabhāvo jāgrat | ity etac catuṣṭayasvabhāvasya ādyavarṇasya kathanaṃ pāramparyamukhayuktiviśeṣaḥ |*

Accordingly, the one beyond unstruck-struck is shaped like a triangle (*śṛṅgāṭaka*). Its nature is Raudrī, and it is the Fourth. The unstruck-struck is shaped like a mouth made of the vowelless stroke (*anackakalā*). It has the form of Vāmā, and it is deep sleep. The unstruck is dream. Its nature is the power Ambikā, described in scripture as having the form of an arm. The struck is shaped like a weapon. Its nature is Jyeṣṭhā, and it is waking. The “telling” of the first letter, whose nature is this tetrad, is a particular method handed down by the mouth of the lineage.

तस्य बलं हतादिरूपत्रयोल्लसितानाहतहतोत्तीर्णरावस्फुरत्तारूपं वीर्यं तेन ‘अकथनकथाबलेन’ । तत्रैवमकथनं वाक्प्रपञ्चोत्तीर्णमकथनमेव कथनं संक्रमणक्रमेण निर्निकेतस्वरूपावधानं तदेव बलमकृतकस्फारसारम् । तेन संक्रमणं च मनागिह वितन्यते ।

*tasya balaṃ hatādirūpatrayollasitānāhatahatottīrṇarāvasphurattārūpaṃ vīryaṃ tena ‘akathanakathābalena’ | tatraivam akathanaṃ vākprapañcottīrṇam akathanam eva kathanaṃ saṃkramaṇakrameṇa nirniketasvarūpāvadhānaṃ tad eva balam akṛtakasphārasāram | tena saṃkramaṇaṃ ca manāg iha vitanyate |*

Its ‘power’ is the potency whose form is the pulsing of the cry beyond unstruck-struck, surging up from the three forms beginning with the struck. Hence ‘by the power of the Discourse of Not-Telling’. Read this way, not-telling is what transcends the whole expanse of speech. Not-telling itself is the telling: attention to one's own nature, which has no dwelling, by way of transmission (*saṃkramaṇa*). That is the power, the essence of uncreated expansion. So the transmission is briefly set out here.

प्राणपुर्यष्टकशून्यप्रमातृनिविष्टाभिमानविगलनेन निस्तरङ्गप्रविकचच्चिद्धामबद्धास्पदो दैशिकवरो निःस्पन्दानन्दसुन्दरपरमशून्यदृग्बलेन कार्यकरणकर्मनिरपेक्षतया यद् यत् किंचित् सर्वगतात्मस्वरूपप्रतिपत्तौ अवलोकयति तत् तत् परतरचिन्मयमेव सततं भवति — इति नास्त्यत्र सन्देहः ।

*prāṇapuryaṣṭakaśūnyapramātṛniviṣṭābhimānavigalanena nistaraṅgapravikacacciddhāmabaddhāspado daiśikavaro niḥspandānandasundaraparamaśūnyadṛgbalena kāryakaraṇakarmanirapekṣatayā yad yat kiṃcit sarvagatātmasvarūpapratipattau avalokayati tat tat parataracinmayam eva satataṃ bhavati — iti nāsty atra sandehaḥ |*

The foremost teacher (*daiśika*) has melted away the identification lodged in the knowing subjects of breath, of the subtle body (*puryaṣṭaka*) and of the void. He has made his seat in the waveless, fully blossoming abode of consciousness. His gaze is the supreme void, beautiful with motionless bliss. Through its power, needing no effect, instrument or act, whatever he looks upon in order to bring about realization of the all-pervading Self becomes, constantly, nothing but supreme consciousness. Of this there is no doubt.

तथा चान्यद् व्याख्यान्तरमाह — कथनं तावत् षड्दर्शनचतुराम्नायमेलापक्रमसमूहेषु पूजनक्रमोदितनियतानियतदेवताचक्रावलम्बनेन स्फुरति । इह पुनः पूज्यपूजकपूजनसंबन्धपरिहारेण श्रीमद्वातूलनाथादिसिद्धप्रवरवक्त्राम्नायदृशा सततसिद्धमहामरीचिविकास एव सर्वोत्तीर्णस्वरूपाविभिन्नः सर्वदैव सर्वत्र विराजते — इत्यकथनकथाबलं, तेन महाविस्मयप्राप्तिर्भवतीति संबन्धः ।

*tathā cānyad vyākhyāntaram āha — kathanaṃ tāvat ṣaḍdarśanacaturāmnāyamelāpakramasamūheṣu pūjanakramoditaniyatāniyatadevatācakrāvalambanena sphurati | iha punaḥ pūjyapūjakapūjanasaṃbandhaparihāreṇa śrīmadvātūlanāthādisiddhapravaravaktrāmnāyadṛśā satatasiddhamahāmarīcivikāsa eva sarvottīrṇasvarūpāvibhinnaḥ sarvadaiva sarvatra virājate — ity akathanakathābalaṃ, tena mahāvismayaprāptir bhavatīti saṃbandhaḥ |*

And he gives another interpretation. “Telling” operates in the six philosophies, the four transmissions and the sequences of the Gathering. It relies on circles of deities, limited and unlimited, set out in the sequences of worship. Here, however, the relation of worshipped, worshipper and worship is set aside. Following the vision of the oral transmission of the foremost Siddhas, beginning with the glorious Vātūlanātha, only the blossoming of the ever-accomplished Great Rays shines, always and everywhere. It is not different from the nature that transcends all. This is ‘the power of the Discourse of Not-Telling’, and through it comes the attainment of Great Wonder. That is how the sentence is construed.

‘महाविस्मयः’ च विगतो विनष्टः स्मयो मितामिताहंकारदर्पः सर्वोल्लङ्घनवृत्त्या स्वरूपानुप्रवेशः । अथ च महाविस्मयः स्वपरभेदविस्मरणात् झटिति निरन्तरनिरर्गलखेचरवृत्तिसमावेशः । सैव सर्वमुद्राणां क्रोडीकरणात् ‘मुद्रा’ तस्या मौनपदसमावेशमयता ।

*‘mahāvismayaḥ’ ca vigato vinaṣṭaḥ smayo mitāmitāhaṃkāradarpaḥ sarvollaṅghanavṛttyā svarūpānupraveśaḥ | atha ca mahāvismayaḥ svaparabhedavismaraṇāt jhaṭiti nirantaranirargalakhecaravṛttisamāveśaḥ | saiva sarvamudrāṇāṃ kroḍīkaraṇāt ‘mudrā’ tasyā maunapadasamāveśamayatā |*

‘Great Wonder’ (*mahā-vi-smaya*) means, first, that *smaya* (pride, the arrogance of ego, limited and unlimited) has gone (*vi-gata*) and perished. It is entry into one's own nature by the mode of leaping over everything. It also means sudden absorption into the uninterrupted, unbarred sky-roaming (*khecara*) mode, through forgetting (*vismaraṇa*) the distinction between self and other. That itself is the ‘Seal’ (*mudrā*), because it holds every seal within itself. It consists of absorption in the state of silence.

तया हेतुभूतया ‘खस्वरता’ त्रयोदशकथाकथनसामरस्यात्मकः खस्वरस्तस्य भावः सामरस्यप्रथनं भवतीत्यर्थः । खस्वरस्तु खमपि भावशून्यमपि स्वेन राति व्याप्नोति स्वीकरोति आदत्ते — इति खस्वरः ॥ १३ ॥

*tayā hetubhūtayā ‘khasvaratā’ trayodaśakathākathanasāmarasyātmakaḥ khasvaras tasya bhāvaḥ sāmarasyaprathanaṃ bhavatīty arthaḥ | khasvaras tu kham api bhāvaśūnyam api svena rāti vyāpnoti svīkaroti ādatte — iti khasvaraḥ || 13 ||*

With that as cause comes ‘the state of *khasvara*’. *Khasvara* is that whose nature is the fusion of the telling of the thirteen Discourses. Its state is the appearing of that fusion. *Khasvara* is so called because by its own power (*svena*) it seizes (*rāti*), that is, pervades, makes its own and takes up, even the sky (*kha*), even what is empty of being.

**Notes**

- The four forms of A are the parts of the written letter अ. Kaul's English (KSTS trans. p. 20) explains them graphically: the triangular head (Raudrī, the Fourth), the crescent “mouth” (Vāmā, deep sleep), the vertical arm (Ambikā, dream) and the horizontal “weapon” stroke (Jyeṣṭhā, waking). He cites the *Mahānayaprakāśa* (p. 30) for the same correlation.

- *akathana-kathā* puns on *a-kathana*, “not-telling” and “the telling of A”. Both readings run through the commentary.

- *khasvara* is etymologized as *kha + sva + rā* (“that which by its own seizes the sky”). It is also a play on *khecara* (“sky-roaming”) and on *svara* (Sound) of sūtra 7.

- *āha* (“he says”) introduces the second interpretation without naming anyone. It may refer to an earlier authority, or be the commentator's way of introducing his own alternative.

- *pratipattau* *emends prattipattau, a misprint in KSTS itself (p. 17) that the e-text copies. vaktrāmnāyaḥ (in the closing prose) is the KSTS reading (p. 19); the e-text has vaktrāmnyāyaḥ. Both are in the corrections register*.

- The gloss on the unstruck-struck (*viśrāntaśaṣkulī…*, *tattvapratibimbatattvadeha…*) is the hardest passage in the text, and its rendering here is provisional. Kaul's construal of it, and of asvara-, is in the apparatus below.

**Apparatus** · vns.13-a1 · construal, open

```yaml
visarga: apparatus/1
id: vns.13-a1
segment: vns.13
part: commentary
lemma: "anāhataś cāsvaramūlollasitaparanādavisphāras"
kind: construal
status: open
readings:
  - text: "anāhataś cāsvaramūlollasitaparanādavisphāras"
    sigla: [K, M]
renderings:
  - status: in_text
    en: "the expansion of supreme resonance, rising from a root that has no sound (asvara)"
    construal: "a-svara = 'soundless'"
    credit: "Visarga draft"
  - status: on_record
    en: "that enlargement of the lofty sound which is based primarily on the a sound"
    construal: "a-svara = 'the vowel a'. This fits a passage about the letter A."
    credit: "Kaul 1923, tr. p. 19"
```

**Apparatus** · vns.13-a2 · construal, open

```yaml
visarga: apparatus/1
id: vns.13-a2
segment: vns.13
part: commentary
lemma: "viśrāntaśaṣkulīśravaṇagopanodbhinnaprathaḥ śravaṇayugmamadhyavartyākāśāt tattvapratibimbatattvadehato 'pi hato"
kind: construal
status: open
readings:
  - text: "viśrāntaśaṣkulīśravaṇagopanodbhinnaprathaḥ śravaṇayugmamadhyavartyākāśāt tattvapratibimbatattvadehato 'pi hato"
    sigla: [K, M]
renderings:
  - status: in_text
    en: "its appearance breaks through when the ear-passages are closed and [attention] rests. It is also struck, from the space between the two ears and from the body of the principle that reflects the principles"
    credit: "Visarga draft"
  - status: on_record
    en: "perceptible only when the ear, with its self-centred tympanum, is closed. It is also struck as it comes in touch with the body, which, in essence, represents all categories, when reaching the ether situated in the middle of each ear"
    construal: "tattvapratibimba-tattvadeha = 'the body, which reflects all the tattvas'"
    credit: "Kaul 1923, tr. p. 19"
```

**Apparatus** · vns.13-a3 · emendation, settled

```yaml
visarga: apparatus/1
id: vns.13-a3
segment: vns.13
part: commentary
lemma: "pratipattau"
kind: emendation
status: settled
readings:
  - text: "pratipattau"
    sigla: [em.]
    adopted: true
  - text: "prattipattau"
    sigla: [K, M]
    note: "Misprint in KSTS p. 17 (checked)."
```

## Conclusion and colophons

The commentary closes by repeating the frame: the Yoginīs revealed the sūtras at a Great Gathering, and the commentator wrote only “a little”.

षड्दर्शनचातुराम्नायिकसर्वमेलापकथात्रयोदशकथासाक्षात्कारोपदेशभङ्ग्यानुत्तरपदाद्वयतया कस्यचिदवधूतस्य पीठेश्वरीभिर्महामेलापसमये सूत्रोपनिबद्धो वक्त्राम्नायः प्रकाशितः । तस्यैवेह मनाक् सतामवबोधार्थमस्माभिर्वृत्तिरियं कृता इति शिवम् ।

*ṣaḍdarśanacāturāmnāyikasarvamelāpakathātrayodaśakathāsākṣātkāropadeśabhaṅgyānuttarapadādvayatayā kasyacid avadhūtasya pīṭheśvarībhir mahāmelāpasamaye sūtropanibaddho vaktrāmnāyaḥ prakāśitaḥ | tasyaiveha manāk satām avabodhārtham asmābhir vṛttir iyaṃ kṛtā iti śivam |*

At the time of the Great Gathering, the Mistresses of the Seats revealed to a certain *avadhūta* the oral transmission bound up in sūtras. They revealed it as nonduality with the unsurpassed state, in the form of teaching the direct realization of the thirteen Discourses. These rise above the six philosophies, the four transmissions and every discourse of the Gathering. On that same transmission we have composed this brief commentary, for the understanding of the good. Śivam.

इति परमरहस्यं वाग्विकल्पौघमुक्तं भवविभवविभागभ्रान्तिमुक्तेन सम्यक् । कृतमनुपममुच्चैः केनचिच्चिद्विकासादकलितपरसत्तासाहसोल्लासवृत्त्या ॥

*iti paramarahasyaṃ vāgvikalpaughamuktaṃ / bhavavibhavavibhāgabhrāntimuktena samyak | kṛtam anupamam uccaiḥ kenacic cidvikāsād / akalitaparasattāsāhasollāsavṛttyā ||*

So this supreme secret, free of the flood of verbal concepts and without equal, has been set forth in full by someone freed from the delusion that divides existence from its manifestations. He did it through the expansion of consciousness, by the surging mode of the Sudden, the supreme Being that cannot be measured.

समाप्तेयं श्रीमद्वातूलनाथसूत्रवृत्तिः । कृतिः श्रीमदनन्तशक्तिपादानाम् ।

*samāpteyaṃ śrīmadvātūlanāthasūtravṛttiḥ | kṛtiḥ śrīmadanantaśaktipādānām |*

Here ends the commentary on the Sūtras of the glorious Vātūlanātha, the work of the venerable Anantaśaktipāda.

श्रीमत्प्रतापभूभर्तुराज्ञया प्रीतये सताम् । मधुसूदनकौलेन संपाद्येयं प्रकाशिता ॥

*śrīmatpratāpabhūbhartur ājñayā prītaye satām | madhusūdanakaulena saṃpādyeyaṃ prakāśitā ||*

By order of the glorious King Pratāp [Singh], for the delight of the good, this has been edited and published by Madhusūdan Kaul.

**Notes**

- The closing verse is a *mālinī*. Like maṅgala v. 6 it leaves the author unnamed (*kenacit*). The name Anantaśaktipāda appears only in the prose colophon.

- The last verse is the editor's colophon, not part of the work. It records the KSTS edition's publication under Mahārāja Pratap Singh of Jammu and Kashmir.

## Glossary and textual notes

The recurring terms are translated the same way throughout, as in the table below. Changes to the e-text and open questions follow.

### Key terms

| Sanskrit | Translation used | Where |

|---|---|---|

| sāhasa, mahāsāhasa | the Sudden, the Great Sudden | maṅgala, s. 1 |

| svarūpa | one's own nature | passim |

| anavakāśa, niravakāśa | that leaves no room | intro, s. 4, 9 |

| aniketa, nirniketa | without dwelling | passim |

| ghaṭṭana, saṃghaṭṭa | friction, striking together; union | maṅgala, s. 1, 5 |

| ghasmara | all-devouring | s. 1, 9, 10 |

| alaṃgrāsa | sufficient devouring | s. 2, 9, 10 |

| udyoga, avabhāsa, carvaṇa, viśrānti | effort, appearance, chewing, rest | s. 9, 10 |

| sāmarasya | fusion | passim |

| samāveśa | absorption | passim |

| melāpa, mahāmelāpa | the Gathering, the Great Gathering | intro, s. 5, 13 |

| pīṭheśvarī | Mistress of the Seats | intro, conclusion |

| kathā | Discourse | passim |

| svara | Sound (also “vowel”) | s. 7, 13 |

| hata / anāhata | struck / unstruck | s. 7, 13 |

| mahāmarīci | the Great Rays | s. 10, 13 |

| khasvara, khasvaratā | khasvara (left in Sanskrit) | s. 13 |

| sṛṣṭi, sthiti, saṃhāra, mahāsaṃhāra | Emission, Maintenance, Withdrawal, Great Withdrawal | s. 6, 8, 9 |

### Apparatus format

There are 8 apparatus blocks, one wherever a reading or a construal is unclear. Each is a fenced yaml block headed visarga: apparatus/1, placed after the notes of its sūtra. The importer can read them directly, and in the doc they act as visible markers. The fields follow the site's existing schema (src/db/schema.ts).

| Field | Meaning | Maps to |

|---|---|---|

| id | Stable id, vns.<segment>-a<n> | apparatus entry / rendering key |

| segment | vns.mangala.1–6, vns.intro, vns.1–vns.13, vns.colophon (same pattern as ph.*) | segments.key |

| part | verse (the sūtra or verse), introduction (the lead-in), commentary | sanskrit_blocks.role |

| lemma | The exact IAST string in the edition line; its offset is the anchor | apparatus_entries.anchor |

| kind | variant (witnesses differ), emendation (editors depart from every witness), division (word division of an undivided print), construal (one text, several ways of reading it) | apparatus_entries.kind; source_corrections |

| status | open (an editor's decision is still needed) or settled | flag in the reader and Desk |

| readings[] | Sanskrit readings: text, sigla, adopted, note | apparatus_entries.groups [{sigla, text}] |

| renderings[] | English renderings: en, status, credit, construal, note | renderings (in_text / on_record / declined) |

The site's apparatus enum has only variant, ksts and gap-tail so far. Until emendation, division and construal are added, the importer can store those as variant and keep the kind in the note. In the reader, an open item should mark its lemma. Renderings that are on_record appear in the margin as “Also weighed: ‘…’” with their credit, as board 27 shows, and declined ones stay in the Desk.

**Sigla**

| Siglum | Witness |

|---|---|

| K | KSTS 39 printed text, ed. Madhusūdan Kaul (1923) |

| K[ ] | Words Kaul supplied in square brackets |

| Kt | What Kaul's English translation (KSTS 39) shows he read |

| M | Muktabodha e-text M00099 (rev. 0, 2006) |

| em. | Emendation by the Visarga editors |

| conj. | Conjecture by the Visarga editors |

| A, B, C | Kaul's Śāradā manuscripts; not available, so never cited directly |

### Corrections register

These are departures from the e-text that need no editorial decision. They are in the importer's source_corrections shape. Every e-text typo was checked against the KSTS pages in the scan.

```yaml
visarga: corrections/1
source: muktabodha-m00099
corrections:
  - {segment: vns.mangala.4, kind: etext-typo, from: "sarvavṛtīnāṃ", to: "sarvavṛttīnāṃ", note: "KSTS p. 1."}
  - {segment: vns.mangala.4, kind: etext-typo, from: "tisṭhāmy", to: "tiṣṭhāmy", note: "KSTS p. 1."}
  - {segment: vns.1, kind: sandhi, from: "kadācit akasmād", to: "kadācid akasmād", note: "Word division."}
  - {segment: vns.3, kind: etext-typo, from: "unmudya", to: "unmudrya", note: "KSTS p. 4."}
  - {segment: vns.4, kind: etext-typo, from: "ākāśatattvatya", to: "ākāśatattvasya", note: "KSTS p. 5."}
  - {segment: vns.4, kind: normalization, from: "vākcchrotra", to: "vākśrotra", note: "KSTS p. 5 prints vākchrotra."}
  - {segment: vns.4, kind: normalization, from: "pranāḍikā", to: "praṇāḍikā", note: "KSTS p. 5 prints pranāḍikā."}
  - {segment: vns.5, kind: sandhi, from: "mahāmelāpasyāhantedantātmaka", to: "mahāmelāpasya ahantedantātmaka", note: "Word division."}
  - {segment: vns.6, kind: etext-typo, from: "shitir", to: "sthitir", note: "KSTS p. 8."}
  - {segment: vns.6, kind: normalization, from: "sannyāsāt", to: "saṃnyāsāt", note: ""}
  - {segment: vns.7, kind: etext-typo, from: "draṣṭṭasvabhāvā", to: "draṣṭṛsvabhāvā", note: "KSTS p. 9."}
  - {segment: vns.11, kind: sandhi, from: "nikhilavyāpakatvāt aśeṣa", to: "nikhilavyāpakatvād aśeṣa", note: "Word division."}
  - {segment: vns.12, kind: etext-typo, from: "satatamucyutavṛttyā", to: "satatam acyutavṛttyā", note: "KSTS p. 15."}
  - {segment: vns.13, kind: etext-typo, from: "uddhāṭayanti", to: "udghāṭayanti", note: "KSTS p. 15 seems to print udghāṭ-; the conjunct is unclear in the scan."}
  - {segment: vns.13, kind: normalization, from: "śṛmgāṭaka", to: "śṛṅgāṭaka", note: ""}
  - {segment: vns.colophon, kind: etext-typo, from: "vaktrāmnyāyaḥ", to: "vaktrāmnāyaḥ", note: "KSTS p. 19."}
```

### Open items

- vns.intro-a1: decide who is taught, and what *ucchuṣmapādaugha* is.

- vns.3-a1: confirm the division *-dharmā nibandhakaḥ*.

- vns.4-a1: keep the emendation, or read the printed compound.

- vns.11-a1: confirm the long ā in KSTS p. 14 against a sharper copy.

- vns.13-a1, a2: weigh Kaul's construals against the draft.

- vns.13: confirm *udghāṭayanti* in KSTS p. 15.

- Look for manuscripts A, B, C or any other Śāradā witness.

- Teach the Visarga importer to read visarga: apparatus/1 and visarga: corrections/1 blocks.
