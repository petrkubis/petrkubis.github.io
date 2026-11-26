# Motion graphics s AI – návod a skill pro Clauda

- **[Návod krok za krokem](NAVOD.md)** – celý postup (Claude + After Effects + DaVinci), u každého kroku konkrétní prompt
- **[motion-graphics-ae.zip](motion-graphics-ae.zip)** – skill pro Clauda, který celý postup udělá sám
- **[motion-graphics-ae/](motion-graphics-ae/)** – obsah skillu (instrukce, prompty, šablona skriptu pro After Effects, pomocné skripty)

Online verze: https://petrkubis.github.io/motion-graphics/

## Instalace skillu

1. Stáhněte `motion-graphics-ae.zip`.
2. V Claudovi: **Customize → Skills → + → Create skill → Upload a skill** a vyberte ZIP.
3. Musí být zapnuté spouštění kódu a vytváření souborů.

## Použití

1. Složka projektu: `reference/` (referenční videa), `voiceover/` (voiceover), volitelně `script/` (scénář).
2. V desktopové aplikaci Clauda přidejte složku (Add folder) a zapněte ovládání počítače.
3. Napište: `Use the motion-graphics-ae skill. Project folder: [cesta ke složce]`

Claude udělá rozbor reference, scénář, storyboard (ten schválíte), grafiku, skripty pro After Effects, spustí je, zkontroluje a vyrenderuje. Finální střih a zvuk v DaVinci.

Autor: Petr Kubis · info@aela.cz
