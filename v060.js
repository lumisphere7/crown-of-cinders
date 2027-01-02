/* Crown of Cinders v0.6.0 — Kingdoms, bloodline evolution, disciplines,
   professions, fieldcraft, delves, expanded atlas, and mobile/PWA support.
   Additive-only save migration. Original storage key is preserved. */
(() => {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = value => Math.floor(Number(value)||0).toLocaleString('en-US');
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  const OLD_KINGDOM = ['greyfen','chapel','blackroot','cinderwatch','basilica','crownfall','hollowglass','observatory','meridian','veilmarket','blackspire','cinderthrone'];
  const NEW_KINGDOM = ['sablecrossing','gallowsreach','mourningcourt','sundervale','blackconcord','lastdawn'];
  const ALL_KINGDOM_REGIONS = [...OLD_KINGDOM,...NEW_KINGDOM];
  const KINGDOMS = [
    {id:'gloam',name:'The Gloam Marches',epithet:'THE FIRST KINGDOM',realm:'The known old kingdom',level:'1–112',description:'A damp, stubborn kingdom held together by roads, old vows, and people who have learned not to ask what waits beyond the lantern light.',regions:OLD_KINGDOM,gate:'Open to every new chronicle.',status:'open'},
    {id:'veyreth',name:'The Veyrath Dominion',epithet:'THE SECOND KINGDOM',realm:'Beyond the Crownless Strait',level:'112–200',description:'A dominion that did not inherit the old crown. It built its power by binding six city-states to a single, unquiet oath. The scale of its wars is different; so is the cost of surviving them.',regions:NEW_KINGDOM,gate:'Defeat Avarr, the Cinder Sovereign, and reach level 112.',status:'sealed'},
    {id:'crownless',name:'The Crownless Expanse',epithet:'THE THIRD KINGDOM',realm:'Beyond all reliable charts',level:'Uncharted',description:'A name found in the oldest Veyrath navigation books. The margins have been scraped away. No route is confirmed.',regions:[],gate:'Its path has not yet been charted.',status:'future'}
  ];

  // The second kingdom is a fully separate content tier, not a longer Marches list.
  Object.assign(ZONES, {
    sablecrossing:{name:'Sable Crossing',min:112,max:124,symbol:'⚑',description:'A black-stone causeway crosses a strait whose tides move against the moon. Veyrath begins with a checkpoint, not a welcome.',enemies:[
      {name:'Sable Legionnaire',symbol:'♜',type:'DOMINION SOLDIER',hp:1.0,atk:1.0,xp:7.5,gold:7.0,desc:'A disciplined soldier in lacquered black plate. Their orders are clear; their faces are not.'},
      {name:'Tideglass Stalker',symbol:'♞',type:'STRAIT PREDATOR',hp:1.1,atk:1.1,xp:7.8,gold:7.4,desc:'A pale hunter that moves between the pilings when the water drops.'},
      {name:'Oath-Stamped Scribe',symbol:'✧',type:'DOMINION HEXER',hp:.9,atk:1.2,xp:8.0,gold:7.8,desc:'A clerk whose seals can make a wound refuse to close.'}
    ],boss:{name:'Gatewarden Rhun',symbol:'♛',type:'STRAIT COMMANDER',hp:4.4,atk:1.35,xp:22,gold:22,desc:'The officer who decides which names may cross the water. Rhun has never been ordered to retreat.'}},
    gallowsreach:{name:'Gallowsreach',min:125,max:139,symbol:'♜',description:'A cliffside city where the old gallows have become watchtowers. Its bells toll for ships that have not yet arrived.',enemies:[
      {name:'Chainbound Bailiff',symbol:'♜',type:'IRON SENTINEL',hp:1.15,atk:1.1,xp:8.0,gold:8.0,desc:'A lawkeeper whose iron chain records every sentence it has carried out.'},
      {name:'Rookery Harrier',symbol:'♞',type:'WINGED BEAST',hp:.95,atk:1.25,xp:8.3,gold:8.2,desc:'A carrion bird large enough to carry a shield. It circles the old execution yard.'},
      {name:'Hanged Cantor',symbol:'†',type:'HOLLOWED CHOIR',hp:1.2,atk:1.15,xp:8.6,gold:8.4,desc:'A voice from the scaffold that can call a crowd out of an empty street.'}
    ],boss:{name:'The Bailiff of Nine Chains',symbol:'♛',type:'GALLOW WARDEN',hp:5.0,atk:1.45,xp:25,gold:24,desc:'A judge who has forgotten the law but remembers every punishment.'}},
    mourningcourt:{name:'The Mourning Court',min:140,max:153,symbol:'♛',description:'A court in permanent mourning. The nobles still attend, though the faces beneath their veils have changed over the centuries.',enemies:[
      {name:'Veiled Chamberlain',symbol:'♟',type:'COURTIER',hp:1.0,atk:1.3,xp:9.0,gold:9.2,desc:'A court servant who carries messages between rooms that no longer connect.'},
      {name:'Widowglass Duelist',symbol:'⚔',type:'DUELIST',hp:.9,atk:1.45,xp:9.2,gold:9.4,desc:'A fencer whose blade reflects the last person it wounded.'},
      {name:'Pallbearer Engine',symbol:'♜',type:'RELIQUARY CONSTRUCT',hp:1.45,atk:1.2,xp:9.5,gold:9.6,desc:'A walking bier built to carry a royal body that never arrived.'}
    ],boss:{name:'Duchess Maereth, the Unmourned',symbol:'♛',type:'VEILED SOVEREIGN',hp:5.7,atk:1.55,xp:29,gold:28,desc:'The last duchess refuses to declare the mourning finished. No one remembers who died.'}},
    sundervale:{name:'Sundervale',min:154,max:167,symbol:'☼',description:'A valley split by a bright scar in the earth. Its fields grow quickly, but every harvest comes with a name written on the underside of the leaves.',enemies:[
      {name:'Scar-Touched Reaper',symbol:'⚔',type:'FIELD EXECUTIONER',hp:1.15,atk:1.35,xp:10.0,gold:10.0,desc:'A farmer turned soldier by a wound in the land.'},
      {name:'Sunken Orchard Wight',symbol:'♧',type:'ROOT WRAITH',hp:1.3,atk:1.3,xp:10.3,gold:10.2,desc:'A thing that grows beneath the orchard and borrows the trees as limbs.'},
      {name:'Sundering Kite',symbol:'☄',type:'SKY ABERRATION',hp:.95,atk:1.5,xp:10.6,gold:10.5,desc:'A bright, thin shape that pulls loose stones into the air before it dives.'}
    ],boss:{name:'The Valley That Walks',symbol:'♛',type:'LAND-BOUND COLOSSUS',hp:6.4,atk:1.65,xp:34,gold:32,desc:'A moving ridge of roots and pale rock. The valley has decided to leave.'}},
    blackconcord:{name:'The Black Concord',min:168,max:183,symbol:'✥',description:'Six towers share one shadow here. The Dominion signs its oldest agreements in a chamber beneath them, where the ink is kept warm.',enemies:[
      {name:'Concordant Justiciar',symbol:'♜',type:'OATHBOUND ELITE',hp:1.2,atk:1.45,xp:11.5,gold:11.2,desc:'An adjudicator trained to recognize a broken oath before it is spoken.'},
      {name:'Ink-Eater',symbol:'◉',type:'ABYSSAL PARASITE',hp:1.0,atk:1.6,xp:11.8,gold:11.5,desc:'A small dark creature that feeds on records, contracts, and sometimes memories.'},
      {name:'Sixfold Knight',symbol:'♛',type:'CONCORD SENTINEL',hp:1.5,atk:1.35,xp:12.0,gold:11.8,desc:'A knight carrying six emblems, each belonging to a city that claims it never surrendered.'}
    ],boss:{name:'The Concordant Marshal',symbol:'♛',type:'DOMINION WAR-MARSHAL',hp:7.2,atk:1.75,xp:40,gold:38,desc:'The six city-states speak through one voice. It has never needed to raise it.'}},
    lastdawn:{name:'The Last Dawn',min:184,max:200,symbol:'✧',description:'The Dominion ends at a ridge overlooking a sunrise that has not moved in three days. The capital has sent no soldiers. It has sent its founding oath.',enemies:[
      {name:'Dawnless Herald',symbol:'✧',type:'OATH-BORN ENTITY',hp:1.25,atk:1.6,xp:13.0,gold:12.5,desc:'A messenger made from the first sentence of the Dominion charter.'},
      {name:'Crown-Echo Colossus',symbol:'♜',type:'ANCIENT REMNANT',hp:1.65,atk:1.5,xp:13.4,gold:13.0,desc:'A giant shaped like the first ruler, though the Dominion insists there was no first ruler.'},
      {name:'The Quiet Standard',symbol:'♟',type:'LIVING BANNER',hp:1.1,atk:1.75,xp:13.8,gold:13.4,desc:'A banner that walks on a hundred thin poles and never casts a shadow.'}
    ],boss:{name:'Caer Vey, Keeper of the First Oath',symbol:'♛',type:'DOMINION SOVEREIGN',hp:8.5,atk:1.9,xp:55,gold:52,desc:'The founding oath given a voice. Caer Vey does not want the kingdom to survive. It wants the promise to remain true.'}}
  });

  Object.assign(LORE, {
    sablecrossing:{title:'The Strait Has No Ferryman',category:'A watch ledger from Sable Crossing',text:'The ferry was retired when the Dominion learned to make the water obey. The last ferryman left a note in the toll house: the tide had never been the thing keeping people from crossing.'},
    gallowsreach:{title:'A Sentence Without a Crime',category:'A docket from Gallowsreach',text:'The condemned were told their names would be cleared after the ninth bell. The bells kept ringing. Eventually the names were removed from the docket, but the scaffold stayed full.'},
    mourningcourt:{title:'A Court in No Hurry',category:'A letter from the Mourning Court',text:'The duchess ordered the curtains drawn for one winter. The court kept them closed because no one wished to be the first to say that the winter had ended.'},
    sundervale:{title:'The Orchard Ledger',category:'A field book from Sundervale',text:'Every tree has a name carved beneath its first branch. The farmers say the names belong to the people who planted them. The older farmers do not let their children read the list aloud.'},
    blackconcord:{title:'Six Signatures, One Hand',category:'A charter fragment from the Black Concord',text:'Each city-state signed the charter in a different ink. The final page records six signatures in the same handwriting. The clerk’s name has been cut from the binding.'},
    lastdawn:{title:'The Promise at the Ridge',category:'A founding record from the Last Dawn',text:'The first oath was not a vow to rule. It was a promise that no one would be abandoned beyond the water. The Dominion has spent its whole history deciding who counts as no one.'}
  });

  const RESOURCE = {
    bog_iron:{name:'Bog Iron',icon:'⛏',kind:'ore',tier:1},peatwood:{name:'Peatwood',icon:'🪵',kind:'wood',tier:1},fen_moss:{name:'Fen Moss',icon:'❀',kind:'herb',tier:1},
    grave_silver:{name:'Grave Silver',icon:'⛏',kind:'ore',tier:2},hollowwood:{name:'Hollowwood',icon:'🪵',kind:'wood',tier:2},grave_mint:{name:'Grave Mint',icon:'❀',kind:'herb',tier:2},
    root_iron:{name:'Root-Iron',icon:'⛏',kind:'ore',tier:3},blackroot_bark:{name:'Blackroot Bark',icon:'🪵',kind:'wood',tier:3},nightcap:{name:'Nightcap',icon:'❀',kind:'herb',tier:3},
    ember_ore:{name:'Ember Ore',icon:'⛏',kind:'ore',tier:4},ashwood:{name:'Ashwood',icon:'🪵',kind:'wood',tier:4},cinder_pepper:{name:'Cinder Pepper',icon:'❀',kind:'herb',tier:4},
    saint_silver:{name:'Saint-Silver',icon:'⛏',kind:'ore',tier:5},saintwood:{name:'Saintwood',icon:'🪵',kind:'wood',tier:5},pale_sage:{name:'Pale Sage',icon:'❀',kind:'herb',tier:5},
    crown_ore:{name:'Crown Ore',icon:'⛏',kind:'ore',tier:6},royal_oak:{name:'Royal Oak',icon:'🪵',kind:'wood',tier:6},kingsleaf:{name:'Kingsleaf',icon:'❀',kind:'herb',tier:6},
    prism_shard:{name:'Prism Shard',icon:'⛏',kind:'ore',tier:7},glasswood:{name:'Glasswood',icon:'🪵',kind:'wood',tier:7},mirror_thyme:{name:'Mirror Thyme',icon:'❀',kind:'herb',tier:7},
    star_iron:{name:'Star-Iron',icon:'⛏',kind:'ore',tier:8},tidewood:{name:'Tidewood',icon:'🪵',kind:'wood',tier:8},star_anise:{name:'Star Anise',icon:'❀',kind:'herb',tier:8},
    cinderite:{name:'Cinderite',icon:'⛏',kind:'ore',tier:9},meridian_bark:{name:'Meridian Bark',icon:'🪵',kind:'wood',tier:9},ash_saffron:{name:'Ash Saffron',icon:'❀',kind:'herb',tier:9},
    debtstone:{name:'Debtstone',icon:'⛏',kind:'ore',tier:10},duskwood:{name:'Duskwood',icon:'🪵',kind:'wood',tier:10},veil_mint:{name:'Veil Mint',icon:'❀',kind:'herb',tier:10},
    bastion_iron:{name:'Bastion Iron',icon:'⛏',kind:'ore',tier:11},blackoak:{name:'Blackoak',icon:'🪵',kind:'wood',tier:11},spire_bloom:{name:'Spire Bloom',icon:'❀',kind:'herb',tier:11},
    sovereign_ore:{name:'Sovereign Ore',icon:'⛏',kind:'ore',tier:12},thronewood:{name:'Thronewood',icon:'🪵',kind:'wood',tier:12},crown_basil:{name:'Crown Basil',icon:'❀',kind:'herb',tier:12},
    voidsilver:{name:'Voidsilver',icon:'⛏',kind:'ore',tier:13},gallows_ashwood:{name:'Gallows Ashwood',icon:'🪵',kind:'wood',tier:13},black_sorrel:{name:'Black Sorrel',icon:'❀',kind:'herb',tier:13},
    chainsteel:{name:'Chainsteel',icon:'⛏',kind:'ore',tier:14},rookwood:{name:'Rookwood',icon:'🪵',kind:'wood',tier:14},widow_bloom:{name:'Widow Bloom',icon:'❀',kind:'herb',tier:14},
    moon_silver:{name:'Moon-Silver',icon:'⛏',kind:'ore',tier:15},mourning_yew:{name:'Mourning Yew',icon:'🪵',kind:'wood',tier:15},pallor_leaf:{name:'Pallor Leaf',icon:'❀',kind:'herb',tier:15},
    scar_iron:{name:'Scar-Iron',icon:'⛏',kind:'ore',tier:16},sunderroot:{name:'Sunderroot',icon:'🪵',kind:'wood',tier:16},sunscar_chive:{name:'Sunscar Chive',icon:'❀',kind:'herb',tier:16},
    concordium:{name:'Concordium',icon:'⛏',kind:'ore',tier:17},inkwood:{name:'Inkwood',icon:'🪵',kind:'wood',tier:17},charter_rose:{name:'Charter Rose',icon:'❀',kind:'herb',tier:17},
    dawnsteel:{name:'Dawnsteel',icon:'⛏',kind:'ore',tier:18},firstwood:{name:'Firstwood',icon:'🪵',kind:'wood',tier:18},oathflower:{name:'Oathflower',icon:'❀',kind:'herb',tier:18}
  };
  const REGION_MATERIALS = {
    greyfen:['bog_iron','peatwood','fen_moss'],chapel:['grave_silver','hollowwood','grave_mint'],blackroot:['root_iron','blackroot_bark','nightcap'],cinderwatch:['ember_ore','ashwood','cinder_pepper'],
    basilica:['saint_silver','saintwood','pale_sage'],crownfall:['crown_ore','royal_oak','kingsleaf'],hollowglass:['prism_shard','glasswood','mirror_thyme'],observatory:['star_iron','tidewood','star_anise'],
    meridian:['cinderite','meridian_bark','ash_saffron'],veilmarket:['debtstone','duskwood','veil_mint'],blackspire:['bastion_iron','blackoak','spire_bloom'],cinderthrone:['sovereign_ore','thronewood','crown_basil'],
    sablecrossing:['voidsilver','gallows_ashwood','black_sorrel'],gallowsreach:['chainsteel','rookwood','widow_bloom'],mourningcourt:['moon_silver','mourning_yew','pallor_leaf'],
    sundervale:['scar_iron','sunderroot','sunscar_chive'],blackconcord:['concordium','inkwood','charter_rose'],lastdawn:['dawnsteel','firstwood','oathflower']
  };
  const PROFESSIONS = [
    {id:'mining',name:'Mining',icon:'⛏',kind:'ore',desc:'Break ore from seams, ruined foundations, and deep regional deposits.',asset:'ore_vein'},
    {id:'woodcutting',name:'Woodcutting',icon:'🪓',kind:'wood',desc:'Harvest timber, roots, and rare woods from the regions you have reached.',asset:'fallen_wood'},
    {id:'foraging',name:'Foraging',icon:'❀',kind:'herb',desc:'Gather herbs and unusual plants for meals and field preparations.',asset:'aether_crystal'},
    {id:'cooking',name:'Cooking',icon:'♨',kind:'craft',desc:'Turn gathered ingredients into useful meals with temporary combat benefits.',asset:'reliquary_forge'}
  ];
  const RECIPES = [
    {id:'fen_stew',name:'Wayfarer’s Fen Stew',desc:'A thick, peppered broth. Restores a little health and steadies the body.',level:1,needs:{fen_moss:2,peatwood:1},buff:{id:'stout',name:'Stout Meal',hpPct:.10,remaining:600}},
    {id:'grave_tea',name:'Grave-Mint Tea',desc:'A bitter infusion that keeps the mind clear.',level:5,needs:{grave_mint:2,hollowwood:1},buff:{id:'clear',name:'Clear Mind',manaPct:.12,remaining:600}},
    {id:'cinder_roast',name:'Cinder-Roast Skewer',desc:'Hot enough to sting. The heat lingers in the hands.',level:10,needs:{cinder_pepper:2,ember_ore:1},buff:{id:'ember',name:'Ember Appetite',attackPct:.07,remaining:600}},
    {id:'saint_bread',name:'Saint’s Hearthbread',desc:'A dense loaf baked with pale sage. It helps a traveler endure.',level:16,needs:{pale_sage:2,saintwood:1},buff:{id:'hearth',name:'Hearth Endurance',hpPct:.16,defenseFlat:3,remaining:900}},
    {id:'star_supper',name:'Star-Salt Supper',desc:'A sea-salted meal that sharpens the eye and steadies spellwork.',level:24,needs:{star_anise:2,tidewood:1},buff:{id:'star',name:'Star-Salt Focus',critFlat:3,magicPct:.07,remaining:900}},
    {id:'veil_broth',name:'Veilmarket Broth',desc:'A quiet, expensive recipe that makes every movement feel deliberate.',level:35,needs:{veil_mint:2,duskwood:1},buff:{id:'veil',name:'Veilmarket Calm',dodgeFlat:3,attackPct:.05,remaining:1200}},
    {id:'dominion_ration',name:'Dominion Field Ration',desc:'Dense, sharply seasoned food carried by Veyrath’s border legions.',level:55,needs:{black_sorrel:2,voidsilver:1},buff:{id:'dominion',name:'Dominion Readiness',attackPct:.12,hpPct:.10,remaining:1200}},
    {id:'first_oath_feast',name:'Feast of the First Oath',desc:'A rare ceremonial meal. It is said to be served only when a promise outlives its maker.',level:80,needs:{oathflower:2,dawnsteel:1},buff:{id:'first_oath',name:'First Oath’s Resolve',attackPct:.15,magicPct:.15,defenseFlat:8,remaining:1800}}
  ];

  const DUNGEONS = [
    {id:'bellvault',name:'The Bell-Vault',region:'chapel',level:7,cost:0,waves:3,desc:'A buried service corridor beneath the Drowned Chapel. The bells are still being rung from below.',reward:{gold:500,ash:4,shards:5,xp:900},bossName:'The Vault Cantor'},
    {id:'root_hollow',name:'The Root-Hollow',region:'blackroot',level:18,cost:1,waves:4,desc:'A winding descent into the buried giant. The root system has begun to grow around the stairs.',reward:{gold:1800,ash:8,shards:10,xp:2600},bossName:'The Heart Beneath the Bark'},
    {id:'glass_archive',name:'The Glass Archive',region:'hollowglass',level:38,cost:1,waves:4,desc:'A mirrored library where every copy of a book remembers a different ending.',reward:{gold:6200,ash:16,shards:18,xp:9200},bossName:'The Index Without a Face'},
    {id:'throne_underkeep',name:'The Underkeep of Names',region:'blackspire',level:85,cost:2,waves:5,desc:'A sealed level beneath Blackspire. The walls are covered in names that have not been born yet.',reward:{gold:24000,ash:35,shards:34,xp:42000},bossName:'The Name-Eater'},
    {id:'dominion_crucible',name:'The Dominion Crucible',region:'sablecrossing',level:112,cost:2,waves:5,desc:'A Veyrath proving ground built for soldiers who must survive the first crossing.',reward:{gold:85000,ash:80,shards:70,xp:125000,sigils:2},bossName:'The Crucible Marshal'},
    {id:'sixfold_sanctum',name:'The Sixfold Sanctum',region:'blackconcord',level:168,cost:3,waves:6,desc:'Six doors lead to the same room. Each one remembers a different version of the Dominion.',reward:{gold:380000,ash:220,shards:180,xp:650000,sigils:5},bossName:'The Concordant Echo'}
  ];

  const RACE_PATHS = {
    human:[{id:'human_adapt',name:'Adaptive Frame',desc:'The body learns quickly. Attack and health grow together.',effect:'attackPct',value:.025},{id:'human_wayfinder',name:'Old-Road Instinct',desc:'A practiced eye finds a safer passage. Dodge chance increases.',effect:'dodgeFlat',value:1.5},{id:'human_craftsman',name:'Hand of Many Trades',desc:'A little more yield from every profession action.',effect:'gatherPct',value:.08}],
    duskborn:[{id:'dusk_knife',name:'Moonlit Edge',desc:'Critical chance rises when the light thins.',effect:'critFlat',value:1.8},{id:'dusk_step',name:'Between Footfalls',desc:'Evasion becomes second nature.',effect:'dodgeFlat',value:2},{id:'dusk_mana',name:'Night Reservoir',desc:'A deeper reserve of mana.',effect:'manaPct',value:.035}],
    stonekin:[{id:'stone_wall',name:'Granite Mantle',desc:'Defense increases with each rank.',effect:'defenseFlat',value:2.5},{id:'stone_blood',name:'Mountain Heart',desc:'Maximum health increases.',effect:'hpPct',value:.04},{id:'stone_ore',name:'Deep-Seam Sense',desc:'Mining yields improve.',effect:'gatherPct',value:.10}],
    sylvan:[{id:'sylvan_thorn',name:'Thorn-Crowned',desc:'A precise counterattack. Weapon power increases.',effect:'attackPct',value:.03},{id:'sylvan_root',name:'Rootdeep Vitality',desc:'Maximum health increases.',effect:'hpPct',value:.035},{id:'sylvan_gather',name:'Green Memory',desc:'Foraging yields improve.',effect:'gatherPct',value:.12}],
    ashmarked:[{id:'ash_cinder',name:'Cinder Vessel',desc:'The ember inside burns hotter. Attack increases.',effect:'attackPct',value:.035},{id:'ash_resist',name:'Coal-Skin',desc:'A little more defense against every blow.',effect:'defenseFlat',value:2},{id:'ash_forge',name:'Ashen Hand',desc:'A better chance to recover valuable forge materials.',effect:'gatherPct',value:.10}],
    gravetouched:[{id:'grave_mark',name:'Death’s Ledger',desc:'The weakened are easier to finish. Critical chance rises.',effect:'critFlat',value:2},{id:'grave_last',name:'Last Breath',desc:'Maximum health increases.',effect:'hpPct',value:.04},{id:'grave_sense',name:'Quiet Listener',desc:'Spell power increases.',effect:'magicPct',value:.03}],
    wyrmblood:[{id:'wyrm_force',name:'Drake Muscle',desc:'Weapon power increases sharply.',effect:'attackPct',value:.04},{id:'wyrm_scale',name:'Scale-Bound',desc:'Defense increases.',effect:'defenseFlat',value:2.5},{id:'wyrm_hoard',name:'Hoard-Sense',desc:'Gold gained from victories increases.',effect:'goldPct',value:.04}],
    hollowkin:[{id:'hollow_slip',name:'Unmoored Step',desc:'Dodge chance increases.',effect:'dodgeFlat',value:2.2},{id:'hollow_space',name:'Empty Vessel',desc:'Maximum mana increases.',effect:'manaPct',value:.04},{id:'hollow_null',name:'Null Touch',desc:'Spell power increases.',effect:'magicPct',value:.03}],
    aetherborn:[{id:'aether_lance',name:'Thin-Veil Lance',desc:'Spell power increases.',effect:'magicPct',value:.045},{id:'aether_reserve',name:'Far Channel',desc:'Maximum mana increases.',effect:'manaPct',value:.045},{id:'aether_sight',name:'Elsewhere Sight',desc:'Critical chance increases.',effect:'critFlat',value:1.8}]
  };
  const SPECIALIZATIONS = {
    vanguard:[{id:'bulwark',name:'Bulwark',desc:'A disciplined wall. More health and defense.',hpPct:.12,defensePct:.10},{id:'warbreaker',name:'Warbreaker',desc:'A pressure fighter. More weapon power and critical force.',attackPct:.13,critFlat:2}],
    arcanist:[{id:'spellweaver',name:'Spellweaver',desc:'A flexible caster. More spell power and mana.',magicPct:.14,manaPct:.12},{id:'ashbinder',name:'Ashbinder',desc:'A controlling scholar. More spell power and a deeper health reserve.',magicPct:.10,hpPct:.10}],
    reaver:[{id:'executioner',name:'Executioner',desc:'A finisher. More weapon power and critical chance.',attackPct:.11,critFlat:4},{id:'phantom',name:'Phantom',desc:'A tempo specialist. More dodge and critical chance.',dodgeFlat:4,critFlat:2}],
    warden:[{id:'thornkeeper',name:'Thornkeeper',desc:'A resilient guardian. More health and defense.',hpPct:.14,defensePct:.08},{id:'covenant_seer',name:'Covenant Seer',desc:'A pact-weaver. More spell power and mana.',magicPct:.12,manaPct:.10}]
  };
  const KINGDOM_SKILLS = {
    vanguard:[
      {id:'vanguard_14',name:'Dominion Breaker',icon:'♜',type:'Active',level:125,cost:4,mana:160,cooldown:6,mult:18.5,desc:'A full-weight strike learned on the far side of the strait.'},
      {id:'vanguard_15',name:'Citadel Without Walls',icon:'⛨',type:'Passive',level:140,cost:4,desc:'Your guard holds under siege. Increases maximum health by 14%.',effect:'hpPct',value:.14},
      {id:'vanguard_16',name:'Sixfold Ruin',icon:'⚔',type:'Active',level:160,cost:5,mana:220,cooldown:7,mult:24,desc:'Six deliberate impacts land as one.'},
      {id:'vanguard_17',name:'Uncrowned Resolve',icon:'♛',type:'Passive',level:180,cost:5,desc:'Increases defense by 14.',effect:'defenseFlat',value:14}
    ],
    arcanist:[
      {id:'arcanist_14',name:'Tide of Black Stars',icon:'☄',type:'Active',level:125,cost:4,mana:175,cooldown:6,mult:19.5,desc:'A low tide of dark stars collapses into a single point.'},
      {id:'arcanist_15',name:'Unwritten Reservoir',icon:'✧',type:'Passive',level:140,cost:4,desc:'Increases maximum mana by 16%.',effect:'manaPct',value:.16},
      {id:'arcanist_16',name:'The Ninth Eclipse',icon:'☼',type:'Active',level:160,cost:5,mana:240,cooldown:7,mult:25,desc:'A small eclipse opens and closes around the target.'},
      {id:'arcanist_17',name:'Far-Sight Doctrine',icon:'◈',type:'Passive',level:180,cost:5,desc:'Increases spell power by 15%.',effect:'magicPct',value:.15}
    ],
    reaver:[
      {id:'reaver_14',name:'No Witness Left',icon:'☠',type:'Active',level:125,cost:4,mana:145,cooldown:5,mult:18,desc:'A clean, fast answer from just outside an enemy’s guard.'},
      {id:'reaver_15',name:'The Empty Interval',icon:'⌖',type:'Passive',level:140,cost:4,desc:'Increases critical chance by 6%.',effect:'critFlat',value:6},
      {id:'reaver_16',name:'Redacted Name',icon:'☾',type:'Active',level:160,cost:5,mana:210,cooldown:7,mult:24.5,desc:'A sequence of strikes that leaves no clear memory of the first.'},
      {id:'reaver_17',name:'Unseen Measure',icon:'♜',type:'Passive',level:180,cost:5,desc:'Increases dodge chance by 6%.',effect:'dodgeFlat',value:6}
    ],
    warden:[
      {id:'warden_14',name:'Sundering Root',icon:'♧',type:'Active',level:125,cost:4,mana:165,cooldown:6,mult:18.2,desc:'A buried root rises through the space between you and your enemy.'},
      {id:'warden_15',name:'Covenant of Stone',icon:'♜',type:'Passive',level:140,cost:4,desc:'Increases maximum health by 13%.',effect:'hpPct',value:.13},
      {id:'warden_16',name:'The Valley Answers',icon:'❧',type:'Active',level:160,cost:5,mana:230,cooldown:7,mult:24.3,desc:'The ground remembers every footstep that crossed it.'},
      {id:'warden_17',name:'Old Oath Endures',icon:'✦',type:'Passive',level:180,cost:5,desc:'Increases defense by 12 and spell power by 5%.',effect:'defenseFlat',value:12}
    ]
  };
  Object.entries(KINGDOM_SKILLS).forEach(([id,rows])=>rows.forEach(s=>{if(!SKILLS[id].some(x=>x.id===s.id))SKILLS[id].push(s);}));

  function ensureSchema(p=player){
    if(!p)return;
    p.materials ||= {}; p.foodStock ||= {}; p.foodBuffs ||= {};p.bestiary ||= {};p.achievements ||= [];p.titles ||= [];p.journal ||= [];p.inventory ||= [];p.completedQuests ||= [];p.unlockedSkills ||= [];p.waystones ||= [];
    p.professions ||= {}; PROFESSIONS.forEach(x=>{p.professions[x.id] ||= {level:1,xp:0,gathered:0};});
    p.professionTools ||= {mining:0,woodcutting:0,foraging:0};
    p.heritageRanks ||= {}; p.kingdomFlags ||= {}; p.kingdomChapters ||= {}; p.delveCompletions ||= {}; p.delveSeals=Math.max(0,Number(p.delveSeals ?? Math.floor((p.statsRecord?.bossesSlain||0)/3)));
    p.kingdomSigils=Math.max(0,Number(p.kingdomSigils||0)); p.codexReads ||= [];
    p.statsRecord ||= {}; p.statsRecord.killsByZone ||= {}; ALL_KINGDOM_REGIONS.forEach(id=>{p.statsRecord.killsByZone[id]??=0;});
    p.kingdomFlags.veyrethOpen ||= !!(p.bestiary?.['Avarr, the Cinder Sovereign']?.kills>0 || p.completedQuests?.includes('cinderthrone'));
    if(!RACES[p.race])p.race='human';
    p.unlockedRaces=[...new Set(['human',p.race,...(Array.isArray(p.unlockedRaces)?p.unlockedRaces:[])].filter(r=>RACES[r]))];
    p.absorbedRaces=[...new Set((Array.isArray(p.absorbedRaces)?p.absorbedRaces:[]).filter(r=>r!=='human'&&RACES[r]))];
    p.classId='wayfarer';
  }
  if(player)player.gathering=null; // Interrupted field channels do not complete while the game is closed.
  ensureSchema();
  const baseCreatePlayer=window.createPlayer;
  if(baseCreatePlayer)window.createPlayer=function(...args){const p=baseCreatePlayer(...args);ensureSchema(p);return p;};

  // Smooth deterministic curves across K1 and K2 (no player-relative rubber-banding or XP cliffs).
  const baseXpNeeded=window.xpNeeded;
  window.xpNeeded=function(level){return window.COC_BALANCE?window.COC_BALANCE.xpNeeded(level):baseXpNeeded(level);};
  const baseCreateEnemy=window.createEnemy;
  if(baseCreateEnemy)window.createEnemy=function(zoneId,boss=false){
    const enemy=baseCreateEnemy(zoneId,boss);const z=ZONES[zoneId];if(!enemy||!z)return enemy;
    if(window.COC_BALANCE){
      const template=(boss?z.boss:z.enemies.find(x=>x.name===enemy.name))||z.enemies[0];
      const kingdomId=NEW_KINGDOM.includes(zoneId)?'veyreth':'gloam';
      const s=window.COC_BALANCE.enemyStats(enemy.level,kingdomId,template,boss);
      enemy.hp=s.hp;enemy.maxHp=s.hp;enemy.atk=s.atk;enemy.xp=s.xp;enemy.gold=s.gold;
      return enemy;
    }
    return enemy;
  };

  function bossDefeated(id){const boss=ZONES[id]?.boss?.name;return !!(boss&&(player.bestiary?.[boss]?.kills||0)>0);}
  function kingdomUnlocked(id){if(id==='gloam')return true;if(id==='veyreth')return !!player.kingdomFlags.veyrethOpen;if(id==='crownless')return false;return false;}
  function zoneUnlocked(id){
    const z=ZONES[id];if(!z||player.level<z.min)return false;
    if(OLD_KINGDOM.includes(id))return true;
    if(!kingdomUnlocked('veyreth'))return false;
    const idx=NEW_KINGDOM.indexOf(id);if(idx<0)return false;if(idx===0)return true;
    return bossDefeated(NEW_KINGDOM[idx-1]);
  }
  const LINKS={
    greyfen:['chapel'],chapel:['greyfen','blackroot'],blackroot:['chapel','cinderwatch'],cinderwatch:['blackroot','basilica'],basilica:['cinderwatch','crownfall'],crownfall:['basilica','hollowglass'],hollowglass:['crownfall','observatory'],observatory:['hollowglass','meridian'],meridian:['observatory','veilmarket'],veilmarket:['meridian','blackspire'],blackspire:['veilmarket','cinderthrone'],cinderthrone:['blackspire','sablecrossing'],
    sablecrossing:['cinderthrone','gallowsreach'],gallowsreach:['sablecrossing','mourningcourt'],mourningcourt:['gallowsreach','sundervale'],sundervale:['mourningcourt','blackconcord'],blackconcord:['sundervale','lastdawn'],lastdawn:['blackconcord']
  };
  let selectedRegion=player?.currentZone||'greyfen';let selectedKingdom=NEW_KINGDOM.includes(selectedRegion)?'veyreth':'gloam';
  function travelSeconds(from,to){
    const fromK=NEW_KINGDOM.includes(from)?'veyreth':'gloam';
    const toK=NEW_KINGDOM.includes(to)?'veyreth':'gloam';
    const crossKingdom=fromK!==toK;
    let n=Math.max(1,Math.abs(ALL_KINGDOM_REGIONS.indexOf(from)-ALL_KINGDOM_REGIONS.indexOf(to)));
    let sec=8+n*4;
    if(crossKingdom)sec=Math.round(sec*3.5);
    const mult=typeof window.cocMountSpeedMult==='function'?window.cocMountSpeedMult():(player.mountTier?0.65:1);
    sec=Math.ceil(sec*mult);
    if((player.waystones||[]).includes(from)&&(player.waystones||[]).includes(to))sec=crossKingdom?14:4;
    return clamp(sec,crossKingdom?12:5,240);
  }
  window.cocTravelSeconds=travelSeconds;
  function startKingdomTravel(id){
    if(!zoneUnlocked(id)){toast('That territory is still beyond the reach of this chronicle.','bad');return;}
    if(player.combat||player.delveRun){toast('You cannot leave while committed to an encounter or delve.','bad');return;}
    if(player.travel){toast('You are already on the road.','bad');return;}
    if(id===player.currentZone){toast('You are already in this region.');return;}
    if(!(LINKS[player.currentZone]||[]).includes(id)){toast('That route is not connected to your current region. Follow the road in stages.','bad');return;}
    const seconds=travelSeconds(player.currentZone,id);player.travel={from:player.currentZone,to:id,remaining:seconds,total:seconds,startedAt:Date.now()};
    addHistory(`Departed for ${ZONES[id].name}.`,'travel');saveApp();render();playSound('travel');
  }
  window.setZone=startKingdomTravel;

  const MAP_POINTS={
    greyfen:[11,28],chapel:[29,16],blackroot:[22,44],cinderwatch:[38,53],basilica:[49,23],crownfall:[62,38],hollowglass:[72,54],observatory:[62,72],meridian:[45,73],veilmarket:[29,66],blackspire:[80,25],cinderthrone:[86,69],
    sablecrossing:[14,26],gallowsreach:[30,20],mourningcourt:[46,43],sundervale:[60,24],blackconcord:[75,52],lastdawn:[86,70]
  };
  function atlasSvg(kind){return `<img class="v060-atlas-art" style="width:100%;height:100%;image-rendering:pixelated" src="assets/map-${kind==='veyreth'?'veyreth':'gloam'}.png" alt="">`;}
  function renderTravel(){
    const ids=selectedKingdom==='veyreth'?NEW_KINGDOM:OLD_KINGDOM;const visited=new Set(player.statsRecord.zonesVisited||[]);if(!ids.includes(selectedRegion))selectedRegion=ids.includes(player.currentZone)?player.currentZone:ids[0];
    const z=ZONES[selectedRegion],open=zoneUnlocked(selectedRegion),isCurrent=selectedRegion===player.currentZone,adj=(LINKS[player.currentZone]||[]).includes(selectedRegion),canTravel=open&&!isCurrent&&adj&&!player.travel&&!player.combat&&!player.delveRun;
    const pins=ids.map(id=>{const zone=ZONES[id],p=MAP_POINTS[id],unlocked=zoneUnlocked(id),seen=visited.has(id);return `<button class="v060-map-pin ${unlocked?'revealed':'fogged'} ${seen?'visited':''} ${id===player.currentZone?'current':''} ${id===selectedRegion?'selected':''}" style="left:${p[0]}%;top:${p[1]}%" data-v060-region="${id}" aria-label="${unlocked?esc(zone.name):'Uncharted territory'}" ${unlocked?'':'disabled'}><i>${unlocked?zone.symbol:'?'}</i><strong>${unlocked?esc(zone.name):'Uncharted'}</strong><small>${unlocked?`Lv ${zone.min}–${zone.max}`:'FOG OF WAR'}</small></button>`;}).join('');
    const gate=selectedKingdom==='veyreth'&&!kingdomUnlocked('veyreth')?`<div class="v060-seal-overlay"><div class="v060-seal-mark">♛</div><strong>THE STRAIT IS SEALED</strong><p>Overcome the final guardian of the Gloam Marches and reach level 112. The second kingdom is the next campaign.</p></div>`:'';
    const detail=open?`<div class="v060-region-head"><img src="assets/sprites/${selectedKingdom==='veyreth'?'iron_vanguard':'watchtower'}.png" alt=""/><div><div class="eyebrow">REGIONAL DOSSIER · ${selectedKingdom==='veyreth'?'VEYRATH DOMINION':'GLOAM MARCHES'}</div><h2>${esc(z.name)}</h2><p>${esc(z.description)}</p></div></div><div class="kv-grid"><div class="kv"><div class="kv-label">Recommended level</div><div class="kv-value">${z.min}–${z.max}</div></div><div class="kv"><div class="kv-label">Threats known</div><div class="kv-value">${z.enemies.length+1}</div></div><div class="kv"><div class="kv-label">Visits</div><div class="kv-value">${visited.has(selectedRegion)?'Recorded':'Unvisited'}</div></div><div class="kv"><div class="kv-label">Guardian</div><div class="kv-value">${bossDefeated(selectedRegion)?'Defeated':'Unchallenged'}</div></div></div><div class="v060-threat-list"><strong>KNOWN THREATS</strong>${z.enemies.map(e=>`<div><span>${esc(e.name)}</span><small>${esc(e.type)}</small></div>`).join('')}<div class="guardian"><span>♛ ${esc(z.boss.name)}</span><small>REGIONAL GUARDIAN</small></div></div><div class="button-row"><span class="small-text muted">${isCurrent?'You are here.':!open?'Locked by level or kingdom gate.':!adj?'Follow a connected road to reach this region.':player.combat?'Cannot travel during combat.':player.delveRun?'Finish the current delve first.':`Journey: ${travelSeconds(player.currentZone,selectedRegion)} seconds.`}</span><button class="button" data-v060-travel="${selectedRegion}" ${canTravel?'':'disabled'}>${isCurrent?'Current Region':canTravel?'Begin Journey':'Route Unavailable'}</button></div>`:`<div class="v060-fog-preview"><div class="v060-fog-icon">?</div><h2>The chart is incomplete.</h2><p>${kingdomUnlocked(selectedKingdom)?`Reach level ${z.min} and clear the preceding guardian to reveal this territory.`:'The strait remains sealed. The far shore has not yet accepted your name.'}</p></div>`;
    const activeTravel=player.travel?`<div class="panel v060-travel-active"><div class="panel-title">ON THE ROAD</div><h3>${esc(ZONES[player.travel.to]?.name||'Unknown destination')}</h3><div class="travel-progress"><div id="travel-progress-fill" style="width:${100-player.travel.remaining/player.travel.total*100}%"></div></div><div id="travel-countdown">${Math.ceil(player.travel.remaining)} seconds remaining</div></div>`:'';
    return `<div class="v060-kingdom-switch">${KINGDOMS.slice(0,2).map(k=>`<button class="v060-kingdom-tab ${selectedKingdom===k.id?'active':''}" data-v060-kingdom="${k.id}"><span>${k.epithet}</span><strong>${k.name}</strong><small>${k.id==='gloam'?`${visited.size>0?OLD_KINGDOM.filter(id=>visited.has(id)).length:0} / 12 regions visited`:kingdomUnlocked(k.id)?`${NEW_KINGDOM.filter(id=>visited.has(id)).length} / 6 regions visited`:'SEALED'}</small></button>`).join('')}</div><div class="v060-atlas-layout"><div class="panel v060-atlas-panel"><div class="panel-header"><div><div class="panel-title">${selectedKingdom==='veyreth'?'THE VEYRATH DOMINION · ATLAS':'THE GLOAM MARCHES · ATLAS'}</div><span class="panel-kicker">${selectedKingdom==='veyreth'?'Shattered volcanic dominion across the Crownless Strait':'Fenlands, drowned spires & lantern roads'}</span></div><span class="tag">${ids.length} CHARTED SITES</span></div><div class="panel-body"><div class="v060-map-viewport"><div class="v060-map-canvas">${atlasSvg(selectedKingdom)}<div class="v060-map-compass">N<br>✦</div><div class="v060-map-border-label">${selectedKingdom==='veyreth'?'THE CROWNLESS STRAIT':'THE GLOAM SEA'}</div>${pins}<div class="v060-map-scale">✦ CARTOGRAPHER’S SURVEY · ${selectedKingdom==='veyreth'?'CROSSING TAKES 3.5× LONGER':'CONNECTED BY LANTERN ROAD'}</div></div>${gate}</div><div class="map-legend"><span><i class="legend-dot current"></i> Current</span><span><i class="legend-dot visited"></i> Visited</span><span><i class="legend-dot fog"></i> Uncharted</span></div></div></div><div class="panel v060-region-detail"><div class="panel-header"><div class="panel-title">DESTINATION DETAILS</div><span class="panel-kicker"></span></div><div class="panel-body">${detail}</div></div></div>${activeTravel}<div id="v95-stables-slot"></div><div class="v060-map-footnote"><strong>TWO KINGDOMS CHARTED · 18 REGIONS.</strong> Travel from the eastern Ash-Throne across the Crownless Strait to enter <b>The Veyrath Dominion</b>. Inter-kingdom sea crossings take <b>3.5× longer</b> than regional roads unless hastened by a Dominion mount or active waystone.</div>`;
  }
  window.renderTravel=renderTravel;

  function renderKingdoms(){
    const visited=new Set(player.statsRecord.zonesVisited||[]);
    const current=KINGDOMS.find(k=>k.regions.includes(player.currentZone));const marchDone=bossDefeated('cinderthrone');const veyrethDone=bossDefeated('lastdawn');
    return `<div class="v060-kingdom-hero"><div class="hero-overline">A WORLD OF SEPARATE CROWNS</div><div class="hero-title">One road ends. Another asks more of you.</div><p>The first kingdom teaches the language of the game. The second changes the scale of the conflict. A kingdom is a campaign with its own geography, enemies, rewards, and history—not just another row of regions.</p><div class="v060-rank-chip"><span>YOUR CURRENT POWER RANK</span><strong>${powerRank()}</strong><small>Level ${player.level} · ${current?.name||'Unknown territory'}</small></div></div><div class="v060-kingdom-cards">${KINGDOMS.map(k=>{const unlocked=kingdomUnlocked(k.id);const count=k.regions.filter(id=>visited.has(id)).length;const cleared=k.id==='gloam'?marchDone:k.id==='veyreth'?veyrethDone:false;return `<article class="panel v060-kingdom-card ${unlocked?'':'sealed'}"><div class="v060-kingdom-art ${k.id}"><img src="assets/sprites/${k.id==='gloam'?'gothic_chapel':k.id==='veyreth'?'watchtower':'blackroot_tree'}.png" alt=""/><span>${k.epithet}</span></div><div class="panel-body"><h2>${esc(k.name)}</h2><p>${esc(k.description)}</p><div class="kv-grid"><div class="kv"><div class="kv-label">Level band</div><div class="kv-value">${k.level}</div></div><div class="kv"><div class="kv-label">Regions charted</div><div class="kv-value">${k.regions.length||'???'}</div></div><div class="kv"><div class="kv-label">Visited</div><div class="kv-value">${count} / ${k.regions.length||'?'}</div></div><div class="kv"><div class="kv-label">Campaign state</div><div class="kv-value">${cleared?'CROWN RESOLVED':unlocked?'OPEN':'SEALED'}</div></div></div><div class="v060-gate-text">${esc(k.gate)}</div>${k.id==='gloam'?'<button class="button secondary" data-tab="travel">Review the Marches</button>':k.id==='veyreth'?`<button class="button ${unlocked?'':'secondary'}" data-v060-open-kingdom="veyreth" ${unlocked?'':'disabled'}>${unlocked?'Chart Veyrath':'Kingdom Sealed'}</button>`:'<span class="tag">FUTURE CAMPAIGN</span>'}</div></article>`;}).join('')}</div><div class="panel v060-story-panel"><div class="panel-header"><div class="panel-title">THE CAMPAIGN PROMISE</div><span class="panel-kicker">A deliberate difficulty curve</span></div><div class="panel-body"><div class="v060-campaign-step"><b>01</b><div><strong>Learn in the Gloam Marches</strong><p>Combat, gear, crafting, professions, class skills, racial heritage, and dungeon play are introduced at a forgiving pace.</p></div></div><div class="v060-campaign-step"><b>02</b><div><strong>Prove the first crown can fall</strong><p>Avarr's defeat is the campaign gate. The Veyrath Dominion is not intended to be entered by simply farming a few levels.</p></div></div><div class="v060-campaign-step"><b>03</b><div><strong>Enter a different order of power</strong><p>Enemy durability, boss mechanics, rewards, equipment growth, and level requirements rise sharply. More than one system will be needed to progress.</p></div></div></div></div>`;
  }
  function powerRank(){const l=player.level;if(l<12)return 'Roadworn';if(l<30)return 'Marcher';if(l<55)return 'Cinderbound';if(l<85)return 'Crown Challenger';if(l<112)return 'Throne-Breaker';if(l<140)return 'Dominion-Bound';if(l<168)return 'Sovereign Hunter';if(l<190)return 'Oath-Sunderer';return 'Godslayer';}

  function professionXpNeeded(level){return Math.floor(45+level*28+level*level*10);}
  function professionLevelUp(id){const p=player.professions[id];let gained=0;while(p.level<100&&p.xp>=professionXpNeeded(p.level)){p.xp-=professionXpNeeded(p.level);p.level++;gained++;}if(gained){addHistory(`${PROFESSIONS.find(x=>x.id===id).name} reached level ${p.level}.`,'profession');toast(`${PROFESSIONS.find(x=>x.id===id).name} level ${p.level}!`,'good');playSound('level');}}
  function professionNodeKeys(){return REGION_MATERIALS[player.currentZone]||REGION_MATERIALS.greyfen;}
  function startGather(materialId){
    ensureSchema();const item=RESOURCE[materialId];if(!item)return;
    if(player.combat||player.travel||player.delveRun){toast('Gathering requires a safe moment at your current location.','bad');return;}
    if(player.gathering){toast('You are already working a resource.','');return;}
    const profId=item.kind==='ore'?'mining':item.kind==='wood'?'woodcutting':'foraging';const prof=player.professions[profId];const zoneTier=RESOURCE[materialId].tier;const required=Math.max(1,Math.ceil(zoneTier/2));
    if(prof.level<required){toast(`${PROFESSIONS.find(x=>x.id===profId).name} level ${required} required.`,'bad');return;}
    player.gathering={materialId,profession:profId,startedAt:Date.now(),duration:Math.max(1.4,3.5-(prof.level*.018))};saveApp();render();
  }
  function resolveGather(){
    if(!player?.gathering)return;const g=player.gathering;const m=RESOURCE[g.materialId];if(!m){player.gathering=null;return;}
    const tool=Number(player.professionTools[g.profession]||0);const heritage=heritageBonus('gatherPct');const qty=1+Math.floor(Math.random()*2)+(tool>=3?1:0)+(Math.random()<Math.min(.55,heritage+tool*.035)?1:0);
    player.materials[g.materialId]=(player.materials[g.materialId]||0)+qty;const prof=player.professions[g.profession];prof.gathered+=qty;prof.xp+=Math.floor(9+m.tier*2.4+qty*3);player.statsRecord.professionActions=(player.statsRecord.professionActions||0)+1;professionLevelUp(g.profession);
    if(Math.random()<.04+tool*.015){const bonus=m.kind==='ore'?'ash_dust':m.kind==='wood'?'resin':'wild_yeast';player.materials[bonus]=(player.materials[bonus]||0)+1;}
    addHistory(`Gathered ${qty} ${m.name}.`,'gather');player.gathering=null;saveApp();render();toast(`Gathered ${qty} × ${m.name}.`,'good');
  }
  const BLOODLINE_EVOLUTION = {
    duskborn:{unlock:{level:15,bosses:1,gold:1200,ash:10,sigils:0},absorb:{level:35,gold:3500,ash:25,sigils:0},bonus:{critFlat:6,dodgeFlat:6,doubleStrike:8,armorPen:6}},
    stonekin:{unlock:{level:22,bosses:2,gold:2400,ash:18,sigils:0},absorb:{level:45,gold:6000,ash:40,sigils:0},bonus:{hpPct:.14,defenseFlat:16,defensePct:.10,reflect:12,counterChance:8}},
    sylvan:{unlock:{level:30,bosses:3,gold:3800,ash:26,sigils:0},absorb:{level:55,gold:8500,ash:55,sigils:0},bonus:{hpPct:.12,magicPct:.12,gatherPct:.25,lifesteal:2,manaOnHit:6}},
    ashmarked:{unlock:{level:42,bosses:4,gold:6500,ash:45,sigils:0},absorb:{level:70,gold:14000,ash:90,sigils:0},bonus:{attackPct:.15,critFlat:5,armorPen:12,doubleStrike:6}},
    gravetouched:{unlock:{level:58,bosses:5,gold:12000,ash:75,sigils:0},absorb:{level:90,gold:24000,ash:140,sigils:0},bonus:{magicPct:.15,hpPct:.12,lifesteal:4,counterChance:10},perk:'Execute +25% vs wounded foes'},
    wyrmblood:{unlock:{level:112,bosses:12,gold:45000,ash:160,sigils:2},absorb:{level:140,gold:110000,ash:320,sigils:4},bonus:{attackPct:.20,defenseFlat:24,goldPct:.20,reflect:18,counterChance:14}},
    hollowkin:{unlock:{level:130,bosses:14,gold:85000,ash:260,sigils:4},absorb:{level:160,gold:180000,ash:480,sigils:6},bonus:{dodgeFlat:10,manaPct:.22,magicPct:.16,manaOnHit:12,doubleStrike:10}},
    aetherborn:{unlock:{level:155,bosses:16,gold:150000,ash:420,sigils:6},absorb:{level:185,gold:320000,ash:750,sigils:9},bonus:{magicPct:.25,critFlat:10,manaPct:.25,armorPen:18,doubleStrike:12,lifesteal:2}}
  };
  const ALL_SPECIALIZATIONS=()=>Object.values(SPECIALIZATIONS).flat();
  function formatEffectList(obj,perk=''){
    const labels={
      attackPct:['Attack',true],magicPct:['Magic',true],hpPct:['Max HP',true],manaPct:['Max Mana',true],defensePct:['Defense',true],
      gatherPct:['Gather Yield',true],goldPct:['Gold Gain',true],defenseFlat:['Defense',false],critFlat:['Crit %',false],dodgeFlat:['Dodge %',false],
      lifesteal:['Lifesteal %',false],counterChance:['Counter %',false],armorPen:['Armor Pierce %',false],reflect:['Reflect %',false],manaOnHit:['Mana Leech',false],doubleStrike:['Echo Strike %',false]
    };
    const out=Object.entries(obj||{}).filter(([k])=>labels[k]).map(([k,v])=>`${labels[k][0]} +${labels[k][1]?Math.round(v*100)+'%':v%1?v.toFixed(1):v}`);
    if(perk)out.push(perk);
    return out.join(' · ');
  }
  function heritageSpent(p=player){return Object.values(p.heritageRanks||{}).reduce((a,b)=>a+Math.max(0,Number(b)||0),0);}
  function heritageBonus(effect,p=player){
    let total=0;
    Object.values(RACE_PATHS).forEach(paths=>paths.forEach(path=>{if(path.effect===effect)total+=(Number(p.heritageRanks?.[path.id]||0)*path.value);}));
    (p.absorbedRaces||[]).forEach(rId=>{const b=BLOODLINE_EVOLUTION[rId]?.bonus;if(b?.[effect])total+=b[effect];});
    return total;
  }
  function renderProfessions(){
    const nodes=professionNodeKeys().map(id=>RESOURCE[id]?{...RESOURCE[id],id}:null).filter(Boolean);const gatherCards=nodes.map(m=>{const profId=m.kind==='ore'?'mining':m.kind==='wood'?'woodcutting':'foraging';const prof=player.professions[profId];const required=Math.max(1,Math.ceil(m.tier/2));const can=prof.level>=required;return `<article class="v060-node-card"><img src="assets/sprites/${m.kind==='ore'?'ore_vein':m.kind==='wood'?'fallen_wood':'aether_crystal'}.png" alt=""/><div><strong>${m.icon} ${esc(m.name)}</strong><small>${esc(profId.toUpperCase())} · TIER ${m.tier} · ${can?'AVAILABLE':`REQUIRES LEVEL ${required}`}</small><span>${fmt(player.materials[m.id]||0)} owned</span></div><button class="button small ${can?'':'secondary'}" data-v060-gather="${m.id}" ${can&&!player.gathering&&!player.combat&&!player.travel?'':'disabled'}>Gather</button></article>`;}).join('');
    const bars=PROFESSIONS.map(p=>{const q=player.professions[p.id],need=professionXpNeeded(q.level);return `<div class="v060-profession-card"><div class="v060-profession-icon">${p.icon}</div><div class="v060-profession-copy"><strong>${p.name}</strong><p>${p.desc}</p><div class="v060-level-row"><span>LEVEL ${q.level}</span><small>${fmt(q.xp)} / ${fmt(need)} XP · ${fmt(q.gathered)} gathered/crafted</small></div><div class="quest-meter"><div style="width:${q.level>=100?100:clamp(q.xp/need*100,0,100)}%"></div></div></div></div>`;}).join('');
    const recipes=RECIPES.map(r=>{const q=player.professions.cooking;const enough=q.level>=r.level&&Object.entries(r.needs).every(([id,n])=>(player.materials[id]||0)>=n);const owned=player.foodStock[r.id]||0;return `<article class="v060-recipe ${owned?'owned':''}"><div><strong>${esc(r.name)}</strong><p>${esc(r.desc)}</p><small>COOKING LV ${r.level} · ${Object.entries(r.needs).map(([id,n])=>`${n} ${RESOURCE[id]?.name||id}`).join(' · ')}</small><span>${owned} prepared</span></div><div class="v060-recipe-actions"><button class="button small ${enough?'':'secondary'}" data-v060-cook="${r.id}" ${enough?'':'disabled'}>Cook</button><button class="button small ghost" data-v060-eat="${r.id}" ${owned?'':'disabled'}>Eat</button></div></article>`;}).join('');
    const buffs=Object.values(player.foodBuffs||{}).filter(b=>b.remaining>0).map(b=>`<span class="tag">${esc(b.name)} · ${Math.ceil(b.remaining/60)}m</span>`).join('')||'<span class="small-text muted">No meal effects active.</span>';
    const mats=Object.entries(player.materials||{}).filter(([,n])=>n>0).sort((a,b)=>a[0].localeCompare(b[0])).map(([id,n])=>`<div class="v060-material"><span>${RESOURCE[id]?.icon||'✦'} ${esc(RESOURCE[id]?.name||id.replaceAll('_',' '))}</span><strong>${fmt(n)}</strong></div>`).join('')||'<p class="small-text muted">No materials gathered yet. Start with the nodes in your current region.</p>';
    const tools=PROFESSIONS.filter(p=>p.kind!=='craft').map(p=>{const rank=player.professionTools[p.id]||0;const cost=rank+1;const matsForTool=nodes.find(m=>m.kind===p.kind);const enough=rank<5&&player.gold>=cost*120&&(!matsForTool||(player.materials[REGION_MATERIALS[player.currentZone]?.find(id=>RESOURCE[id].kind===p.kind)]||0)>=cost*2);return `<div class="v060-tool-row"><div><strong>${p.name} tool · Rank ${rank}/5</strong><small>Higher ranks improve gathering yield.</small></div><button class="button small secondary" data-v060-tool="${p.id}" ${enough?'':'disabled'}>Upgrade · ${cost*120} gold${matsForTool?` · ${cost*2} ${matsForTool.name}`:''}</button></div>`;}).join('');
    const gathering=player.gathering?`<div class="v060-gathering"><strong>WORKING · ${esc(RESOURCE[player.gathering.materialId]?.name||'Resource')}</strong><div class="quest-meter"><div id="v060-gather-progress" style="width:0%"></div></div><span id="v060-gather-timer">Harvesting…</span></div>`:'';
    return `<div class="v060-profession-hero"><div class="hero-overline">FIELDCRAFT & SURVIVAL</div><div class="hero-title">The road gives more than enemies.</div><p>Gather materials from the region you are standing in, improve your tools, and cook food that changes how the next fight feels. Profession actions resolve while the game is open; there is no offline production.</p><div class="v060-profession-badges">${buffs}</div></div><div class="section-heading"><h2>PROFESSION DISCIPLINES</h2><span>Four skills · independent levels</span></div><div class="v060-profession-grid">${bars}</div><div class="section-heading"><h2>LOCAL RESOURCE NODES</h2><span>${esc(ZONES[player.currentZone].name)} · current region only</span></div><div class="v060-gather-grid">${gatherCards||'<div class="notice">No resource nodes are charted here.</div>'}</div>${gathering}<div class="section-heading"><h2>FIELD TOOLS</h2><span>Upgrades are permanent</span></div><div class="panel"><div class="panel-body">${tools}</div></div><div class="section-heading"><h2>COOKFIRE & RECIPES</h2><span>Temporary combat preparations</span></div><div class="v060-recipe-grid">${recipes}</div><div class="section-heading"><h2>MATERIAL STORES</h2><span>Everything gathered is kept here</span></div><div class="panel"><div class="panel-body v060-material-grid">${mats}</div></div>`;
  }
  function cookRecipe(id){const r=RECIPES.find(x=>x.id===id);if(!r)return;ensureSchema();if(player.professions.cooking.level<r.level){toast(`Cooking level ${r.level} required.`,'bad');return;}if(!Object.entries(r.needs).every(([k,n])=>(player.materials[k]||0)>=n)){toast('You do not have the required ingredients.','bad');return;}Object.entries(r.needs).forEach(([k,n])=>player.materials[k]-=n);player.foodStock[id]=(player.foodStock[id]||0)+1;player.statsRecord.mealsCooked=(player.statsRecord.mealsCooked||0)+1;player.professions.cooking.xp+=18+r.level*3;professionLevelUp('cooking');addHistory(`Cooked ${r.name}.`,'craft');saveApp();render();toast(`${r.name} prepared.`,'good');}
  function eatRecipe(id){const r=RECIPES.find(x=>x.id===id);if(!r||!(player.foodStock[id]>0))return;player.foodStock[id]--;const buff={...r.buff};player.foodBuffs[buff.id]=buff;const d=derived();player.hp=Math.min(d.maxHp,player.hp+Math.floor(d.maxHp*.12));player.mana=Math.min(d.maxMana,player.mana+Math.floor(d.maxMana*.12));addHistory(`Ate ${r.name}. ${buff.name} active for ${Math.ceil(buff.remaining/60)} minutes.`,'food');saveApp();render();toast(`${buff.name} active.`,'good');}
  function upgradeTool(id){const p=player.professions[id];if(!p||player.professionTools[id]>=5)return;const rank=(player.professionTools[id]||0)+1;const material=professionNodeKeys().find(k=>RESOURCE[k].kind===PROFESSIONS.find(x=>x.id===id).kind);const cost=rank*120;if(player.gold<cost||(material&&(player.materials[material]||0)<rank*2)){toast('Not enough gold or local materials.','bad');return;}player.gold-=cost;if(material)player.materials[material]-=rank*2;player.professionTools[id]=rank;addHistory(`Improved ${PROFESSIONS.find(x=>x.id===id).name} tool to rank ${rank}.`,'craft');saveApp();render();toast('Tool upgraded.','good');}

  function renderHeritage(){
    ensureSchema();
    const activeRace=RACES[player.race]?player.race:'human';
    const paths=RACE_PATHS[activeRace]||[];const spent=heritageSpent();const earned=Math.floor(player.level/12);const points=Math.max(0,earned-spent);
    const bosses=Number(player.statsRecord?.bossesSlain||0);
    const unlockedSet=new Set(player.unlockedRaces||['human']);
    const absorbedSet=new Set(player.absorbedRaces||[]);
    const treeCards=Object.keys(RACES).map(rId=>{
      const r=RACES[rId];const isHuman=rId==='human';const ev=BLOODLINE_EVOLUTION[rId];
      const unlocked=isHuman||unlockedSet.has(rId);const absorbed=absorbedSet.has(rId);const focused=activeRace===rId;
      const canUnlock=!isHuman&&!unlocked&&player.level>=ev.unlock.level&&bosses>=ev.unlock.bosses&&player.gold>=ev.unlock.gold&&player.ash>=ev.unlock.ash&&(player.kingdomSigils||0)>=ev.unlock.sigils;
      const canAbsorb=!isHuman&&unlocked&&!absorbed&&player.level>=ev.absorb.level&&player.gold>=ev.absorb.gold&&player.ash>=ev.absorb.ash&&(player.kingdomSigils||0)>=ev.absorb.sigils;
      const reqText=isHuman?'Starter bloodline — always active.':unlocked?`Absorb: Lv ${ev.absorb.level} · ${fmt(ev.absorb.gold)}g · ${fmt(ev.absorb.ash)} ash${ev.absorb.sigils?` · ${ev.absorb.sigils} V. Sigils`:''}`:`Unlock: Lv ${ev.unlock.level} · ${ev.unlock.bosses} bosses · ${fmt(ev.unlock.gold)}g · ${fmt(ev.unlock.ash)} ash${ev.unlock.sigils?` · ${ev.unlock.sigils} V. Sigils`:''}`;
      return `<article class="panel v060-heritage-card ${absorbed?'learned':unlocked?'active':''}"><div class="panel-body">
        <div class="v060-heritage-mark">${r.symbol}</div>
        <div class="eyebrow">${isHuman?'ORIGIN':absorbed?'ABSORBED':unlocked?'UNLOCKED':'SEALED BLOODLINE'}</div>
        <h3>${esc(r.name)}</h3>
        <p>${esc(r.motto)}</p>
        ${ev?`<strong class="v060-heritage-effect">${esc(formatEffectList(ev.bonus,ev.perk))}</strong>`:'<strong class="v060-heritage-effect">Balanced Wayfarer foundation</strong>'}
        ${!absorbed?`<small>${esc(reqText)}</small>`:'<small>Permanently woven into your blood.</small>'}
        <div class="button-row" style="margin-top:10px;justify-content:flex-start">
          ${!isHuman&&!unlocked?`<button class="button small ${canUnlock?'':'secondary'}" data-v060-unlock-race="${rId}" ${canUnlock?'':'disabled'}>Unlock</button>`:''}
          ${!isHuman&&unlocked&&!absorbed?`<button class="button small ${canAbsorb?'':'secondary'}" data-v060-absorb-race="${rId}" ${canAbsorb?'':'disabled'}>Absorb</button>`:''}
          ${unlocked?`<button class="button small ${focused?'secondary':'ghost'}" data-v060-focus-race="${rId}" ${focused?'disabled':''}>${focused?'Focused':'Focus'}</button>`:''}
        </div>
      </div></article>`;
    }).join('');
    return `<div class="v060-heritage-hero"><div class="hero-overline">BLOODLINE EVOLUTION TREE</div><div class="hero-title">Begin Human. Claim every bloodline.</div><p>Every traveler begins as a Human Wayfarer. Unlock the eight remaining bloodlines through hard milestones, then absorb their essence for permanent bonuses that stack forever.</p><div class="v060-rank-chip"><span>BLOODLINES ABSORBED</span><strong>${absorbedSet.size} / 8</strong><small>${unlockedSet.size} / 9 unlocked · ${points} heritage point${points===1?'':'s'} ready (${earned} earned / ${spent} spent)</small></div></div>
    <div class="section-heading"><h2>EVOLUTION TREE</h2><span>Unlock → Absorb → Permanent Stack</span></div>
    <div class="v060-heritage-grid">${treeCards}</div>
    <div class="section-heading"><h2>ANCESTRAL BRANCHES · ${esc(RACES[activeRace].name.toUpperCase())}</h2><span>${points} heritage point${points===1?'':'s'} available (1 every 12 levels)</span></div>
    <div class="v060-heritage-grid">${paths.map(path=>{const rank=Number(player.heritageRanks[path.id]||0),next=[12,36,72][rank]||999,can=points>0&&rank<3&&player.level>=next;return `<article class="panel v060-heritage-card ${rank?'learned':''}"><div class="panel-body"><div class="v060-heritage-mark">${RACES[activeRace].symbol}</div><div class="eyebrow">ANCESTRAL BRANCH</div><h3>${esc(path.name)}</h3><p>${esc(path.desc)}</p><div class="v060-rank-pips">${[0,1,2].map(i=>`<i class="${i<rank?'filled':''}"></i>`).join('')}</div><small>RANK ${rank}/3 · ${rank===3?'MASTERED':`NEXT RANK AT LEVEL ${next}`}</small><strong class="v060-heritage-effect">${path.effect.replace(/[A-Z]/g,m=>' '+m.toLowerCase())} +${['defenseFlat','critFlat','dodgeFlat'].includes(path.effect)?path.value.toFixed(1):Math.round(path.value*100)+'%'} per rank</strong><button class="button small ${can?'':'secondary'}" data-v060-heritage="${path.id}" ${can?'':'disabled'}>${rank===3?'Mastered':can?'Evolve branch':'Locked'}</button></div></article>`;}).join('')}</div>
    <div class="notice">Heritage branch ranks remain permanently active even when you switch Focus to another unlocked bloodline.</div>`;
  }
  function unlockRace(rId){
    ensureSchema();const ev=BLOODLINE_EVOLUTION[rId];const bosses=Number(player.statsRecord?.bossesSlain||0);
    if(!ev||player.unlockedRaces.includes(rId))return;
    if(player.level<ev.unlock.level||bosses<ev.unlock.bosses||player.gold<ev.unlock.gold||player.ash<ev.unlock.ash||(player.kingdomSigils||0)<ev.unlock.sigils){toast('Requirements not met to unlock this bloodline.','bad');return;}
    player.gold-=ev.unlock.gold;player.ash-=ev.unlock.ash;player.kingdomSigils-=ev.unlock.sigils;
    player.unlockedRaces.push(rId);addHistory(`Unlocked the ${RACES[rId].name} bloodline.`,'heritage');saveApp();render();toast(`${RACES[rId].name} bloodline unlocked!`,'good');playSound('level');
  }
  function absorbRace(rId){
    ensureSchema();const ev=BLOODLINE_EVOLUTION[rId];
    if(!ev||!player.unlockedRaces.includes(rId)||player.absorbedRaces.includes(rId))return;
    if(player.level<ev.absorb.level||player.gold<ev.absorb.gold||player.ash<ev.absorb.ash||(player.kingdomSigils||0)<ev.absorb.sigils){toast('Requirements not met to absorb this bloodline.','bad');return;}
    player.gold-=ev.absorb.gold;player.ash-=ev.absorb.ash;player.kingdomSigils-=ev.absorb.sigils;
    player.absorbedRaces.push(rId);const d=derived();player.hp=Math.min(d.maxHp,player.hp+Math.floor(d.maxHp*.15));player.mana=Math.min(d.maxMana,player.mana+Math.floor(d.maxMana*.15));
    addHistory(`Absorbed the ${RACES[rId].name} bloodline. Permanent essence gained.`,'heritage');saveApp();render();toast(`${RACES[rId].name} bloodline absorbed!`,'good');playSound('loot');
  }
  function focusRace(rId){
    ensureSchema();if(!RACES[rId]||!player.unlockedRaces.includes(rId))return;
    player.race=rId;saveApp();render();toast(`Focus shifted to ${RACES[rId].name}.`,'good');
  }
  function buyHeritage(id){const path=(RACE_PATHS[player.race]||[]).find(x=>x.id===id);if(!path)return;const rank=Number(player.heritageRanks[id]||0),points=Math.floor(player.level/12)-heritageSpent(),req=[12,36,72][rank]||999;if(points<=0||rank>=3||player.level<req){toast('That heritage rank is not available yet.','bad');return;}player.heritageRanks[id]=rank+1;const d=derived();player.hp=Math.min(d.maxHp,player.hp);player.mana=Math.min(d.maxMana,player.mana);addHistory(`Bloodline branch evolved: ${path.name}, rank ${rank+1}.`,'heritage');saveApp();render();toast(`Branch evolved · ${path.name}.`,'good');}

  function renderDelves(){
    if(player.delveRun){const run=player.delveRun,d=DUNGEONS.find(x=>x.id===run.id);return `<div class="v060-delve-hero active"><div class="hero-overline">EXPEDITION IN PROGRESS</div><div class="hero-title">${esc(d?.name||'Unknown Delve')}</div><p>${esc(d?.desc||'A sealed descent.')}</p><div class="v060-wave-track">${Array.from({length:run.waves},(_,i)=>`<i class="${i<run.wave?'done':i===run.wave?'current':''}">${i+1}</i>`).join('')}</div><div class="kv-grid"><div class="kv"><div class="kv-label">Current wave</div><div class="kv-value">${run.wave+1} / ${run.waves}</div></div><div class="kv"><div class="kv-label">Seals spent</div><div class="kv-value">${run.cost}</div></div></div><button class="button" data-v060-delve-continue ${player.combat?'disabled':''}>${player.combat?'Combat in progress':run.wave>=run.waves-1?'Face the guardian':'Continue expedition'}</button><button class="button small ghost" data-v060-delve-abandon ${player.combat?'disabled':''}>Abandon expedition</button></div>`;}
    return `<div class="v060-delve-hero"><div class="hero-overline">SEALED EXPEDITIONS</div><div class="hero-title">Some places are better entered with a plan.</div><p>Delves are short, multi-wave challenges with a guardian at the end. They are built for active play: prepare, clear each wave, read the boss, and decide when to spend a recovery item.</p><div class="v060-rank-chip"><span>DELVE SEALS</span><strong>${fmt(player.delveSeals)}</strong><small>Earned from regional guardians and delve completions.</small></div></div><div class="v060-delve-grid">${DUNGEONS.map(d=>{const open=player.level>=d.level&&(OLD_KINGDOM.includes(d.region)||kingdomUnlocked('veyreth'));const comp=player.delveCompletions[d.id]||0;const enough=player.delveSeals>=d.cost;return `<article class="panel v060-delve-card ${open?'':'locked'}"><div class="panel-body"><div class="v060-delve-art"><img src="assets/sprites/${d.id==='bellvault'?'gothic_chapel':d.id==='root_hollow'?'blackroot_tree':d.id==='glass_archive'?'aether_crystal':d.id==='throne_underkeep'?'watchtower':'crystal_golem'}.png" alt=""/></div><div class="eyebrow">${d.waves} WAVES · ${d.level}+</div><h3>${esc(d.name)}</h3><p>${esc(d.desc)}</p><div class="v060-delve-stats"><span>Entry: ${d.cost} Seal(s)</span><span>Completed: ${comp}</span></div><div class="small-text muted">Final guardian: ${esc(d.bossName)}</div><div class="small-text muted">Rewards: ${fmt(d.reward.gold)} gold · ${fmt(d.reward.xp)} XP · ${d.reward.shards} Forge Shards</div><button class="button ${open&&enough?'':'secondary'}" data-v060-delve-start="${d.id}" ${open&&enough&&!player.combat&&!player.travel?'':'disabled'}>${!open?`Requires level ${d.level}`:enough?'Enter delve':`Need ${d.cost} Delve Seals`}</button></div></article>`;}).join('')}</div>`;
  }
  function startDelve(id){const d=DUNGEONS.find(x=>x.id===id);if(!d||player.delveRun||player.combat||player.travel)return;if(player.level<d.level||(!OLD_KINGDOM.includes(d.region)&&!kingdomUnlocked('veyreth'))){toast('You do not meet the requirements for this delve.','bad');return;}if(player.delveSeals<d.cost){toast('You need more Delve Seals.','bad');return;}player.delveSeals-=d.cost;player.delveRun={id:d.id,wave:0,waves:d.waves,cost:d.cost,returnZone:player.currentZone,startedAt:Date.now()};player.currentZone=d.region;addHistory(`Entered the ${d.name}.`,'delve');saveApp();render();toast(`Delve entered · ${d.name}.`,'good');}
  function advanceDelve(){const run=player.delveRun;if(!run)return;const d=DUNGEONS.find(x=>x.id===run.id);const final=run.wave>=run.waves-1;const oldStart=window.startEncounter;if(!player.combat){oldStart(false);if(player.combat&&final){const boss=window.createEnemy(player.currentZone,true);boss.name=d?.bossName||boss.name;boss.type='DELVE GUARDIAN';boss.description=d?.desc||boss.description;player.combat.enemy=boss;player.combat.log=[{text:`The final guardian emerges: ${boss.name}. The delve is not yet finished.`,cls:'log-rare'}];render();saveApp();}}}
  function completeDelve(){const run=player.delveRun;if(!run)return;const d=DUNGEONS.find(x=>x.id===run.id);if(!d)return;const r=d.reward;player.gold+=r.gold;player.ash+=r.ash;player.forgeShards=(player.forgeShards||0)+r.shards;player.forgeShardsEarned=(player.forgeShardsEarned||0)+r.shards;player.xp+=r.xp;player.xpTotal+=r.xp;player.statsRecord.goldEarned=(player.statsRecord.goldEarned||0)+r.gold;player.kingdomSigils+=(r.sigils||0);player.delveCompletions[d.id]=(player.delveCompletions[d.id]||0)+1;player.statsRecord.delvesCleared=(player.statsRecord.delvesCleared||0)+1;player.delveSeals+=1;const k2=NEW_KINGDOM.includes(d.region);const rar=k2?'legendary':'rare';const item=generateItem(Math.max(player.level,ZONES[d.region].min),rar);item.name=`${d.bossName.split(',')[0]}’s ${item.name}`;item.rarity=rar;player.inventory.push(item);player.statsRecord.gearFound++;const returnZone=run.returnZone;player.delveRun=null;player.currentZone=returnZone;levelUpIfReady();addHistory(`Completed ${d.name}. Earned the ${d.bossName} relic.`,'delve');checkAchievements();saveApp();render();toast(`Delve cleared · +${fmt(r.gold)} gold · +${r.shards} Forge Shards · ${rar} relic acquired.`,'good');}
  function abandonDelve(){if(!player.delveRun||player.combat)return;const name=DUNGEONS.find(x=>x.id===player.delveRun.id)?.name||'delve';player.currentZone=player.delveRun.returnZone;player.delveRun=null;addHistory(`Abandoned ${name}. The entry seal was not returned.`,'delve');saveApp();render();toast('Delve abandoned.');}

  // Data-driven story milestones for the six new territories.
  const DOMINION_CHAPTERS=NEW_KINGDOM.map((id,i)=>({id,title:['A Strait Without Ferrymen','The Nine Chains','A Court in Mourning','The Valley’s Departure','Six Signatures','The First Promise'][i],desc:[
    'Cross the strait, learn why the Dominion guards the water, and defeat Gatewarden Rhun.',
    'Follow the chain laws to Gallowsreach and silence the Bailiff of Nine Chains.',
    'Enter the veiled court and discover why the mourning was never declared over.',
    'Trace the moving scar through Sundervale and face the valley itself.',
    'Find the charter chamber beneath the six towers and challenge the Concordant Marshal.',
    'Reach the ridge at the Last Dawn and confront the Keeper of the First Oath.'
  ][i],goal:5}));
  function renderKingdomStory(){const unlocked=kingdomUnlocked('veyreth');return `<div class="v060-story-intro"><div class="hero-overline">THE SECOND CHRONICLE</div><div class="hero-title">The Dominion did not inherit the silence.</div><p>Veyrath is not a continuation of the Marches in the ordinary sense. Its founding oath shaped a different kind of power. Each region carries a piece of that promise—and a cost.</p></div><div class="quest-ledger">${DOMINION_CHAPTERS.map((c,i)=>{const z=ZONES[c.id],k=player.statsRecord.killsByZone[c.id]||0,done=bossDefeated(c.id),open=unlocked&&player.level>=z.min&&(i===0||bossDefeated(NEW_KINGDOM[i-1]));return `<article class="ledger-quest ${done?'complete':''} ${open?'active':'locked'}"><div class="ledger-index">${done?'✓':String(i+1).padStart(2,'0')}</div><div class="ledger-copy"><div class="panel-kicker">VEYRETH DOMINION · ${z.min}–${z.max}</div><strong>${c.title}</strong><p>${c.desc}</p><small>${open?`${k} regional victories recorded · Guardian ${done?'defeated':'unresolved'}`:'Sealed beyond the previous territory.'}</small></div><div class="ledger-status">${done?'<span class="tag">RESOLVED</span>':open?'<span class="tag active-tag">OPEN</span>':'<span class="tag fogged-tag">SEALED</span>'}</div></article>`;}).join('')}</div><div class="notice">Lore is available in Journal & Lore as you discover it. The quest ledger keeps practical objectives visible; reading every fragment is never required to progress.</div>`;}

  function renderCodex(){const groups=Object.entries(ZONES).map(([id,z])=>({id,z,seen:[...z.enemies,z.boss].filter(e=>player.bestiary?.[e.name]?.seen||player.bestiary?.[e.name]?.kills).length,total:z.enemies.length+1}));const unlocked=groups.filter(g=>OLD_KINGDOM.includes(g.id)||kingdomUnlocked('veyreth'));const total=unlocked.reduce((a,g)=>a+g.total,0),seen=unlocked.reduce((a,g)=>a+g.seen,0);return `<div class="v060-codex-hero"><div class="hero-overline">THE CARTOGRAPHER’S FIELD CODEX</div><div class="hero-title">A record of what has been seen—and what has not.</div><p>Enemy families, guardian records, regions, materials, and lore are collected here. Unknown entries remain obscured until you encounter them.</p><div class="kv-grid"><div class="kv"><div class="kv-label">Creatures recorded</div><div class="kv-value">${seen} / ${total}</div></div><div class="kv"><div class="kv-label">Lore fragments</div><div class="kv-value">${player.journal.length} / ${Object.keys(LORE).length}</div></div><div class="kv"><div class="kv-label">Unique equipment</div><div class="kv-value">${Object.keys(player.itemFinds||{}).length}</div></div><div class="kv"><div class="kv-label">Materials</div><div class="kv-value">${Object.keys(player.materials||{}).filter(k=>player.materials[k]>0).length}</div></div></div></div><div class="v060-codex-grid">${groups.map(({id,z,seen,total})=>{const open=OLD_KINGDOM.includes(id)||kingdomUnlocked('veyreth');if(!open)return `<article class="panel v060-codex-region sealed"><div class="panel-body"><strong>Uncharted Territory</strong><span>Beyond the sealed strait</span></div></article>`;return `<article class="panel v060-codex-region"><div class="panel-body"><div class="v060-codex-region-head"><img src="assets/sprites/${id==='blackroot'?'blackroot_tree':id==='chapel'?'gothic_chapel':NEW_KINGDOM.includes(id)?'iron_vanguard':'watchtower'}.png" alt=""/><div><strong>${esc(z.name)}</strong><small>LEVEL ${z.min}–${z.max}</small></div></div><div class="quest-meter"><div style="width:${seen/total*100}%"></div></div><small>${seen}/${total} threats recorded</small><div class="v060-codex-enemies">${[...z.enemies,z.boss].map(e=>{const rec=player.bestiary?.[e.name];return `<div><span>${rec?.seen||rec?.kills?esc(e.name):'Unknown Threat'}</span><small>${rec?.kills?`${rec.kills} defeated`:rec?.seen?'SIGHTED':'UNDISCOVERED'}</small></div>`;}).join('')}</div></div></article>`;}).join('')}</div>`;}

  // Apply ancestral heritage ranks, absorbed bloodlines, food effects, all learned Kingdom passives, and Combat Doctrine.
  const previousDerived=window.derived;
  window.derived=function(p=player){const d=previousDerived(p);if(!p||!d)return d;const add=(e)=>{if(e.attackPct)d.attack=Math.floor(d.attack*(1+e.attackPct));if(e.magicPct)d.magic=Math.floor(d.magic*(1+e.magicPct));if(e.hpPct)d.maxHp=Math.floor(d.maxHp*(1+e.hpPct));if(e.manaPct)d.maxMana=Math.floor(d.maxMana*(1+e.manaPct));if(e.defenseFlat)d.defense+=e.defenseFlat;if(e.defensePct)d.defense=Math.floor(d.defense*(1+e.defensePct));if(e.critFlat)d.crit+=e.critFlat;if(e.dodgeFlat)d.dodge=Math.min(60,d.dodge+e.dodgeFlat);if(e.lifesteal)d.lifesteal=Math.min(25,(d.lifesteal||0)+e.lifesteal);if(e.counterChance)d.counterChance=Math.min(65,(d.counterChance||0)+e.counterChance);if(e.armorPen)d.armorPen=Math.min(80,(d.armorPen||0)+e.armorPen);if(e.reflect)d.reflect=Math.min(80,(d.reflect||0)+e.reflect);if(e.manaOnHit)d.manaOnHit=(d.manaOnHit||0)+e.manaOnHit;if(e.doubleStrike)d.doubleStrike=Math.min(65,(d.doubleStrike||0)+e.doubleStrike);};
    Object.values(RACE_PATHS).forEach(paths=>paths.forEach(path=>{const rank=Math.min(3,Number(p.heritageRanks?.[path.id]||0));if(rank)add({[path.effect]:path.value*rank});}));
    (p.absorbedRaces||[]).forEach(rId=>{const b=BLOODLINE_EVOLUTION[rId]?.bonus;if(b)add(b);});
    const learned=new Set(p.unlockedSkills||[]);Object.values(KINGDOM_SKILLS).flat().forEach(skill=>{if(skill.type==='Passive'&&learned.has(skill.id)&&skill.effect)add({[skill.effect]:skill.value});});
    const spec=ALL_SPECIALIZATIONS().find(x=>x.id===p.specialization);if(spec)add(spec);
    Object.values(p.foodBuffs||{}).forEach(b=>{if(b.remaining>0)add(b);});return d;};

  function renderSpecialization(){const opts=ALL_SPECIALIZATIONS();const selected=opts.find(x=>x.id===player.specialization);return `<div class="panel v060-specialization"><div class="panel-header"><div class="panel-title">COMBAT DOCTRINE</div><span class="tag">${selected?'CHOSEN':'UNDECIDED'}</span></div><div class="panel-body"><p class="small-text muted">At level 60, choose one permanent combat doctrine to sharpen your Wayfarer build.</p>${selected?`<div class="v060-spec-selected"><strong>${esc(selected.name)}</strong><p>${esc(selected.desc)}</p><small class="muted">${esc(formatEffectList(selected))}</small><div><span class="tag">PERMANENT DOCTRINE</span></div></div>`:player.level<60?`<div class="notice">Unlocks at character level 60 · ${60-player.level} levels remaining.</div>`:`<div class="v060-spec-choice">${opts.map(o=>`<article><strong>${esc(o.name)}</strong><p>${esc(o.desc)}</p><small class="muted">${esc(formatEffectList(o))}</small><button class="button small" data-v060-specialize="${o.id}">Choose ${esc(o.name)}</button></article>`).join('')}</div>`}</div></div>`;}
  function chooseSpecialization(id){const choice=ALL_SPECIALIZATIONS().find(x=>x.id===id);if(!choice||player.specialization||player.level<60)return;player.specialization=id;addHistory(`Combat doctrine chosen: ${choice.name}.`,'skill');saveApp();render();toast(`${choice.name} doctrine established.`,'good');}

  // New title and achievement records are earned by play, not granted on migration.
  const NEW_ACHIEVEMENTS=[
    {id:'kingdom_crossing',name:'Across the Crownless Strait',desc:'Enter the Veyrath Dominion.',icon:'⚑',rarity:'legendary',test:p=>!!p.kingdomFlags?.veyrethOpen},
    {id:'dominion_guardian',name:'A Promise Can Bleed',desc:'Defeat a Veyrath regional guardian.',icon:'♛',rarity:'legendary',test:p=>NEW_KINGDOM.some(id=>(p.bestiary?.[ZONES[id].boss.name]?.kills||0)>0)},
    {id:'dominion_end',name:'The First Oath, Answered',desc:'Defeat Caer Vey, Keeper of the First Oath.',icon:'☼',rarity:'mythic',test:p=>(p.bestiary?.['Caer Vey, Keeper of the First Oath']?.kills||0)>0},
    {id:'delve_runner',name:'Down Into the Old Places',desc:'Complete ten Delves.',icon:'⌑',rarity:'epic',test:p=>Object.values(p.delveCompletions||{}).reduce((a,b)=>a+b,0)>=10},
    {id:'field_cook',name:'The Road Has a Kitchen',desc:'Cook twenty meals.',icon:'♨',rarity:'rare',test:p=>(p.statsRecord?.mealsCooked||0)>=20},
    {id:'master_gatherer',name:'A Handful of the World',desc:'Reach level 25 in any profession.',icon:'⛏',rarity:'epic',test:p=>Object.values(p.professions||{}).some(x=>x.level>=25)},
    {id:'heritage_rank',name:'The Blood Remembers',desc:'Reach rank three in a racial heritage branch.',icon:'✦',rarity:'epic',test:p=>Object.values(p.heritageRanks||{}).some(n=>n>=3)},
    {id:'all_tools',name:'A Proper Set of Tools',desc:'Upgrade all three field tools to rank five.',icon:'⚒',rarity:'legendary',test:p=>['mining','woodcutting','foraging'].every(x=>(p.professionTools?.[x]||0)>=5)}
  ];
  NEW_ACHIEVEMENTS.forEach(a=>{if(!ACHIEVEMENTS.some(x=>x.id===a.id))ACHIEVEMENTS.push(a);});
  const prevCheckAchievements=window.checkAchievements;
  window.checkAchievements=function(){prevCheckAchievements?.();if(!player)return;for(const a of NEW_ACHIEVEMENTS){if(!player.achievements.includes(a.id)&&a.test(player)){player.achievements.push(a.id);addHistory(`Achievement unlocked: ${a.name} [${a.rarity.toUpperCase()}].`,'achievement');toast(`Achievement unlocked · ${a.name}`,'good');playSound('loot');}}};

  // Victory and defeat wrappers add the second kingdom and delve flow without rewriting core combat.
  const previousVictory=window.victory;
  window.victory=function(){const enemy=player?.combat?.enemy;const runBefore=player?.delveRun?{...player.delveRun}:null;const zoneBefore=player?.currentZone;previousVictory?.();if(!player)return;const goldBonus=Math.floor((enemy?.gold||0)*heritageBonus('goldPct'));if(goldBonus>0){player.gold+=goldBonus;player.statsRecord.goldEarned=(player.statsRecord.goldEarned||0)+goldBonus;}
    if(enemy?.boss&&zoneBefore==='cinderthrone'){player.kingdomFlags.veyrethOpen=true;player.kingdomSigils+=3;player.delveSeals+=2;if(!player.titles.includes('Marchbreaker'))player.titles.push('Marchbreaker');addHistory('The Gloam Marches are resolved. The road to Veyrath is open.','story');toast('THE SECOND KINGDOM IS OPEN · Veyrath Dominion','good');}
    if(enemy?.boss&&NEW_KINGDOM.includes(zoneBefore)){player.kingdomSigils+=2;player.delveSeals+=1;const index=NEW_KINGDOM.indexOf(zoneBefore);const loreId=zoneBefore;if(LORE[loreId]&&!player.journal.includes(loreId))unlockLore(loreId);if(index===NEW_KINGDOM.length-1&&!player.titles.includes('Keeper of the Answer'))player.titles.push('Keeper of the Answer');}
    if(enemy?.boss&&OLD_KINGDOM.includes(zoneBefore)&&zoneBefore!=='cinderthrone'){player.delveSeals+=1;}
    if(runBefore&&player.delveRun){player.delveRun.wave++;if(player.delveRun.wave>=player.delveRun.waves){completeDelve();return;}else{toast(`Delve wave ${player.delveRun.wave} cleared. Continue when ready.`,'good');}}
    player.statsRecord.killsByZone ||= {};ALL_KINGDOM_REGIONS.forEach(id=>{player.statsRecord.killsByZone[id]??=0;});checkAchievements?.();saveApp();render();
  };
  const previousDefeat=window.defeat;
  window.defeat=function(){const run=player?.delveRun?{...player.delveRun}:null;previousDefeat?.();if(run&&player){player.currentZone=run.returnZone;player.delveRun=null;addHistory('The delve ended at the point of defeat. The entry seal was spent.','delve');saveApp();render();}};
  const previousStartEncounter=window.startEncounter;
  window.startEncounter=function(boss=false){if(!player)return;if(!zoneUnlocked(player.currentZone)){toast('This territory is still sealed.','bad');return;}const id=player.currentZone;const kills=Number(player.statsRecord.killsByZone?.[id]||0);if(boss&&kills<5){toast('The region’s guardian has not revealed itself. Defeat five enemies here first.','bad');return;}previousStartEncounter?.(boss);};

  // Profession energy is represented by channel time, not a second idle currency.
  let lastV060Tick=Date.now();
  setInterval(()=>{
    if(!player)return;const now=Date.now(),dt=Math.min(1,(now-lastV060Tick)/1000);lastV060Tick=now;let changed=false;
    if(player.gathering){const g=player.gathering,progress=clamp((now-g.startedAt)/(g.duration*1000)*100,0,100);const fill=$('#v060-gather-progress');if(fill)fill.style.width=`${progress}%`;const timer=$('#v060-gather-timer');if(timer)timer.textContent=`${Math.max(0,(g.duration-(now-g.startedAt)/1000)).toFixed(1)} seconds`;if(progress>=100){resolveGather();changed=true;}}
    Object.values(player.foodBuffs||{}).forEach(b=>{if(b.remaining>0){b.remaining=Math.max(0,b.remaining-dt);if(b.remaining===0)changed=true;}});
    if(changed){const d=derived();player.hp=Math.min(player.hp,d.maxHp);player.mana=Math.min(player.mana,d.maxMana);saveApp();if(activeTab==='professions')render();}
  },200);

  // UI event bindings for the additive pages.
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-v060-region]');if(btn){selectedRegion=btn.dataset.v060Region;render();return;}
    const kt=e.target.closest('[data-v060-kingdom]');if(kt){selectedKingdom=kt.dataset.v060Kingdom;selectedRegion=(selectedKingdom==='veyreth'?NEW_KINGDOM:OLD_KINGDOM)[0];render();return;}
    const tr=e.target.closest('[data-v060-travel]');if(tr){startKingdomTravel(tr.dataset.v060Travel);return;}
    const gather=e.target.closest('[data-v060-gather]');if(gather){startGather(gather.dataset.v060Gather);return;}
    const cook=e.target.closest('[data-v060-cook]');if(cook){cookRecipe(cook.dataset.v060Cook);return;}
    const eat=e.target.closest('[data-v060-eat]');if(eat){eatRecipe(eat.dataset.v060Eat);return;}
    const tool=e.target.closest('[data-v060-tool]');if(tool){upgradeTool(tool.dataset.v060Tool);return;}
    const heritage=e.target.closest('[data-v060-heritage]');if(heritage){buyHeritage(heritage.dataset.v060Heritage);return;}
    const unlockR=e.target.closest('[data-v060-unlock-race]');if(unlockR){unlockRace(unlockR.dataset.v060UnlockRace);return;}
    const absorbR=e.target.closest('[data-v060-absorb-race]');if(absorbR){absorbRace(absorbR.dataset.v060AbsorbRace);return;}
    const focusR=e.target.closest('[data-v060-focus-race]');if(focusR){focusRace(focusR.dataset.v060FocusRace);return;}
    const spec=e.target.closest('[data-v060-specialize]');if(spec){chooseSpecialization(spec.dataset.v060Specialize);return;}
    const openKingdom=e.target.closest('[data-v060-open-kingdom]');if(openKingdom){selectedKingdom='veyreth';selectedRegion=NEW_KINGDOM[0];activeTab='travel';render();return;}
    const delve=e.target.closest('[data-v060-delve-start]');if(delve){startDelve(delve.dataset.v060DelveStart);return;}
    if(e.target.closest('[data-v060-delve-continue]')){advanceDelve();return;}
    if(e.target.closest('[data-v060-delve-abandon]')){abandonDelve();return;}
    if(e.target.closest('[data-action="retreat"]')&&player?.delveRun&&!player.combat){const run=player.delveRun;player.currentZone=run.returnZone;player.delveRun=null;saveApp();render();}
  });

  function addNav(){const desktop=$('.main-nav')||$('.sidebar-nav');const rows=[['kingdoms','♛','Kingdoms'],['professions','⚒','Professions'],['heritage','✧','Bloodline'],['delves','⌖','Delves'],['codex','▣','Field Codex']];rows.forEach(([id,icon,name])=>{if(desktop&&!desktop.querySelector(`[data-tab="${id}"]`))desktop.insertAdjacentHTML('beforeend',`<button class="nav-button" data-tab="${id}"><span class="nav-icon">${icon}</span>${name}</button>`);});}
  addNav();
  const oldRender=window.render;
  function updateV060Wallet(){const h=$('.header-actions');if(h&&!$('#v060-wallet-extra'))h.insertAdjacentHTML('beforeend','<div id="v060-wallet-extra" class="v060-wallet-extra"><div class="currency-pill v060-wallet-pill" title="Delve Seals"><span>⌖</span><strong id="v060-seal-count">0</strong><small>SEALS</small></div><div class="currency-pill v060-wallet-pill" title="Veyrath Sigils"><span>✥</span><strong id="v060-sigil-count">0</strong><small>V. SIGILS</small></div></div>');const a=$('#v060-seal-count'),b=$('#v060-sigil-count');if(a)a.textContent=fmt(player?.delveSeals||0);if(b)b.textContent=fmt(player?.kingdomSigils||0);}
  window.render=function(){if(!player){oldRender?.();return;}ensureSchema();const custom={kingdoms:['WORLD & CAMPAIGNS','The Kingdoms','Separate campaigns. Different levels of danger. The known map is only one part of the world.'],professions:['FIELDCRAFT & SURVIVAL','Professions & Cookfire','Mine, cut, forage, and cook. Materials and profession levels are saved locally.'],heritage:['BLOODLINE EVOLUTION','Bloodline Evolution Tree','Begin Human. Unlock and absorb eight bloodlines for permanent bonuses, and evolve ancestral branches.'],delves:['SEALED EXPEDITIONS','Delves & Depths','Multi-wave dungeons with guardian encounters and equipment rewards.'],codex:['FIELD RECORDS','The Field Codex','A living record of threats, regions, materials, and discoveries.']};
    if(custom[activeTab]){const m=custom[activeTab];const eyebrow=$('#page-eyebrow'),title=$('#page-title'),description=$('#page-description'),gold=$('#gold-count'),ash=$('#shard-count'),loc=$('#side-location'),locLevel=$('#side-location-level');if(eyebrow)eyebrow.textContent=m[0];if(title)title.textContent=m[1];if(description)description.textContent=m[2];if(gold)gold.textContent=fmt(player.gold);if(ash)ash.textContent=fmt(player.ash);if(loc)loc.textContent=player.travel?`Travelling to ${ZONES[player.travel.to]?.name||'Unknown'}`:ZONES[player.currentZone]?.name||'Unknown';if(locLevel)locLevel.textContent=`Kingdom ${NEW_KINGDOM.includes(player.currentZone)?'II':'I'} · Level ${player.level}`;$$('.nav-button,.mobile-nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===activeTab));const root=$('#view-root');root.innerHTML=({kingdoms:renderKingdoms,professions:renderProfessions,heritage:renderHeritage,delves:renderDelves,codex:renderCodex}[activeTab])();updateV060Wallet();return;}
    oldRender?.();updateV060Wallet();if(player&&activeTab==='skills'){$('#view-root')?.insertAdjacentHTML('beforeend',renderSpecialization());}if(player&&activeTab==='overview'){$('#view-root')?.insertAdjacentHTML('afterbegin',`<div class="v060-overview-strip"><span>CAMPAIGN · ${NEW_KINGDOM.includes(player.currentZone)?'VEYRATH DOMINION':'THE GLOAM MARCHES'}</span><strong>${powerRank()}</strong><small>${kingdomUnlocked('veyreth')?'The second kingdom is open.':'Reach the final throne to unlock the second kingdom.'}</small></div>`);}
  };

  // Render a persistent short kingdom objective in the story ledger.
  const oldQuests=window.renderQuests;
  window.renderQuests=function(){const html=oldQuests?oldQuests():'';const extra=kingdomUnlocked('veyreth')?renderKingdomStory():`<div class="v060-story-intro"><div class="hero-overline">NEXT KINGDOM · SEALED</div><div class="hero-title">A second crown waits beyond the water.</div><p>Finish the Gloam Marches, defeat the final guardian of the first kingdom, and reach level 112 to open the Dominion.</p><div class="quest-meter"><div style="width:${bossDefeated('cinderthrone')?100:Math.min(80,player.level/112*80)}%"></div></div><small>Level ${player.level}/112 · Final guardian ${bossDefeated('cinderthrone')?'defeated':'unresolved'}</small></div>`;return `${html}<div class="section-heading"><h2>THE SECOND CHRONICLE</h2><span>Veyrath Dominion</span></div>${extra}`;};

  // A better, portable sprite asset set replaces the old tiny inline silhouettes where applicable.
  const oldPixelSprite=window.pixelSprite;
  const SPRITE_FILES={hero:'hooded_wayfarer',knight:'grave_knight',boss:'iron_vanguard',ghost:'lantern_wisp',beast:'mire_hound',construct:'crystal_golem',humanoid:'chapel_confessor'};
  window.pixelSprite=function(kind='hero',extraClass=''){const file=SPRITE_FILES[kind]||SPRITE_FILES.hero;return `<img class="pixel-sprite v060-sprite ${esc(extraClass)}" src="assets/sprites/${file}.png" alt="Pixel-art ${esc(kind)}" loading="lazy" decoding="async">`;};

  // Settings button preserved without legacy Chronicler's Console hooks.

  // A compact campaign record is added to lifetime statistics without replacing older fields.
  ensureSchema();if(player){player.statsRecord.mealsCooked||=0;player.statsRecord.professionActions||=0;player.statsRecord.delvesCleared||=0;}

  if(window.COC_UPDATES){window.COC_UPDATES.unshift({version:'0.6.0',date:'December 30, 2026',tag:'The Kingdoms Update · mobile support, campaign structure, and deep progression',safe:[
    'Introduced the Kingdom campaign structure. The twelve original regions are now officially the Gloam Marches, the introductory first kingdom. The Veyrath Dominion is the second kingdom, gated behind Avarr and level 112; a third kingdom remains charted only as a future region.',
    'Added six fully defined Veyrath regions, eighteen new regular enemies, six regional guardians, six lore fragments, regional gathering resources, and a separate level-and-reward tier.',
    'Rebalanced the early level curve and regional XP rewards so the first kingdom is a more efficient introduction to the game systems.',
    'Added four professions: Mining, Woodcutting, Foraging, and Cooking. Region-specific materials, profession levels, tool upgrades, recipes, meals, and temporary food buffs are now functional.',
    'Added racial Heritage for all nine starting races: three permanent evolution branches per race, with rank progression and distinct bonuses.',
    'Added four class specializations, one permanent specialization choice per class at level 60, plus sixteen higher-tier class skills for levels 125–180.',
    'Added six multi-wave Delves across both kingdoms, entry seals, guardian finale encounters, completion records, and equipment rewards.',
    'Added the Field Codex and Kingdoms pages, named power ranks, additional achievements, new currencies, and a campaign objective track for Veyrath.',
    'Generated and integrated sixteen original pixel-art assets for characters, enemies, terrain props, resources, and the forge. The combat sprite display now uses these art assets where a matching archetype exists.',
    'Added a responsive Android-friendly layout, installable PWA manifest, app icons, offline app-shell cache, and a LAN-capable launcher mode for future phone playtesting.',
    'Retained the v0.5 Reliquary Forge salvage transaction and expanded its compatibility with the larger region database.'
  ],spoilers:[
    'The first kingdom remains levels 1–112. The second kingdom begins at level 112 and reaches level 200. Veyrath enemies use a player-relative durability and damage model so the new tier responds to the saved character rather than only multiplying arbitrary fixed values.',
    'Heritage points are earned every twelve character levels. Each race has three branches with rank thresholds at levels 12, 36, and 72. Branch choices are permanent in this release.',
    'Class specializations unlock at level 60. The choice is permanent and modifies derived statistics; no prestige or rebirth reset has been introduced.',
    'Delves contain three to six waves. The final wave replaces the standard encounter with the regional guardian. A defeat ends the run and consumes its entry seal.',
    'Profession actions are short, active channels. They do not continue while the browser is closed. Food effects also count down only while the game is open.',
    'The installable app shell caches the static game files and bundled audio. LocalStorage saves remain on the device/browser profile where the character was created.'
  ]});}
  window.COC_VERSION='0.6.0';
  const build=$('.build-stamp span');if(build)build.textContent='v0.6.0';
  document.title='Crown of Cinders · v0.6.0';
  saveApp?.();
})();
