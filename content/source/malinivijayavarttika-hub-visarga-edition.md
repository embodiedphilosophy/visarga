# Mālinīvijayavārttika: Visarga Edition

Front matter, registers and indexes ·  ·

## Introduction

The *Mālinīvijayavārttika* (MVV) is Abhinavagupta's verse commentary on the *Mālinīvijayottaratantra* (MVUT), the scripture he names in the *Tantrāloka* as the essence of the Trika. A *vārttika* does more than gloss. It takes a few lines of the root text and uses them to set out a whole system, and the MVV does this on a large scale.

**Kāṇḍa I (1.1–1.1135)** opens with the benediction and the lineage of teachers (1.1–1.13) and then sets out the root verse (1.14). Nearly the whole Kāṇḍa unfolds that verse. Abhinava treats the descent of scripture from one undivided awareness and the five faces of Śiva. He sets the Śiva, Rudra and Bhairava scriptures in order and places the Trika at their head. A long epistemological section argues that every means of knowledge (*pramāṇa*) is finally perception, the self-shining of awareness. It examines the senses, inference, verbal cognition, and the views of Lollaṭa and others on time, doubt and desire. The Kāṇḍa then turns to the tattvas, the phonemes and the sixteen digits, the wheels of consciousness, the seven knowers, the five states and the six paths. It ends with karma, rebirth and initiation, and a closing verse relating the MVUT's first seventeen chapters to its eighteenth.

**Kāṇḍa II (2.1–2.335)** takes up that eighteenth chapter on practice and reasoning. It covers the heart and the syllable SAUḤ and the states of bliss. It describes the subtle yogic sequence of the threshold, the three liṅgas and the yoginī's mouth, and then the 'means that is no means'. It reviews the outer rites of worship, *japa*, oblation, meditation and seal. A sustained argument against the Saiddhāntika view of impurity (*mala*) as a substance follows, with initiation reconceived without it. The Kāṇḍa ends on awareness as guru and scripture, qualification (*adhikāra*) and the other schools, and the closing verses and colophon.

### How this edition is laid out

The edition sits in three linked docs:

- **Kāṇḍa I**: verses 1.1–1.1135, with its own corrections register and open questions.

- **Kāṇḍa II**: verses 2.1–2.335 and the colophon, with its own register and open questions.

- **This doc**: front matter, the outline of both Kāṇḍas, a single combined corrections register, a single combined list of open questions, a glossary and an index of works cited.

Each verse is given in Devanagari and IAST, with an English translation, notes, and (where a reading or construal is in question) a YAML apparatus entry in the Visarga format. The two Kāṇḍa docs hold the text. The two verse docs are not physically merged: together they run to some 1,470 verses with notes and apparatus, past the practical size of one doc, so this hub joins them. The combined register and questions list here are the master copies. The per-Kāṇḍa lists remain as working records.

Further reading: Jürgen Hanneder, *Abhinavagupta's Philosophy of Revelation* (Groningen, 1998), an edition and annotated translation of the opening of Kāṇḍa I.

## Witnesses and sigla

The text rests on two witnesses to the one printed edition, Madhusūdan Kaul's KSTS edition, together with the variant readings Kaul printed in his footnotes.

| Siglum | Witness | How it is cited |

|---|---|---|

| **M** | The Muktabodha Digital Library e-text (m00158) of the KSTS edition. It is the base for transcription. M brings Kaul's footnote readings into the verse line in square brackets, often with *iti pāṭhaḥ*. | By verse number. M's own slips (dropped *akṣaras*, misprinted verse numbers) are corrected silently in the text and logged as *etext-typo* or *numbering* in the register. |

| **S** | The printed edition (121 pages) in the VISARGA folder, read from page images. Kāṇḍa II ends on p. 112. | By page ("S p. 64"). Every M slip is checked against S before it is corrected. Where S itself misprints, the entry is logged as *source-typo*. |

| **Kfn** | Kaul's footnote variants, as M and S transmit them. Kaul does not identify the manuscripts behind them. | Recorded in the apparatus. Adopted only where sense or metre requires, and logged as *kfn-adopted*. |

### Conventions

- **Text.** Where M and S agree, the text follows them unless it is corrupt. A conjecture or emendation is always marked in the apparatus and logged in the register. Bracketed corrections that both witnesses print, such as *pravṛttau (ttyai)*, are adopted and logged as *bracketed-reading*. Kaul's glosses and footnotes are moved out of the verse line into the notes or the apparatus.

- **Lacunae.** These are shown as … and logged as *lacuna*. Verses marked doubtful (?) in both witnesses are translated for their general sense and listed under open questions.

- **Apparatus.** Each entry is a YAML block (visarga: apparatus/1) with an id (mvv.<kāṇḍa>.<verse>-a<n>), a lemma, the readings with their sigla, renderings with a status (*in_text*, *declined*, *alternative*), and a status for the problem as a whole (*settled*, *provisional*, *open*).

- **Register.** The corrections register (visarga: corrections/1) records every departure from M. Each entry gives the segment, kind, the reading changed, the reading adopted, and a note citing the S page.

- **Verse numbers** follow KSTS. Where M and S both skip numbers (1.594–1.596), the gap is kept and noted.

## Outline of the two Kāṇḍas

The section titles are those used in the verse docs. Each Kāṇḍa heading links to its doc; within a doc, the outline panel jumps to any section.

### Kāṇḍa I

- **1.1–1.14**: maṅgala, the teachers and the root verse

- **1.15–1.36**: the root verse begins to unfold

- **1.37–1.51**: the light unfolds into scripture

- **1.52–1.68**: time, and awareness as light

- **1.69–1.84**: the one light

- **1.85–1.98**: the powers of the one light

- **1.99–1.124**: time, and the place of duality

- **1.125–1.142**: simultaneity and the three times

- **1.143–1.159**: resting in the present

- **1.160–1.181**: the upper stream, the Trika and the five faces

- **1.182–1.205**: intuition, the initiated, and powers that nourish difference

- **1.206–1.229**: the faces of Śiva, the God's sleep, and why the teaching repeats

- **1.230–1.248**: dispassion and the pull of enjoyment

- **1.249–1.270**: Sadyojāta, the face of withdrawal

- **1.271–1.291**: Vāma, and the yoga of desire

- **1.292–1.322**: the power of action, and the argument from cooking

- **1.323–1.346**: against the Naiyāyika agent

- **1.347–1.369**: Aghora, the garland of phonemes and the great creation

- **1.370–1.393**: the Śiva, Rudra and Bhairava scriptures

- **1.394–1.420**: the Trika, the descent of scripture, and awareness as the only cause

- **1.421–1.435**: the word, awareness and the means of knowledge

- **1.436–1.461**: perception, and the contact of self, mind and senses

- **1.462–1.492**: the mind, and the ear as space

- **1.493–1.513**: touch, the eye's rays and the lamp

- **1.514–1.538**: taste, smell, and the organs of action

- **1.539–1.561**: the remaining organs, and the limits of sense-contact

- **1.562–1.580**: inference and the universal

- **1.581–1.604**: universals, clarity and the limits of inference

- **1.605–1.627**: the one light as perception

- **1.628–1.645**: non-duality and the other schools

- **1.646–1.662**: the tattvas, from Sāṃkhya to Bhairava

- **1.663–1.688**: time, the knower and the descent of power

- **1.689–1.713**: a descent without cause; perception as the one means

- **1.714–1.736**: inference folded into perception

- **1.737–1.760**: word, comparison and the result of knowing

- **1.761–1.778**: Narasiṃha and Lollaṭa

- **1.779–1.793**: doubt, conjecture and desire as means of knowledge

- **1.794–1.815**: niyati as scripture; the critique of time

- **1.816–1.844**: time as absence; the sheaths and primal matter

- **1.845–1.871**: further views; the series of knowers

- **1.872–1.889**: the higher tattvas and the sixteen digits

- **1.890–1.910**: emission, the consonants and the goddess of consciousness

- **1.911–1.929**: the enclosing, teaching and predication

- **1.930–1.953**: the wheels of consciousness

- **1.954–1.977**: the seven knowers

- **1.978–1.997**: the seven powers, the sixteen moments and the three means

- **1.998–1.1017**: the five states and the six paths

- **1.1018–1.1047**: phonemes, convention and the dream of the world

- **1.1048–1.1061**: creation without place, time or moment

- **1.1062–1.1091**: karma as awareness and the offerings to the dead

- **1.1092–1.1121**: rebirth, the other world and initiation

- **1.1122–1.1135**: initiation as rite, and the close of Kāṇḍa I

### Kāṇḍa II

- **2.1–2.18**: the eighteenth chapter, practice and reasoning

- **2.19–2.34**: the heart, SAUḤ and the states of bliss

- **2.35–2.56**: the states of bliss and the goddess reached in the heart

- **2.57–2.79**: trembling at the threshold and the three liṅgas

- **2.80–2.101**: closing, the yoginī's mouth and the full tank

- **2.102–2.123**: the means that is no means

- **2.124–2.151**: worship, japa, oblation, meditation and seal

- **2.152–2.168**: purity, initiation and the covering of the self

- **2.169–2.186**: impurity as a substance refuted

- **2.187–2.216**: karma and māyā refuted

- **2.217–2.235**: initiation without impurity

- **2.236–2.253**: the moon of knowledge, and the touchstone of awareness

- **2.254–2.277**: awareness as guru and scripture

- **2.278–2.305**: qualification and the other schools

- **2.306–2.335**: the guru, the non-dual and the closing verses

## Combined corrections register

This is the master register for the whole text: every departure from M in both Kāṇḍas, in verse order within each Kāṇḍa. The kinds are *etext-typo* (M's slip, corrected from S), *source-typo* (a misprint in S, where M is right), *numbering*, *division*, *orthography*, *bracketed-reading*, *variant* or *variant-adopted*, *kfn-adopted*, *metrical-supplement*, *emendation*, *conjecture*, *lacuna*, *verse-division* and *editorial-note*. Where an apparatus entry exists, the note gives its id.

```yaml
visarga: corrections/1
source: muktabodha-m00158
scope: mvv.1.1–mvv.2.335
corrections:
  # Kāṇḍa I
  - {segment: mvv.1.1, kind: etext-typo, from: "vamalakalāśraya", to: "vimalakalāśraya", note: "S p. 1."}
  - {segment: mvv.1.8, kind: etext-typo, from: "śrimal", to: "śrīmal", note: "S p. 1."}
  - {segment: mvv.1.20-1.30, kind: editorial-note, from: "Kfn bracketed in the verse line", to: "moved to notes", note: "KSTS footnotes at 1.20, 1.22, 1.28, 1.30 and 1.35."}
  - {segment: mvv.1.21, kind: etext-typo, from: "-dṛktayam", to: "-dṛktrayam", note: "S p. 2."}
  - {segment: mvv.1.22, kind: source-typo, from: "garavaḥ (S)", to: "guravaḥ", note: "Misprint in S p. 2; M correct."}
  - {segment: mvv.1.28, kind: numbering, from: "||18||", to: "||28||", note: "S p. 3; verse sequence."}
  - {segment: mvv.1.37, kind: etext-typo, from: "-vaicitya-", to: "-vaicitrya-", note: "S p. 4."}
  - {segment: mvv.1.40, kind: etext-typo, from: "tūchalad-", to: "tūcchalad-", note: "S p. 4."}
  - {segment: mvv.1.41-1.65, kind: editorial-note, from: "Kfn bracketed in the verse line", to: "moved to apparatus", note: "KSTS footnotes at 1.41, 1.42, 1.43, 1.50, 1.54, 1.55, 1.59 and 1.65."}
  - {segment: mvv.1.53, kind: etext-typo, from: "kālatatvasya", to: "kālatattvasya", note: "S p. 5."}
  - {segment: mvv.1.62, kind: etext-typo, from: "samāviṣaṭaś", to: "samāviṣṭaś", note: "S p. 5."}
  - {segment: mvv.1.66, kind: etext-typo, from: "pakāśaṃ", to: "prakāśaṃ", note: "S p. 6."}
  - {segment: mvv.1.71, kind: etext-typo, from: "paṭhaṃ", to: "paṭaṃ", note: "S p. 6."}
  - {segment: mvv.1.76, kind: etext-typo, from: "svātantyāc", to: "svātantryāc", note: "S p. 6."}
  - {segment: mvv.1.78, kind: etext-typo, from: "mābhud", to: "mābhūd", note: "S p. 6."}
  - {segment: mvv.1.81, kind: etext-typo, from: "vāliśaḥ", to: "bāliśaḥ", note: "S p. 7."}
  - {segment: mvv.1.81, kind: division, from: "svāṃśuśubhritāśeṣa bhūr", to: "svāṃśuśubhritāśeṣabhūr", note: "One compound; S p. 7 (which drops the anusvāra)."}
  - {segment: mvv.1.87-1.98, kind: editorial-note, from: "Kfn bracketed in the verse line", to: "moved to apparatus", note: "KSTS footnotes at 1.87 and 1.98."}
  - {segment: mvv.1.90, kind: etext-typo, from: "tatvādi", to: "tattvādi", note: "S p. 7."}
  - {segment: mvv.1.91, kind: numbering, from: "||81||", to: "||91||", note: "S p. 7; verse sequence."}
  - {segment: mvv.1.94, kind: source-typo, from: "saṃkā (S)", to: "saikā", note: "Misprint in S p. 8; M correct."}
  - {segment: mvv.1.107, kind: etext-typo, from: "tatvānāṃ", to: "tattvānāṃ", note: "S p. 9."}
  - {segment: mvv.1.109-1.152, kind: editorial-note, from: "Kfn bracketed in the verse line", to: "moved to notes and apparatus", note: "KSTS footnotes at 1.109, 1.120 (a long commentary on Stavacintāmaṇi 71), 1.133 and 1.152."}
  - {segment: mvv.1.130, kind: etext-typo, from: "svaśāstraśeṣu", to: "svaśāstradeśeṣu", note: "S p. 11; M drops a syllable."}
  - {segment: mvv.1.148, kind: etext-typo, from: "citsuddhā-", to: "citsudhā-", note: "S p. 12."}
  - {segment: mvv.1.165, kind: etext-typo, from: "bhāpitāny", to: "bhāṣitāny", note: "S p. 13."}
  - {segment: mvv.1.171, kind: source-typo, from: "śāstrātmatatāṃ (S)", to: "śāstrātmatāṃ", note: "Misprint in S p. 14; M correct."}
  - {segment: mvv.1.173-1.229, kind: editorial-note, from: "Kfn bracketed in the verse line", to: "moved to apparatus", note: "KSTS footnotes at 1.173, 1.185, 1.190 (two), 1.208, 1.211, 1.212, 1.216, 1.218, 1.222, 1.226, 1.228 (two) and 1.229 (two)."}
  - {segment: mvv.1.174, kind: etext-typo, from: "māyātatva", to: "māyātattva", note: "S p. 14."}
  - {segment: mvv.1.203, kind: etext-typo, from: "bhīnnaṃ", to: "bhinnaṃ", note: "S p. 16."}
  - {segment: mvv.1.214, kind: editorial-note, from: "[nirmalecchāmayatāyogāt]", to: "moved to notes", note: "Kaul's gloss in the verse line."}
  - {segment: mvv.1.221, kind: etext-typo, from: "tvedam", to: "tv idam", note: "S p. 17."}
  - {segment: mvv.1.222, kind: editorial-note, from: "[niyatirnāma yasyāḥ sā]", to: "moved to notes", note: "Kaul's gloss in the verse line."}
  - {segment: mvv.1.238-1.288, kind: editorial-note, from: "Kfn bracketed in the verse line", to: "moved to notes and apparatus", note: "KSTS footnotes at 1.238, 1.244, 1.250, 1.257, 1.261, 1.271, 1.274, 1.275, 1.285, 1.286 and 1.288."}
  - {segment: mvv.1.249, kind: source-typo, from: "prakṛti (S)", to: "prakṛta", note: "Misprint in S p. 19; M correct."}
  - {segment: mvv.1.263, kind: etext-typo, from: "sṛtiḥ", to: "sṛṣṭiḥ", note: "S p. 20."}
  - {segment: mvv.1.273, kind: etext-typo, from: "svabodhaśatsudrekeṇa", to: "svabodhaśaktyudrekeṇa", note: "S p. 21."}
  - {segment: mvv.1.293-1.367, kind: editorial-note, from: "Kfn bracketed in the verse line", to: "moved to apparatus", note: "KSTS footnotes at 1.293, 1.299, 1.300, 1.313, 1.315, 1.316, 1.317, 1.321, 1.327, 1.329, 1.339, 1.342, 1.343, 1.345, 1.352, 1.362, 1.363 and 1.367."}
  - {segment: mvv.1.297, kind: conjecture, from: "pākena (M, S)", to: "pāko na", note: "Apparatus mvv.1.297-a1."}
  - {segment: mvv.1.327, kind: conjecture, from: "saṃstaḥ (M, S)", to: "saṃsthau", note: "Apparatus mvv.1.327-a1."}
  - {segment: mvv.1.332, kind: etext-typo, from: "tamya", to: "tasya", note: "S p. 25."}
  - {segment: mvv.1.344, kind: etext-typo, from: "īśvarasyapi", to: "īśvarasyāpi", note: "S p. 26."}
  - {segment: mvv.1.370-1.426, kind: editorial-note, from: "Kfn bracketed in the verse line", to: "moved to apparatus", note: "KSTS footnotes at 1.370, 1.374 (two), 1.375, 1.378, 1.383, 1.389, 1.392, 1.393, 1.396, 1.406, 1.408, 1.409, 1.413, 1.416, 1.417, 1.418 and 1.426."}
  - {segment: mvv.1.374, kind: editorial-note, from: "[tathā hi prathamam … samullāsitam]", to: "moved to notes", note: "Kaul's prose gloss on the ten Śiva classes."}
  - {segment: mvv.1.389, kind: numbering, from: "||379|| (S)", to: "||389||", note: "Misnumbered in S p. 29; M correct."}
  - {segment: mvv.1.398, kind: etext-typo, from: "rūḍhābhyamubhya", to: "rūḍhāny amuṣya", note: "S p. 30."}
  - {segment: mvv.1.404, kind: source-typo, from: "suśilāvaraṇe (S)", to: "suśivāvaraṇe", note: "Misprint in S p. 31; M correct."}
  - {segment: mvv.1.412, kind: etext-typo, from: "sāravidhodhaika-", to: "sāravibodhaika-", note: "S p. 31."}
  - {segment: mvv.1.419, kind: etext-typo, from: "sahet", to: "saheta", note: "S p. 32; metre."}
  - {segment: mvv.1.433, kind: etext-typo, from: "gṛhyatī", to: "gṛhṇatī", note: "S p. 33."}
  - {segment: mvv.1.439-1.502, kind: editorial-note, from: "Kfn bracketed in the verse line", to: "moved to apparatus", note: "KSTS footnotes at 1.439, 1.457, 1.460, 1.471, 1.475, 1.484, 1.486, 1.490, 1.492, 1.494 (two), 1.496 and 1.502."}
  - {segment: mvv.1.442, kind: etext-typo, from: "vruvan", to: "bruvan", note: "S p. 33."}
  - {segment: mvv.1.470, kind: etext-typo, from: "cātmanoyogo", to: "cātmamanoyogo", note: "S p. 35."}
  - {segment: mvv.1.477, kind: source-typo, from: "ya(ku)taḥ (M, S)", to: "kutaḥ", note: "Both witnesses print the bracketed correction."}
  - {segment: mvv.1.485, kind: etext-typo, from: "-svātantyo-", to: "-svātantryo-", note: "S p. 36."}
  - {segment: mvv.1.517-1.577, kind: editorial-note, from: "Kfn bracketed in the verse line", to: "moved to apparatus", note: "KSTS footnotes at 1.517, 1.525, 1.539, 1.558, 1.563, 1.568 and 1.577."}
  - {segment: mvv.1.520, kind: etext-typo, from: "tatrendriaya-", to: "tatrendriya-", note: "S p. 39."}
  - {segment: mvv.1.566, kind: etext-typo, from: "agrer … prayakṣād", to: "agner … pratyakṣād", note: "S p. 42; two slips."}
  - {segment: mvv.1.575, kind: etext-typo, from: "vālān", to: "bālān", note: "S p. 43."}
  - {segment: mvv.1.577, kind: etext-typo, from: "tupyati", to: "tuṣyati", note: "S p. 43."}
  - {segment: mvv.1.589, kind: kfn-adopted, from: "bhāt svarūpataḥ", to: "bhāsvarūpataḥ", note: "Matches the reply at 1.590; apparatus mvv.1.589-a1."}
  - {segment: mvv.1.594-1.596, kind: numbering, from: "no text", to: "no text", note: "M and S both jump from 593 to 597 (S p. 44); the gap goes back to KSTS."}
  - {segment: mvv.1.609, kind: kfn-adopted, from: "devadevāṃśaḥ", to: "dehadehāṃśaḥ", note: "Apparatus mvv.1.609-a1."}
  - {segment: mvv.1.615, kind: etext-typo, from: "paricaryate", to: "paricarcyate", note: "S p. 46."}
  - {segment: mvv.1.637, kind: etext-typo, from: "ca cāpy", to: "na cāpy", note: "S p. 47."}
  - {segment: mvv.1.653, kind: variant-adopted, from: "sadetyuṅkuraḥ", to: "sadety uddhuraḥ", note: "S p. 49; M is probably a slip. Apparatus mvv.1.653-a1."}
  - {segment: mvv.1.654, kind: numbering, from: "no number in M", to: "654", note: "S p. 49."}
  - {segment: mvv.1.660, kind: numbering, from: "no number in M or S", to: "660", note: "Number supplied."}
  - {segment: mvv.1.713, kind: etext-typo, from: "pratyaktam", to: "pratyuktam", note: "S p. 54."}
  - {segment: mvv.1.715, kind: etext-typo, from: "āśutpatti", to: "āśūtpatti", note: "S p. 55."}
  - {segment: mvv.1.740, kind: etext-typo, from: "tatprobodhāya", to: "tatprabodhāya", note: "S p. 56."}
  - {segment: mvv.1.755, kind: numbering, from: "744", to: "755", note: "M misprint; S p. 58."}
  - {segment: mvv.1.784, kind: bracketed-reading, from: "pravṛttau (ttyai)", to: "pravṛttyai", note: "Bracketed correction in M and S adopted."}
  - {segment: mvv.1.816, kind: bracketed-reading, from: "svabhāva(svābhāsa)", to: "svābhāsa", note: "Bracketed correction in M and S adopted."}
  - {segment: mvv.1.834, kind: bracketed-reading, from: "mātṛbhāvi(va)taḥ", to: "mātṛbhāvataḥ", note: "Bracketed correction in M and S adopted."}
  - {segment: mvv.1.838, kind: numbering, from: "383", to: "838", note: "M misprint; S p. 64."}
  - {segment: mvv.1.844, kind: etext-typo, from: "dṛṣṭṭadṛśya", to: "draṣṭṛdṛśya", note: "S p. 64."}
  - {segment: mvv.1.873, kind: emendation, from: "bauddhi (M), bauddhī (S)", to: "bauddhīṃ", note: "S p. 65; accusative required by tāṃ … saṃvidam."}
  - {segment: mvv.1.908, kind: etext-typo, from: "pūrṇānavacchinna", to: "pūrṇānavacchinnā", note: "S p. 69."}
  - {segment: mvv.1.918, kind: source-typo, from: "bhagavānena (S)", to: "bhagavān eva", note: "Misprint in S p. 69; M correct."}
  - {segment: mvv.1.919, kind: etext-typo, from: "upadeṣṭṭatva", to: "upadeṣṭṛtva", note: "S p. 69."}
  - {segment: mvv.1.919, kind: numbering, from: "929", to: "919", note: "M misprint; S p. 69."}
  - {segment: mvv.1.930, kind: source-typo, from: "saṃpuṭanayogena (S)", to: "saṃpuṭayogena", note: "S p. 70 is hypermetric; M correct."}
  - {segment: mvv.1.939, kind: numbering, from: "949", to: "939", note: "M misprint; S p. 71."}
  - {segment: mvv.1.944, kind: orthography, from: "varhiṇaḥ (M, S)", to: "barhiṇaḥ", note: "Standard spelling."}
  - {segment: mvv.1.971, kind: etext-typo, from: "siddhir", to: "siddhīr", note: "S p. 74; accusative plural."}
  - {segment: mvv.1.1026, kind: etext-typo, from: "anvasthānān", to: "anavasthānān", note: "S p. 78."}
  - {segment: mvv.1.1030, kind: etext-typo, from: "svapnamā … pravi'sed", to: "svapramā … praviśed", note: "S p. 78."}
  - {segment: mvv.1.1041, kind: etext-typo, from: "sāligrāmopalāḥ", to: "śāligrāmopalāḥ", note: "S p. 79."}
  - {segment: mvv.1.1045, kind: etext-typo, from: "sarvapramāṇairṇo", to: "sarvapramāṇair no", note: "S p. 79."}
  - {segment: mvv.1.1049, kind: kfn-adopted, from: "avekṣyata", to: "avakṣyata", note: "Apparatus mvv.1.1049-a1."}
  - {segment: mvv.1.1057, kind: etext-typo, from: "vahvyaḥ", to: "bahvyaḥ", note: "S p. 80."}
  - {segment: mvv.1.1058, kind: kfn-adopted, from: "nālyā", to: "rātryā", note: "Apparatus mvv.1.1058-a1."}
  - {segment: mvv.1.1059, kind: etext-typo, from: "śūnyīkatuṃ (M), śūnyākartuṃ (S)", to: "śūnyīkartuṃ", note: "S p. 80."}
  - {segment: mvv.1.1085, kind: etext-typo, from: "prāpnobhy", to: "prāpnomy", note: "S p. 82."}
  # Kāṇḍa II
  - {segment: mvv.2.4-2.48, kind: editorial-note, from: "Kfn bracketed in the verse line", to: "moved to notes", note: "KSTS footnotes at 2.4, 2.7, 2.13, 2.19 (four), 2.20, 2.26, 2.28, 2.31, 2.37, 2.39, 2.43, 2.47 and 2.48 (garbled)."}
  - {segment: mvv.2.10, kind: etext-typo, from: "prāmaṇya-", to: "prāmāṇya-", note: "S p. 87."}
  - {segment: mvv.2.12, kind: bracketed-reading, from: "kathitaṃ (ti kathaṃ)", to: "bādhiteti kathaṃ", note: "Bracketed correction in M and S adopted."}
  - {segment: mvv.2.17, kind: emendation, from: "bhedavāṃdāṃśa- (M, S)", to: "bhedavādāṃśa-", note: "Both witnesses."}
  - {segment: mvv.2.28, kind: etext-typo, from: "projbhya", to: "projjhya", note: "S p. 89."}
  - {segment: mvv.2.40, kind: etext-typo, from: "jagadānandaghāma-", to: "jagadānandadhāma-", note: "S p. 90."}
  - {segment: mvv.2.60, kind: bracketed-reading, from: "adyā [nidrā]", to: "nidrā", note: "Bracketed correction in M and S adopted."}
  - {segment: mvv.2.61, kind: metrical-supplement, from: "antaḥsthaṃ gamyate (M)", to: "antaḥsthaṃ ca gamyate", note: "With S p. 92; M is a syllable short."}
  - {segment: mvv.2.62, kind: bracketed-reading, from: "yā(yāt)", to: "yāyāt", note: "Both witnesses."}
  - {segment: mvv.2.101, kind: editorial-note, from: "-padadvārasāra(tadvāridhārā)-", to: "printed as in both witnesses", note: "Unresolved; see open questions."}
  - {segment: mvv.2.103, kind: bracketed-reading, from: "śī(mī)lanā-", to: "mīlanā-", note: "Both witnesses."}
  - {segment: mvv.2.111, kind: bracketed-reading, from: "idaṃ (tviti)", to: "idaṃ tv iti", note: "Both witnesses."}
  - {segment: mvv.2.118, kind: lacuna, from: ".ṭe veti (M), …te veti (S)", to: "… te veti", note: "Opening of pāda b lost."}
  - {segment: mvv.2.119, kind: editorial-note, from: "hastagatādi(vāri)", to: "printed as in both witnesses", note: "Sense clear; exact reading unresolved."}
  - {segment: mvv.2.155, kind: variant, from: "amohane (S)", to: "apohane (M)", note: "S p. 99 misprint."}
  - {segment: mvv.2.161, kind: bracketed-reading, from: "-tirodhaiva (dhānaṃ)", to: "-tirodhānaṃ", note: "Both witnesses."}
  - {segment: mvv.2.171, kind: variant, from: "hastānena (S)", to: "hantānena (M)", note: "S p. 100 misprint."}
  - {segment: mvv.2.180, kind: bracketed-reading, from: "raudrī (roddhrī)", to: "rodhrī", note: "Both witnesses; correction normalised."}
  - {segment: mvv.2.194, kind: bracketed-reading, from: "dṛ(sṛ)ṣṭaiḥ", to: "sṛṣṭaiḥ", note: "Both witnesses."}
  - {segment: mvv.2.205, kind: bracketed-reading, from: "mu(yu)ktimat", to: "yuktimat", note: "Both witnesses."}
  - {segment: mvv.2.228, kind: editorial-note, from: "first half corrupt (?)", to: "printed as in both witnesses", note: "See open questions."}
  - {segment: mvv.2.230, kind: bracketed-reading, from: "mayā (ntrā)", to: "mantrā", note: "Both witnesses."}
  - {segment: mvv.2.237, kind: editorial-note, from: "-śītāṃśu(nāṃśa)-", to: "printed as in both witnesses", note: "Unresolved."}
  - {segment: mvv.2.244, kind: bracketed-reading, from: "dārḍhyā(tārkṣyā); viśva(ṣa)m", to: "tārkṣyā-; viṣam", note: "Both witnesses."}
  - {segment: mvv.2.245, kind: variant, from: "svaprākāśa- (M)", to: "svaprakāśa- (S)", note: "S p. 106."}
  - {segment: mvv.2.248, kind: bracketed-reading, from: "akṣamaye(yyāṃ)", to: "akṣamayyāṃ", note: "Both witnesses."}
  - {segment: mvv.2.267, kind: lacuna, from: "**** (M), dots (S)", to: "…", note: "Opening lost in both witnesses."}
  - {segment: mvv.2.271, kind: lacuna, from: "vī * * * (M)", to: "vī …", note: "Both witnesses."}
  - {segment: mvv.2.277, kind: numbering, from: "||270|| (M)", to: "277", note: "M misprints the verse number; S has 277."}
  - {segment: mvv.2.285, kind: bracketed-reading, from: "vikṛtā (tiḥ)", to: "vikṛtiḥ", note: "Both witnesses."}
  - {segment: mvv.2.289, kind: lacuna, from: "saṃskārāśraya * * *", to: "saṃskārāśraya …", note: "Both witnesses."}
  - {segment: mvv.2.294, kind: bracketed-reading, from: "pūrva (rṇa)", to: "pūrṇa-", note: "Both witnesses."}
  - {segment: mvv.2.306, kind: variant, from: "yacchuddhaḥ (M)", to: "yacchraddhaḥ (S)", note: "S p. 110; agrees with Bhagavadgītā 17.3."}
  - {segment: mvv.2.307, kind: lacuna, from: "sva * * *", to: "sva …", note: "Both witnesses."}
  - {segment: mvv.2.331, kind: verse-division, from: "S prints 2.331ef at the head of 2.332", to: "follows M", note: "Numbering unaffected."}
```

## Combined open questions

This is the master list for both Kāṇḍas. The checks of December 2026 used GRETIL, sanskritdocuments.org and the wisdomlib (Takashima) text of the *Tantrāloka*; their results are given first. The notes in the verse docs have been updated to match.

### Resolved in the December 2026 checks

- **1.11**: Mandra is named at *Tantrāloka* 37.72 and Karṇa, through his wife (*karṇavadhūḥ*), at 37.76.

- **1.130**: the 'mine is death' verse is *Mahābhārata* 12.13.4, repeated in the Āśvamedhikaparvan (14.50.29 in the vulgate). Still to do: the Critical Edition number for the Āśvamedhika occurrence.

- **1.538–1.539ab**: the wording agrees with the standard text of *Mūlamadhyamakakārikā* 2.1.

- **1.696**: the verse is Utpaladeva's *Śivastotrāvalī* 13.11. (The purāṇa source at 1.697 is still open.)

- **2.320**: the verse is *Bṛhatsaṃhitā* 59.19. It differs in case, in *jaṭābhasmino* and in *sattvahitasya*; see the note.

### Partly resolved

- **1.759–1.760**: the Spanda verse is almost certainly *yathā hy artho 'sphuṭo dṛṣṭaḥ sāvadhāne 'pi cetasi / bhūyaḥ sphuṭataro bhāti svabalodyogabhāvitaḥ*. Confirm its number, which differs between the Kallaṭa and Kṣemarāja recensions, against an edition.

- **2.275–2.277**: the *Kiraṇa* passage on the division of the scriptures (10, 18 and 64) has not yet been located. The Kiraṇa edition in the VISARGA folder (Goodall) is a faint scan with no text layer, and OCR fails on it. A clean e-text is needed.

### Still open: sources and identifications

- 1.32–1.33: the quotation from 'my teacher'.

- 1.50: the place in the *Mālinīvijayottara* that *vakṣyate* points to. 1.94: the MVUT line 'she, being one, goes to multiplicity'. 1.174: the MVUT phrase '…Śivā, the Queen…'.

- 1.60: whether the opponent is Kumārila.

- 1.153cd–1.154ab (time), 1.184cd–1.185ab (Abhinava's own verse on intuition), 1.245–1.246ab, 1.280 (the *kāma* verse), 1.353–1.354ab and 1.354cd–1.355ab, 1.387, 1.431cd–1.432 (Śaṅkaranandana), 1.799cd–1.800ab, 1.851, 1.917, 1.925, 1.995, 1.1120: sources of the quotations.

- 1.257 and 1.270, 2.254–2.255: the Utpaladeva passages.

- 1.346: where Abhinava settled this 'elsewhere'.

- 1.399: the Jñānacandra. 1.403–1.405 and 1.407: the exact places in the *Svacchanda*.

- 1.697: the purāṇa source.

- 1.763–1.764: the teacher Narasiṃha and the *Sandhānakalikā*. 1.777–1.778: whether Lollaṭa's view that inference alone, dependent on the Lord, is the means of knowledge is attested elsewhere.

- 1.807, 1.835, 1.844: Bhūtajānta, Bhavatī, Vayya.

- 1.230: the wood-apple simile.

- 2.42–2.56: check the yogic sequence against Jayaratha on *Tantrāloka* 5 and 29. 2.61–2.68: check the three liṅgas against the MVUT. 2.165–2.166: check against *Tantrāloka* 9 on *mala*.

- 2.261: 'Maheśvara, the teacher of the ancients', and the metre of the quoted lines.

### Still open: readings

- 1.48–1.49 (*prāgdaśā-*, *-ojjhitāḥ*), 1.62 (*na*/*sa bhāsate*), 1.75 (*asaḥ*/*asau*), 1.102 (*hitam*/*hi tam*), 1.115 (*nāmṛṣṭam*/*nāsṛṣṭam*), 1.138 (*saṃsthe*), 1.228 (*dāsyetadvaitam*), 1.234 (*tadāhatam*), 1.237, 1.269 (*saṃghāsaṃghā*/*saṃdhāsaṃdhā*), 1.287 (*bhāstāḥ*), 1.297 (*pāko na*), 1.325 (*karmatvam*/*kartṛtvam*), 1.327 (*saṃsthau*), 1.344, 1.369 (*sauśiva*), 1.370 (*devo*/*deśo*), 1.399 (*traidham āsthitaḥ*/*traidhayāsthitaḥ*), 1.419 (*tat*/*yat*), 1.480, 1.488–1.489, 1.589 and 1.609 (Kfn adopted), 1.594–1.596 (no text), 1.656 (*bhuripir*/*bhūriṣir*), 1.660 (metre), 1.780 (*viśaṃśramītu*), 1.798 (*ākṣādike*/*ākṣānike*), 1.812 (*tirodher*), 1.817–1.820 (*abhāva*/*ābhāsa*), 1.871, 1.897 (*ṛtumālya(madya)taḥ*), 1.912, 1.964 (*prakṛtipañcitam*), 1.991, 1.1034 (*udṛṅkya*), 1.1039, 1.1049 and 1.1058 (Kfn adopted), 1.1053, 1.1076, 1.1083, 1.1094, 1.1131–1.1132.

- 2.28 (*tryaramadhya-*), 2.30 (*puruṣājāta-*), 2.48, 2.98 (*-bhairavatandritaḥ*), 2.101, 2.107, 2.118, 2.144 (*bhavedvāda*), 2.147 (*jāla*), 2.169 (*adhikāryatvāt*), 2.228, 2.237, 2.249 (*vivartate*/*nivartate*), 2.266–2.267, 2.322 (*karaṇamānasam*).

- The KSTS manuscripts behind the Kfn readings. Several Kfn readings (1.42, 1.54, 1.59) look garbled; a KSTS scan would show whether the fault is Kaul's or the e-text's.

### Still open: interpretation

- 1.3 (Trika and the five streams), 1.12 (*vartanāvarta*), 1.13 (whether the praise of 'the Abhinavaguptas' is authorial), 1.39 (the triad as SAUḤ), 1.77–1.78, 1.91, 1.92, 1.118, 1.159 (*abhinavagupte*), 1.168, 1.186–1.190, 1.196, 1.306, 1.545 (*prombhana*), 1.617cd–1.618ab, 1.649d, 1.1033 (*guptena*), 1.1135cd.

- 2.4, 2.93, 2.189–2.190, 2.233–2.234, 2.242, 2.281–2.284, 2.308, 2.321 (*nānā*).

- Construals marked provisional in Kāṇḍa I: 1.31, 1.36, 1.59, 1.63, 1.66cd–1.68, 1.129, 1.141, 1.326cd, 1.338ab, 1.348cd, 1.364, 1.393, 1.395, 1.406, 1.437, 1.445, 1.461, 1.476, 1.503–1.504, 1.508, 1.526, 1.529, 1.532, 1.572, 1.573, 1.586, 1.588, 1.601, 1.603–1.604ab, 1.608, 1.612, 1.637, 1.642, 1.644, 1.655, 1.662cd, 1.671cd, 1.709–1.710, 1.714, 1.757cd–1.758ab, 1.775–1.776ab, 1.791–1.792, 1.812–1.814, 1.822–1.824, 1.828–1.830, 1.847–1.848, 1.861, 1.865, 1.879, 1.880–1.882, 1.891–1.892, 1.903–1.906, 1.936–1.940, 1.956–1.958, 1.968, 1.972–1.973, 1.975, 1.984cd, 1.1000–1.1004, 1.1066–1.1067, 1.1074–1.1076, 1.1105–1.1106, 1.1126cd, 1.1128.

- Construals marked provisional in Kāṇḍa II: 2.30–2.34, 2.42–2.56, 2.165–2.166.

## Glossary of key terms

Each key term is given with a short definition and the verses where it occurs. The references were gathered automatically from the IAST of the verses, not from the notes. They show where the word appears, not every place where its idea is discussed. For very frequent terms, the first ten places are given.

| Term | Sense | Comment | Occurs at |

|---|---|---|---|

| *abheda / advaita* | non-difference, non-duality | The thesis of the whole work: difference appears within one awareness and does not divide it. Abhinava's non-duality takes duality up into itself (1.628–1.635). | 1.16, 1.111, 1.112, 1.113, 1.122, 1.124, 1.163, 1.182, 1.197, 1.198, and passim (56 verses) |

| *adhikāra* | qualification, entitlement | Who is fit for which teaching or rite. Kāṇḍa II argues that one scripture is graded by qualification (2.278–2.289). | 1.405, 1.632, 1.1109, 2.277, 2.281, 2.326 |

| *āgama* | scripture, received tradition | Revelation as a means of knowledge. At 1.794–1.807 it is grounded in niyati as received usage. | 1.323, 1.340, 1.386, 1.644, 1.795, 1.799, 1.800, 1.805, 1.806, 2.9, 2.332 |

| *anumāna* | inference | Shown to depend on perception and finally folded into it (1.562–1.604, 1.714–1.736). | 1.561, 1.600, 1.604, 1.605, 1.723, 1.764, 1.768, 1.772 |

| *anuttara* | the Unsurpassed | The highest reality, the phoneme A, and the 'nectar' of the opening verse. | 1.1, 1.19, 1.884, 1.885, 1.890, 1.893, 1.901, 1.1135, 2.44, 2.147 |

| *bhairava* | Bhairava | Śiva in his supreme, all-devouring form; also the class of Bhairava scriptures (1.383–1.393). | 1.15, 1.40, 1.42, 1.84, 1.95, 1.103, 1.112, 1.133, 1.198, 1.201, and passim (54 verses) |

| *dīkṣā* | initiation | Treated as a rite and as awareness appearing to itself, not as the removal of a substance (1.1115–1.1129; 2.217–2.235). | 1.107, 1.193, 1.197, 1.1118, 1.1119, 1.1121, 1.1122, 1.1125, 2.157, 2.217, and passim (15 verses) |

| *guru* | teacher | Abhinava's own teachers (1.2–1.13); awareness itself as guru (2.254–2.268); the guru as one with his teaching (2.306–2.320). | 1.2, 1.5, 1.6, 1.8, 1.32, 1.165, 1.431, 1.778, 1.844, 1.919, and passim (26 verses) |

| *japa* | repetition of mantra | Recast as inner awareness (2.127–2.133). | 2.130 |

| *kāla* | time | A recurring theme: time neither divides awareness nor exists apart from the appearing of variety (1.52–1.61, 1.99–1.159, 1.807–1.835). | 1.53, 1.56, 1.61, 1.84, 1.99, 1.100, 1.125, 1.131, 1.153, 1.155, and passim (34 verses) |

| *mala* | impurity | The root limitation. Kāṇḍa II refutes the Saiddhāntika view of mala as a substance (2.157–2.186). | 1.315, 1.651, 1.689, 1.1001, 1.1118, 2.157, 2.158, 2.166, 2.168, 2.169, and passim (21 verses) |

| *māyā* | māyā, the power of differentiation | The cosmic principle and power by which things appear as separate. | 1.109, 1.128, 1.173, 1.174, 1.189, 1.227, 1.783, 1.878, 1.977, 1.1041, and passim (15 verses) |

| *mudrā* | seal, gesture | Both a bodily gesture and an inner state; Bhairava's seal (2.74–2.79, 2.134–2.142). | 1.423, 1.952, 1.957, 1.1129, 2.77, 2.98, 2.140 |

| *nimīlana / unmīlana* | closing and opening (of the eyes) | The two phases of absorption, inward and outward. | 1.190, 1.217, 1.218, 1.220, 1.234, 1.258, 1.499, 1.500, 1.501, 1.502, and passim (15 verses) |

| *niyati* | restriction, fixed order | The power that ties effect to cause. At 1.794–1.807 it grounds scripture as usage. | 1.222, 1.652, 1.795, 1.876, 1.1066, 1.1122, 1.1126, 1.1128, 2.137, 2.255 |

| *prakāśa* | light, manifestation | Awareness as self-shining; the 'one light' of 1.62–1.84 and 1.605–1.627. | 1.13, 1.26, 1.30, 1.58, 1.59, 1.62, 1.63, 1.64, 1.65, 1.66, and passim (85 verses) |

| *pramāṇa* | means of knowledge | The epistemological section argues that every pramāṇa is finally perception (1.421–1.793). | 1.434, 1.437, 1.574, 1.578, 1.580, 1.604, 1.764, 1.777, 1.805, 1.806, and passim (25 verses) |

| *pramātṛ* | knower, subject | The seven knowers, from Śiva down to the bound soul (1.954–1.977). | 1.456, 1.625, 1.785, 1.817, 1.818, 1.840, 1.868, 1.879, 1.968, 1.1022, 1.1023, 1.1030, 1.1075, 2.35 |

| *pratyakṣa* | perception | For Abhinava, the self-shining of awareness, the one means of knowledge (1.704–1.713). | 1.436, 1.462, 1.553, 1.566, 1.582, 1.608, 1.610, 1.634, 1.637, 1.704, and passim (26 verses) |

| *śaktipāta* | descent of power, grace | Shown to have no cause outside the Lord's freedom (1.684–1.703). | 1.659, 1.687, 1.688, 1.696 |

| *saṃvid* | awareness, consciousness | The single reality of which every means, scripture and object is a form. | 1.7, 1.25, 1.32, 1.33, 1.45, 1.126, 1.131, 1.142, 1.152, 1.154, and passim (142 verses) |

| *śāstra* | treatise, teaching | The ranking of the Śiva, Rudra and Bhairava scriptures and the Trika (1.370–1.420); scripture as self-awareness (2.269–2.277). | 1.12, 1.25, 1.27, 1.35, 1.36, 1.49, 1.90, 1.93, 1.110, 1.130, and passim (67 verses) |

| *sauḥ / hṛdaya* | the heart; the heart-mantra SAUḤ | The heart as vibration and the syllable SAUḤ (2.19–2.25; cf. 1.39). | 1.1, 1.2, 1.17, 1.39, 1.104, 1.654, 1.950, 2.19, 2.21, 2.22, and passim (18 verses) |

| *spanda* | vibration | The dynamism of awareness. The Spanda teaching is quoted at 1.759. | 1.20, 1.170, 1.324, 1.330, 1.331, 1.332, 1.609, 1.759, 2.19, 2.20, and passim (17 verses) |

| *svātantrya* | freedom, autonomy | The Lord's unconditioned power to appear as anything; it grounds every argument in the work. | 1.69, 1.76, 1.87, 1.89, 1.126, 1.222, 1.344, 1.352, 1.373, 1.421, and passim (36 verses) |

| *tattva* | principle, level of reality | The thirty-six principles, from earth to Śiva (1.646–1.662, 1.872–1.883, 1.964–1.977). | 1.50, 1.53, 1.55, 1.90, 1.102, 1.103, 1.107, 1.116, 1.123, 1.131, and passim (63 verses) |

| *trika* | the Trika, the 'triad' school | The highest current of scripture, to which the MVUT belongs (1.160–1.168, 1.394–1.400). | 1.20, 1.165, 1.192, 1.374, 1.393, 1.399, 1.838, 2.21, 2.32, 2.33, and passim (16 verses) |

| *vikalpa* | conceptual construction | Thought that divides, set against the undivided awareness that precedes it. | 1.25, 1.56, 1.82, 1.220, 1.227, 1.608, 1.663, 1.765, 1.766, 1.831, and passim (18 verses) |

| *vimarśa* | reflective awareness | The light's grasp of itself, without which it would be inert. | 1.26, 1.29, 1.31, 1.35, 1.44, 1.127, 1.357, 1.359, 1.416, 1.426, and passim (31 verses) |

| *visarga* | emission | The creative outflow of the absolute; the phoneme ḥ (1.888–1.907). | 1.1, 1.18, 1.35, 1.135, 1.136, 1.888, 1.889, 1.891, 1.895, 1.899, and passim (15 verses) |

| *yāmala* | union of the pair | The union of Śiva and Śakti in the opening verse (1.1). | 1.1, 1.168, 1.513, 1.586, 1.731, 1.1128, 2.49 |

| *yoga* | yoga | Practice in general; the yogic sequence of Kāṇḍa II (2.19–2.123). | 1.159, 1.279, 1.466, 1.503, 1.852, 1.972, 1.1010, 2.43, 2.68, 2.69, and passim (16 verses) |

## Index of works and authors cited

This index lists the verses whose notes cite or identify a work, author or school. It covers sources Abhinava quotes or argues with, and parallels the notes draw on. Identifications still open are marked (?) and listed under open questions.

### Scriptures

- *Mālinīvijayottaratantra*: 1.14, 1.50 (?), 1.94 (?), 1.174 (?), 1.353, 1.632, 1.995, 1.996, 1.1134, 1.1135, 2.1, 2.61, 2.106, 2.235, 2.236, 2.331, 2.335

- *Kiraṇatantra*: 2.274–2.277 (?)

- *Svacchandatantra*: 1.403–1.405, 1.407 (?)

- *Triśirobhairava*: 1.397

- *Vijñānabhairava*: 1.385

- Purāṇas: 1.697 (?)

### Abhinavagupta and his tradition

- *Tantrāloka*: 1.1 (= TĀ 1.1), 1.4, 1.5, 1.11 (TĀ 37.72, 37.76), 1.346, 1.935, 1.982, 1.997, 1.1011, 2.7, 2.34, 2.60

- Śambhunātha: 1.3–1.4

- Somānanda, *Śivadṛṣṭi*: 1.7, 1.8, 1.21, 1.22

- Utpaladeva, *Īśvarapratyabhijñākārikā*: 1.7, 1.28–1.30, 2.85, 2.186

- Utpaladeva, *Śivastotrāvalī*: 1.696 (13.11)

- Utpaladeva, other passages: 1.257 (?), 1.270 (?), 1.1061, 2.254 (?)

- *Spandakārikā*: 1.20, 1.759 (?)

- *Stavacintāmaṇi*: 1.119 (and Kaul's footnote at 1.120 on verse 71)

- Narasiṃha and the *Sandhānakalikā*: 1.763–1.764 (?)

- Lollaṭa: 1.764–1.778

### Other works

- *Mahābhārata*: 1.130 (12.13.4 = Āśvamedhika 14.50.29 vulg.), 1.777 (3.31.27)

- *Bhagavadgītā*: 1.910, 2.306 (17.3)

- Varāhamihira, *Bṛhatsaṃhitā*: 2.320 (59.19)

- Nāgārjuna, *Mūlamadhyamakakārikā*: 1.538–1.539 (2.1)

- Patañjali, *Yogasūtra*: 1.184, 1.236

- Bhartṛhari: 1.600

- Śaṅkaranandana: 1.431 (?)

### Schools argued with

- Nyāya and Vaiśeṣika: 1.324, 1.341, 1.443, 1.485, 1.521, 1.552, 1.558, 1.637, 1.1077, 2.198

- Sāṃkhya: 1.116, 1.316–1.322, 1.482, 1.522, 1.845, 2.116

- Mīmāṃsā (Kumārila): 1.60 (?), 2.272

- Buddhist epistemology: 1.205, 1.431, 1.604, 1.639, 1.1058, 1.1061, 2.83, 2.251

- Madhyamaka: 1.538–1.539

- Śaiva Siddhānta (impurity as a substance): 2.157–2.216
