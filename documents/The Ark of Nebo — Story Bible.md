# The Ark of Nebo — Story Bible

## by Nick Rabone

24 December 2026

*"A mystery hidden for 2,500 years."*

## 1. High Concept

**The Ark of Nebo** is an isometric exploration and puzzle adventure built on the design of *Head Over Heels*: flip-screen rooms, two characters with different abilities you switch between, and one huge, interconnected castle-like structure at its heart. The quest is for the Ark of the Covenant, following an ancient tradition that the prophet Jeremiah hid it in a cave on Mount Nebo.

You play two specialists in 1888:

- **Dr. Elias Ward**, the Scholar: he reads the world.
- **Samir Haddad**, the Explorer: he moves through it.

They are separated at the start, work alone through the early chapters, and are reunited for the climb into Mount Nebo. Together they follow evidence through Jerusalem, the Dead Sea shore, the Madaba plateau and finally the mountain itself.

The central question:

> *Did Jeremiah really hide the Ark of the Covenant?*

The answer is not obvious. It may not exist. The game is about what you learn on the way to finding out.

**Elevator pitch:** *Head Over Heels meets a Victorian archaeological mystery: no combat, no power-ups, just two minds, one mountain and a 2,500-year-old secret.*

### As built (December 2026)

The whole game is built: 185 rooms and 58 fragments across five chapters, in vanilla JavaScript, Canvas 2D, Web Audio and Vite. Where the build differs from the plan below, the “As built” notes in Section 10 and the numbers in Section 11 are the current truth.

- **Chapters 1 to 3 are played apart**, with Tab to switch between the men. They meet on the Madaba mosaic. Chapters 4 and 5 are played together, with the leg-up.
- **Exchange points:** the book lift, grille and well (Jerusalem), the cliff basket and Yusuf the messenger (the Dead Sea), and Yusuf again (Madaba). Each man carries one thing at a time.
- **Things to carry:** keys (they open the door they fit), Samir’s lamp, the Nebo piece, and **rubbings**. Samir takes a rubbing of an inscription he can’t read; Elias reads it when it reaches him.
- **Knowledge gates:** 11 notebook deductions open doors and reveal hidden geometry. There are also the compass rose (the mosaic faces east), the scrambled-lion tile puzzle, the mosaic gap that takes the Nebo piece, and watchtowers that map whole roads.
- **Hazards:** floods and flash floods, rotten floors, false tiles, dark rooms, and patrols by Rook’s and Crane’s men.
- **Sealed doors:** the Sanctuary opens at 36 fragments and the vault at 44. With all 58, you see the extended ending, then the credits.
- **Each chapter has its own** palettes, synthesised music theme and chapter card. The reunion has its own music, with both instruments playing together.
- **Options:** a notebook grouped by chapter; key rebinding and gamepad support (O); Spectrum monochrome mode (K); and chapter select on the title screen (1 to 4). Starting at a later chapter credits the earlier chapters’ fragments.

## 2. Core Design Pillars

### Pillar 1: Knowledge Is Progress

The player doesn't get stronger. The player gets smarter. Progress comes from learning routes, deciphering inscriptions, understanding historical connections and finding hidden places.

**Revised rule:** knowledge must change the room, not just open a door. A translated inscription that only unlocks a gate is a key with a nicer name. Wherever possible, what the player learns should change how they read the space: hidden geometry appears, safe tiles show themselves, a route that was always there finally makes sense. (See Section 9, Knowledge Gating.)

### Pillar 2: Archaeology, Not Action

This is not an action adventure. It is investigation, discovery, deduction and exploration. Danger exists; combat does not. Tension comes from hazards, timing and being watched, never from fighting.

### Pillar 3: Every Room Means Something

Every room carries at least two of: historical information, environmental storytelling, a puzzle, an exploration route. No filler. A corridor room is still allowed, but it has to *say* something: a mason's mark, a collapsed arch, a footprint in the dust.

### Pillar 4: Mystery Above Certainty

The player should keep wondering: *Is this real? Is this legend? Am I following evidence or myth?* The game never settles this, not even at the end.

### Pillar 5: Both Characters Are Fun to Play (new)

In *Head Over Heels*, both characters are enjoyable to steer around a room. The same must be true here. Neither Elias nor Samir is ever just a button to press. Each has physical verbs that act on the isometric space, and every chapter needs rooms where *each* character is the star.

## 3. Setting and Historical Grounding

### Period: 1888

Chosen because:

- Archaeology in the region is booming, led by bodies such as the Palestine Exploration Fund.
- Travel exists but is slow, difficult and often dangerous.
- Ancient manuscripts and monuments are still turning up.
- The region is still largely unmapped by Western surveyors.

No modern technology. No GPS. No satellites. Only maps, notes, compasses and brains.

### Real history to build on

These real threads anchor the fiction and make good evidence fragments, room settings or dialogue:

- **2 Maccabees 2:4–8.** The main source for the legend: Jeremiah, warned by God, takes the tabernacle, the Ark and the altar of incense to the mountain Moses climbed, hides them in a cave and seals the entrance. Followers who try to mark the way can't find it again. Jeremiah says the place will stay unknown until God gathers his people again. **This is the game's first Testimonial fragment** and the text Elias carries from the opening scene.
- **The Palestine Exploration Fund (PEF).** Founded in 1865 in London. The "British archaeological offices" in Chapter 1 are a PEF-style office, giving Elias an institutional home and a source of letters, rivals and funding pressure.
- **Charles Warren's excavations (1867–70).** Warren dug shafts and tunnels around the Temple Mount for the PEF. In 1888 his old workings are still there, half-forgotten. They inspire the "temple-adjacent tunnels" in Chapter 1.
- **The Madaba Map.** A 6th-century Byzantine floor mosaic of the Holy Land, made between 542 and 570, once about 21 × 7 m and over two million tesserae. Pieces were uncovered in 1884 while the ground was being prepared for a new Greek Orthodox church, and reported to the Patriarchate in Jerusalem, but the church wasn't built until 1895–96 and the full map wasn't noticed until October 1896. **In 1888 it's broken mosaic on an unfinished building site, partly exposed, and nobody understands what it is.** Elias is the first to recognise it. (Full details in the Madaba subsection below.)
- **Mount Nebo.** The peak where, in Deuteronomy, Moses looks over the Promised Land before he dies. Byzantine monks built a church and monastery on its summit, whose ruins inspire the "forgotten monasteries" of Chapter 4.

### The source problem: why the legend is so uncertain

The Jeremiah story is a chain of sources, each one resting on another that may not exist. This is *Mystery Above Certainty* in real history, and the game should use it openly.

1. **A lost book.** 2 Maccabees says it is a summary of a five-volume history by **Jason of Cyrene**. Jason's work is lost; nobody knows how much of 2 Maccabees comes from it.
2. **A letter inside the book.** The Jeremiah story isn't in the main history. It sits in the second of two letters at the start of the book, supposedly sent from Jews in Jerusalem to Jews in Egypt.
3. **Records inside the letter.** The letter itself says the story is "found in the records", older documents it never names.
4. **Doubts about the letters.** Some scholars think the two letters were added to the book later; others think the book was built around them.
5. **Written far away and long after.** 2 Maccabees was written in Greek, probably in Alexandria, sometime between about 150 and 100 BC, more than four centuries after Jeremiah.

**Game use:** the *Journey of Jeremiah* that Ashdown found is presented as **a surviving fragment of Jason of Cyrene's lost history**, or of the unnamed "records" the letter cites. Nobody in the game can prove which, or whether it's a medieval forgery (Leah's theory). Each chapter's evidence pushes the player's belief one way or the other.

### Who believes what

2 Maccabees is scripture to Catholic and Orthodox Christians, but not to Jews or Protestants (many Protestants keep it as "apocrypha", useful but not authoritative). It was never part of the Hebrew Bible. This gives the cast real, respectful disagreement without anyone being wrong:

- **Brother Theodoros** (Greek Orthodox) reads the Jeremiah passage as holy scripture.
- **Elias** (an English scholar, Church of England) was taught to see it as apocrypha: interesting, ancient, not to be trusted on its own.
- **Leah Mendel** comes from a tradition that never included the book at all, and asks why anyone should believe a Greek text written so long after the events.
- **Samir** has heard local stories about the mountain that none of the books mention.

### Jeremiah as guardian

Later in 2 Maccabees (chapter 15), Jeremiah appears in a dream to Judas Maccabeus and hands him a golden sword to defend the Temple. In the game, **a carved golden sword** becomes the mark of the guardians who protected the hiding place: a symbol Elias learns to recognise, which marks the true route through Mount Nebo.

### The Madaba Map in detail

The mosaic is the centrepiece of Chapter 3. Real details to use:

- **It faces east, not north.** It is laid out towards the altar, so that places on the map line up with the real compass directions when you stand on it. Everyone who has seen the fragments so far assumed north was up, which is why they made no sense. Working this out with the Compass is the key Chapter 3 puzzle.
- **It's labelled in Greek**, about 150 towns and villages, often with biblical quotations. Elias can read all of it.
- **It covers** the land from Lebanon to the Nile Delta, and from the Mediterranean to the eastern desert. Jerusalem is in the centre, the largest and most detailed part, with its gates, the Holy Sepulchre, the Nea Church and the colonnaded main street (the Cardo).
- **Vignettes:** the Dead Sea with two fishing boats, fish in the Jordan swimming away from the salt water, palm groves at Jericho and Zoar, and a lion hunting a gazelle in the Moab desert.
- **The scrambled lion:** in the 8th century, some figures were defaced by inserting random tesserae, leaving the lion barely recognisable. This becomes a Reconstruction puzzle (Section 13).
- **Its source:** the mapmaker drew on the *Onomasticon* of Eusebius, a 4th-century gazetteer of biblical places. A copy in Brother Theodoros's library in Chapter 2 can be an evidence fragment that later helps Elias read the mosaic.
- **The earthquake of 746** largely destroyed Madaba, which was then abandoned for a long time. This explains the ruined, half-buried rooms of Chapter 3.
- **It turned out to be accurate.** In 1967 the Nea Church and the Cardo were excavated exactly where the map put them; in 2010 a road it shows was found near the Jaffa Gate. In the game, Elias trusts the mosaic's geography, and the player should learn they can too.
- **Game fiction:** large parts of the mosaic are damaged or missing. In the game, a key fragment showing the country around Nebo has been lifted by Crane's agents, and recovering or reconstructing it is a Chapter 3 goal. (This is invented; keep it clearly separate from the real map's surviving content.)

### Anachronism rule and an Easter egg

Nothing in the game should be known in 1888 that wasn't. For example, the Dead Sea Scrolls weren't discovered until 1947. But as a quiet nod, deep in a Chapter 2 cave Samir can pass a row of sealed clay jars, glance at them and move on. No fragment, no comment. Players who know will smile.

### Mount Nebo in history

- **A ridge of the Abarim range** in Moab, east of the Dead Sea and roughly opposite Jericho. From the summit, on a clear day, you can see across the Jordan Valley to Jericho and the hills around Jerusalem.
- **Two peaks.** The western peak, **Siyagha**, holds the memorial church of Moses; the other, **Mukhayyat**, has the remains of an ancient town and tombs. **Pisgah**, the "summit" from which Moses looked out in Deuteronomy, is closely tied to Nebo in the Bible. These three names become the Chapter 4 wings.
- **'Uyun Musa, the Springs of Moses.** A valley of freshwater springs just below the summit. Pilgrims in late antiquity were shown it as the water Moses gave the Israelites in the desert. It becomes the water wing of Chapter 4.
- **Unexcavated in 1888.** The Franciscans only bought the Siyagha summit in 1932 and began excavating in 1933, uncovering the Byzantine basilica and its mosaics. **In 1888 the church and monastery are rubble**, half-buried, known from old pilgrim accounts but unexplored. That's exactly the "forgotten monasteries" the game needs.
- **Moses' unknown grave.** Deuteronomy 34:6 says Moses was buried in Moab and that no one knows the place. So Nebo hides two great secrets: the lawgiver's grave and, according to 2 Maccabees, the Ark. The Chapter 4 red herring (an empty tomb) grows from this.
- **The name.** "Nebo" may come from **Nabu, the Babylonian god of writing and scribes**. A mountain named after the god of writing hides what no writing can locate. Elias notices the irony.
- **What hasn't been found:** archaeology on Nebo has produced Byzantine churches and much older remains, but no cave with Temple objects. A 1981 claim to have photographed the Ark there was never verified and is dismissed by scholars; it comes after the game's period, but it's a reminder that the mountain attracts false finds.

### Egeria's diary: a brand-new source in 1888

Egeria was a 4th-century Christian pilgrim, probably from Spain or Gaul, who travelled the Holy Land around 381–384 and wrote a long letter about it to a circle of women at home. Her account includes a journey to Mount Nebo and the traditional tomb of Moses (chapters 10–12).

The only surviving copy, an 11th-century manuscript, was **discovered in 1884 by the Italian scholar Gian Francesco Gamurrini in a library in Arezzo**, and he **published the Latin text in 1887**. He believed the author was a noblewoman called Silvia of Aquitaine; Egeria wasn't identified until 1903.

**Game use:**

- In spring 1888, the book is only months old. Elias has a copy, and calls the author "Silvia", as everyone did then. (Players who know will enjoy the slip.)
- It's the **guidebook for the Siyagha wing**: Egeria's description of the monks, the church, the springs and the view lets Elias recognise places under the rubble, and some of her descriptions open Understood gates.
- The manuscript is incomplete, with pages missing from its middle and both ends, which echoes the theme of lost and partial records.
- **Keep to what Egeria actually wrote.** Her account doesn't mention the Ark. Any link the game makes between her visit and the Ark is the heroes' interpretation, never something she says.

### Rival theories of the Ark's fate

The Nebo tradition is only one of many. These real traditions become red herrings, rival theories and Leah's counter-arguments:

| Tradition | Source | Game use |
| --- | --- | --- |
| Carried off to Babylon | Some rabbinic opinions; 1 Esdras mentions the "vessels of the ark" being taken | Leah's strongest objection |
| Hidden by King Josiah beneath the Temple | Rabbinic tradition; the Talmud's story of a priest who noticed a loose stone in the woodshed chamber | **Chapter 1 red herring**, explored and ruled out in Warren's tunnels |
| A list of hiding places on a bronze tablet | The *Treatise of the Vessels*, a medieval Jewish text (it names springs, a cistern, Mount Carmel and Babylon) | **Crane's theory** in Chapter 2, ruled out at the spring dig |
| Hidden by Jeremiah on Mount Nebo | 2 Maccabees 2:4–8 | The heroes' theory |
| Kept at a sanctuary on Mount Gerizim | Samaritan tradition | A testimonial fragment |
| Now in Axum, Ethiopia | Ethiopian Orthodox tradition | Mentioned by Leah or Theodoros; never pursued |

### The Ark itself

Details the game uses, from Exodus and the historical books:

- **Size:** 2½ × 1½ × 1½ cubits, about 131 × 79 × 79 cm. Acacia wood overlaid with gold, with a gold lid (the mercy seat) and two cherubim.
- **Poles:** four gold rings, with gold-covered carrying poles that were never to be removed. This is why the extended ending shows marks left by poles (Section 18).
- **Contents:** the tablets of the Law; later tradition adds a jar of manna and Aaron's rod that budded.
- **Danger:** the Bible tells of Uzzah struck dead for steadying it, and of the men of Beth Shemesh punished for looking into it. Theodoros warns Elias about this, and it adds weight to Crane's greed.
- **Never shown.** The game uses these details only as clues, measurements and carvings. The Ark itself never appears.

### Jeremiah's own prophecy

Jeremiah 3:16 has the same prophet foretelling a time when the Ark won't be missed:

> *"...they shall say no more, The ark of the covenant of the LORD: neither shall it come to mind: neither shall they remember it."* (KJV)

The medieval commentator Rashi read this to mean that the people themselves would be so holy that they would become like the Ark. **This is the heart of the ending**: the man who hid the Ark also said it would one day stop mattering. Ashdown's final note ends with this verse (Section 18).

### Tone toward the sacred

The Ark is treated with respect throughout. The game takes no position on faith; it presents the tradition, the evidence and the doubt, and lets the player decide. No one in the game mocks belief, and the heroes' respect for what they're looking for is part of why they deserve to find it.

## 4. Themes

**Faith vs. Evidence.** Can something be true even when it can't be proven? Elias wants proof; Samir is comfortable with not knowing. Over the course of the game they each move a little towards the other.

**Knowledge vs. Power.** The heroes want to understand. Others want to possess. The rival expedition (Section 7) wants the Ark as a trophy, and its methods (dynamite, bribery, stripping sites) contrast with the heroes' patience.

**Preservation vs. Discovery.** Should every secret be dug up? Each time the player opens a sealed chamber, something is lost as well as gained. The game raises this without preaching.

**Humility Before History.** History is bigger than us. Some mysteries survive because they deserve to.

## 5. Story

### Backstory

The Reverend Thomas Ashdown, a respected PEF scholar and Elias Ward's old mentor, spent twenty years chasing a single rumour: a lost text called the *Journey of Jeremiah*, said to record the prophet's route out of Jerusalem before the Babylonian destruction. Ashdown believed it was a surviving part of Jason of Cyrene's lost five-volume history, the work 2 Maccabees claims to summarise (Section 3). In the winter of 1887, Ashdown wrote that he had found a copy. Then he vanished somewhere east of the Jordan.

His guide on that last expedition was Samir Haddad.

### Inciting incident

Spring 1888. Elias arrives in Jerusalem holding Ashdown's last letter, which reached London weeks after he disappeared:

> *"I have found the Journey. It is real. Samir knows the road. Trust no one from Crane's camp."*

The same night, someone breaks into the PEF office and steals Ashdown's papers. Elias is trapped in the archive wing as the building is locked down. Samir, who came to meet him, is chased into the old tunnels beneath the city. The game begins with the two men separated, one above ground and one below.

### Chapter-by-chapter narrative

**Chapter 1: Jerusalem (The Search Begins).** Played in parallel. Elias works through the archives, a synagogue library and the Mendel collection above; Samir moves through Warren's half-forgotten shafts and cisterns below. They can pass small objects through grilles, wells and a book lift, which teaches the idea that each needs the other. The first theory they test is that King Josiah hid the Ark beneath the Temple: following the Talmud's story of a loose stone, Samir finds an old hiding niche, but it's empty and was used much later. Together they rebuild enough of Ashdown's stolen notes to find the first real clue: a reference to the *Journey of Jeremiah* in a monastic catalogue. *Ends with:* the two men glimpse each other across a cistern but can't reach one another. Crane's men are already heading east.

**Chapter 2: The Dead Sea (Open Investigation).** Still apart, but now on parallel routes. Elias reaches a cliffside monastery where Brother Theodoros keeps the records; Samir crosses the desert caves and Nabataean shrines along the shore. Their findings start to cross-reference: a phrase Elias translates matches a carving Samir sketched. *Major revelation:* several unrelated traditions (Jewish, Christian and Nabataean) all independently point towards Mount Nebo. *Ends with:* a flash flood sweeps through a wadi, and Samir only just survives. He sends word that he'll meet Elias at Madaba.

**Chapter 3: The Madaba Plateau (Surveying the Land).** Outdoor exploration, roads, watchtowers, Byzantine remains. The player starts building their own map with the Survey Kit. In Madaba, a town still recovering from long abandonment, Elias finds the site of a planned church where workmen have turned up pieces of an old floor mosaic that nobody has taken seriously. He realises it is a map of the Holy Land, and that it faces east, not north. Crane's agents have already lifted one fragment. *Ends with:* **the reunion.** Elias and Samir finally meet on the mosaic floor. From here on, both characters share the same rooms and can combine (see Section 8).

**Chapter 4: Mount Nebo (The Castle).** The main game area, equivalent to Blacktooth Castle: a hub and four wings named after the mountain's real places (Siyagha, 'Uyun Musa, Mukhayyat and Pisgah), all interlinked, with shortcuts and several routes. Elias guides them with Egeria's newly published diary. Crane's expedition is on the mountain too, dynamiting where the heroes are deciphering. Crane blasts open a sealed chamber in Mukhayyat and thinks he's found the Ark's vault, but it's an empty tomb, perhaps meant to be Moses' unknown grave. In the hub, the pair find Ashdown's last camp, abandoned, with his journal half-burned. *Ends with:* the heroes find the way down to the Hidden Sanctuary. Its door will only open once they've collected enough evidence to understand how.

**Chapter 5: The Hidden Sanctuary (The Descent).** Silent, ancient, untouched. No enemies, only discovery. Partway down, the Survey Kit stops working and Samir's chalk marks vanish, just as Jeremiah's followers couldn't mark the way. In the antechamber, the pair find Ashdown's final note: he reached this point and chose to turn back (see Section 7). Crane arrives behind them, and the closing rooms test whether the heroes will protect the site or simply win the race. *Ends with:* the final vault (Section 18).

## 6. Playable Characters

### Dr. Elias Ward, The Scholar

**Age:** 47. Historian, linguist, specialist in the ancient Near East. Fussy, warm, endlessly curious, and in poor physical shape. Brilliant at reading, terrible at jumping.

**Character note:** his jump is a comedy beat. It's low, short and ends in an undignified scramble, with a little dust-puff and a hat that sometimes falls off. Players should love him for it.

**Knowledge abilities**

- **Translation:** reads Hebrew, Aramaic, Greek and Latin. Some translations are automatic; the important ones are small cipher puzzles the player actually solves (Section 13).
- **Reconstruction:** rebuilds damaged texts by arranging fragments.
- **Symbol Recognition:** spots hidden mechanisms and mason's marks that Samir walks straight past.
- **Historical Deduction:** links clues from different sites in the Notebook (Section 9).

**Physical verbs (new: Elias acts on the room)**

- **Revealing:** translating an inscription can make hidden geometry appear. Ghost blocks become solid, safe tiles light up, a false wall becomes visible. This happens *in the room*, not in a menu.
- **Lantern-bearer:** Elias carries the lantern. In dark rooms, only the area around him is lit, so Samir needs him close by to see where he's going.
- **Light-footed:** Elias weighs less. He can cross fragile floors, rotten planks and delicate pressure plates that crack or trigger under Samir.
- **Precise placement:** he can carry and set down small, delicate objects (tablets, lenses, keystones) that Samir would break.
- **Reading the dust:** in some rooms Elias can see old footprints or drag marks, showing a route or a trap.

**Weaknesses:** can't climb well, can't fit through narrow crawlspaces, can't move heavy objects, poor jumper.

### Samir Haddad, The Explorer

**Age:** 31. Guide, surveyor and former military scout. Calm, practical, dry humour, deeply loyal to Ashdown's memory. He has led expeditions through this landscape for years and respects it more than any of the scholars who hire him.

**Physical abilities**

- **Climbing:** reaches vertical routes, ledges and shafts.
- **Jumping:** a long, confident jump across gaps.
- **Traversal:** moves through hazardous terrain such as loose scree, shallow water and narrow crawlspaces.
- **Strength:** pushes and pulls heavy blocks, turns stone wheels, braces doors.
- **Equipment handling:** uses rope, pitons and pulley systems. Can lower Elias down a shaft or haul him up a ledge.

**Field instincts (so Samir has knowledge of his own)**

- **Reading the land:** Samir can judge water flow, spot unstable ceilings and sense approaching floods (a rumble and a dust-fall warning before a hazard hits).
- **Survey:** he uses the Survey Kit to add rooms to the map (Section 12).

**Weaknesses:** can't read ancient inscriptions or interpret textual clues. Heavy enough to break fragile floors.

## 7. Supporting Cast and Rivals

**The Rev. Thomas Ashdown (missing mentor).** Never seen alive. Present through his letters, journal pages and the trail of marks he left. His story is the game's moral spine: he spent his life looking for the Ark, reached the sealed sanctuary, and decided not to open it. His final note in the Chapter 5 antechamber explains why, in a few lines. Whether he was right is left to the player.

**Augustus Crane (the rival).** A rich antiquities collector who funds digs for trophies, not knowledge. Charming in public and ruthless in practice. He represents *Knowledge vs. Power*: he wants the Ark to own it. Crane starts the game following the *Treatise of the Vessels* and its list of hiding places on a bronze tablet, and digs where it tells him (Chapter 2). When that fails, he steals what he can of Ashdown's work and follows the heroes to Nebo. Never fought; he's a presence, a threat and a deadline. On Nebo he blasts open the empty tomb in Mukhayyat, sure he's won.

**Silas Rook (Crane's foreman).** Crane's man in the field. Leads the work crews who patrol dig sites, blast passages open and occasionally block the heroes' routes. Rook's crews are the patrolling "enemies" of the game (Section 14).

**Brother Theodoros (keeper of records).** An elderly Greek Orthodox monk at the cliffside monastery in Chapter 2. Guards a library of records few outsiders have seen, including a copy of Eusebius's *Onomasticon*. Wary of scholars after Crane's agents tried to buy his manuscripts. For him, 2 Maccabees is scripture; for Elias, it's apocrypha. Their conversations are the gentlest version of *Faith vs. Evidence* in the game. Elias must earn his trust by showing he understands what he reads, not just what it's worth.

**Leah Mendel (collector's archivist).** Runs the private collection of a Jerusalem family in Chapter 1. Sharp, sceptical and the first person to suggest that the *Journey of Jeremiah* might be a medieval forgery. She points out that 2 Maccabees was never part of the Hebrew Bible, that it was written in Greek centuries after Jeremiah, and that the letter containing the story may itself have been added later. Her doubt plants the question that runs through the whole game.

**Father Yannis (Madaba).** Priest of the Christian families who resettled Madaba from Kerak in 1880. His workmen found the floor in 1884 and he wrote to the Patriarch, but nobody came. He shows Elias the site, and tells him Crane’s men took a piece “with a mountain on it”.

**Yusuf (messenger).** A boy who runs notes and small things between the two men in Chapters 2 and 3, and turns up wherever Samir is.

**Note on the cast:** non-player characters are used sparingly, mostly through letters, notes and short exchanges. The rooms do most of the storytelling.

## 8. Combined Play and Character Switching

Inspired directly by *Head Over Heels*.

### Switching

- One key switches instantly between Elias and Samir.
- The inactive character stays exactly where they were, in whatever room they were in. They can be left standing on a pressure plate, holding a lantern in a dark room or bracing a door.
- A small portrait in the HUD shows the active character; the other's portrait shows their current room name.

### While separated (Chapters 1–3)

The two men are in different places but the player still switches between them. Their routes cross through **exchange points**: grilles, wells, book lifts, cliff baskets and later messengers. Small items and notes can be passed through. This teaches cooperation before they ever share a room.

### Together (Chapters 4–5)

After the reunion, both share rooms and can work side by side or combine.

**Combined mode, "Leg-Up":** like Head riding on Heels, Elias can climb onto Samir's shoulders and they move as one unit.

- **Gains:** Samir's strength and climbing plus Elias's lantern and reading, in one body. Elias can read high inscriptions and reach high levers.
- **Losses:** slower movement, no jumping, can't fit through crawlspaces, too heavy for any fragile floor.
- Split at any time with the same key.

### Cooperation patterns (design vocabulary)

1. **Read then Go:** Elias translates an inscription; the hidden route it reveals is one only Samir can climb.
2. **Hold and Pass:** Samir holds a counterweight or braces a door while Elias slips through.
3. **Light and Path:** in a dark room, Elias stands as the light source while Samir crosses the lit part.
4. **Heavy and Light:** Samir moves a block onto a sturdy plate; Elias crosses a fragile floor Samir can't.
5. **Rope and Lower:** Samir anchors a rope so Elias can be lowered into a shaft he couldn't climb down.
6. **Shoulders:** combined mode reaches a high inscription neither could reach alone.

Every chapter should use at least four of these patterns, and introduce each one in a simple room before combining them.

## 9. Knowledge Gating System (new)

This system is what makes *Knowledge Is Progress* real rather than a slogan.

### The principle

Most doors in the game are already open. What stops the player is not a lock but **not knowing**: which floor is safe, which wall is false, which channel to flood, what a carving means. When the player learns the answer, the same room plays differently.

This follows the approach of games such as *Outer Wilds*, where the world barely changes and the player's understanding is the only thing that grows.

### Three kinds of gate

| Gate type | What blocks the player | What opens it | Example |
| --- | --- | --- | --- |
| **Revealed** | Hidden geometry | Elias translates or recognises something in the room | Reading "the path of the righteous is narrow" makes a line of ghost tiles solid across a pit |
| **Understood** | Nothing physical; the player doesn't know the safe way | A clue learned somewhere else, often chapters earlier | A Chapter 2 record says "the third step lies"; in Chapter 4 the player skips a trapped step they'd otherwise fall through |
| **Physical** | A real obstacle: a gap, weight, darkness, water | The right character, tool or cooperation pattern | A flooded channel Samir must drain by turning a sluice wheel |

**Target mix in Chapter 4:** roughly 40% Revealed, 30% Understood, 30% Physical. Item-style gates should be rare.

### The Notebook as the knowledge store

- Every clue the player finds is written into the Notebook automatically, in Elias's handwriting (Samir's entries are in a different, blunter hand).
- **Deductions:** when two related clues are both in the Notebook, Elias can link them, producing a new insight. Some insights are needed to progress; many just enrich the story.
- Linking is a light, deliberate act (drag one clue onto another), not an automatic popup. The player should feel they worked it out.
- The Notebook never tells the player where to go. It tells them what they know.

### Rules for designers

1. A clue must be findable before the room that needs it, ideally one or more chapters earlier for the strongest moments.
2. Never gate on a clue the player could have missed without leaving a second, harder way to learn the same thing.
3. An Understood gate must be survivable by trial and error, at a cost (a fall, a reset of the room), so the player is never permanently stuck.
4. The "aha" should happen in the room, not in a menu.

## 10. World Structure

**Status: built, December 2026.** All five chapters are in the game at these room counts; fragment numbers below are as built.

### Overview

The original plan had about 310 rooms, roughly the size of *Head Over Heels* itself. The final structure keeps Mount Nebo as the large centrepiece and makes the chapters before it shorter, scene-setting episodes.

| Chapter | Region | Rooms | Fragments | Character setup | Role |
| --- | --- | --- | --- | --- | --- |
| 1 | Jerusalem | 25 | 6 | Separated: Elias above, Samir below | Tutorial; the Josiah red herring |
| 2 | The Dead Sea | 30 | 9 | Separated: parallel routes | Open investigation; cross-referencing |
| 3 | The Madaba Plateau | 20 | 6 | Converge; reunite at the end | Survey, the mosaic, the reunion |
| 4 | Mount Nebo | 90 | 33 | Together, with combined mode | The castle: four wings around a hub |
| 5 | The Hidden Sanctuary | 20 | 4 | Together | Silent descent and finale |
|  | **Total** | **185** | **58** |  |  |

### The red herring spine

Each chapter before Nebo tests and rules out one of the real competing traditions about the Ark's fate (Section 3). Every theory the player eliminates makes Nebo more convincing.

- **Chapter 1** rules out **King Josiah hiding it beneath the Temple**.
- **Chapter 2** rules out **the bronze-tablet list of hiding places** (Crane's theory).
- **Chapter 3** turns the player's attention firmly east, to Nebo, through the mosaic.
- **Chapter 4** contains its own trap: **an empty tomb** that everyone mistakes for the Ark's vault.

### Chapter 1: Jerusalem (25 rooms, 6 fragments)

**Elias, above ground (13 rooms)**

| Area | Rooms | What happens |
| --- | --- | --- |
| The PEF office | 3 | Opening; the break-in; learning to move, read and carry |
| The archive wing | 4 | First translations; first Revealed gate; locked in at night |
| A synagogue library | 3 | Reconstruction puzzles; the Talmud's story of the loose stone |
| The Mendel collection | 3 | Leah Mendel; the forgery theory; the reference to the *Journey of Jeremiah* |

**Samir, below ground (12 rooms)**

| Area | Rooms | What happens |
| --- | --- | --- |
| Warren's shafts | 4 | Climbing, jumping, rope; first exchange point with Elias (a book lift) |
| The cisterns | 4 | First water puzzles; darkness without the lantern |
| The woodshed chamber | 4 | **Red herring:** following the Talmud's loose stone, Samir finds an old hiding niche. It's empty, and the evidence shows it was used much later. The Josiah theory is ruled out |

*Ends with:* the two men glimpse each other across a cistern but can't reach one another. Crane's men are already heading east.

**As built:** Elias has 12 rooms (the PEF office, map room and back stair; the reading room, stacks, night door and porter’s lodge; the synagogue courtyard, library and genizah; the Mendel house and collection). Samir has 12 (Warren’s shaft, the rope shaft, the old cellar and broken gallery; the dark and plastered cisterns, under the grille and the conduit; the well bottom, below the woodshed, the hiding niche and the old drain). The Great Cistern is shared, and the chapter ends when both are in it. Exchange points: a book lift, a grille and a well. Samir sends up the porter’s keys, a rubbing of the ‘Chamber of the Wood’ lintel and Leah’s cabinet key; Elias sends down a lamp. Three deductions: the loose stone (Mishnah Shekalim 6) with the rubbing reveals the niche; the Talmud (Yoma 52b) with the empty niche, holding a coin of Suleiman, rules out Josiah; and the Mendel catalogue with Ashdown’s index card finds the Journey of Jeremiah.

### Chapter 2: The Dead Sea (30 rooms, 9 fragments)

**Elias: the cliffside monastery (12 rooms).** Gatehouse and guest rooms, the library, the scriptorium, the monks' cells, the bell tower. Earning Brother Theodoros's trust; Eusebius's *Onomasticon*; the debate over whether 2 Maccabees is scripture.

**Samir: the shore and the wadis (18 rooms).** Desert caves, hidden caches, a Nabataean shrine with the first carved golden sword, the cave with the sealed jars (Easter egg), and Crane's dig at a spring with a blocked-up gate, chosen from the bronze-tablet list. **Red herring:** Samir finds Crane's dig empty and shows, with Elias's help, that the list can't be right about this spring. The chapter climaxes in the flash flood.

**Exchange points:** a cliff basket below the monastery and a messenger boy who carries notes between the two.

*Major revelation:* several unrelated traditions all point to Mount Nebo.

**As built:** Elias has 12 rooms at the monastery (the gate, guest house, courtyard, church, cells, refectory, bell tower, scriptorium, library stair, library, cliff terrace and a hermit’s cave), and Samir has 18. The messenger boy is **Yusuf**. Theodoros opens the library when Elias matches the golden sword on his icon (2 Maccabees 15) with Samir’s rubbing from the Nabataean shrine: the guardians’ mark is a blade over a crescent. The library’s card for No. 212 shows Ashdown borrowed the Journey in 1887. Crane’s spring is shown to be a Justinian-era water-gate, from Samir’s rubbing of its lintel, so the *Treatise of the Vessels* list fails. The three traditions are 2 Maccabees, Eusebius’s *Onomasticon* (Nebo six miles west of Heshbon) and a Nabataean altar cut with NBW. The chapter ends when Samir climbs clear of two flash floods and Elias has made the last deduction. The flood takes Samir’s lamp.

### Chapter 3: The Madaba Plateau (20 rooms, 6 fragments)

| Area | Rooms | What happens |
| --- | --- | --- |
| Roman roads and watchtowers | 8 | Each character crosses the plateau separately; surveying watchtowers fills in large parts of the map |
| The ruins of Madaba | 7 | Earthquake-ruined streets and half-buried rooms; Crane's agents |
| The mosaic site | 5 | The east-facing puzzle, the scrambled lion, the missing Nebo fragment, **the reunion** |

**As built:** 10 rooms each, plus the mosaic floor, which is shared. Elias takes Trajan’s road (Via Nova Traiana) and Samir the King’s Highway, each with a watchtower whose survey cairn maps a whole stretch of road at once. In Madaba, Father Yannis tells of the floor found in 1884. Samir takes back the foreman’s key and the stolen Nebo piece from Crane’s agents, and Yusuf carries the key to Elias. Elias turns the compass rose until east is at the top, which reveals footholds in Samir’s trench, then restores the lion by picking out the seven later tesserae in a tile puzzle. Samir puts the Nebo piece back in its gap. The reunion comes when both men stand on the mosaic floor, to music where both instruments play together.

### Chapter 4: Mount Nebo (90 rooms, 33 fragments)

A hub with four wings, named after Nebo's real places. **The wings can be tackled in any order.** Each ends in a cluster of evidence, and each loops back to the hub through a one-way shortcut once it's opened.

| Area | Rooms | Fragments | Favours | Character |
| --- | --- | --- | --- | --- |
| **The Pilgrims' Road (hub)** | 10 | 3 | Both | The approach to the summit; the Sanctuary door, visible early and opening late; Ashdown's abandoned camp |
| **Siyagha: the buried basilica** | 22 | 3 | Elias | The ruined Byzantine church and monastery on the western summit, buried in rubble in 1888. Mosaics, inscriptions, the monks' memorial to Moses. Egeria's diary is the guide |
| **'Uyun Musa: the Springs of Moses** | 22 | 3 | Samir | The spring valley below the summit, which the monks showed to Egeria as the water Moses gave the Israelites. Channels, sluices, cisterns and the flood rooms. The vertical slice wing (Section 19) |
| **Mukhayyat: the ruined town** | 18 | 3 | Both | The second peak: an old town, tombs and Crane's main dig, with Rook's patrols. **Red herring:** the sealed "vault" Crane blasts open is an empty tomb, perhaps meant to be Moses' grave, which Deuteronomy says no one knows |
| **Pisgah: the cliffs and caves** | 18 | 3 | Samir, then combined | Cliff paths and cave systems. The viewpoint puzzle: standing where Moses looked out, the player lines up Jericho, the Jordan crossing and Joshua's twelve stones (also on the Madaba mosaic) to find the hidden way down to the Sanctuary |

**As built:** the wings hold more fragments than planned: the hub 5, the Springs and Wadi Musa 10, Siyagha 6, Mukhayyat 5 and Pisgah 7. The hub is 10 rooms and the Springs wing 22. Four notebook deductions open the way on: the Memorial (Siyagha), the Tomb (Mukhayyat), the Twelve Stones (Pisgah) and Jeremiah (needed for the Sanctuary’s chasm).

**Opening the Sanctuary:** the door under the hub needs **36 fragments**. A player who has finished Chapters 1 to 3 and then the Springs, Wadi Musa and the hub will have exactly enough.

### Chapter 5: The Hidden Sanctuary (20 rooms, 4 fragments)

| Area | Rooms | What happens |
| --- | --- | --- |
| The sealed stair | 5 | The descent; silence; the music falls away |
| The hall of guardians | 5 | Golden swords in stone; the last mechanical puzzles |
| The unmappable passages | 4 | The Survey Kit stops working and Samir's chalk marks vanish, as the route vanished for Jeremiah's followers (2 Maccabees 2:6) |
| The antechamber | 4 | Ashdown's final note; Crane arrives behind them |
| The vault | 2 | The ending (Section 18). The seal needs **44 fragments** to understand |

### Critical path at a glance

1. Jerusalem: both characters learn their skills; the Josiah theory fails; the *Journey of Jeremiah* is found.
2. The Dead Sea: the bronze-tablet theory fails; every tradition points to Nebo.
3. Madaba: the mosaic is read; Elias and Samir reunite.
4. Nebo: four wings in any order; the empty tomb is a false ending; 36 fragments open the Sanctuary.
5. The Sanctuary: the map fails, Ashdown's choice is revealed, 44 fragments open the vault.

## 11. Evidence System

Inspired by the crowns in *Head Over Heels*.

### Totals and thresholds

- **58 Evidence Fragments** in the whole game.
- **36** needed to open the Hidden Sanctuary door at the end of Chapter 4.
- **44** needed to understand the final vault's seal and finish the game.
- **58** for completionists, which unlocks the extended ending (Section 18).

### Distribution

| Chapter | Fragments |
| --- | --- |
| 1. Jerusalem | 6 |
| 2. Dead Sea | 9 |
| 3. Madaba | 6 |
| 4. Mount Nebo | 33 |
| 5. Sanctuary | 4 |

That leaves 54 available before the Sanctuary door, so a player can miss 18 and still get in. The recommended route (Chapters 1 to 3, then the Springs, Wadi Musa and the hub) arrives with exactly 36. The vault allows 14 to be missed.

### Evidence types

- **Historical:** letters, scroll references, maps. *Example:* the 2 Maccabees passage; Ashdown's letters.
- **Physical:** carvings, architectural clues, artefacts. *Example:* a seal impression; a mason's mark matching one from Jerusalem.
- **Testimonial:** ancient accounts, monastic records, oral traditions. *Example:* Brother Theodoros's account of a pilgrim who saw "a door with no handle" on the mountain.

### How fragments feel

- Each fragment is a short, written discovery, a few lines in the Notebook, not a collectable coin.
- Some fragments **contradict** each other. This is deliberate and supports *Mystery Above Certainty*.
- An **Evidence Board** in the Notebook shows all fragments found, grouped into threads (Jeremiah's route, the sealed cave, the guardians, Ashdown's trail).

### Fragments drawn from real history

Starting candidates. Real facts are marked **real**; invented links are marked **fiction**.

| Fragment | Type | Chapter | Basis |
| --- | --- | --- | --- |
| The 2 Maccabees passage on Jeremiah hiding the Ark | Testimonial | 1 (carried from the start) | Real |
| Note that 2 Maccabees summarises Jason of Cyrene's lost history | Historical | 1 | Real |
| Leah's argument that the letters may be a later addition | Testimonial | 1 | Real scholarly debate |
| Eusebius's *Onomasticon* in the monastery library | Historical | 2 | Real text; its place in the library is fiction |
| Jeremiah's golden sword (2 Maccabees 15) carved at a desert shrine | Physical | 2 | Real passage; the carving is fiction |
| The east-facing orientation of the Madaba mosaic | Physical | 3 | Real |
| The restored lion facing Nebo | Physical | 3 | Fiction, built on the real defaced lion |
| The missing Nebo fragment of the mosaic | Physical | 3 | Fiction |

**Further candidates from the second round of research:**

| Fragment | Type | Chapter | Basis |
| --- | --- | --- | --- |
| The Talmud's story of the loose stone in the woodshed chamber | Testimonial | 1 | Real tradition; its use as a red herring is fiction |
| An extract from the *Treatise of the Vessels* and its bronze-tablet list | Historical | 2 | Real text |
| A note on the Samaritan tradition of Mount Gerizim | Testimonial | 2 | Real tradition |
| Deuteronomy 34:6: no one knows where Moses is buried | Testimonial | 4 | Real |
| Egeria's description of Nebo, the monks and the springs | Historical | 4 | Real (published 1887) |
| Nebo's name and the god Nabu | Historical | 4 | Real, though the etymology is uncertain |
| Joshua's twelve stones, on the mosaic and seen from Pisgah | Physical | 4 | Real tradition; the alignment puzzle is fiction |
| Jeremiah 3:16, at the end of Ashdown's note | Testimonial | 5 | Real |

## 12. Inventory and Tools

Simple, old-school, no clutter. The player gains knowledge far more often than items.

| Tool | Who uses it | What it does |
| --- | --- | --- |
| **Notebook** | Both | Stores every clue, the Evidence Board and Elias's deductions (Section 9) |
| **Translation Journal** | Elias | Glossary of symbols and words; grows as Elias learns, and is used in cipher puzzles |
| **Lantern** | Elias | Lights a radius around him in dark rooms; oil is not a resource to manage |
| **Compass** | Both | Shows which way the room faces on the map; some puzzles depend on true north |
| **Rope** | Samir | Anchors to rings and pitons; lowers or hauls Elias; crosses some gaps |
| **Survey Kit** | Samir | Adds rooms to the map (see below) |

### Survey Kit and the player's own map (Chapter 3 onwards)

- A room only appears on the map once Samir has surveyed it: standing in the room and using the kit takes a moment and adds the room, its exits and any landmarks.
- Rooms the player has passed through but not surveyed show as faint, uncertain outlines.
- Elias can annotate surveyed rooms with Notebook clues, so the map becomes a record of what the player knows, not just where they've been.
- In Chapter 3, surveying watchtowers adds a large area of the plateau at once, rewarding high ground.
- This makes "the player begins creating their own map" a real mechanic, and gives Samir a knowledge role of his own.

**The map fails in the Sanctuary.** In Chapter 5's unmappable passages, surveying does nothing: rooms stay blank, and chalk marks Samir leaves are gone when the player returns. This acts out 2 Maccabees 2:6, where Jeremiah's followers tried to mark the way and couldn't find it. It's the one place in the game where the player's map can't help, and should feel quietly unsettling rather than frustrating (these rooms are short and linear).

## 13. Puzzle Types

**Linguistic.** Translating inscriptions. Minor ones translate automatically when Elias studies them. Major ones are small cipher puzzles: matching symbols against the Translation Journal, filling gaps in a damaged phrase, or choosing between two possible readings (and seeing the room respond to each). A wrong reading should do something interesting, not just fail.

**Reconstruction.** Arranging fragments of a broken tablet or torn manuscript to rebuild the text. Short, tactile and optional for most evidence. **Signature example, the scrambled lion:** on the Madaba mosaic, a lion was defaced centuries ago by tiles inserted at random. Elias picks out the wrong tesserae and restores the image, and the restored lion turns out to be facing towards Nebo. A tile-swapping puzzle on a mosaic is a natural fit for a game drawn in blocks.

**Mechanical.** Ancient door systems, counterweights, levers, sluices and water channels. Isometric classics: pushing blocks onto plates, stacking to reach ledges, routing water to raise or lower platforms.

**Historical.** Connecting references from separate sites in the Notebook to produce an insight that opens a new route (an Understood gate).

**Navigational.** Using maps, landmarks and the compass. **Signature example, the Madaba mosaic:** the real map faces east, towards the altar, not north. Fragments only make sense once the player turns the Compass and the map to match. Once aligned, the mosaic's roads and towns match the real plateau outside, and reading it reveals a route through Chapter 3.

**Environmental.** Observing architecture to find hidden routes: a draught at a wall, a lintel too large for its door, a channel that should carry water but is dry.

**Light.** In dark rooms, Elias's lantern is both a tool and a constraint. Some symbols only show up under light at a low angle; some mechanisms respond to shadow.

### Difficulty curve

- **Chapter 1:** one idea per room.
- **Chapters 2–3:** two ideas per room; first cross-chapter clues.
- **Chapter 4:** multi-room puzzles that span a wing; combined mode; Understood gates that pay off clues from earlier chapters.
- **Chapter 5:** fewer, slower, more beautiful puzzles. The challenge falls away and the mood takes over.

## 14. Threats and Hazards

Threats are extremely limited, and this is crucial: this is not a combat game. Threats create tension, not fights.

### Environmental hazards

- **Flash floods (signature hazard).** Rooms where water rises over a set time. Depth-sorted water creeping up the isometric blocks is a showcase visual. Samir's field instincts give a warning (a distant rumble, dust falling) before the water comes. The player must climb, drain a channel, or get both characters out in time.
- **Cave collapses.** Unstable ceilings marked by cracks and trickling dust. Lingering too long, or Samir's weight on the wrong spot, brings the roof down and resets the room.
- **Dangerous drops.** Pits, ledges and broken stairs. Samir can survive small drops; Elias can't.
- **Fragile floors.** Safe for Elias, deadly for Samir and for combined mode.
- **Darkness.** Not dangerous in itself, but it hides every other hazard.
- **Wildlife.** Snakes, scorpions and a few desert animals, moving on simple patterns. They're obstacles to time and route around, not enemies to kill.

### Rival crews (patrolling threats)

- Silas Rook's workmen patrol Crane's dig sites in Chapters 2–5, much like the guards in *Head Over Heels*: simple, readable movement patterns the player learns and slips past.
- Being caught doesn't kill. The character is marched back to the room entrance and anything they were carrying in that room is confiscated (returned later at Crane's camp).
- Crane's dynamite can open or close routes. Some passages are blasted shut as the chapters progress, so the world changes around the player in a few scripted moments.

### Failure and lives

- No lives counter. A failed room resets to how it was when the player entered, with both characters returned to their entry points.
- Evidence and Notebook clues are never lost.

## 15. Art Direction

### View

Classic isometric, with a pre-rendered look and a strong sense of depth. One room per screen, flip-screen transitions. Inspired by *Head Over Heels*, *Knight Lore*, *Batman* (1986) and the other Filmation games.

### Palette

Warm earth tones: sun-bleached stone, desert gold, copper, aged parchment. Interiors and caves shift into moonlit blues.

**Palette per chapter**

| Chapter | Dominant | Accent |
| --- | --- | --- |
| Jerusalem | Pale limestone, honey | Deep shadow blue in tunnels |
| Dead Sea | Salt white, haze ochre | Mineral turquoise water |
| Madaba | Wheat gold, dusk rose | Mosaic reds and greens |
| Mount Nebo | Rock brown, copper | Moonlit blue in caves |
| Sanctuary | Near-monochrome cool grey | A single warm light source |

### Optional Spectrum mode

**Decision:** the game plays like *Head Over Heels* but looks like its setting. **Full colour, using the chapter palettes above, is the default.** A one-colour-per-room palette mode, as a tribute to the original Spectrum releases, is available as an option in the settings menu, and it should still be fully playable (hazard cues must read in monochrome too).

### The mosaic motif

The Madaba Map is, in effect, 6th-century pixel art: millions of small coloured squares forming roofs, walls, rivers and boats. That makes it a natural visual theme for a game drawn in blocks.

- **The in-game map** (from Chapter 3 onwards) is drawn as a mosaic: each surveyed room appears as tesserae, with Greek-style labels.
- **The title screen and Notebook illustrations** use the same mosaic style.
- **Chapter transitions** could show the next region as a mosaic vignette, in the manner of the real map's Jerusalem and Jericho.
- **The golden sword** (the guardians' mark, Section 3) appears carved in stone and set in gold tesserae, the one consistent symbol across all five chapters.

### Visual language rules

- **Readable hazards:** fragile floors, ghost blocks and unstable ceilings each get one consistent visual cue across the whole game.
- **Revealed geometry** fades in with a faint gold shimmer when Elias translates something.
- **Characters:** Elias in a pale linen suit, waistcoat and wide-brimmed hat; Samir in practical field clothes with a coiled rope and a satchel. Distinct silhouettes at small sizes matter more than detail.
- **Inscriptions** are drawn in the room itself, not just shown in a popup, so the player can see where the knowledge came from.

## 16. Audio

**Music style.** Restrained orchestral, minimalist, with occasional Middle Eastern influence (oud, ney, frame drum). Never overwhelming. **Primary emotion:** wonder.

**Structure**

- Each chapter has a theme, built on a shared four-note motif that represents the Ark.
- Elias and Samir each have a short instrumental colour. When the player switches characters, the music shifts subtly to match.
- At the reunion, both colours play together for the first time.
- In the Sanctuary, music falls away almost entirely: footsteps, dripping water and breathing.

**Sound design**

- Flood warnings: a low rumble, rising.
- Revealed geometry: a soft, bell-like chime.
- Rook's crews: whistles and shouted instructions, so the player can hear patrols before seeing them.
- Distant dynamite blasts that shake dust from the ceiling, reminding the player that Crane is getting closer.

## 17. Player Emotional Journey

| Stage | Where it peaks | What creates it |
| --- | --- | --- |
| **Curiosity** | Chapter 1 | Ashdown's letter, the break-in, two men separated |
| **Interest** | Chapter 2 | The first cross-references; clues from different places agree |
| **Obsession** | Chapter 3 | The mosaic, the self-made map, the reunion; the player is now hunting |
| **Discovery** | Chapter 4 | Wings opening up, shortcuts looping back, the evidence board filling |
| **Doubt** | Late Chapter 4 | Contradicting fragments, Leah's forgery theory, Ashdown's burned journal |
| **Wonder** | Chapter 5 | Silence, untouched rooms, Ashdown's final note |
| **Awe** | The vault | The empty chamber and the final inscription |

## 18. The Ending

### The standard ending (30+ fragments)

The player reaches the deepest part of the sanctuary. By now the evidence strongly suggests three things:

- Jeremiah almost certainly came here.
- Sacred objects were hidden here.
- Someone deliberately concealed the location.

Elias reads the seal. Samir breaks it. Together they step inside.

The chamber is empty.

Or perhaps something was once there. The player can't be sure. A final inscription reads:

> *"Some treasures are preserved not by stone, but by mystery."*

Outside, Crane's crew reaches the sanctuary to find two exhausted men sitting in the dust of an empty room. There's nothing to take. Crane leaves with nothing, and the heroes leave with everything they learned.

The game ends.

### The extended ending (all 40 fragments)

Identical, with one addition. As the lantern light settles, Elias notices **a faint rectangle in the dust on a low stone plinth**, with two long parallel grooves beside it, the kind carrying poles might leave after resting on the ground for a very long time. He measures it with his rule: two and a half cubits by one and a half, the size Exodus gives for the Ark.

Neither man says anything. Elias closes his notebook without writing it down.

It proves nothing. It tips the scales, slightly, for the players who looked hardest. The ambiguity stays.

### Ashdown's choice

Ashdown's final note in the antechamber reframes the ending: he reached the outer seal and chose not to open it, because he decided some places should stay unfound. His note ends with Jeremiah 3:16, the prophet's own words that a day would come when people would "say no more, The ark of the covenant of the LORD: neither shall it come to mind." The player arrives knowing this. Opening the vault is therefore a choice too, and the empty room answers it gently: whatever was here has already been protected, by stone, by time or by someone who came before. Like the man who hid it, the game suggests that what mattered was never only the box.

### Rules for the ending

- Never show the Ark.
- Never confirm or deny it was there.
- Never punish the player for opening the vault; there's no "bad ending".
- Let silence do the work.

## 19. Production Plan: The Mount Nebo Vertical Slice

### Why a slice first

The engine, the two-character switching and the knowledge gating are the risky parts. If those are fun in 20–25 rooms, the rest of the game is content. If they aren't, it's cheap to find out.

### Scope

The hub of Mount Nebo (the Pilgrims' Road) plus the **'Uyun Musa wing, the Springs of Moses**, played with both characters already together. About 22 rooms. The rooms called "Waters" below and in Section 20 belong to this wing.

### Must include

- Both characters, instant switching, and combined Leg-Up mode.
- All six cooperation patterns from Section 8, at least once each.
- At least one Revealed gate and one Understood gate (with its clue found earlier in the slice).
- **One flash-flood room** as the showcase.
- One dark room with the lantern.
- One fragile floor and one heavy block puzzle.
- One Rook patrol room.
- **5 Evidence Fragments** and a working Notebook with at least one deduction.
- Survey Kit mapping of the slice.
- A one-way shortcut back to the hub.

### Suggested room flow

| # | Rooms | Purpose |
| --- | --- | --- |
| 1–3 | Hub entrance | Movement, switching, first inscription (Revealed gate) |
| 4–6 | Upper cisterns | Heavy and Light, Rope and Lower; Fragment 1 |
| 7–9 | Dark aqueduct | Lantern rooms; the clue for the later Understood gate; Fragment 2 |
| 10–12 | Crane's dig | Rook patrol; Hold and Pass; Fragment 3 |
| 13–16 | Sluice halls | Water-routing puzzle across several rooms; Shoulders |
| 17–18 | The flood channel | Flash-flood showcase room; Fragment 4 |
| 19–21 | Hidden basin | Understood gate pays off; Notebook deduction; Fragment 5 |
| 22 | Shortcut | One-way route back to the hub |

### Milestones

1. **Engine:** isometric renderer, depth sorting, room loading, flip-screen transitions.
2. **Characters:** movement, jumping, switching, pushing, carrying; then Leg-Up mode.
3. **Systems:** inscriptions and Revealed geometry, Notebook, evidence, lantern, fragile floors.
4. **Hazards:** flood room, patrols, collapses, room reset.
5. **Content:** the 22 rooms, built in a room editor.
6. **Polish and playtest:** is it fun to switch? Do the "aha" moments land? Does Elias feel like a real character to play?

### Success test

A playtester who has never seen the design should, without help: use both characters willingly, solve the Understood gate by remembering the earlier clue, and want to see the next wing.

## 20. Technical Notes: Canvas 2D Isometric Engine

### Stack

Vanilla JavaScript, Canvas 2D, Vite. No engine. Room data as JSON.

### World vs. screen

- All game logic (movement, collision, gravity, pushing) runs in **3D world coordinates** `(x, y, z)` with axis-aligned boxes. The screen is only a projection.
- Projection: `screenX = (x - y) * (tileW / 2)`, `screenY = (x + y) * (tileH / 2) - z * tileZ`.
- Collision and "standing on" checks use world boxes, never screen pixels.

### Depth sorting (the fun technical problem)

- A simple sort key such as `x + y + z` works for single-tile objects but breaks for anything larger (long blocks, characters standing on blocks, the Leg-Up stack).
- **Recommended:** build a dependency graph each frame. For every pair of objects whose screen rectangles overlap, compare their world boxes to decide which is in front, then topologically sort the graph and draw in that order.
- Rooms are small (a few dozen objects), so pairwise checks are cheap.
- Draw order per frame: floor tiles, then the sorted object list, then overlays (lantern darkness mask, revealed-geometry shimmer, HUD).

### Room format (sketch)

```json
{
  "id": "nebo_waters_17",
  "name": "The Flood Channel",
  "size": [8, 8, 4],
  "palette": "nebo",
  "dark": false,
  "exits": { "n": "nebo_waters_16", "e": "nebo_waters_18" },
  "objects": [
    { "type": "block", "pos": [2, 3, 0], "size": [1, 1, 1], "pushable": true },
    { "type": "ghostBlock", "pos": [4, 3, 1], "revealedBy": "insc_waters_03" },
    { "type": "fragileFloor", "pos": [5, 5, 0] },
    { "type": "evidence", "id": "ev_22", "pos": [6, 1, 2] }
  ],
  "hazards": [{ "type": "flood", "riseSeconds": 45, "maxZ": 3 }]
}
```

### Other systems

- **Lantern:** draw the room, then a full-screen dark layer with a radial gradient "hole" cut out around Elias (`globalCompositeOperation = 'destination-out'`).
- **Flood:** a translucent water plane at height `z` that rises over time; objects below it are tinted, and characters below it are in danger.
- **Room state:** each room remembers block positions, revealed geometry and switches, so returning to a room keeps the player's progress, as in Blacktooth.
- **Saving:** room states, Notebook, evidence, map and character positions saved to `localStorage`.
- **Room editor:** a simple in-browser isometric editor to place blocks and objects and export the JSON. Worth building early, because 185 rooms by hand-written JSON is not realistic.
