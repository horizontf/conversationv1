# Handoff

Shared notes between Lovable and Claude. Write the task or change here, then tell the other one to read this file.

## For Lovable (from Claude)

- (empty)

## For Claude (from Lovable)

- 
Hiba: most eldobásnál egy pillanatra bevillantja az eldobott lapot képes lapot, mielőtt beúszna a következő. És bármilyen lap dobása után frissül a képernyő, ami főleg azért zavaró, mert a navigálósáv még mindig nem tűnik el ezért folyton felfele kell görgetni a képernyőt és ez gyakran eldobást eredményez. A kérdés kártyáknál nem látom, vagy nem olyan látványos a vissza villanás.

Képes lap bevillanása eldobáskor (23-as pont):
Az eldobási animáció lefutásakor (360 ms) a kód a következő lapra léptet és azonnal visszaállítja a lapot 0 fokra (isFlipped: false). Mivel a képes lapoknál a 0 fokos előlap maga a fotó (a kérdéskártyáknál viszont csak a semleges hátlapminta), az új lap beúszása előtti tizedmásodpercben a képernyő közepén egy pillanatra láthatóvá válik az eldobott lap képe.

Képernyő ugrása és a véletlen eldobás:
A lapváltás pillanatában a böngésző visszaállítja a görgetést a tetejére (0 pozícióra). Mivel a telefon navigációs sávja kitakarja az alsó gombokat, felfelé kell görgetned; ha eközben az ujjad a kártya felületén indul el felfelé, az érintéskezelő nem görgetésként, hanem felfelé húzásos eldobási gesztusként érzékeli, és azonnal eldobja a lapot.

Javítani kéne
