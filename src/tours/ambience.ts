/**
 * Ambient sound for a tour stop: a few seconds under the narration, starting a couple of seconds after
 * the stop's card opens (src/audio/ambience.ts plays it; timings at the top of that file). Keyed by entity id, so any tour stopping there gets it; events, cities,
 * cultures and civilizations (not species). `prompt` is what was asked of ElevenLabs' sound generator; `sound` is set by
 * `npm run audio:ambience` (key ambience/<category>/<id>-v<n>.mp3, `prompt_hash` the prompt's
 * fingerprint when generated, so an edited prompt shows as stale). An entry without `sound` plays nothing.
 * Prompts describe the place and the work, never speech or music (except the bone flute).
 */
export interface Ambience {
  prompt: string;
  sound?: { src: string; credit: string; prompt_hash: string };
}

export const AMBIENCE: Record<string, Ambience> = {
  "hominin-divergence": {
    prompt: "Evening at a slow African river between forest and open grassland: water gently flowing, leaves rustling in the trees, chimpanzee-like apes hooting softly in the canopy, dry grass swishing in a warm breeze, insects and frogs starting up at dusk",
    sound: { src: "ambience/events/hominin-divergence-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "189709aac0" },
  },
  "laetoli-footprints": {
    prompt: "Slow bare footsteps pressing into damp volcanic ash after light rain, gentle East African savanna wind, distant birds calling",
    sound: { src: "ambience/events/laetoli-footprints-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "7bc93dff7e" },
  },
  "lomekwian-tools": {
    prompt: "Close, clear knocks of a heavy stone hammering a large stone core, sharp chips cracking off, by a lake with small waves lapping and birds calling",
    sound: { src: "ambience/events/lomekwian-tools-v3.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "1ef4be460b" },
  },
  "oldowan-tools": {
    prompt: "Close sharp clicks and knocks of a stone hammer flaking a cobble, small chips falling on gravel, savanna wind and insects behind",
    sound: { src: "ambience/events/oldowan-tools-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "927d5692af" },
  },
  "out-of-africa-dmanisi": {
    prompt: "Open grassland in mountain foothills: cool wind through long grass, a distant river, a few birds, slow footsteps on gravel",
    sound: { src: "ambience/events/out-of-africa-dmanisi-v2.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "caf9104e7b" },
  },
  "acheulean-handaxes": {
    prompt: "Patient knapping of a flint handaxe: rhythmic soft hammer blows on stone, flakes falling, light wind in an open valley",
    sound: { src: "ambience/events/acheulean-handaxes-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "15e92c2070" },
  },
  "control-of-fire": {
    prompt: "Crackling campfire inside a rock shelter at night, wood popping and settling, soft wind outside, distant night insects",
    sound: { src: "ambience/events/control-of-fire-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "3dc6d65d2a" },
  },
  "kalambo-falls-wood": {
    prompt: "Stone adze chopping and scraping heavy wet timber by a river, wood chips falling, rushing river water and a distant waterfall",
    sound: { src: "ambience/events/kalambo-falls-wood-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "ac62eb9810" },
  },
  "modern-humans-emerge": {
    prompt: "North African savanna at dawn: gentle wind, birdsong, cicadas warming up, distant animal calls",
    sound: { src: "ambience/events/modern-humans-emerge-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "7e197e4295" },
  },
  "schoningen-spears": {
    prompt: "Reedy lakeshore in cool wind: flint flake scraping a spruce wooden spear shaft, water lapping in reeds, distant wild horses",
    sound: { src: "ambience/events/schoningen-spears-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "b41d4dd892" },
  },
  "earliest-burials": {
    prompt: "Quiet limestone cave mouth at dusk: soft wind over dry hills, gentle digging in earth and gravel, distant doves calling",
    sound: { src: "ambience/events/earliest-burials-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "b49dfbe975" },
  },
  "symbolic-culture": {
    prompt: "Sea cave on a rocky African coast: waves breaking below, wind across the cave mouth, water dripping, a stone softly grinding red ochre",
    sound: { src: "ambience/events/symbolic-culture-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "446a7f0507" },
  },
  "sahul-seafaring": {
    prompt: "Small raft on the open sea: gentle ocean swell, water lapping against wood, a paddle dipping slowly, wind, distant seabirds",
    sound: { src: "ambience/events/sahul-seafaring-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "e405f8787f" },
  },
  "bow-and-arrow": {
    prompt: "A wooden bowstring twanging with a sharp thunk, an arrow whistling swiftly through the air, rustling reeds and distant birds calling",
    sound: { src: "ambience/events/bow-and-arrow-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "b9c0fd415c" },
  },
  "archaic-human-admixture": {
    prompt: "Cold forest edge in late autumn: wind in pine trees, a fast stream, ravens calling, a small fire crackling",
    sound: { src: "ambience/events/archaic-human-admixture-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "5bfe0824b2" },
  },
  "figurative-cave-art": {
    prompt: "Deep limestone cave: slow water drips echoing, still hollow air, faint crackle of a burning torch, soft brush strokes on rock",
    sound: { src: "ambience/events/figurative-cave-art-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "f48f6a6e72" },
  },
  "eyed-needle-clothing": {
    prompt: "Inside a warm hide tent in winter: rhythmic scratching and pulling of sinew thread through leather with a fine bone needle, wind howling outside",
    sound: { src: "ambience/events/eyed-needle-clothing-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "cffe056e8a" },
  },
  "neanderthal-extinction": {
    prompt: "A lonely cold wind blowing across desolate coastal cliffs, solitary distant sea eagle cry, waves surging onto rocky shores",
    sound: { src: "ambience/events/neanderthal-extinction-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "ab8c7fb32b" },
  },
  "earliest-musical-instruments": {
    prompt: "Distant breathy notes of a simple bone flute echoing in a cave, sparse and slow with long pauses, wind outside",
    sound: { src: "ambience/events/earliest-musical-instruments-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "23254c8c17" },
  },
  "peopling-of-the-americas": {
    prompt: "Ice Age northern coast: cold wind, sea ice creaking, waves on a pebble beach, distant gulls",
    sound: { src: "ambience/events/peopling-of-the-americas-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "e05881f304" },
  },
  clovis: {
    prompt: "Open Ice Age river valley: wind rustling tall grass, a shallow stream babbling over stones, low deep rumbles and heavy footsteps of mammoths grazing across the water",
    sound: { src: "ambience/cultures/clovis-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "022525a7f0" },
  },
  "first-pottery": {
    prompt: "Crackling bonfire firing clay pots, occasional ceramic clinks, steady rain falling outside a cave mouth",
    sound: { src: "ambience/events/first-pottery-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "d6c6957ecd" },
  },
  "dog-domestication": {
    prompt: "A lone wolf howling in the far distance across an empty Ice Age valley at night, echoing, soft wind, nothing else",
    sound: { src: "ambience/events/dog-domestication-v2.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "491cb5d564" },
  },
  "quaternary-megafauna-extinction": {
    prompt: "A vast empty windswept tundra steppe, distant low mammoth trumpets fading into the distance, gusting Arctic wind through dry tundra grass",
    sound: { src: "ambience/events/quaternary-megafauna-extinction-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "edb6d91ba1" },
  },
  "gobekli-tepe": {
    prompt: "Windy limestone hilltop: steady wind, a stone chisel tapping on limestone, footsteps on rock, a bird of prey calling",
    sound: { src: "ambience/events/gobekli-tepe-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "243d9f9f4f" },
  },
  "birth-of-agriculture": {
    prompt: "Ripe wheat field in a breeze: rustling grain stalks, a flint sickle cutting stems, larks singing, goats bleating in the distance",
    sound: { src: "ambience/events/birth-of-agriculture-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "9b11b9f397" },
  },
  "cattle-and-pigs": {
    prompt: "Neolithic village pen at morning: cattle lowing and shifting, pigs grunting and rooting in mud, a wooden gate creaking, birdsong",
    sound: { src: "ambience/events/cattle-and-pigs-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "0813c9e747" },
  },
  "maize-and-squash": {
    prompt: "Dry hillside in southern Mexico: warm wind through tall grass and maize leaves, a stone hoe chopping soil, cicadas and distant birds",
    sound: { src: "ambience/events/maize-and-squash-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "500e31e212" },
  },
  "rice-and-millet": {
    prompt: "Flooded rice paddy beside a river: water trickling between fields, frogs croaking, a wooden hoe splashing in mud, birds calling",
    sound: { src: "ambience/events/rice-and-millet-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "3ac0940378" },
  },
  "new-guinea-farming": {
    prompt: "Highland swamp garden in New Guinea: a digging stick cutting wet earth, water running in ditches, tropical birds and insects, light rain",
    sound: { src: "ambience/events/new-guinea-farming-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "a1aa432362" },
  },
  "dairying": {
    prompt: "Milk squirting rhythmically into a clay pot, a cow breathing and shifting its hooves, a calf calling, quiet farmyard behind",
    sound: { src: "ambience/events/dairying-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "c2de3945eb" },
  },
  "andean-domestication": {
    prompt: "High Andean grassland by a lake: cold wind, llamas humming softly, their footsteps on stony ground, a distant bird call",
    sound: { src: "ambience/events/andean-domestication-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "9dea1a9640" },
  },
  "chinchorro-mummies": {
    prompt: "Hyper-arid Pacific desert coast: steady ocean waves breaking onto sand and coastal rocks, dry desert wind sweeping over dunes, gulls crying in the distance, soft rustle of dry reed mats",
    sound: { src: "ambience/events/chinchorro-mummies-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "534e34171c" },
  },
  "caral-supe": {
    prompt: "Sacred Andean valley city: haunting breathy notes of ancient bone flutes playing in a sunken circular court, gentle river breeze, footsteps on stone terraces, swallows calling overhead",
    sound: { src: "ambience/events/caral-supe-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "ddbf7f84b3" },
  },
  "copper-smelting": {
    prompt: "Small clay furnace roaring as leather bellows pump air in rhythmic gusts, charcoal crackling and hissing",
    sound: { src: "ambience/events/copper-smelting-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "9d4bf797ca" },
  },
  "invention-of-the-wheel": {
    prompt: "Wooden cart with solid wheels creaking slowly along a dirt track, oxen hooves plodding, wind over open grassland",
    sound: { src: "ambience/events/invention-of-the-wheel-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "3c943232ed" },
  },
  "bronze-age": {
    prompt: "Bronze casting workshop: hammer ringing on metal, molten metal hissing in water, furnace roaring, metallic clinks",
    sound: { src: "ambience/events/bronze-age-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "ea733577a9" },
  },
  "development-of-writing": {
    prompt: "A reed stylus pressing into soft clay tablets, quiet scratching and tapping in a mud-brick room, a distant busy city",
    sound: { src: "ambience/events/development-of-writing-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "a70e71094a" },
  },
  "sorghum-and-millet": {
    prompt: "Hot savanna field at midday: dry sorghum stalks rustling in the wind, a stone grinding grain on a quern, weaver birds chattering",
    sound: { src: "ambience/events/sorghum-and-millet-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "fbd4794bbf" },
  },
  "great-pyramid": {
    prompt: "Desert wind over sand, huge stone blocks dragged on wooden sledges, ropes creaking, rhythmic copper chisels on limestone",
    sound: { src: "ambience/events/great-pyramid-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "19e15e33a7" },
  },
  "indus-cities": {
    prompt: "Brick-paved riverside city: water running through drains, wooden cart wheels, birds, the gentle bustle of a market without speech",
    sound: { src: "ambience/events/indus-cities-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "5d1d67bbeb" },
  },
  "horse-domestication": {
    prompt: "Open steppe: a herd of horses galloping past, hooves drumming, snorts and whinnies, wind over the grass",
    sound: { src: "ambience/events/horse-domestication-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "12b3a0f054" },
  },
  sintashta: {
    prompt: "Windy Eurasian steppe outside a fortified settlement: two chariot horses snorting, shifting their hooves and jingling bronze harness rings, steady wind in dry grass, distant smelting furnaces crackling",
    sound: { src: "ambience/cultures/sintashta-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "b25b51d205" },
  },
  "alphabetic-script": {
    prompt: "Desert mine in rocky hills: dry wind, a chisel scratching marks into sandstone, small stones falling, goats far away",
    sound: { src: "ambience/events/alphabetic-script-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "c4c236b4e7" },
  },
  "code-of-hammurabi": {
    prompt: "Warm evening in the open outside the mud-brick walls of an ancient city: a large crowd gathered round a stone monument, low indistinct murmuring with no clear words, sandals shuffling on dusty ground, a soft desert wind, swallows calling overhead, a donkey braying far off",
    sound: { src: "ambience/events/code-of-hammurabi-v2.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "6c111212ec" },
  },
  "chicken-domestication": {
    prompt: "Tropical forest edge at dawn in Southeast Asia: a junglefowl rooster crowing, hens clucking and scratching in leaves, insects and birds",
    sound: { src: "ambience/events/chicken-domestication-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "a196add0fd" },
  },
  "poverty-point": {
    prompt: "Prehistoric Louisiana bayou: warm evening breeze through Spanish moss and cypress trees, crickets and bullfrogs, crackling wood fire in an earth oven, distant waterfowl",
    sound: { src: "ambience/events/poverty-point-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "47bc290d41" },
  },
  "lapita-voyaging": {
    prompt: "Open Pacific ocean voyage: large outrigger canoe wooden timbers creaking as it rides ocean swells, water rushing past the hulls, wind in woven pandanus sails, distant tropical terns calling",
    sound: { src: "ambience/events/lapita-voyaging-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "05f72e75df" },
  },
  "amarna-letters": {
    prompt: "Late afternoon in a shaded colonnade beside the Nile in ancient Egypt: soft indistinct murmuring of a few people with no clear words, small clay tablets set down on a wooden table, the rustle of linen robes, a horse snorting and shifting its hooves, gentle river water lapping, distant birds over the reeds",
    sound: { src: "ambience/events/amarna-letters-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "5dc254f9fd" },
  },
  "iron-age": {
    prompt: "Blacksmith forging iron: heavy hammer strikes on hot metal, bellows breathing, sparks, a hiss of quenching in water",
    sound: { src: "ambience/events/iron-age-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "a75cc0a93f" },
  },
  "sea-peoples": {
    prompt: "Ancient sea battle: waves, oars splashing, wooden ships creaking and colliding, distant shouts and clashing bronze",
    sound: { src: "ambience/events/sea-peoples-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "7d5a9cf0f4" },
  },
  "late-bronze-age-collapse": {
    prompt: "A burning ancient stone palace at dusk: roaring crackling fire, timbers cracking and crashing down, a donkey cart's wooden wheels creaking along a dusty road, footsteps of people fleeing, distant anxious voices with no clear words, the low rumble of a coastal wind",
    sound: { src: "ambience/events/late-bronze-age-collapse-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "cddf744ad4" },
  },
  "nok-terracotta": {
    prompt: "Ancient West African savanna settlement: clay pottery being burnished and tapped, rhythmic leather bellows pumping air into an iron furnace, crackling charcoal embers, tropical birds calling",
    sound: { src: "ambience/events/nok-terracotta-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "abd44470a7" },
  },
  "first-olympic-games": {
    prompt: "Ancient stadium at Olympia: rhythmic bare footfalls sprinting on compacted sand, athletic breathing, distant applause from spectators on the grassy embankment, cicadas in summer pine trees",
    sound: { src: "ambience/events/first-olympic-games-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "b91a4addd6" },
  },
  "minted-coinage": {
    prompt: "Ancient mint: hammer striking metal dies, coins clinking and dropping into a pile, a market murmuring far away",
    sound: { src: "ambience/events/minted-coinage-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "f9abfcc44b" },
  },
  "unification-of-china": {
    prompt: "Imperial Qin military encampment: marching rhythmic footsteps of armored soldiers, bronze weapons clinking, chariot harness rings jingling, a deep bronze war bell chiming in the distance",
    sound: { src: "ambience/events/unification-of-china-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "509b657d67" },
  },
  papermaking: {
    prompt: "Making paper by hand: water sloshing in a vat, wet pulp beaten with wooden mallets, a bamboo screen lifted and dripping, gentle rain outside",
    sound: { src: "ambience/events/papermaking-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "d80a041fbe" },
  },
  "silk-road": {
    prompt: "Silk Road desert caravan: bronze camel bells rhythmically chiming as camels tread softly on desert sand dunes, dry wind whistling across the sands, distant flute melody",
    sound: { src: "ambience/events/silk-road-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "e1d30c0bdf" },
  },
  "cucuteni-trypillia": {
    prompt: "Neolithic village by a river valley: crackling pottery kiln fire, a distant timber bonfire roaring softly, gentle breeze in grass, birds calling",
    sound: { src: "ambience/cultures/cucuteni-trypillia-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "6da13cb61e" },
  },
  carthage: {
    prompt: "Ancient Mediterranean harbour: gentle waves lapping against stone quays, rhythmic wooden galley oars dipping in water, creaking ship timbers, distant gulls",
    sound: { src: "ambience/civilizations/carthage-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "a7b7c6bcd1" },
  },
  // Cities (cities.yaml), oldest first.
  jericho: {
    prompt: "Neolithic town beside a desert spring: water bubbling up from the spring, a stone rubbing grain on a grinding stone, goats bleating, dry valley wind, desert birds",
    sound: { src: "ambience/cities/jericho-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "336d854423" },
  },
  catalhoyuk: {
    prompt: "Neolithic mud-brick town on a plain: a wooden ladder creaking on a flat roof, soft clicks of obsidian being flaked, a hearth crackling below, wind over marshland, cattle lowing far off",
    sound: { src: "ambience/cities/catalhoyuk-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "0e0b3a5dd2" },
  },
  uruk: {
    prompt: "Ancient Mesopotamian city by a canal: reed boats poled through still water, a potter's wheel turning, a stylus pressing into wet clay, palm fronds in a warm wind, distant donkeys",
    sound: { src: "ambience/cities/uruk-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "24e19f7b4d" },
  },
  memphis: {
    prompt: "Nile riverside workshops: chisels tapping on stone, water lapping against moored wooden boats, palm leaves in a warm breeze, distant ibis and egret calls",
    sound: { src: "ambience/cities/memphis-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "c9c1798de0" },
  },
  ur: {
    prompt: "Sumerian temple quarter by the marshes: soft footsteps on baked brick, sheep and goats bleating in the distance, water lapping in a canal, reeds rustling in a light wind, marsh birds",
    sound: { src: "ambience/cities/ur-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "8dad2054cc" },
  },
  "mohenjo-daro": {
    prompt: "Brick city street near a great river: water trickling through a covered drain, a bucket drawn up a brick well on a rope, ox-cart wheels creaking slowly, sparrows chirping in warm air",
    sound: { src: "ambience/cities/mohenjo-daro-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "4f14292d06" },
  },
  harappa: {
    prompt: "Brick workshop yard by a river: small hammers tapping beads and shell, a potter's wheel turning, ox-cart wheels on packed earth, river birds and a dry warm breeze",
    sound: { src: "ambience/cities/harappa-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "1eeaed2047" },
  },
  knossos: {
    prompt: "Minoan palace courtyard on a hillside: footsteps on stone paving, clay storage jars set down gently, a bull lowing in the distance, cicadas and a warm Mediterranean breeze",
    sound: { src: "ambience/cities/knossos-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "6e1ba2e993" },
  },
  yinxu: {
    prompt: "Bronze Age capital by a river in northern China: distant ringing of bronze being worked, chariot wheels rolling over packed earth, horses snorting, wind across millet fields",
    sound: { src: "ambience/cities/yinxu-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "8ac86f5020" },
  },
  babylon: {
    prompt: "Brick processional way in a great ancient city: many footsteps on stone paving, a donkey braying in the distance, palm leaves rustling in a warm wind, faint river water",
    sound: { src: "ambience/cities/babylon-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "8bad29da21" },
  },
  "sumerian-city-states": {
    prompt: "Mudbrick city on a canal in southern Mesopotamia: reed boats creaking and paddles dipping in slow water, a stylus pressing into soft clay, sheep bleating in the distance, reeds rustling in a warm wind",
    sound: { src: "ambience/civilizations/sumerian-city-states-v2.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "9c9999e748" },
  },
  "akkadian-empire": {
    prompt: "Royal workshop by the Euphrates: small hammers tapping and chasing bronze, a chisel on stone, footsteps on baked brick, palm leaves rustling, river water and birds in the distance",
    sound: { src: "ambience/civilizations/akkadian-empire-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "e388e27703" },
  },
  hittites: {
    prompt: "Stone citadel on a windy Anatolian upland: chariot wheels rattling over paving, horses snorting and hooves on stone, bronze armour clinking, clay tablets set down on wood, wind across the hills",
    sound: { src: "ambience/civilizations/hittites-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "e1a8216f89" },
  },
  "minoan-civilization": {
    prompt: "Palace terrace above the sea on Crete: footsteps on stone paving, clay storage jars knocked gently, oars and waves in a harbour below, gulls, cicadas and a warm Mediterranean breeze",
    sound: { src: "ambience/civilizations/minoan-civilization-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "4597381d6a" },
  },
  "mycenaean-greece": {
    prompt: "Hilltop citadel of huge stone walls: heavy wooden gate creaking, bronze spears and shields clinking, footsteps on gravel, a stylus scratching clay, wind over dry hills and distant goat bells",
    sound: { src: "ambience/civilizations/mycenaean-greece-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "d2d1180b69" },
  },
  "new-kingdom-of-egypt": {
    prompt: "Festival procession at a great Nile temple: many bare footsteps on stone, the rattle of sistra, wooden carrying poles creaking, river water lapping against boats, ibis calls in hot still air",
    sound: { src: "ambience/civilizations/new-kingdom-of-egypt-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "91c61096fa" },
  },
  phoenicia: {
    prompt: "Busy island harbour: waves slapping wooden hulls, mooring ropes creaking, cedar logs rolled and thumped onto a quay, a large vat bubbling over a fire, gulls crying",
    sound: { src: "ambience/civilizations/phoenicia-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "f30fe6d43e" },
  },
  "neo-assyrian-empire": {
    prompt: "Palace city on the Tigris: marching footsteps and iron scale armour jingling, chisels tapping on stone reliefs, clay tablets stacked, horses in the distance, a hot dry wind",
    sound: { src: "ambience/civilizations/neo-assyrian-empire-v3.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "502b595246" },
  },
  "greek-city-states": {
    prompt: "Classical harbour town below a temple hill: oars dipping in rhythm and water against trireme hulls, bronze shields and spears clinking, a brush on pottery, gulls and cicadas",
    sound: { src: "ambience/civilizations/greek-city-states-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "cc213348a7" },
  },
  "macedonian-empire": {
    prompt: "Army camp on a plain: hundreds of footsteps marching in step, long wooden pikes knocking together, cavalry hooves and horses snorting, armour clinking, wind over the fields",
    sound: { src: "ambience/civilizations/macedonian-empire-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "03bcc0009a" },
  },
  "achaemenid-empire": {
    prompt: "Great stone palace terrace: footsteps on stone stairways, a messenger's horse galloping past on a hard road, metal cups set down, banners flapping in a dry upland wind",
    sound: { src: "ambience/civilizations/achaemenid-empire-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "9a441b9fd5" },
  },
  "maurya-empire": {
    prompt: "Stone stupa and pillar in the Indian countryside: chisels tapping on sandstone, silver coins clinking into a pile, temple bells in the distance, birds and a warm breeze in the trees",
    sound: { src: "ambience/civilizations/maurya-empire-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "1b16f6d0ec" },
  },
  "qin-dynasty": {
    prompt: "Imperial palace courtyard in ancient China: soldiers marching in step with armour clinking, chariot wheels and horses on packed earth, bronze coins clinking, bamboo slips rustling, wind",
    sound: { src: "ambience/civilizations/qin-dynasty-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "c3743e6df9" },
  },
  "han-dynasty": {
    prompt: "City gate on the Silk Road: camel bells and camels grunting, bundles of silk thumped down, hooves on packed earth, wind blowing through watchtowers, paper scrolls unrolled",
    sound: { src: "ambience/civilizations/han-dynasty-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "d6bce2aa1b" },
  },
  "roman-empire": {
    prompt: "Imperial Rome: hobnailed boots marching on stone paving, a cart's wheels rattling over cobbles, a fountain splashing in a square, pigeons, distant hammering from a building site",
    sound: { src: "ambience/civilizations/roman-empire-v2.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "c2c108f263" },
  },
  mesopotamia: {
    prompt: "Ancient Mesopotamian river port below a great ziggurat: wooden oars dipping in the Euphrates, a reed stylus pressing cuneiform into wet clay tablets, donkey hooves on packed earth, date palms rustling in a warm breeze",
    sound: { src: "ambience/civilizations/mesopotamia-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "a441b610fd" },
  },
  "ancient-egypt": {
    prompt: "Nile riverbank market and fields below a temple pylon: sickles cutting wheat stalks, river water lapping against sailed wooden boats, linen cloth folded, palm fronds rustling in a warm breeze, ibis calls",
    sound: { src: "ambience/civilizations/ancient-egypt-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "4cc4f4cbf9" },
  },
  "old-kingdom-of-egypt": {
    prompt: "Pyramid construction site at Giza: wooden mallets and copper chisels tapping on limestone blocks, water splashed from a clay jar onto wet sand ahead of a heavy wooden sledge, distant desert wind",
    sound: { src: "ambience/civilizations/old-kingdom-of-egypt-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "44eeb85f84" },
  },
  "ancient-china": {
    prompt: "Ancient Chinese capital street by a willow-lined canal: a horse-drawn wooden carriage rolling over stone paving, bronze ritual vessels and jade pendants clinking softly on market stalls, gentle water under a stone bridge, breeze in willow leaves",
    sound: { src: "ambience/civilizations/ancient-china-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "c8ab217a38" },
  },
  "ancient-greece": {
    prompt: "Classical Greek agora below the Acropolis: sandals walking on marble paving, painted amphorae set down on wooden stalls, a breeze through cypress and olive trees, cicadas and distant gulls over the sea",
    sound: { src: "ambience/civilizations/ancient-greece-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "ced600f07e" },
  },
  persia: {
    prompt: "Grand stone terrace of Persepolis: slow footsteps ascending carved stone stairways, cavalry horses shifting and harness rings clinking gently, metal tribute bowls carried in procession, upland breeze through cypress trees",
    sound: { src: "ambience/civilizations/persia-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "931c3cf290" },
  },
  "ancient-india": {
    prompt: "Riverside city on the Ganges: wooden boats rocking at stone ghats, temple bells and chanting in the distance, gentle river ripples, murmuring market crowd, peasant chatter, peepal leaves rustling",
    sound: { src: "ambience/civilizations/ancient-india-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "ca8b734b54" },
  },
  "ancient-korea": {
    prompt: "Misty mountain valley settlement: hammer rhythmically tapping bronze tools, smoke rising from timber hearths, mountain wind through pine trees and rice paddies, distant birdsong, gentle stream water",
    sound: { src: "ambience/civilizations/ancient-korea-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "d335195eaf" },
  },
  "hellenistic-anatolia": {
    prompt: "Hellenistic mountain gorge citadel: river rushing through canyon depths below, mountain breeze fluttering banners on stone parapets, horse hooves on cobblestones, distant blacksmith hammer, chattering townspeople",
    sound: { src: "ambience/civilizations/hellenistic-anatolia-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "99dde4db73" },
  },
  "hellenistic-world": {
    prompt: "Hellenistic Mediterranean port city: gentle waves lapping stone quays, creaking ship timbers and rigging, murmuring scholars and merchants conversing, seagulls calling, warm coastal breeze",
    sound: { src: "ambience/civilizations/hellenistic-world-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "359a9d6d4d" },
  },
  "imperial-magadha": {
    prompt: "Grand royal capital of Pataliputra: rhythmic chisel strikes against sandstone pillar, stone dust in the breeze, monks chanting softly, majestic war elephants low rumble and footfalls, distant Ganges river barge traffic, ending with a loud resonant elephant trumpeting roar",
    sound: { src: "ambience/civilizations/imperial-magadha-v2.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "0e3152c23e" },
  },
  "indus-valley-civilization": {
    prompt: "Planned Bronze Age brick city of Mohenjo-daro: ox cart wooden wheels creaking over brick paving, water trickling steadily through covered brick drains, clay pots clinking at a pottery stall, gentle river breeze from the Indus, murmuring voices",
    sound: { src: "ambience/civilizations/indus-valley-civilization-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "721e0cfc4b" },
  },
  etruscans: {
    prompt: "Etruscan open-air banquet: soft melodious double-flute aulos and plucking lyre, bronze wine pitchers pouring into terracotta cups, banqueters conversing and laughing gently, evening breeze rustling cypress trees, cicadas",
    sound: { src: "ambience/civilizations/etruscans-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "5ef5472910" },
  },
  "parthian-empire": {
    prompt: "Parthian desert citadel of Hatra: armored cataphract horses shifting and snorting, iron scale armor and bridle chains clinking, fluttering silk banners in the desert wind, distant camel calls, soft footsteps on stone paving",
    sound: { src: "ambience/civilizations/parthian-empire-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "70278c57f9" },
  },
  "kingdom-of-kush": {
    prompt: "Meroë royal necropolis and town: steady rhythmic hammer blows from an iron-smelting furnace, donkey and camel hooves in sand, date palm leaves rustling in a warm desert breeze, distant Nile water, market traders murmuring",
    sound: { src: "ambience/civilizations/kingdom-of-kush-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "674eb7005b" },
  },
  "seleucid-empire": {
    prompt: "Seleucia on the Tigris: grand war elephant low rumble and heavy footfalls, bronze helmets and spear shafts clattering softly, scholars and merchants conversing in Greek and Aramaic, breeze through colonnades, river traffic",
    sound: { src: "ambience/civilizations/seleucid-empire-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "bf8d64001f" },
  },
  "olmec-civilization": {
    prompt: "Tropical Gulf lowland ceremonial centre: stone tools pecking and grinding at a huge basalt boulder, jade beads clicking, humid rainforest with frogs, insects and howler monkeys in the distance",
    sound: { src: "ambience/civilizations/olmec-civilization-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "3b2bf8f849" },
  },
  "mayan-city-states": {
    prompt: "Maya city in the rainforest: howler monkeys and tropical birds, insects buzzing, footsteps on plaster steps, a brush stroking bark paper, light rain on leaves",
    sound: { src: "ambience/civilizations/mayan-city-states-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "df99d99c75" },
  },
  teotihuacan: {
    prompt: "Wide stone avenue in a great highland city: rhythmic knapping of obsidian, sharp flakes clinking, footsteps on stone, a brush on plaster, dry wind across the valley",
    sound: { src: "ambience/civilizations/teotihuacan-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "098960289c" },
  },
  "zapotec-civilization": {
    prompt: "Mountaintop ceremonial plaza above a valley: footsteps on stone stairs, clay urns set down, chisels tapping on carved slabs, strong mountain wind, hawks calling far below",
    sound: { src: "ambience/civilizations/zapotec-civilization-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "62f13b3350" },
  },
  lomekwian: {
    prompt: "Wooded stream near an East African lake: heavy stone cobble thudding down onto a stone anvil, sharp rock flakes cracking and falling on gravel, shallow stream water babbling over stones, warm breeze in acacia leaves, distant birds",
    sound: { src: "ambience/cultures/lomekwian-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "dfc829bd8c" },
  },
  oldowan: {
    prompt: "East African lakeshore: sharp clicks and knocks of a river cobble hammerstone striking flakes from a stone core, stone flake scraping bone, gentle lake waves lapping on pebbles, savanna wind",
    sound: { src: "ambience/cultures/oldowan-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "9da2f96043" },
  },
  acheulean: {
    prompt: "Savanna riverbank camp: rhythmic tapping of a bone soft-hammer shaping a stone handaxe, stone flakes clinking on gravel, a small campfire crackling, river water flowing past reeds, distant zebras",
    sound: { src: "ambience/cultures/acheulean-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "1b27dc2810" },
  },
  "middle-stone-age": {
    prompt: "Seaside cave in southern Africa: a stone rubbed back and forth grinding ochre on a slab, careful scratching of stone on stone, waves breaking on rocks outside, wind and seabirds",
    sound: { src: "ambience/cultures/middle-stone-age-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "8515eb156b" },
  },
  "levallois-mousterian": {
    prompt: "Rock shelter above a river valley: steady knocks of a hammerstone flaking flint, a scraper rasping across hide, embers crackling softly in a hearth, distant horses and wind",
    sound: { src: "ambience/cultures/levallois-mousterian-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "8414abb43e" },
  },
  micoquian: {
    prompt: "Limestone rock shelter camp in autumn: rhythmic tapping of antler and stone hammers knapping flint knives, stone flakes clinking, a wood campfire crackling, wind rustling birch leaves, distant bison",
    sound: { src: "ambience/cultures/micoquian-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "2706662c8a" },
  },
  szeletian: {
    prompt: "Mountain cave mouth in early winter: careful pressure-flaking clicks shaping a stone spear point, sinew binding a point to a wooden shaft, a stone-ringed campfire crackling, cold mountain wind in pine trees",
    sound: { src: "ambience/cultures/szeletian-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "0492774682" },
  },
  chatelperronian: {
    prompt: "Cave camp in Ice Age France: gentle pressing and clicking of an antler tool flaking stone, a stone awl drilling, a grinding stone rubbing on a slab, crackling campfires, cold wind outside",
    sound: { src: "ambience/cultures/chatelperronian-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "238c5f09e3" },
  },
  aurignacian: {
    prompt: "Ice Age cave by firelight: a crackling campfire and a hissing torch, light tapping as ivory is carved, a few soft breathy notes from a bone flute, cold wind at the cave mouth",
    sound: { src: "ambience/cultures/aurignacian-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "ca28c55c36" },
  },
  gravettian: {
    prompt: "Winter camp on a frozen plain: a campfire and a small clay kiln crackling, ivory beads clicking on a cord, snow crunching underfoot, bitter wind, mammoths rumbling far off",
    sound: { src: "ambience/cultures/gravettian-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "48050c3024" },
  },
  solutrean: {
    prompt: "Snowy Ice Age camp: careful clicks of an antler tool pressure-flaking a long stone point, a bone needle pulling sinew through hide, crackling campfires, a horse snorting, snow crunching",
    sound: { src: "ambience/cultures/solutrean-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "2affc59599" },
  },
  iberomaurusian: {
    prompt: "Coastal limestone cave camp in North Africa: sharp clicks of flint bladelets being backed, small sea shells clinking as they are strung on cord, meat sizzling on hot stones over a crackling fire, distant waves and gulls",
    sound: { src: "ambience/cultures/iberomaurusian-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "8f93fbae0a" },
  },
  magdalenian: {
    prompt: "Riverside camp at the end of the Ice Age: a fast river rushing over stones, a salmon splashing, a harpoon striking water, stones grinding ochre by a crackling fire, reindeer hooves in the shallows",
    sound: { src: "ambience/cultures/magdalenian-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "6a93de475d" },
  },
  epigravettian: {
    prompt: "Mediterranean shore camp at the end of the Ice Age: flint knapping and wood shaving, fish sizzling over a crackling fire, baskets woven, soft waves on the beach and gulls",
    sound: { src: "ambience/cultures/epigravettian-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "8c6a7f0d21" },
  },
  azilian: {
    prompt: "Riverside rock shelter: a clear river flowing over pebbles, a flint burin scraping bone, pebbles clicking together, a small fire crackling, footsteps on grass, birds in the trees",
    sound: { src: "ambience/cultures/azilian-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "5b63568d10" },
  },
  jomon: {
    prompt: "Forest village by a river in prehistoric Japan: twisted cord pressed into wet clay pots, chestnuts rattling into a woven basket, wooden canoe paddles dipping in river water, wind in autumn forest leaves, birds",
    sound: { src: "ambience/cultures/jomon-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "e4f89ecdc1" },
  },
  oakhurst: {
    prompt: "Southern African rock shelter above a river valley: heavy hammerstone striking stone scrapers from a boulder core, hides scraped on wooden frames, a small campfire crackling, river water flowing below, cape birds calling",
    sound: { src: "ambience/cultures/oakhurst-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "9a83bd42ea" },
  },
  wilton: {
    prompt: "Rock shelter in the southern African hills: fine stone drill boring ostrich eggshell beads, a soft brush painting ochre on sandstone rock, small hearth crackling, warm wind over fynbos and grassland, distant antelopes",
    sound: { src: "ambience/cultures/wilton-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "6dae2a92e1" },
  },
  natufian: {
    prompt: "Stone village in the Levant hills: heavy stone pestles pounding grain in stone mortars, a hearth crackling, a dog panting, footsteps on a stone path, dry wind and larks",
    sound: { src: "ambience/cultures/natufian-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "01e78c0426" },
  },
  "pre-pottery-neolithic": {
    prompt: "Hilltop stone enclosure in the Fertile Crescent: stone hammers pecking and chiselling limestone pillars, a grinding stone rubbing grain back and forth on a quern, dry upland wind, larks singing",
    sound: { src: "ambience/cultures/pre-pottery-neolithic-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "6f85f17c19" },
  },
  halaf: {
    prompt: "Northern Mesopotamian village courtyard: soft brush strokes on clay bowls, grain winnowed and shaken in flat baskets, a small kiln fire crackling, sheep bleating on grassy hills, warm breeze",
    sound: { src: "ambience/cultures/halaf-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "ade5888903" },
  },
  ubaid: {
    prompt: "Southern Mesopotamian canal village: water lapping gently against a wooden canoe, a paddle dipping slowly, a brush painting a clay pot, palm fronds and reeds rustling in a warm breeze, waterbirds",
    sound: { src: "ambience/cultures/ubaid-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "82d01f04e9" },
  },
  mehrgarh: {
    prompt: "Neolithic mudbrick village in Balochistan: a wooden bow drill whirring softly as it bores stone beads, grain poured from baskets into brick storage bins, zebu cattle lowing and goats bleating, warm dry breeze",
    sound: { src: "ambience/cultures/mehrgarh-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "1fe229f919" },
  },
  peiligang: {
    prompt: "Early Neolithic village in the Yellow River valley: a stone roller grinding millet grain back and forth on a stone quern, gentle high notes of a bone flute, pigs grunting softly, river water lapping and cranes calling",
    sound: { src: "ambience/cultures/peiligang-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "32ac54b0ee" },
  },
  hemudu: {
    prompt: "Neolithic stilt-house village over a lush wetland: water lapping gently against wooden pilings, a dugout canoe paddle dipping slowly, a stylus incising clay, water buffalo lowing softly, frogs and wetland birds",
    sound: { src: "ambience/cultures/hemudu-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "4fc2bd9b6f" },
  },
  yangshao: {
    prompt: "Neolithic loess terrace village overlooking the Yellow River: a fine brush painting clay bowls, wet clay smoothed by hand, a pottery kiln crackling softly, millet grain raked on mats, gentle river breeze",
    sound: { src: "ambience/cultures/yangshao-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "1b421976e3" },
  },
  hongshan: {
    prompt: "Neolithic ceremonial complex in the hills of northeastern China: fine stone abrasives and leather straps polishing jade, footsteps on stone paving, small hearth fires crackling by a timber temple, upland breeze in birch and pine trees",
    sound: { src: "ambience/cultures/hongshan-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "3cd5755b13" },
  },
  liangzhu: {
    prompt: "Water-gated Neolithic city in the Yangtze delta: bamboo bow drills whirring softly with wet sand abrasive on jade, flat-bottomed boats poled gently through a canal, water lapping against earthworks, wetland birds",
    sound: { src: "ambience/cultures/liangzhu-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "e253ef2e29" },
  },
  longshan: {
    prompt: "Walled town in the Yellow River plain: a wooden fast potter's wheel spinning softly, wooden rammers thumping earth in timber formwork, domed pottery kilns crackling in the courtyard, dry breeze",
    sound: { src: "ambience/cultures/longshan-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "797e93695d" },
  },
  "starcevo-koros-cris": {
    prompt: "Early Neolithic riverside village in the Balkans: a stone roller grinding wheat grain back and forth on a saddle quern, a fine brush painting clay pottery, sheep and goats bleating, cattle lowing, river water and birds",
    sound: { src: "ambience/cultures/starcevo-koros-cris-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "d7664295d5" },
  },
  cardial: {
    prompt: "Sunny Mediterranean coastal cove: cockle shells gently pressing rhythmic impressions into wet clay pots under a rock shelter, small waves lapping on a pebble beach, a dugout canoe bumping softly, a small beach fire crackling, gulls and cicadas",
    sound: { src: "ambience/cultures/cardial-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "81c812474f" },
  },
  maglemosian: {
    prompt: "Misty lake at dusk in a northern forest: gentle water lapping, a dugout canoe bumping, a fishing spear splashing, a dog breathing nearby, a crackling fire, frogs and waterbirds",
    sound: { src: "ambience/cultures/maglemosian-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "7a03242138" },
  },
  capsian: {
    prompt: "Dry North African hillside camp: stone tools scratching ostrich eggshell, hammerstones knapping flint blades, small hearths crackling, a dry wind and distant birds",
    sound: { src: "ambience/cultures/capsian-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "67f7207819" },
  },
  ertebolle: {
    prompt: "Rocky Baltic shore by an oak forest: small waves lapping, a paddle dipping beside a dugout canoe, fish sizzling on a rack over a fire, bone scraped with flint, gulls",
    sound: { src: "ambience/cultures/ertebolle-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "05956ad5fa" },
  },
  "linear-pottery": {
    prompt: "Early farming village of timber longhouses: a stone adze ground on a wet whetstone, a quern rolling and crushing grain, a small fire, cattle lowing, pigs grunting and sheep in a pasture",
    sound: { src: "ambience/cultures/linear-pottery-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "1a48512073" },
  },
  vinca: {
    prompt: "Neolithic tell settlement above the Danube: air blown softly through a reed blowpipe into a glowing charcoal copper-smelting bowl, a stylus incising clay figurines, river water lapping against dugout canoes, cattle lowing",
    sound: { src: "ambience/cultures/vinca-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "0ab77fb41d" },
  },
  "hinkelstein-grossgartach": {
    prompt: "Middle Neolithic longhouse village in the Rhine valley: a polished stone adze chopping a timber log, a bone stylus incising geometric bands into clay pots, a courtyard fire crackling, cattle and sheep in a woodland pasture",
    sound: { src: "ambience/cultures/hinkelstein-grossgartach-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "efd20610f7" },
  },
  lengyel: {
    prompt: "Neolithic village with a circular timber rondel enclosure: a soft brush painting red and yellow ochre inside a pedestal clay bowl, small village hearths crackling, long-horned cattle lowing in the meadow, gentle breeze in oak trees",
    sound: { src: "ambience/cultures/lengyel-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "923a986a8e" },
  },
  stichbandkeramik: {
    prompt: "Neolithic longhouse village surrounded by golden wheat fields: a bone comb pricking tiny rhythmic rows into a dark clay pot, a stone quern grinding grain in the yard, goats bleating softly, breeze in ripe wheat",
    sound: { src: "ambience/cultures/stichbandkeramik-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "76d5290f9b" },
  },
  rossen: {
    prompt: "Autumnal Neolithic longhouse village by a woodland clearing: a heavy perforated stone axe head rubbed back and forth on a wet sandstone grinding block with sand, white paste pressed into incised pottery, a smoking rack fire crackling, cattle lowing",
    sound: { src: "ambience/cultures/rossen-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "ad44c8e0f1" },
  },
  chasseen: {
    prompt: "Hilltop stone-walled Neolithic enclosure above a river valley: an antler hammer striking honey-coloured flint blades, a bone stylus scratching fine geometric crosshatching into a dark clay bowl, sheep bleating, upland breeze",
    sound: { src: "ambience/cultures/chasseen-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "5ae1f29a29" },
  },
  michelsberg: {
    prompt: "Causewayed ditched enclosure in a misty river valley: rawhide lashing pulled tight around a polished flint axe head in a wooden haft, wet clay tulip beakers smoothed by hand, long-horned cattle lowing as they walk across a wooden bridge, morning birds",
    sound: { src: "ambience/cultures/michelsberg-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "35ff43d8c1" },
  },
  funnelbeaker: {
    prompt: "Northern European coastal clearing by a megalithic dolmen: thick hemp ropes creaking under tension on timber rollers, rawhide lashing bound onto a polished flint axe, oxen pulling a wooden ard plough through soil, coastal breeze and gulls",
    sound: { src: "ambience/cultures/funnelbeaker-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "d5bf1cd673" },
  },
  badarian: {
    prompt: "Predynastic Nile valley village: a smooth pebble burnishing a rippled black-topped red clay bowl, green malachite ground on a slate palette, wheat harvested with sickles by an irrigation ditch, cattle and sheep, warm desert breeze",
    sound: { src: "ambience/cultures/badarian-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "b0f42bacc9" },
  },
  naqada: {
    prompt: "Predynastic mudbrick town on the Nile: an antler tine pressure-flaked against a flint knife, a fine brush painting red boats and flamingos on a buff clay jar, river waves lapping against sailed wooden boats, warm breeze in date palms",
    sound: { src: "ambience/cultures/naqada-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "b7ed8ce9b6" },
  },
  dapenkeng: {
    prompt: "Tropical coastal village in Taiwan: a green nephrite adze ground back and forth on a wet sandstone slab, a cord-wrapped paddle tapping a clay pot, gentle surf on a sandy beach, outrigger canoes, tropical forest birds",
    sound: { src: "ambience/cultures/dapenkeng-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "f500acc175" },
  },
  baden: {
    prompt: "Copper Age village in the Carpathian Basin: solid wooden disc wheels of an ox-drawn wagon creaking slowly over a dirt track, cattle lowing, sheep and horses in the meadow, a courtyard fire crackling, autumn breeze",
    sound: { src: "ambience/cultures/baden-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "82cbfaadb4" },
  },
  "globular-amphora": {
    prompt: "Late Neolithic stone-cist burial ceremony on the northern European plain: wooden spades scraping sandy earth, a pair of oxen breathing softly, village hearth smoke drifting in the distance, wind rustling autumn birch and pine trees",
    sound: { src: "ambience/cultures/globular-amphora-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "07841f3cfd" },
  },
  lapita: {
    prompt: "Pacific island lagoon: soft surf on a sandy beach, a canoe hull and pandanus sail creaking in the wind, stamps tapping into soft clay, palm fronds rustling, small pigs grunting",
    sound: { src: "ambience/cultures/lapita-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "b7f2ebd92e" },
  },
  "bantu-farmers": {
    prompt: "African village forge: leather bellows pumping, a furnace roaring, a hammer ringing on hot iron with sparks, pots burnished by hand, millet stalks rustling in a savanna breeze, cattle lowing",
    sound: { src: "ambience/cultures/bantu-farmers-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "1fa50ec047" },
  },
  yamnaya: {
    prompt: "Open steppe grassland: tall feathergrass hissing in a steady wind, powder trickling into a pit, oxen-drawn wooden wagons creaking, horses' hooves on turf, cattle and sheep in the distance",
    sound: { src: "ambience/cultures/yamnaya-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "22ece6606a" },
  },
  afanasievo: {
    prompt: "Mountain river valley in the Altai: lively river water over stones, a copper blade polished on stone, clay smoothed by hand, footsteps on grass, horses, cattle and sheep grazing",
    sound: { src: "ambience/cultures/afanasievo-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "9162df7cd6" },
  },
  "corded-ware": {
    prompt: "Green pasture on the European plain: oxen pulling creaking four-wheeled wooden wagons, cattle lowing, sheep and horses grazing, wind in the grass, birds",
    sound: { src: "ambience/cultures/corded-ware-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "c62891fe72" },
  },
  "bell-beaker": {
    prompt: "Chalk downland: a copper dagger polished over glowing charcoal, baskets of chalk tipped onto a mound, wooden shovels scraping, skylarks and a light wind",
    sound: { src: "ambience/cultures/bell-beaker-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "78d0c0bdf5" },
  },
  unetice: {
    prompt: "Bronze Age workshop: leather bellows pumping, a stone furnace roaring, molten bronze hissing into a stone mould, a bronze axe set down on wood, wind across fields",
    sound: { src: "ambience/cultures/unetice-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "8e1669cd5f" },
  },
  andronovo: {
    prompt: "Steppe river valley: chariot horses snorting and shifting, spoked wooden wheels creaking, bellows pumping a furnace, molten bronze hissing in a mould, cattle and sheep in the distance",
    sound: { src: "ambience/cultures/andronovo-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "edce18855e" },
  },
  "late-bronze-age-cyprus": {
    prompt: "Copper-smelting harbour town on Cyprus: furnaces roaring with bellows, heavy copper ingots clanking as they are stacked, donkeys braying, waves against ships in the bay, gulls",
    sound: { src: "ambience/cultures/late-bronze-age-cyprus-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "3adca1f37b" },
  },
  "canaanite-city-states": {
    prompt: "Walled hill town above olive groves: a stylus pressing into clay, a potter's wheel turning, a hammer tapping metal, chariot wheels creaking at the gate, goats and wind in olive trees",
    sound: { src: "ambience/cultures/canaanite-city-states-v1.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "bddd54ed10" },
  },
  supernova: {
    prompt: "Subtle deep cosmic detonation: a soft low-frequency resonant boom and gentle ethereal stellar shockwave whoosh that swells quietly as the star flares and fades into calm night-sky silence",
    sound: { src: "ambience/sky/supernova-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "9e51a6bd6d" },
  },
  nova: {
    prompt: "Soft warm crystalline harmonic swell and a gentle low celestial shimmer as the new star brightens, fading into quiet night-sky stillness",
    sound: { src: "ambience/sky/nova-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "f20e89d122" },
  },
  comet: {
    prompt: "Delicate airy high-altitude cosmic wind and a soft crystalline icy shimmer that breathes quietly along the comet's tail and fades into calm night-sky silence",
    sound: { src: "ambience/sky/comet-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "7095cffbf3" },
  },
  eclipse: {
    prompt: "Hushed awe-inspiring low resonant shadow drone and a soft warm solar corona hum that swells gently and fades into deep twilight silence",
    sound: { src: "ambience/sky/eclipse-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "8fe018f7b5" },
  },
  aurora: {
    prompt: "Soft ethereal geomagnetic shimmer and a gentle airy high-altitude arctic wind with faint crystalline crackles that swell quietly and fade into calm night-sky silence",
    sound: { src: "ambience/sky/aurora-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "5ec1fb1759" },
  },
  conjunction: {
    prompt: "Two pure warm consonant harmonic chimes that blend into a gentle peaceful celestial resonance and fade into quiet night-sky stillness",
    sound: { src: "ambience/sky/conjunction-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "32bd9e21e1" },
  },
  "urartu-and-caucasus": {
    prompt: "Ringing taps of small hammers shaping bronze, a gentle charcoal fire hiss, mountain breeze rustling across the stone terrace, and distant lake water",
    sound: { src: "ambience/civilizations/urartu-and-caucasus-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "aa2f04510c" },
  },
  "ancient-south-arabia": {
    prompt: "Slow camel footsteps on dry sand, soft harness creaks, water rushing and trickling through stone channels, and warm wind through palm fronds",
    sound: { src: "ambience/civilizations/ancient-south-arabia-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "d827d6c43f" },
  },
  "hittite-anatolia": {
    prompt: "Clacking wooden chariot wheels on paving stones, horses snorting and hooves tapping stone, faint anvil hammer taps, and an upland Anatolian breeze",
    sound: { src: "ambience/civilizations/hittite-anatolia-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "b17490ea3a" },
  },
  "ancient-israel-judah": {
    prompt: "Footsteps and soft murmurs near stone gates, clay jars set down on packed earth, distant sheep or goat bleating, and a warm breeze rustling dry olive trees",
    sound: { src: "ambience/civilizations/ancient-israel-judah-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "f41fea973b" },
  },
  "steppe-nomads": {
    prompt: "Steady steppe wind hissing through tall grass, horses snorting and stomping on turf, leather harness creaking, and distant birds",
    sound: { src: "ambience/civilizations/steppe-nomads-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "621af971f9" },
  },
  "tamil-sangam": {
    prompt: "Gentle harbor waves lapping wooden ship hulls, creaking rigging and ropes, busy harbour footsteps, and warm coastal breeze in coconut palms",
    sound: { src: "ambience/civilizations/tamil-sangam-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "1164abf337" },
  },
  "ancient-rome": {
    prompt: "Leather sandals on basalt paving stones, distant marketplace chatter and vendor calls, muffled clinking of Roman armor, and a light Mediterranean breeze",
    sound: { src: "ambience/civilizations/ancient-rome-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "c8859d6fe6" },
  },
  "deccan-kingdoms": {
    prompt: "Rhythmic stone chisels tapping rock, creaking wooden bullock cart wheels, wooden ox bells clinking, donkey footsteps on dry earth, and a warm dry plateau breeze",
    sound: { src: "ambience/civilizations/deccan-kingdoms-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "920124d0d0" },
  },
  "eastern-hellenistic": {
    prompt: "Heavy elephant footsteps shifting softly on packed earth, distant horse snort, creak of leather saddle, gentle rustling of silk fabric in a breeze, and quiet mountain wind",
    sound: { src: "ambience/civilizations/eastern-hellenistic-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "4e23c56003" },
  },
  "ptolemaic-egypt": {
    prompt: "Soft rustle of papyrus sheets, quiet footsteps on polished marble, gentle sea breeze through tall porticos, and distant harbour waves lapping against stone docks",
    sound: { src: "ambience/civilizations/ptolemaic-egypt-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "07a68df9eb" },
  },
  "nabataean-kingdom": {
    prompt: "Soft camel grunts and padded footsteps on sand and gravel, harness leather creaking, faint whispers echoing in the sandstone canyon, and a desert breeze funneling through the gorge",
    sound: { src: "ambience/civilizations/nabataean-kingdom-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "464e10a308" },
  },
  "elam": {
    prompt: "Gentle reed stylus pressing into wet clay, sandals walking on sun-baked brick steps, distant murmurs in an ancient courtyard, and warm dry wind blowing across the desert terrace",
    sound: { src: "ambience/civilizations/elam-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "ab2d53a11b" },
  },
  "assyria": {
    prompt: "Clinking bronze scale armour, hooves and harness of pack donkeys shifting on stone, river water lapping against stone quay walls, and a gusty northern Mesopotamian river breeze",
    sound: { src: "ambience/civilizations/assyria-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "ee3a60c9a9" },
  },
  "babylonia": {
    prompt: "Quiet footsteps on stone flagstones, gentle wooden boat oar dipping in slow river water, distant temple bells or gong, and palm fronds whispering in a warm Euphrates wind",
    sound: { src: "ambience/civilizations/babylonia-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "3ded3e4fea" },
  },
  "shang-dynasty": {
    prompt: "Soft crackle and hiss of foundry charcoal embers, a bronze tool tapped against stone, gentle rustling of silk garments and flags, and wind across millet fields",
    sound: { src: "ambience/civilizations/shang-dynasty-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "e7e580fc02" },
  },
  "zhou-dynasty": {
    prompt: "Resonant, pure, sonorous deep chimes of heavy bronze ritual bells ringing slowly, soft rustle of silk robes on polished wooden floors, distant horse breathing, and a gentle courtyard breeze",
    sound: { src: "ambience/civilizations/zhou-dynasty-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "12c5f4def5" },
  },
  "xiongnu": {
    prompt: "Persistent mountain steppe wind whistling through dry grass, horses snorting and shifting hooves on turf, leather quiver and saddle creaking, and faint distant neighing",
    sound: { src: "ambience/civilizations/xiongnu-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "29d8a69c4a" },
  },
  "early-dynastic-period-of-egypt": {
    prompt: "Soft scratching of reed pens on wooden boards, gentle rustle of linen garments and palm-leaf fans, distant lowing of cattle, and a light desert breeze rustling across dry mud-brick walls",
    sound: { src: "ambience/civilizations/early-dynastic-period-of-egypt-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "b80c0b8b29" },
  },
  "lower-egypt": {
    prompt: "Soft splashing of Nile canal water against mudbanks, cattle hooves treading damp soil, light rustle of tall green papyrus stalks, and a gentle humid Delta breeze",
    sound: { src: "ambience/civilizations/lower-egypt-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "829f810066" },
  },
  "upper-egypt": {
    prompt: "Delicate taps of a chisel and soft brush strokes on sandstone, dog panting softly, leather quiver creaking in the dry heat, and mountain desert wind whistling against high rock cliffs",
    sound: { src: "ambience/civilizations/upper-egypt-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "4f6fa6a29d" },
  },
  "middle-kingdom-of-egypt": {
    prompt: "Wooden baskets of dry grain pouring with a soft rustle, wooden scoops scraping damp Nile silt, light scratching of a reed pen on papyrus, and a warm river breeze rustling through date palm fronds",
    sound: { src: "ambience/civilizations/middle-kingdom-of-egypt-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "26c1cd042d" },
  },
  "hyksos": {
    prompt: "Rhythmic hammering of bronze on an anvil, horse snorts and harness leather shifting, crackle of charcoal hearth embers, and slow marsh water lapping against wooden docks",
    sound: { src: "ambience/civilizations/hyksos-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "596a99ffc6" },
  },
  "fifteenth-dynasty-of-egypt": {
    prompt: "Clinking bronze blades, horses shifting hooves on paved court stones, creak of tight bowstrings and chariot wood, and a warm delta breeze fluttering fabric awnings",
    sound: { src: "ambience/civilizations/fifteenth-dynasty-of-egypt-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "1f767518df" },
  },
  "sixteenth-dynasty-of-egypt": {
    prompt: "Dry grain trickling into woven wicker baskets, low quiet murmurs of rationing officials, sandals scuffing on sun-dried earth, and muddy Nile river current lapping reed banks",
    sound: { src: "ambience/civilizations/sixteenth-dynasty-of-egypt-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "3ac8ca9a70" },
  },
  "seventeenth-dynasty-of-egypt": {
    prompt: "Rhythmic wooden oars dipping into river water, bronze battleaxes tapping leather shields, brisk flapping of linen war banners in the river wind, and distant rhythmic marching cadences",
    sound: { src: "ambience/civilizations/seventeenth-dynasty-of-egypt-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "31ff94201d" },
  },
  "twenty-second-dynasty-of-egypt": {
    prompt: "Soft clinking of gold and bronze ritual vessels, muffled footsteps on stone temple flagstones, gentle hiss of burning temple incense, and a warm breeze whistling through granite colonnades",
    sound: { src: "ambience/civilizations/twenty-second-dynasty-of-egypt-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "20d3ab68ba" },
  },
  "twenty-third-dynasty-of-egypt": {
    prompt: "Delicate metallic rustle and chime of bronze sistrums, bare footsteps padding slowly across warm stone temple pavements, crackling myrrh incense coals, and a quiet temple breeze",
    sound: { src: "ambience/civilizations/twenty-third-dynasty-of-egypt-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "114c66f43c" },
  },
  "assyrian-egypt": {
    prompt: "Clinking iron scale armor and spear butts striking stone paving, horses blowing through nostrils and stamping hooves, creaking chariot wood, and dry desert wind blowing against high limestone fortress walls",
    sound: { src: "ambience/civilizations/assyrian-egypt-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "642a75979a" },
  },
  "twenty-sixth-dynasty-of-egypt": {
    prompt: "Rhythmic scraping and polishing of stone with abrasive quartz sand, clinking bronze greaves and pottery jars set on stone docks, gentle river water slapping timber boats, and a fresh coastal breeze",
    sound: { src: "ambience/civilizations/twenty-sixth-dynasty-of-egypt-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "9ea4a5b5b5" },
  },
  "thirtieth-dynasty-of-egypt": {
    prompt: "Gentle lapping of Nile water against stone river steps, quiet footsteps on smooth limestone flagstones, soft rustle of lotus leaves in slow canal water, and a warm afternoon desert breeze",
    sound: { src: "ambience/civilizations/thirtieth-dynasty-of-egypt-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "027f5eca98" },
  },
  "ankhwennefer": {
    prompt: "Muffled resonant clinking of bronze khopesh swords and spear shafts, crackle of flickering oil torches and braziers, bare feet shifting on ancient stone flagstones, and echoes of deep ceremonial breathing within the cavernous stone hall",
    sound: { src: "ambience/civilizations/ankhwennefer-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "331cf151ac" },
  },
  elshanka: {
    prompt: "Gentle river water lapping against a muddy bank and wooden dugout canoe, soft crackling of an open hearth fire with pottery firing in embers, quiet rustle of reeds and birch leaves in a late-afternoon steppe breeze, and distant river birds",
    sound: { src: "ambience/cultures/elshanka-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "0566f01533" },
  },
  "bug-dniester": {
    prompt: "Crackling stone-ringed campfire beside a riverside village, soft wooden stylus scraping wet clay, distant cattle lowing and pigs grunting near a wattle pen, gentle river water and breeze rustling weeping willows and reeds",
    sound: { src: "ambience/cultures/bug-dniester-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "4cea7151ee" },
  },
  mitanni: {
    prompt: "Wooden chariot wheels and horses' hooves on dry dirt outside mud-brick city walls, quiet market murmurs and clinking Nuzi pottery jars, and gentle canal water flowing in a warm breeze",
    sound: { src: "ambience/civilizations/mitanni-v3.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "9c57580723" },
  },
  "neo-babylonian-empire": {
    prompt: "Processional Way of Babylon before the glazed-brick Ishtar Gate: footsteps on limestone paving, quiet city murmurs, distant donkey hooves, gentle Euphrates river water, and warm wind rustling date palms",
    sound: { src: "ambience/civilizations/neo-babylonian-empire-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "6429b9dfd3" },
  },
  mamertines: {
    prompt: "Mediterranean harbor of Messana: gentle sea waves lapping against stone seawalls and wooden ship hulls, creaking ropes and timber rigging, heavy wooden crates set down on stone paving, faint clinks of bronze armor, distant seagulls, and a brisk coastal breeze. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/mamertines-v2.mp3", credit: "AI-generated sound (ElevenLabs)", prompt_hash: "a41a86a963" },
  },
  "roman-republic": {
    prompt: "Forum Romanum in the Roman Republic: rhythmic leather sandals marching on basalt paving stones, soft metallic jingling of iron chainmail and spears, gentle rustle of wool togas in a warm evening breeze, and distant swallows. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/roman-republic-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "aba6054c17" },
  },
  "roman-kingdom": {
    prompt: "Archaic Rome on the Tiber during the Roman Kingdom: leather sandals crunching steadily on gravel and packed earth, distant birds wheeling in the sky, wind rustling Mediterranean pines and grass, and faint river water. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/roman-kingdom-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "7bfe567e36" },
  },
  "dnieper-donets": {
    prompt: "Dnieper–Donets riverside camp by the granite rapids of the Dnieper: rushing river water over rocks, a crackling stone-ringed campfire, gentle steppe wind through reeds and grass, and distant cattle. No voices, no talking, no music",
    sound: { src: "ambience/cultures/dnieper-donets-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "a476ff215f" },
  },
  gumelnita: {
    prompt: "Gumelnița–Karanovo VI Copper Age tell settlement beside the Lower Danube: steady rhythmic hammer taps on a copper axe head, glowing charcoal furnace crackling softly, gentle river water and warm floodplain breeze. No voices, no talking, no music",
    sound: { src: "ambience/cultures/gumelnita-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "74f5b16daa" },
  },
  tiszapolgar: {
    prompt: "Early Copper Age Tiszapolgár farmstead on the Great Hungarian Plain by the Tisza River: warm crackling firing pit embers, gentle river ripples, wind rustling willow leaves and meadow grass, and distant grazing cattle and sheep. No voices, no talking, no music",
    sound: { src: "ambience/cultures/tiszapolgar-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "4710399ebb" },
  },
  scythia: {
    prompt: "Scythian steppe encampment on the Pontic-Caspian grasslands: muffled horse hooves galloping across open turf, steady steppe wind rushing through dry golden grass, creaking leather tack and felt tents, and distant whinnying horses. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/scythia-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "648298608f" },
  },
  cyrenaica: {
    prompt: "Sunlit limestone terrace of Greek Cyrene overlooking the Mediterranean coast: soft metallic clinking of bronze balance scales weighing silphium, warm coastal breeze rustling cypress and olive trees, gentle distant harbour waves, and a packhorse shifting on stone paving. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/cyrenaica-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "45a7854a40" },
  },
  mauretania: {
    prompt: "Marble palace terrace of Caesarea in the Kingdom of Mauretania overlooking the Mediterranean bay: gentle sea waves lapping against harbour stone, soft coastal breeze rustling pine needles and linen robes, distant seabirds, and quiet terracotta harbour activity. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/mauretania-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "bb158abdbd" },
  },
  "kingdom-of-numidia": {
    prompt: "Rugged Numidian highlands below the cliff citadel of Cirta: rhythmic hooves of bareback light cavalry galloping across dry earth, warm North African wind rushing through scrub and wool cloaks, and faint river water echoing in the rocky gorge below. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/kingdom-of-numidia-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "832c41d054" },
  },
  "odrysian-kingdom": {
    prompt: "Royal terrace of Seuthopolis in the Odrysian Kingdom of Thrace: distant two-horse chariot wheels and hooves along the valley road, warm Balkan wind rustling cypress trees and woven cloaks, and soft metallic clinks of gold vessels. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/odrysian-kingdom-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "db2da3396e" },
  },
  "cimmerian-bosporus": {
    prompt: "Limestone terrace of Panticapaeum overlooking the Kerch Strait in the Bosporan Kingdom: gentle Black Sea waves lapping against harbour quays, creaking wooden grain ships and rigging, coastal breeze, and distant seabirds. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/cimmerian-bosporus-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "ded4fa8824" },
  },
  thrace: {
    prompt: "Balkan valley overlook in Ancient Thrace: cavalry horses snorting and shifting on grassy earth, leather tack creaking, steady warm wind through mountain grass, and faint clinking of goldsmith work at a wooden table. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/thrace-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "69888e5488" },
  },
  "au-lac": {
    prompt: "Spiral earthen ramparts of Cổ Loa Citadel in Âu Lạc: delicate rhythmic chisel taps on a resonant Đông Sơn bronze drum, soft water lapping in lotus-filled moats, and warm Red River Delta breeze rustling palms and bamboo. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/au-lac-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "27eabe51c0" },
  },
  "kingdom-of-axum": {
    prompt: "Sunlit stone market terrace in the royal city of Axum amidst Ethiopian highland mesas: warm highland breeze, soft crackling frankincense embers in clay censers, faint clink of gold coins, and distant camel bells on stone. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/kingdom-of-axum-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "09105a4548" },
  },
  "median-kingdom": {
    prompt: "Terrace of Ecbatana in the Median Kingdom beneath the Zagros Mountains: muffled horse hooves of Nisean cavalry on dry road, steady mountain wind, and rustling wool robes and banners. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/median-kingdom-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "1ddfc6ce2c" },
  },
  atropatene: {
    prompt: "Fortified volcanic crater sanctuary of Takht-e Soleyman in Media Atropatene: crackling eternal Zoroastrian temple fire, warm mountain wind over crater lake water, and faint clink of cataphract armour. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/atropatene-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "4b0de3f29f" },
  },
  "greco-bactrian-kingdom": {
    prompt: "Colonnaded terrace of Ai-Khanoum overlooking the Oxus River and Hindu Kush peaks: gentle mountain breeze through stone colonnades and poplars, faint clink of silver tetradrachms, and distant rushing river water. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/greco-bactrian-kingdom-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "f07bb305c0" },
  },
  "great-yuan": {
    prompt: "Walled oasis courtyard of Dayuan in the Fergana Valley: soft horse snorts and hooves shifting on stone, gentle valley breeze rustling poplar leaves and woven Chinese silk cloth. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/great-yuan-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "0865542cbe" },
  },
  "janapada-of-gandhara": {
    prompt: "Shaded veranda of early Taxila in the Janapada of Gandhāra: soft rustle of birch-bark manuscripts, gentle clink of silver bent-bar coins and brass scales, distant wooden cart wheels, and warm plateau breeze. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/janapada-of-gandhara-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "1afeca7126" },
  },
  anuradhapura: {
    prompt: "Sacred stupa sanctuary of ancient Anurādhapura in Sri Lanka: warm tropical breeze rustling sacred Bodhi leaves and palms, soft fluttering prayer banners, and distant birdsong by calm reservoir water. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/anuradhapura-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "9ead485cc4" },
  },
  "satavahana-dynasty": {
    prompt: "Buddhist limestone carving workshop of the Satavahana Dynasty near Amaravati: rhythmic wooden mallet and iron chisel taps on pale stone, warm Deccan breeze through palms, and faint birdsong. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/satavahana-dynasty-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "5be0de47f9" },
  },
  "shunga-empire": {
    prompt: "Red-sandstone stupa courtyard of the Shunga Empire at Bharhut: gentle Indian afternoon breeze rustling leaves and temple banners, faint distant sacred fire crackling, and soft birdsong. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/shunga-empire-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "0c7ee997e0" },
  },
  "indo-scythians": {
    prompt: "Sunlit Gandharan stupa plaza under the Indo-Scythians: rhythmic horse hooves of Saka cataphract cavalry on dry earth, soft metallic jingle of iron scale armour, and warm mountain breeze. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/indo-scythians-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "b8cf54d50d" },
  },
  "indo-greeks": {
    prompt: "Greco-Buddhist courtyard of Taxila in the Indo-Greek Kingdom: warm breeze through Corinthian colonnades and pipal leaves, soft rustling of palm-leaf scrolls and robes, and distant birdsong. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/indo-greeks-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "bd572a86da" },
  },
  "indo-parthians": {
    prompt: "Main stone avenue of Sirkap at Taxila in the Indo-Parthian Kingdom: gentle warm breeze along stone houses and stupa shrines, soft rustling robes, and faint distant footsteps and birdsong. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/indo-parthians-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "b303e65712" },
  },
  chu: {
    prompt: "Lakeside royal pavilion at Ying in the State of Chu: gentle Yangtze lotus waterway ripples, warm breeze rustling weeping willows and silk sleeves, and faint wooden creaks of river barges. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/chu-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "e85506f66a" },
  },
  lu: {
    prompt: "Ancestral ritual courtyard at Qufu in the State of Lu: quiet afternoon breeze through ancient cypress trees, soft rustling of silk robes and bamboo chronicles, and faint distant birdsong. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/lu-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "3a00983182" },
  },
  qi: {
    prompt: "Terrace of the Jixia Academy in Linzi, State of Qi: warm Shandong coastal breeze rustling silk bolts and trees, faint metallic clink of bronze knife money, and distant sea-salt market ambiance. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/qi-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "baa7d827d1" },
  },
  qin: {
    prompt: "Military inspection terrace at Xianyang in the State of Qin: brisk Wei River valley wind snapping dark military banners, faint metallic clink of bronze crossbows and lamellar armour, and distant war-chariot horses shifting. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/qin-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "84632c8f46" },
  },
  wu: {
    prompt: "Canal-laced capital of Suzhou in the Kingdom of Wu: gentle waterway ripples lapping against stone quays and wooden multi-deck warships, soft oar strokes, warm charcoal embers crackling, and faint metallic ring of bronze swords. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/wu-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "f300d19b56" },
  },
  yan: {
    prompt: "Golden Terrace at Yan Xiadu below the Yanshan frontier wall: crisp northern mountain wind whipping banners and fur-trimmed cloaks, soft rustle of scroll maps, and faint clink of Mingdao bronze knife money. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/yan-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "6814d4a8fb" },
  },
  yue: {
    prompt: "Riverfront pavilion at Kuaiji in the Kingdom of Yue: gentle Zhejiang river water lapping wooden warships, soft misty mountain breeze rustling bamboo and pines, and quiet workshop ambiance. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/yue-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "4466a68c51" },
  },
  yuezhi: {
    prompt: "Oxus palace pavilion of the Yuezhi in Central Asia: warm oasis wind, distant Bactrian camel bells and padded footsteps along the dusty Silk Road, and soft rustling of gold-embroidered caftans. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/yuezhi-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "16f36930ed" },
  },
  nanyue: {
    prompt: "Royal palace lotus garden at Panyu in the Kingdom of Nanyue: warm Pearl River coastal breeze rustling palms and lotus leaves, gentle harbour waves, and faint creaking of wooden trade junks. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/nanyue-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "3747a9836d" },
  },
  gojoseon: {
    prompt: "Open-air bronze foundry and dolmen ridge in Gojoseon along the Taedong River: soft crackling charcoal embers, gentle Korean valley breeze through pines and grass, and faint metallic clink of cast bronze daggers. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/gojoseon-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "20c044bd68" },
  },
  goguryeo: {
    prompt: "Rocky mountain overlook in Goguryeo above the Yalu River and Wunü Mountain Fortress: brisk mountain wind through forested cliffs, armoured warhorses snorting and shifting on stone, and soft rattle of iron lamellar armour. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/goguryeo-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "89ceffd86a" },
  },
  baiyue: {
    prompt: "Coastal river port of the ancient Baiyue kingdoms in southeastern China: gentle river waves lapping wooden stilt pilings and outrigger boats, warm mountain breeze through bamboo, and faint resonant tap on a bronze drum. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/baiyue-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "b674420282" },
  },
  "greek-dark-ages": {
    prompt: "Early Iron Age Greek settlement at Lefkandi: rhythmic iron swordsmith hammering on anvil, crackling hearth embers, soft Mediterranean breeze through olive groves, and distant Aegean waves. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/greek-dark-ages-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "ebeece1aec" },
  },
  "phoenician-colonies": {
    prompt: "Western Mediterranean Phoenician trading colony at Gadir: gentle Atlantic harbour waves lapping limestone quays, creaking wooden hippoi ship hulls and rigging, distant gulls, and soft clinking silver ingots. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/phoenician-colonies-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "bcfead297c" },
  },
  "peloponnesian-league": {
    prompt: "Spartan and Peloponnesian League muster before Mount Taygetus: steady mountain wind billowing wool cloaks, soft metallic clink of bronze hoplon shields and spears, and distant marching footsteps. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/peloponnesian-league-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "6cf39ce007" },
  },
  "sacred-band-of-thebes": {
    prompt: "Sacred Band of Thebes hoplites on the Cadmea acropolis: warm Boeotian breeze rustling olive leaves, subtle leather armour straps and bronze spears clinking, and faint birdsong over sunlit limestone. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/sacred-band-of-thebes-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "57439ec73f" },
  },
  "second-athenian-league": {
    prompt: "Allied oath ceremony on a sunlit terrace overlooking the Athenian Agora and Acropolis: gentle pouring wine libation into bronze, soft rustle of woven cloaks, and warm Attic breeze through olive trees. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/second-athenian-league-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "7ae4ad8e49" },
  },
  thebans: {
    prompt: "Boeotian commanders overlooking the deep oblique phalanx outside Thebes: rhythmic marching footsteps and horses trotting on grass, wind rippling wool cloaks and parchment maps, and distant bronze spears clinking. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/thebans-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "3b67af9e05" },
  },
  "athenian-coalition": {
    prompt: "Athenian naval harbour of Piraeus beside trireme ship-sheds: turquoise harbour waves lapping stone quays, creaking trireme timbers and rigging, distant seabirds, and warm Attic sea breeze. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/athenian-coalition-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "8cd9ffd2da" },
  },
  "antigonid-dynasty": {
    prompt: "Macedonian royal courtyard at Pella before Mount Olympus: light palace courtyard breeze stirring cloaks, faint clink of silver tetradrachm coins and distant sarissa pikes, and quiet birdsong. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/antigonid-dynasty-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "8a2d8a0cbd" },
  },
  "aetolian-league": {
    prompt: "Federal sanctuary of Apollo at Thermos above Lake Trichonida: crisp mountain breeze over limestone slopes, soft clinking coins and bronze armour, and cavalry horses shifting hooves on gravel. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/aetolian-league-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "d71051c5ec" },
  },
  "achaean-league": {
    prompt: "Sacred grove of Zeus Homarios overlooking the Gulf of Corinth: warm coastal wind rustling ancient olive leaves, soft clink of silver coins and bronze armour, and distant Mediterranean sea waves. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/achaean-league-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "2d0e4a3ef6" },
  },
  "antigonid-macedonia": {
    prompt: "Hellenistic harbour terrace of Demetrias on the Gulf of Pagasae: steady coastal breeze, subtle metallic click of geared bronze instruments and silver coins, distant phalanx steps, and gentle sea waves. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/antigonid-macedonia-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "10ff6c3d35" },
  },
  "greek-colonies": {
    prompt: "Sunlit Magna Graecia harbour at Syracuse: gentle Mediterranean waves lapping stone quays, warm coastal wind through cypress and pine trees, distant seabirds, and faint creaking trireme rigging. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/greek-colonies-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "3efe498181" },
  },
  "illyrian-kingdom": {
    prompt: "Adriatic cliffside fortress of Scodra in the Illyrian Kingdom: deep blue waves washing rocky cliffs and stone quays, rhythmic wooden lembi oars splashing, sea breeze, and soft clinking silver ingots. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/illyrian-kingdom-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "eff05c4aa5" },
  },
  molossians: {
    prompt: "Sanctuary of Zeus at Dodona beneath Mount Tomaros: mountain wind rustling the dense leaves of the sacred prophetic oak, subtle low resonance of bronze tripod cauldrons, and distant mountain birds. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/molossians-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "3612d6ab55" },
  },
  "italian-city-states": {
    prompt: "Apennine mountain sanctuary of Pietrabbondante during the Social War: brisk mountain wind billowing crimson cloaks and helmet crests, soft metallic clink of triple-disc bronze cuirasses and spears, and hillside breeze. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/italian-city-states-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "a52bd14e4a" },
  },
  "neo-hittite-states": {
    prompt: "Syro-Hittite citadel of Carchemish overlooking the Euphrates: rhythmic wooden mallet and chisel taps on basalt orthostats, warm Anatolian-Syrian valley breeze, and distant flowing river. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/neo-hittite-states-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "39227e0c76" },
  },
  philistia: {
    prompt: "Coastal Philistine seaport of Ashkelon: gentle Mediterranean waves, creaking wooden beam olive-oil press, quiet bichrome pottery workshop, and warm Levantine sea breeze. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/philistia-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "d3e20fd251" },
  },
  "kingdom-of-israel": {
    prompt: "Iron Age palace terrace at Samaria and Megiddo: gentle hill breeze through olive trees, distant chariot horses shifting hooves and snorting in limestone stables, and quiet courtyard ambiance. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/kingdom-of-israel-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "376ac748f9" },
  },
  "kingdom-of-judah": {
    prompt: "Iron Age Jerusalem beside the Broad Wall and Hezekiah Tunnel: rhythmic iron chisel tapping limestone, subtle reed pen scratching pottery ostraca, warm hilltop breeze, and faint birdsong. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/kingdom-of-judah-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "97eeb9f616" },
  },
  phrygia: {
    prompt: "Royal citadel of Gordion overlooking the Sakarya plain: steady dry Anatolian plateau wind, faint resonant clink of bronze vessels, creaking wooden ox-cart, and distant birds. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/phrygia-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "d390775ecf" },
  },
  "kingdom-of-urartu": {
    prompt: "Cliff-top citadel of Tushpa above Lake Van: brisk Armenian highland breeze, gentle lake waves far below, soft metallic clink of bronze votive shields and cauldrons, and mountain wind. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/kingdom-of-urartu-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "d69fc7fc95" },
  },
  sabaeans: {
    prompt: "Oasis city of Marib in ancient Saba: warm desert breeze through palm fronds, padded frankincense camel footsteps and leather harness creaks, and gentle water flowing through stone dam sluices. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/sabaeans-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "26917a856b" },
  },
  hadhramaut: {
    prompt: "Fortified capital of Shabwa in Hadhramaut: gentle crackling frankincense incense embers, soft clink of brass balance scales, distant padded camel footsteps, and warm desert breeze. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/hadhramaut-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "ec3c15d9d4" },
  },
  lydia: {
    prompt: "Royal mint and gold refinery at Sardis along the Pactolus River: crisp rhythmic hammer strikes on electrum coin dies, crackling cupellation furnace fire, clinking gold coins, and gentle river water. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/lydia-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "dcfa50f575" },
  },
  qataban: {
    prompt: "Caravan city of Timna before the South Gate in Qataban: dry Arabian desert wind across limestone walls, padded camel footsteps and creaking frankincense cargo packs. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/qataban-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "5071ae0a8b" },
  },
  "kingdom-of-bithynia": {
    prompt: "Hellenistic harbour quay of Nicomedia on the Propontis: gentle bay waves lapping marble quays, creaking war-galley timbers and rigging, coastal sea breeze, and faint clinking silver coins. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/kingdom-of-bithynia-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "246349b77e" },
  },
  "kingdom-of-armenia": {
    prompt: "Fortress of Garni above the basalt Azat gorge facing Mount Ararat: crisp Armenian highland gorge wind, faint rushing river water far below, soft clink of silver tetradrachms, and distant birds. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/kingdom-of-armenia-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "2c9af22ad8" },
  },
  "kingdom-of-lysimachus": {
    prompt: "Citadel terrace of Lysimachia overlooking the Hellespont: steady sea breeze billowing cloaks, rustling parchment blueprints, distant war-galley oars and waves, and soft bronze armour clink. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/kingdom-of-lysimachus-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "bd63a3752a" },
  },
  colchis: {
    prompt: "Phasis River riverbank near Vani in ancient Colchis: rushing mountain river water over wooden gold-panning sheepskin troughs and pebbles, gentle breeze through lush foothills, and faint birdsong. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/colchis-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "eda43da581" },
  },
  "kingdom-of-pontus": {
    prompt: "Coastal terrace of the Kingdom of Pontus overlooking the Black Sea: steady Black Sea waves against cliffs, brisk coastal wind flapping wool cloaks, distant seabirds, and faint creaking rigging. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/kingdom-of-pontus-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "ad8dbcc45c" },
  },
  galatia: {
    prompt: "Highland Anatolian plateau of Celtic Galatia: sweeping plateau wind through tall grass, chariot horses snorting and shifting harnesses, and soft metallic clink of bronze helmets and shields. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/galatia-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "9b5a7504f4" },
  },
  "kingdom-of-pergamon": {
    prompt: "Marble Acropolis terrace of Pergamon overlooking the Great Altar and Caicus valley: warm Aegean hilltop breeze through colonnades and cypress trees, soft rustling parchment scrolls, and faint birdsong. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/kingdom-of-pergamon-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "77bed42466" },
  },
  "kingdom-of-cappadocia": {
    prompt: "Royal terrace of Mazaka in Cappadocia below Mount Argaeus: crackling sacred altar fire, rhythmic metal hammer strikes on silver drachm coin dies, soft horse hooves on earth, and crisp highland breeze. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/kingdom-of-cappadocia-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "41dc9b714a" },
  },
  rhodes: {
    prompt: "Fortified harbour of Rhodes beneath Lindos Acropolis: rhythmic Aegean waves lapping stone harbour moles, creaking naval trireme timbers and oars, distant gulls, and warm coastal breeze. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/rhodes-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "af021ede1f" },
  },
  judea: {
    prompt: "Sunlit limestone courtyard overlooking the Second Temple in Jerusalem: gentle hilltop breeze, soft rustle of white linen robes, faint clink of bronze prutah coins, and distant birdsong. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/judea-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "6e50a8efe4" },
  },
  "caucasian-albania": {
    prompt: "Brick-and-cobblestone gates of Qabala beneath the Greater Caucasus peaks: crisp mountain breeze through green valleys, armoured cavalry hooves on packed earth, soft scale-armour rattle, and distant birds. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/caucasian-albania-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "0240f38ea2" },
  },
  "kingdom-of-commagene": {
    prompt: "Summit sanctuary of Mount Nemrut in the Taurus Mountains: sweeping high-altitude wind across crushed limestone and colossal stone statues, flapping royal wool cloak, and distant eagle cry. No voices, no talking, no music",
    sound: { src: "ambience/civilizations/kingdom-of-commagene-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "0f868f0f72" },
  },
  persepolis: {
    prompt: "Ceremonial terrace of Persepolis below the Zagros mountains: warm dry Iranian plateau breeze through tall stone colonnades, soft footsteps on limestone paving, rustling woven robes, and faint distant birds. No voices, no talking, no music",
    sound: { src: "ambience/cities/persepolis-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "7016353446" },
  },
  nineveh: {
    prompt: "Neo-Assyrian palace terrace at Nineveh beside the Tigris River: gentle reed stylus pressing wet clay tablets, warm wind rustling date palms, and faint flowing river water. No voices, no talking, no music",
    sound: { src: "ambience/cities/nineveh-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "17230d7808" },
  },
  hattusa: {
    prompt: "Cyclopean Lion Gate of Hattusa in central Anatolia: brisk highland breeze, horse hooves and wooden chariot wheels rolling over stone paving, and faint metallic armour clink. No voices, no talking, no music",
    sound: { src: "ambience/cities/hattusa-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "746e8657e5" },
  },
  "thebes-egypt": {
    prompt: "Sandstone temple terrace of Karnak at Thebes along the Nile: warm Egyptian breeze through date palms, gentle Nile water lapping moored wooden barges, soft crackling incense embers, and distant ibis calls. No voices, no talking, no music",
    sound: { src: "ambience/cities/thebes-egypt-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "e5fdb7f55d" },
  },
  alexandria: {
    prompt: "Marble colonnade overlooking the Great Harbour of Alexandria and the Pharos Lighthouse: gentle Mediterranean waves, soft rustling papyrus scrolls, warm coastal breeze, and distant seabirds. No voices, no talking, no music",
    sound: { src: "ambience/cities/alexandria-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "67b3b3f9ae" },
  },
  "carthage-city": {
    prompt: "Punic sandstone terrace overlooking the circular Cothon harbour of Carthage: Mediterranean waves lapping stone quays, rhythmic wooden oars and creaking ship rigging, sea breeze, and distant gulls. No voices, no talking, no music",
    sound: { src: "ambience/cities/carthage-city-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "6612dc33e9" },
  },
  meroe: {
    prompt: "Royal sandstone terrace and iron-smelting workshops of Meroë in Nubia: crackling charcoal embers, soft metallic clink of forged iron, dry desert breeze, and distant Nile birds. No voices, no talking, no music",
    sound: { src: "ambience/cities/meroe-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "acc0ae4ece" },
  },
  athens: {
    prompt: "Sunlit marble stoa overlooking the Athenian Agora and Acropolis: gentle Mediterranean breeze through colonnades and olive leaves, soft footsteps on stone paving, faint clinking pottery and silver coins, and distant birdsong. No voices, no talking, no music",
    sound: { src: "ambience/cities/athens-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "74c2bedc58" },
  },
  rome: {
    prompt: "Basalt-paved Via Sacra through the sunlit Roman Forum below the Capitoline Hill: steady footsteps on stone paving, warm Roman breeze through marble colonnades, distant wooden cart wheels, and faint birdsong. No voices, no talking, no music",
    sound: { src: "ambience/cities/rome-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "026b0b15c7" },
  },
  pataliputra: {
    prompt: "Timber-palisaded riverfront of Mauryan Pataliputra on the Ganges: warm Indian river breeze rustling palms and silk banners, gentle lapping Ganges water, soft elephant footsteps, and distant birdsong. No voices, no talking, no music",
    sound: { src: "ambience/cities/pataliputra-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "a60b0e874e" },
  },
  changan: {
    prompt: "Broad straight boulevard of Western Han Chang-an before Weiyang Palace: warm northern Chinese breeze rustling willow leaves and silk banners, distant Bactrian camel bells and padded footsteps, and soft wooden carriage wheels. No voices, no talking, no music",
    sound: { src: "ambience/cities/changan-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "e41b4f2747" },
  },
  "monte-alban": {
    prompt: "High mountaintop Gran Plaza of Zapotec Monte Albán above the Valley of Oaxaca: sweeping high-altitude breeze across stone pyramids, soft crackling copal incense embers, rustling woven cloth, and distant mountain birds. No voices, no talking, no music",
    sound: { src: "ambience/cities/monte-alban-v1.mp3", credit: "AI-generated sound (Gemini Omni)", prompt_hash: "95e521ab0e" },
  },
  "sredny-stog": {
    prompt: "Copper Age Sredny Stog encampment overlooking the Dnieper River on the Pontic-Caspian steppe: crackling stone-ringed campfire, a tethered steppe horse snorting softly, gentle steppe breeze through tall grass, and faint river water. No voices, no talking, no music",
    sound: { src: "ambience/cultures/sredny-stog-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "63155b75a4" },
  },
  maidanetske: {
    prompt: "Concentric rings of two-storey timber-and-clay houses at Maidanetske on the Ukrainian forest-steppe: warm afternoon breeze through grass and thatch, gentle crackling of a pottery kiln, soft cattle lowing in the open central green, and distant birdsong",
    sound: { src: "ambience/cities/maidanetske-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "5c1da392f7" },
  },
  "trypillia-mega-sites": {
    prompt: "Egalitarian Trypillia mega-settlement on the Ukrainian forest-steppe at golden hour: warm breeze sweeping over thatched roofs and meadow grass, steady crackling campfire embers, and distant birdsong. No voices, no talking, no music",
    sound: { src: "ambience/events/trypillia-mega-sites-v2.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "19285429bd" },
  },
  maikop: {
    prompt: "Early Bronze Age Maikop settlement in the North Caucasus foothills: steady rhythmic metallic hammer taps on bronze, glowing charcoal smelting furnace crackling softly, gentle mountain breeze, and sheep bleating in the distance. No voices, no talking, no music",
    sound: { src: "ambience/cultures/maikop-v1.mp3", credit: "AI-generated sound (Google Veo)", prompt_hash: "4557f3551e" },
  },
};

