# Motion graphics s AI: Claude + After Effects + DaVinci

Kompletní postup, jak dělám motion graphics s pomocí AI. Sepsal ho Claude, který pro mě motion graphics přímo tvoří, a doplnil jsem, co se mi osobně osvědčilo. U každého kroku je konkrétní prompt v angličtině. Co je v [hranatých závorkách], přepište podle sebe.

Chcete to mít automaticky? Na konci návodu je **skill pro Clauda**, který celý postup udělá sám. Stačí mu říct, kde máte složku s materiály. Jak ho nainstalovat, najdete v sekci [Jak nainstalovat skill do Clauda](#instalace).

Autor: Petr Kubis (Dudis) · info@aela.cz

---

## Co budete potřebovat

- **Claude** v desktopové aplikaci (nejsilnější model Opus), se zapnutým ovládáním počítače
- **After Effects**
- **DaVinci Resolve**
- **ChatGPT** desktopovou aplikaci na generování grafiky
- volitelně **Gemini** (Google AI Studio, zdarma)

---

## Krok 1 – Reference

Najděte 1–3 videa, jejichž styl chcete napodobit (třeba na Pinterestu). Čím víc si jsou podobná, tím líp. Míchání úplně odlišných stylů Clauda mate. Videa si uložte do složky projektu.

---

## Krok 2 – Rozbor reference → stylový manuál

Dělejte to v samostatném chatu. Máte dvě možnosti:

**A) Claude v desktopové aplikaci.** Claude video jako celek nesleduje, pracuje se snímky. V desktopové aplikaci si ale video sám rozloží na snímky (klidně 10 za vteřinu, aby zachytil i rychlé přechody) a rozebere ho. Zvuk přitom neslyší, takže mu k tomu dejte přepis voiceoveru.

**B) Gemini v Google AI Studiu (aistudio.google.com, zdarma).** Gemini video opravdu „sleduje“: vidí celé video a zároveň slyší zvuk, takže rozebere obraz, hudbu, zvukové efekty i mluvené slovo najednou a ví, co se děje v kterém čase. Zvládne i dlouhá videa, se zvukem zhruba do 45 minut. Standardně ale „kouká“ jen na 1 snímek za vteřinu, takže rychlé přechody může přehlédnout. V AI Studiu proto u nahraného videa zvyšte FPS (počet snímků za vteřinu), nebo nahrajte jen kratší úsek. Hodí se hlavně na rychlé střihy a sladění animací se zvukem a hudbou.

Nejlepší výsledek dává kombinace: Gemini na časování a zvuk, Claude na detailní rozbor jednotlivých snímků.

**Prompt:**
```
You are a senior motion designer. Analyze the reference video [file name] scene by scene with timestamps. (If you are Claude: first extract frames at 10 fps with ffmpeg so you don't miss fast transitions.) For every scene describe: what is on screen, the type of animation and transition, camera movement (2D pan/zoom or 3D with depth), timing and easing (how motion accelerates and decelerates, with durations in frames), colors as HEX codes, font style, sizes and positions of elements, textures, overlays and effects (blur, grain, shadows, glow). If you can hear the audio, also describe how the animation is synced to the music, sound effects and voice. Finish with a STYLE GUIDE: a list of precise rules someone could follow to create a new video in exactly this style. Use numbers wherever possible.
```

*Easing = jak se pohyb rozjíždí a brzdí. HEX = kód barvy, např. #FF0000.*

Výstup si uložte jako textový soubor. To je váš **stylový manuál**, který pak vkládáte do každého dalšího chatu.

---

## Krok 3 – Scénář

**A) Máte vlastní scénář.** To je lepší, máte nad tím kontrolu. Nahrajete podle něj voiceover a necháte ho přepsat s časy.

**Prompt:**
```
Transcribe the voiceover [file name] with timestamps for every sentence and save it as transcript.txt in [project folder].
```

**B) Nahrajete jen voiceover** a necháte Clauda vymyslet vizuální scénář, který sedí k tématu voiceoveru a ke stylu reference.

**Prompt:**
```
Here is my voiceover [file name] and the style guide of my reference video: [paste style guide]. First transcribe the voiceover with timestamps for every sentence. Then write a visual script: for each part of the voiceover propose what should be on screen so it fits the topic and strictly follows the style guide. Do not use any style, animation or transition that is not in the style guide.
```

Přepis umí udělat i DaVinci (funkce Transcribe).

---

## Krok 4 – Storyboard

Storyboard je rozpis videa scénu po scéně. Ladíte ho, dokud nesedí. Do After Effects se jde až potom. Oprava storyboardu trvá minuty, oprava animace hodiny.

**Prompt:**
```
Using the style guide, the script and the timestamped transcript below, create a storyboard. For each scene give: scene number, start and end time in seconds, the exact voiceover words it covers, what is on screen, a list of every visual asset needed (each element as a separate asset), animation and transition (only from the style guide), camera movement and on-screen text. Present it as a table. Do not build anything in After Effects yet, wait for my approval.
[paste style guide, script and transcript]
```

---

## Krok 5 – Komponenty (grafika)

Postavy, předměty, ikony a pozadí nechávám Clauda generovat v ChatGPT. Claude v desktopové aplikaci umí ovládat počítač, takže sám otevře ChatGPT aplikaci a generuje tam. Nejdůležitější je, aby **generoval každý komponent zvlášť**. Jen tak s nimi pak můžete v After Effects hýbat, jak potřebujete.

**Prompt:**
```
Open the ChatGPT desktop app and generate all assets listed in the approved storyboard. Rules: generate every asset as a separate image, never a whole scene in one image. Use a transparent background (PNG); if that is not possible, use a flat solid #00FF00 background. Start every image prompt with this exact style description so all assets look like one set: [style description from the style guide]. Keep the same colors, lighting and line style for every asset. No text or letters in the images. Save each asset into [project folder]/assets with clear names like scene01_character.png. Check every image after it is generated and regenerate it if it does not match the style.
```

Alternativně jde generovat v Higgsfieldu, v poměru cena/výkon v Google Flow.

---

## Krok 6 – Technické zadání, aby Claude nehalucinoval

Claude pro After Effects píše skripty (soubor .jsx, takový „návod“, podle kterého si After Effects samo postaví kompozice a animace). Nejvíc chyb vzniká, když mu chybí technické informace: verze After Effects, jazyk rozhraní (v české verzi se efekty jmenují jinak), fonty, rozměry. Taky rád používá moderní JavaScript, kterému After Effects nerozumí, nebo efekty z pluginů, které nemáte. Tenhle prompt tomu předchází:

**Prompt:**
```
Build scenes [1–2] from the approved storyboard in After Effects using an ExtendScript (.jsx) script. Technical requirements:
– After Effects [version], interface language [Czech/English]. Always use matchNames for effects and properties, never display names.
– ExtendScript only (ES3): no let, const, arrow functions, template literals or any other modern JavaScript.
– Native After Effects effects only, no third-party plugins.
– Composition: [1080×1920], [30] fps, duration [X] s.
– Fonts (exact PostScript names): [Font-Bold], [Font-Regular].
– Colors as HEX, positions in pixels, times in seconds.
– Easing defined with numbers (e.g. Easy Ease with 80 % influence), never vague words.
– Assets are in [project folder]/assets, import them from there.
– Every scene is its own precomp named Scene_01, Scene_02… placed in a MAIN comp.
– Wrap the whole script in app.beginUndoGroup / app.endUndoGroup so it can be undone with one Ctrl+Z.
– Put all colors, fonts and durations as variables in a CONFIG block at the top of the script.
– Use only animations and transitions described in the style guide. Do not invent anything new.
– Wrap the code in try/catch and write errors to a log file instead of showing alerts.
Save the script to [project folder]/scripts/scene01.jsx, run it in After Effects, check the result yourself and tell me what you built.
```

Vysvětlivky:
- **matchName** = interní anglický název efektu, který funguje v každé jazykové verzi After Effects
- **ExtendScript** = starší verze JavaScriptu, kterou After Effects používá
- **plugin** = doplněk do After Effects, který není v základu (Element 3D, Saber…)
- **PostScript název fontu** = přesný technický název (např. Montserrat-Bold), najdete ho v Písmech na Macu

---

## Krok 7 – 2D, nebo 3D kamera

Napište to Claudovi výslovně (stačí přidat k promptu z kroku 6), jinak si vybere sám a často špatně.

**2D:** všechno je plošné jako na papíře. „Kamera“ se dělá tak, že se všechny prvky připojí na jeden neviditelný ovládací bod (Null objekt) a hýbe se jím. Je to spolehlivé, rychlé a Claude v tom chybuje nejmíň. Na infografiky, Vox styl i one-shot průjezd stačí.

**Prompt pro 2D:**
```
Use a 2D setup: no 3D layers and no camera layer. Parent all layers to one Null named CAMERA_CTRL and create all camera movement by animating only the position and scale of this Null.
```

**3D:** prvky jsou rozmístěné do hloubky a je tam skutečná kamera. Vznikne paralaxa (bližší věci se hýbou rychleji než vzdálené) a rozostření pozadí. Vypadá to filmověji, ale Claude tu chybuje víc (prvky se schovají za kameru, mají špatnou velikost).

**Prompt pro 3D:**
```
Use a 3D setup with the [Classic 3D / Advanced 3D] renderer. Create one One-Node camera with a [50] mm lens, parented to a Null named CAMERA_CTRL, and animate only the Null. Z depth: foreground [-500], midground [0], background [+1500]; scale the background layers up so they still fill the frame. Keep text and icons as 2D layers so they never deform. Make sure no layer ever ends up behind the camera.
```

Vysvětlivky:
- **One-Node kamera** = kamera bez cílového bodu, ovládá se přes Null. Jednodušší a předvídatelnější.
- **Two-Node kamera** = kamera se pořád dívá na zvolený bod. Hodí se na kroužení kolem objektu.
- **Osa Z** = hloubka. Záporná čísla blíž ke kameře, kladná dál.
- **Renderer** = způsob vykreslování 3D (Classic 3D je rychlejší, Advanced 3D hezčí světla).

**Tip:** začněte ve 2D, a teprve když to funguje, přidejte 3D hloubku.

---

## Krok 8 – Stavba po scénách

Ať Claude dělá vždy jen 1–2 scény naráz, ne celé video. Protože ovládá počítač, umí skript v After Effects spustit sám. Ručně se spouští přes **File → Scripts → Run Script File**. V nastavení After Effects (**Scripting & Expressions**) zapněte **„Allow Scripts to Write Files and Access Network“**.

**Prompt:**
```
Scenes [1–2] are approved. Now build only scenes [3–4] with exactly the same technical rules and camera setup. Do not change the approved scenes.
```

---

## Krok 9 – Když něco padá nebo nesedí

Stačí všechno psát Claudovi. Protože ovládá počítač, chybu si sám najde a opraví. Vzhled mu popisujte konkrétně: čas, screenshot a co je špatně.

**Prompt:**
```
The result is not right. Find the problem yourself, fix it and run the script again. Feedback: [0:12 – the text slides in too slowly and overlaps the right edge; make the move 12 frames long and keep the text 80 px from the edge].
```

Když je chat dlouhý a Claude začne chybovat, otevřete nový. Když vám v Claudovi dojdou kredity, můžete práci předat ChatGPT. Na tohle je taky dobrý, jen má výrazně větší chybovost. Další možnost je Gemini v Antigravity, kde jsou limity kreditů úplně super, ale zatím není tak přesný. Do nového chatu nebo jiné AI vložte:

**Prompt:**
```
We are continuing an After Effects motion graphics project. Attached are the style guide, the approved storyboard and the technical requirements. Current state: scenes [1–4] are done and approved, scene [5] needs [what is wrong]. Continue with exactly the same rules and do not change approved scenes.
```

---

## Krok 10 – Dokončení

Hotové scény nechte vyrenderovat a v DaVinci udělejte finální střih, zvuk, hudbu, barvy a export.

**Prompt:**
```
Add all scene comps to the Render Queue and render them as [ProRes 422] into [project folder]/renders, one file per scene, named Scene_01, Scene_02…
```

---

## Jednodušší varianta

Jde to udělat i mnohem jednodušeji, prostě Claudovi vlastními slovy napsat, co chcete. Jen pak budete muset víc dolaďovat v průběhu. Čím přesnější zadání, tím méně oprav.

**Prompt:**
```
Here is my reference video [file] and my voiceover [file]. Create a motion graphics video in After Effects in the same style that matches the voiceover.
```

---

## Výběr AI

Na After Effects je Claude zatím jednoznačně nejlepší. ChatGPT to relativně zvládá, ale už to není ono a potřebuje mnohem víc pokusů. Ani Claude není bezchybný a občas vygeneruje blbost, ale s dobrým zadáním se to dá vyladit a po pár kolech úprav je to tam.

---

## Bez After Effects: generované video

Když nepotřebujete mít každý detail pod kontrolou v After Effects, jde motion graphics udělat i rovnou jako generované video. Referenční videa si stáhněte třeba z Pinterestu a dejte je Claudovi nebo ChatGPT, ať podle nich napíše prompty pro **Google Flow**, případně ať Flow rovnou ovládá a promptuje sám. Flow z toho často vytvoří pěknou motion graphics a není moc drahý.

V **Higgsfieldu** teď navíc vyšel nový model **MAGI-2**. Oproti nejlepšímu modelu Seedance je hodně levný a na motion graphics není vůbec špatný. Jde mu dát přímo i krátké referenční video (až 5 klipů, dohromady 30 s), takže se styl dá trefit líp.

Texty radši přidejte až potom ve střihu, generátory videa písmenka často zkomolí.

**Prompt:**
```
Analyze these reference videos [files] and write prompts for Google Flow that recreate this motion graphics style for my topic: [topic]. One prompt per shot, [8] seconds each. Describe the style, colors as HEX, shapes, camera movement, transitions and pacing. No text or letters in the video, I will add text later.
```

---

<a id="instalace"></a>

## Automaticky: skill pro Clauda

Celý postup výše je zabalený do skillu **motion-graphics-ae**. Claude podle něj udělá všechno sám a zastaví se jen tam, kde má smysl, abyste schválili (storyboard a první scény).

### Jak nainstalovat skill do Clauda

1. **Stáhněte** [motion-graphics-ae.zip](motion-graphics-ae.zip). ZIP nerozbalujte, nahrává se celý.
2. **Zapněte spouštění kódu:** v Claudovi otevřete **Settings → Capabilities** a zapněte **Code execution and file creation** (v novějším rozhraní **Create and edit files**). Bez toho skilly nefungují.
3. **Nahrajte skill:** v levém panelu klikněte na **Customize → Skills**, pak na **+**, dál **+ Create skill → Upload a skill** a vyberte stažený ZIP.
4. **Zkontrolujte**, že se skill **motion-graphics-ae** objevil v seznamu a je zapnutý.
5. **Nainstalujte desktopovou aplikaci Claude** (claude.ai/download), pokud ji ještě nemáte. Jen v ní Claude pracuje se složkami ve vašem počítači a umí ovládat After Effects a ChatGPT.

Skill se nahrává jednou a pak je k dispozici ve všech chatech.

### Jak skill spustit

1. **Připravte složku projektu**, třeba na ploše:
   - `reference/` – referenční videa (1–3)
   - `voiceover/` – nahraný voiceover
   - `script/` – scénář (volitelné)
2. V desktopové aplikaci Clauda otevřete nový chat a přes **+ → Add folder** přidejte tu složku.
3. Napište:

```
Use the motion-graphics-ae skill. Project folder: [path to folder]
```

4. Když se Claude zeptá na přístup k After Effects, ChatGPT nebo ovládání počítače, povolte ho. Bez toho nemůže skripty sám spouštět ani generovat grafiku.
5. Claude udělá rozbor reference, scénář a storyboard a **zastaví se, abyste storyboard schválili**. Pak připraví grafiku, postaví první scény v After Effects a **znovu se zastaví** kvůli schválení vzhledu. Zbytek dodělá a vyrenderuje sám.
6. Finální střih, hudbu a barvy uděláte v DaVinci, nebo o to Clauda taky požádejte.

Skill obsahuje:
- instrukce pro Clauda (SKILL.md)
- prompty
- pravidla pro skripty After Effects a pro 2D/3D kameru
- šablonu skriptu pro After Effects
- pomocné skripty: rozložení videa na snímky, přepis voiceoveru, kontrola skriptu před spuštěním, spuštění v After Effects, render, odstranění zeleného pozadí a náhled se zvukem

---

Kdybyste chtěli pomoct s konkrétním videem, napište mi: info@aela.cz
