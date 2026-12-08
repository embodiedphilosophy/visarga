# VERIFY — Tarka Translations Corpus List

Built 1 December 2026 from `BRIEF.md` (repo `embodiedphilosophy/visarga`) and the handoff. 179 texts (177 from the sheet, plus the Vātūlanātha-sūtras added 2 December 2026 and the Kiraṇatantra added 7 December 2026), 5 collections, 21 sections. Row numbers below are sheet rows on the `texts` tab (header = row 1).

## 1. Where BRIEF.md §10 overrides the handoff (the brief wins)

1. **Collection titles.** Used the brief's: "Pratyabhijñā philosophy", "Seminal texts of Indian philosophy", "Kashmir Śaiva tantras, Trika, Spanda & Krama", "Yogasūtra & Sāṃkhyakārikā traditions", "Aesthetics, dharma & Kashmiri setting". The collection slugs are mine (the brief gives none).
2. **Sections.** Used the brief's sub-groups exactly. That means Collection 1 is a **single list** (one section, `pratyabhijna-core`), not the 3–6 sections the handoff asked for. It also means Collection 2 has 8 sections and Collection 3 has 6.
3. **Counts differ from the brief's.** The handoff wants root texts and commentaries as separate rows, while the brief counted pairs like "Nyāyasūtra with Nyāyabhāṣya" as one text. Brief: 15 / 47 / 39 / 34 / 23 = 158. This list: 20 / 53 / 47 / 32 / 27 = 179 (177 plus the Vātūlanātha-sūtras, added 2 December 2026, and the Kiraṇatantra, added 7 December 2026). Biggest gaps: Alaṅkāraśāstra 20 (brief 18), Dharma & authority 2 (brief 1: Manu and Medhātithi as two rows), Kashmiri setting 5 (brief 4: I added the Deśopadeśa), Sāṃkhya 11 (brief 12), Yoga 10 (brief 11).
4. **Tier.** The brief's values (`launch | in_progress | P1 | P2 | P3`) are used. The brief assigns them per text only for the launch texts, the three wave-4 works in progress, and the Pratyabhijñāhṛdaya (**P1**), so every other tier is blank. The brief's totals (Launch 4 · In progress 4 · P1 44 · P2 45 · P3 61) can't be reproduced without the original 25 Oct list.
5. **Launch tier.** There are 6 rows, not 4, because of the root/commentary split: ĪPK, ĪPVV, Nyāyasūtra + Nyāyabhāṣya, Alaṅkārasarvasva + Vimarśinī. Treating the **Nyāyasūtra** as launch, wave 1 and featured is my reading of the brief's "Nyāyasūtra with Nyāyabhāṣya".
6. **Pratyabhijñāhṛdaya.** Tier P1 (from the brief), plus wave 1 and featured (from the handoff). Slug `pratyabhijnahrdaya`, matching the brief's `/t/pratyabhijnahrdaya` rather than the handoff's example `pratyabhijna-hrdaya`. No slugs are hyphenated except where needed to tell two texts apart.
7. **In progress.** The brief has 4; I could identify 3 (Tantrāloka with Viveka, Nyāyakusumāñjali, Śṛṅgāraprakāśa, all wave 4). Tantrāloka and Viveka are two rows, so 4 rows are marked. The ĪPV is a likely candidate for the real 4th (see the `suggestions` tab).
8. **ĪPV vs ĪPVV.** Brief §10 and the handoff make the **ĪPVV** a launch text. Brief §8 Phase 4 lists "**ĪPV** Jñānādhikāra 1" among the next launch imports. I kept the ĪPVV as launch. Which is meant?
9. **Alaṅkārasarvasva.** The brief says "general editor wanted", so it's left blank, per the handoff.
10. **Nyāyamañjarī** is in Nyāya (row 6), not Collection 5. The brief's "Kashmiri setting" has 4 slots, which the Nīlamata, Rājataraṅgiṇī, Kuṭṭanīmata and Āgamaḍambara fill.
11. **Cloth colours** are blank. Neither the brief nor any `design/tokens.css` names them (the repo holds only BRIEF.md). Also note that the brief's §7 design system is still the riso look, while a later decision moved Visarga to the edition style.

## 2. Things Jake should decide

- **Bhagavadgītā with the Gītārthasaṅgraha** (handoff question): placed in Collection 4, "Yoga in other traditions". It could equally sit in Collection 3.
- **Yogasūtra and Yogabhāṣya**: two rows, or one "Pātañjalayogaśāstra" row (following Maas)?
- **General editor in Collection 1.** Set to Jacob Kyle on 17 of 20 rows. Left blank on 3 later commentaries: Kṣemarāja's Śivastotrāvalīvivṛti, Yogarāja's Paramārthasāravivṛti, and the Bhāskarī.
- **Mahānayaprakāśa**: two different works share the title (Śitikaṇṭha's, KSTS 21, and the earlier Sanskrit one attributed to Arṇasiṃha). I used Śitikaṇṭha's.
- **Scope** for very long or fragmentary texts: Nāṭyaśāstra (ch. 6 first?), Pramāṇasamuccaya (only ch. 1 is reconstructed), Mokṣopāya, Śrāvakabhūmi, Tattvacintāmaṇi.
- **Śṛṅgāraprakāśa** (Bhoja, not Kashmiri) sits in Alaṅkāraśāstra.

## 3. Whole-column notes

- **devanagari_title: all 177 values were generated** from the IAST with `indic_transliteration`, not copied from editions. Treat them as unproofed. Known point to check: anusvāra vs nasal consonant (e.g. सम्बन्ध, संग्रह).
- **source_edition**: series and volume numbers (KSTS, GOS, ĀnSS, Kāvyamālā) come from my knowledge, not checked against the catalogues in this session. Kāvyamālā 35 for the Alaṅkārasarvasva comes from Jake's own work. Everything else reads `[to be confirmed by Jake]`.
- **etext**: names only, from my knowledge, not checked against GRETIL, Muktabodha or SARIT. Blank does not mean no e-text exists.
- **date_text**: the conventional dates, with disputed ones noted per row. Vācaspati Miśra's date (841 or 976 CE) affects 4 rows.
- **english_title**: blank except the two Jake gave. **door_level**: blank except ĪPVV = `deep_water`.

## 4. Row-by-row flags (`verify` column)

- Row 3, `sivadrstivrtti` (Śivadṛṣṭivṛtti): Extent of the surviving Vṛtti (how far into the text it runs) to confirm.
- Row 6, `isvarapratyabhijnavivrti` (Īśvarapratyabhijñāvivṛti): Source: Torella's published fragments; exact edition list for Jake to settle.
- Row 10, `sivastotravali` (Śivastotrāvalī): Number of stotras (20 or 21 depending on the edition) to confirm.
- Row 11, `sivastotravalivivrti` (Śivastotrāvalīvivṛti): General editor left blank: later commentary, not clearly part of Jake's 'core'.
- Row 12, `isvarapratyabhijnavimarsini` (Īśvarapratyabhijñāvimarśinī): Brief §8 lists 'ĪPV Jñānādhikāra 1' among the next launch texts; tier/wave left blank. Possibly the 4th 'in progress' text.
- Row 13, `isvarapratyabhijnavivrtivimarsini` (Īśvarapratyabhijñāvivṛtivimarśinī): Date: relative order of ĪPV and ĪPVV to confirm.
- Row 14, `bhaskari` (Bhāskarī): Edition from memory; general editor left blank (later commentary).
- Row 16, `paramarthasaravivrti` (Paramārthasāravivṛti): General editor left blank (later commentary).
- Row 19, `mahopadesavimsatika` (Mahopadeśaviṃśatikā): Verse count (20 or 21) to confirm.
- Row 20, `pratyabhijnahrdaya` (Pratyabhijñāhṛdaya): Brief tier is P1 (pilot published first); handoff fixes wave 1 + featured. Source edition is brief open decision 8 (KSTS vol. 3 is the usual edition).
- Row 21, `parapravesika` (Parāprāveśikā): KSTS volume number from memory.
- Row 22, `nyayasutra` (Nyāyasūtra): Date disputed (layers from c. 2nd c. BCE). Brief's launch text is 'Nyāyasūtra with Nyāyabhāṣya', so marked launch/wave 1/featured.
- Row 23, `nyayabhasya` (Nyāyabhāṣya): Date disputed (c. 350–500 CE).
- Row 25, `nyayavarttikatatparyatika` (Nyāyavārttikatātparyaṭīkā): Vācaspati's date disputed (841 or 976 CE).
- Row 26, `nyayamanjari` (Nyāyamañjarī): Handoff placed it in Collection 5; brief's 'Kashmiri setting' has only 4 slots, so it sits in Nyāya here. Āhnika count from memory.
- Row 32, `vaisesikasutra` (Vaiśeṣikasūtra): Date disputed.
- Row 33, `padarthadharmasamgraha` (Padārthadharmasaṃgraha): Traditionally called a bhāṣya on the Vaiśeṣikasūtra, but largely independent; kind could be 'root'.
- Row 36, `mimamsasutra` (Mīmāṃsāsūtra): Date disputed.
- Row 37, `sabarabhasya` (Śābarabhāṣya): Date disputed.
- Row 42, `mahabhasya` (Mahābhāṣya): Comments on Pāṇini's Aṣṭādhyāyī, which is not in the list; commentary_on left blank.
- Row 44, `vakyapadiyavrtti` (Vākyapadīyavṛtti): Authorship disputed (Bhartṛhari himself or a near-contemporary).
- Row 47, `brahmasutra` (Brahmasūtra): Date widely disputed.
- Row 48, `brahmasutrabhasya` (Brahmasūtrabhāṣya): Date disputed (7th–8th c.).
- Row 49, `bhamati` (Bhāmatī): Vācaspati's date disputed (841 or 976 CE).
- Row 60, `pramanasamuccaya` (Pramāṇasamuccaya): Sanskrit lost; only ch. 1 reconstructed from Jinendrabuddhi. Scope of a translation needs Jake's decision.
- Row 61, `pramanavarttika` (Pramāṇavārttika): Nominally a commentary on Dignāga, in practice an independent work; dates disputed.
- Row 64, `tattvasangraha` (Tattvasaṅgraha): Chapter count to confirm. Kamalaśīla's Pañjikā could be added as its own row.
- Row 65, `tattvarthasutra` (Tattvārthasūtra): Date disputed.
- Row 66, `aptamimamsa` (Āptamīmāṃsā): Date disputed; verse count from memory.
- Row 67, `nyayavatara` (Nyāyāvatāra): Attribution and date disputed.
- Row 71, `brhaspatisutra` (Bṛhaspatisūtra (fragments)): Needs a decision on which collection of fragments to use (e.g. Bhattacharya).
- Row 73, `saddarsanasamuccaya` (Ṣaḍdarśanasamuccaya): Verse count from memory.
- Row 75, `malinivijayottaratantra` (Mālinīvijayottaratantra): Date disputed (c. 6th–9th c.).
- Row 76, `svacchandatantra` (Svacchandatantra): Date disputed.
- Row 78, `netratantra` (Netratantra): Date and Kashmiri origin follow Sanderson; disputed.
- Row 80, `vijnanabhairava` (Vijñānabhairava): Date disputed; KSTS volume from memory.
- Row 81, `vijnanabhairavavivrti` (Vijñānabhairavavivṛti): KSTS volume from memory.
- Row 82, `paratrisika` (Parātrīśikā): Verse count to confirm.
- Row 83, `siddhayogesvarimata` (Siddhayogeśvarīmata): Edition and chapter count to confirm.
- Row 84, `sivasutra` (Śivasūtra): Sūtra count varies by recension (Kṣemarāja's is 77).
- Row 86, `sivasutravarttika` (Śivasūtravārttika): Date disputed.
- Row 87, `spandakarika` (Spandakārikā): Authorship disputed; verse count varies by recension.
- Row 90, `spandapradipika` (Spandapradīpikā): Edition from memory.
- Row 96, `tantravatadhanika` (Tantravaṭadhānikā): KSTS volume from memory.
- Row 98, `paratrisikalaghuvrtti` (Parātrīśikālaghuvṛtti): Attribution to Abhinavagupta is traditional; some doubt it.
- Row 99, `malinivijayavarttika` (Mālinīvijayavārttika): KSTS volume from memory (Hanneder ed. 1998 covers ch. 1).
- Row 100, `kramastotra` (Kramastotra): Date from Abhinavagupta's colophon; confirm.
- Row 101, `bhairavastava` (Bhairavastava): Date and verse count to confirm.
- Row 103, `stavacintamani` (Stavacintāmaṇi): Verse count from memory.
- Row 105, `maharthamanjari` (Mahārthamañjarī): Root verses are in Prakrit, not Sanskrit; one row covers verses and Parimala.
- Row 106, `mahanayaprakasa` (Mahānayaprakāśa): Two works share this title (Śitikaṇṭha's, KSTS 21; and an earlier Sanskrit one attributed to Arṇasiṃha). Which one Jake means?
- Row 107, `cidgaganacandrika` (Cidgaganacandrikā): Author (often given as 'Kālidāsa'), date and edition to confirm.
- Row 108, `devipancasataka` (Devīpañcaśataka): Handoff spells 'Devīpañcaśatika'; unpublished, manuscripts only (Dyczkowski). Date unknown.
- Row 109, `vamakesvarimata` (Vāmakeśvarīmata): Date disputed.
- Row 110, `vamakesvarimatavivarana` (Vāmakeśvarīmatavivaraṇa): KSTS volume from memory.
- Row 111, `yoginihrdaya` (Yoginīhṛdaya): Date disputed.
- Row 113, `kamakalavilasa` (Kāmakalāvilāsa): Date and verse count to confirm.
- Row 114, `mrgendratantra` (Mṛgendratantra): Date disputed; scope probably the Vidyāpāda.
- Row 116, `naresvarapariksa` (Nareśvaraparīkṣā): Date follows Sanderson; disputed.
- Row 119, `tattvaprakasa` (Tattvaprakāśa): Attribution to Bhoja is traditional.
- Row 121, `yuktidipika` (Yuktidīpikā): Date disputed.
- Row 122, `gaudapadabhasya` (Gauḍapādabhāṣya): Identity with the Vedāntin Gauḍapāda doubtful.
- Row 123, `samkhyatattvakaumudi` (Sāṃkhyatattvakaumudī): Vācaspati's date disputed (841 or 976 CE).
- Row 124, `matharavrtti` (Māṭharavṛtti): Date disputed; left blank.
- Row 125, `jayamangala` (Jayamaṅgalā): Authorship and date disputed.
- Row 126, `tattvasamasasutra` (Tattvasamāsasūtra): Date disputed (probably late).
- Row 131, `yogasutra` (Yogasūtra): Date follows Maas; disputed.
- Row 132, `yogabhasya` (Yogabhāṣya): Maas argues sūtra and bhāṣya form one work (Pātañjalayogaśāstra) by one author. One row or two?
- Row 133, `tattvavaisaradi` (Tattvavaiśāradī): Vācaspati's date disputed.
- Row 135, `patanjalayogasastravivarana` (Pātañjalayogaśāstravivaraṇa): Authorship and date disputed (8th c. if Śaṅkara's; later otherwise).
- Row 141, `bhagavadgita` (Bhagavadgītā): Handoff asks whether the Gītā belongs in Collection 4. Placed here (brief's 'Yoga in other traditions'). Abhinavagupta read the Kashmiri recension.
- Row 142, `gitarthasangraha` (Gītārthasaṅgraha): Could equally sit in Collection 1 or 3.
- Row 143, `moksopaya` (Mokṣopāya): Critical edition incomplete; scope to decide.
- Row 147, `amaraughaprabodha` (Amaraughaprabodha): Date disputed.
- Row 149, `sravakabhumi` (Śrāvakabhūmi): Scope and edition to decide.
- Row 152, `natyasastra` (Nāṭyaśāstra): Date disputed. Scope: whole text, or ch. 6 only to start?
- Row 161, `vakroktijivita` (Vakroktijīvita): Edition from memory.
- Row 166, `alankarasarvasva` (Alaṅkārasarvasva): Brief says 'general editor wanted' (left blank).
- Row 168, `srngaraprakasa` (Śṛṅgāraprakāśa): Not Kashmiri; placed in Alaṅkāraśāstra (not 'Kashmiri setting'). Brief wave 4 (work in progress).
- Row 172, `manusmrti` (Manusmṛti): Date follows Olivelle; disputed.
- Row 173, `manubhasya` (Manubhāṣya): Kashmiri origin probable, not certain.
- Row 174, `nilamatapurana` (Nīlamatapurāṇa): Date disputed.
- Row 178, `desopadesa` (Deśopadeśa): Added beyond the brief's 4; a later wave.
