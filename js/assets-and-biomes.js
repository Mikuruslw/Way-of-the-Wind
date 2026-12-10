// --- Game State ---
const STATE = {
  TITLE: 'TITLE',
  READY: 'READY',
  PLAYING: 'PLAYING',
  GAMEOVER: 'GAMEOVER'
};

let gameState = STATE.TITLE;
let frameCount = 0;
let score = 0;
let rupees = 0;
const STARTING_HEARTS = 3;
const MAX_HEARTS_CAP = 10;
let maxHearts = STARTING_HEARTS;
let hearts = STARTING_HEARTS;
let nextHeartContainerAt = 20;
let pendingHeartContainer = false;
let floatingTexts = [];
let startBiomeIdx = 0;
let currentBiomeIdx = 0;
let biomeBanner = { text: '', timer: 0 };

const BIOMES = [
  {
    id: 'kokiri',
    name: 'KOKIRI FOREST',
    bgSrc: "assets/images/img_0003.jpg",
    sky: ['#162d27', '#254a3a', '#396348'],
    groundBase: '#3d2817',
    groundTop: '#4d8c37',
    groundHighlight: '#76c449',
    particleColor: 'rgba(220, 255, 135, '
  },
  {
    id: 'hyrule_field',
    name: 'HYRULE FIELD',
    bgSrc: "assets/images/img_0004.jpg",
    sky: ['#2968a8', '#5fa8d3', '#bfe3c0'],
    groundBase: '#5c4024',
    groundTop: '#4ea836',
    groundHighlight: '#85db58',
    particleColor: 'rgba(255, 255, 220, '
  },
  {
    id: 'kakariko',
    name: 'KAKARIKO VILLAGE',
    bgSrc: "assets/images/img_0005.jpg",
    sky: ['#38264f', '#9e4c49', '#eb9b54'],
    groundBase: '#4d443f',
    groundTop: '#7a6f67',
    groundHighlight: '#9e9188',
    particleColor: 'rgba(255, 210, 120, '
  },
  {
    id: 'death_mountain',
    name: 'DEATH MOUNTAIN',
    bgSrc: "assets/images/img_0006.jpg",
    sky: ['#1f0b0d', '#5c1d16', '#a3391c'],
    groundBase: '#241413',
    groundTop: '#472622',
    groundHighlight: '#ff6424',
    particleColor: 'rgba(255, 125, 45, '
  },
  {
    id: 'zoras_domain',
    name: "ZORA'S DOMAIN",
    bgSrc: "assets/images/img_0007.jpg",
    sky: ['#091e33', '#124c6b', '#268599'],
    groundBase: '#133a4f',
    groundTop: '#2b829c',
    groundHighlight: '#7ce5f5',
    particleColor: 'rgba(155, 245, 255, '
  },
  {
    id: 'gerudo_valley',
    name: 'GERUDO VALLEY',
    bgSrc: "assets/images/img_0008.jpg",
    sky: ['#451b36', '#bd5732', '#f0b351'],
    groundBase: '#8c5a2b',
    groundTop: '#c98b42',
    groundHighlight: '#f0bd6e',
    particleColor: 'rgba(255, 225, 160, '
  },
  {
    id: 'hyrule_castle',
    name: 'HYRULE CASTLE',
    bgSrc: "assets/images/img_0009.jpg",
    sky: ['#170914', '#331024', '#591a2e'],
    groundBase: '#1c1218',
    groundTop: '#36212c',
    groundHighlight: '#d9385a',
    particleColor: 'rgba(255, 75, 130, '
  }
];

const KOKIRI_STAGES = [
  {
    id: 'kokiri_village',
    name: 'ABOVE KOKIRI FOREST',
    bgSrc: "",
    sky: ['#1b4f72', '#3a8c5c', '#76c449'],
    groundBase: '#3d2817',
    groundTop: '#4d8c37',
    groundHighlight: '#76c449',
    particleColor: 'rgba(220, 255, 135, '
  },
  {
    id: 'kokiri_lost_woods',
    name: 'THE LOST WOODS',
    bgSrc: "",
    sky: ['#162d27', '#254a3a', '#396348'],
    groundBase: '#2b1e14',
    groundTop: '#2e6e4e',
    groundHighlight: '#5cd6a5',
    particleColor: 'rgba(140, 255, 220, '
  },
  {
    id: 'kokiri_temple',
    name: 'INSIDE THE TEMPLE',
    bgSrc: "assets/images/img_0010.jpg",
    sky: ['#18120e', '#2e2218', '#4a3525'],
    groundBase: '#261810',
    groundTop: '#473123',
    groundHighlight: '#52e07a',
    particleColor: 'rgba(235, 226, 185, '
  },
  {
    id: 'kokiri_boss',
    name: 'BOSS CHAMBER',
    bgSrc: "assets/images/img_0011.jpg",
    sky: ['#1a0a10', '#38121c', '#541a26'],
    groundBase: '#211014',
    groundTop: '#4a1d28',
    groundHighlight: '#ff5478',
    particleColor: 'rgba(230, 220, 185, '
  }
];
const KOKIRI_MAX_SCORE = 100;
let kokiriStageIdx = 0;
let spawnedObstacles = 0;

const bgImages = {};
for (const b of BIOMES) {
  const img = new Image();
  img.src = b.bgSrc;
  bgImages[b.id] = img;
}
for (const st of KOKIRI_STAGES) {
  if (st.bgSrc) {
    const img = new Image();
    img.src = st.bgSrc;
    bgImages[st.id] = img;
  }
}

const SPRITE_SRCS = {
  bridge_lw_brick: "assets/images/img_0012.png",
bridge_kf_wood: "assets/images/img_0013.png",
bridge_lw_1: "assets/images/img_0014.png",
  bridge_lw_5: "assets/images/img_0015.png",
  bridge_kf_2: "assets/images/img_0016.png",
  bridge_kf_3: "assets/images/img_0017.png",
  owl_up: "assets/images/img_0018.png",
  owl_down: "assets/images/img_0019.png",
  heart_container: "assets/images/img_0020.png",
  green_rupee: "assets/images/img_0021.png",
  blue_rupee: "assets/images/img_0022.png",
  red_rupee: "assets/images/img_0023.png",
  silver_rupee: "assets/images/img_0024.png",
  gold_rupee: "assets/images/img_0025.png",
  obs_pillar: "assets/images/img_0026.png",
  obs_pillar_1: "assets/images/img_0026.png",
  obs_pillar_2: "assets/images/img_0027.png",
  obs_pillar_3: "assets/images/img_0028.png",
  obs_pillar_4: "assets/images/img_0029.png",
  owl_mid_down: "assets/images/img_0030.png",
  owl_mid_up: "assets/images/img_0031.png",
  obs_tree: "assets/images/img_0032.png",
  obs_tree_pine: "assets/images/img_0033.png",
  obs_tree_twin: "assets/images/img_0034.png",
  obs_tree_willow: "assets/images/img_0035.png",
  obs_tree_gnarled: "assets/images/img_0036.png",
  obs_tree_sapling: "assets/images/img_0037.png",
  obs_treehouse: "assets/images/img_0038.png",
  obs_treehouse_stilt: "assets/images/img_0039.png",
  obs_treehouse_wide: "assets/images/img_0040.png",
  obs_massive_branch: "assets/images/img_0041.png",
  enemy_keese_f1: "assets/images/img_0042.png",
  enemy_keese_f2: "assets/images/img_0043.png",
  enemy_keese_f3: "assets/images/img_0044.png",
  enemy_keese_f4: "assets/images/img_0045.png",
  enemy_guay_f1: "assets/images/img_0046.png",
  enemy_guay_f2: "assets/images/img_0047.png",
  enemy_guay_f3: "assets/images/img_0048.png",
  enemy_guay_f4: "assets/images/img_0049.png",
  enemy_peahat_f1: "assets/images/img_0050.png",
  enemy_peahat_f2: "assets/images/img_0051.png",
  enemy_peahat_f3: "assets/images/img_0052.png",
  enemy_peahat_f4: "assets/images/img_0053.png",
  ground_forest: "assets/images/img_0054.png",
  ground_lost_woods: "assets/images/img_0055.png",
  ground_temple: "assets/images/img_0056.png",

  ceiling_temple: "assets/images/img_0057.png",

  ground_boss: "assets/images/img_0058.png",
  boss_spike: "assets/images/img_0059.png",
  boss_pillar_1: "assets/images/img_0060.png",
  boss_pillar_2: "assets/images/img_0061.png",
  boss_pillar_3: "assets/images/img_0062.png",

  ceiling_boss: "assets/images/img_0063.png",
  gohma_crawl_1: "assets/images/img_0064.png",
  gohma_crawl_2: "assets/images/img_0065.png",
  gohma_crawl_3: "assets/images/img_0066.png",
  gohma_crawl_4: "assets/images/img_0067.png",
  gohma_atk_1: "assets/images/img_0068.png",
  gohma_atk_2: "assets/images/img_0069.png",
  gohma_atk_3: "assets/images/img_0070.png",
  gohma_atk_4: "assets/images/img_0071.png",
  gohma_def_1: "assets/images/img_0072.png",
  gohma_def_2: "assets/images/img_0073.png",
  gohma_def_3: "assets/images/img_0074.png",
  gohma_def_4: "assets/images/img_0075.png",
  gohma_orb: "assets/images/img_0076.png",
  enemy_skulltula_f1: "assets/images/img_0077.png",
  enemy_skulltula_f2: "assets/images/img_0078.png",
  enemy_skulltula_f3: "assets/images/img_0079.png",
  enemy_skulltula_f4: "assets/images/img_0080.png",
  prop_signpost: "assets/images/img_0081.png",
  prop_lantern: "assets/images/img_0082.png",
  prop_flowers: "assets/images/img_0083.png",
  prop_mushrooms: "assets/images/img_0084.png",
  prop_fence: "assets/images/img_0085.png",
  prop_shrine: "assets/images/img_0086.png",
  obs_lw_hollow: "assets/images/img_0087.png",
  obs_lw_willow: "assets/images/img_0088.png",
  obs_lw_spirit: "assets/images/img_0089.png",
  obs_lw_shroom: "assets/images/img_0090.png",
  obs_lw_twisted: "assets/images/img_0091.png",
  obs_lw_lantern_tree: "assets/images/img_0092.png",
  obs_lw_crystal_pine: "assets/images/img_0093.png",
  prop_gossip_stone: "assets/images/img_0094.png",
  kokiri_saria_0: "assets/images/img_0095.png",
  kokiri_saria_1: "assets/images/img_0095.png",
  kokiri_saria_2: "assets/images/img_0096.png",
  kokiri_saria_3: "assets/images/img_0097.png",
  kokiri_saria_4: "assets/images/img_0097.png",
  kokiri_saria_5: "assets/images/img_0098.png",
  kokiri_saria_6: "assets/images/img_0099.png",
  kokiri_saria_7: "assets/images/img_0099.png",
  kokiri_saria_8: "assets/images/img_0100.png",
  kokiri_saria_9: "assets/images/img_0101.png",
  kokiri_saria_10: "assets/images/img_0101.png",
  kokiri_saria_11: "assets/images/img_0102.png",
  kokiri_saria_12: "assets/images/img_0102.png",
  kokiri_saria_13: "assets/images/img_0100.png",
  kokiri_saria_14: "assets/images/img_0098.png",
  kokiri_saria_15: "assets/images/img_0096.png",
  kokiri_mido_0: "assets/images/img_0103.png",
  kokiri_mido_1: "assets/images/img_0103.png",
  kokiri_mido_2: "assets/images/img_0104.png",
  kokiri_mido_3: "assets/images/img_0105.png",
  kokiri_mido_4: "assets/images/img_0105.png",
  kokiri_mido_5: "assets/images/img_0106.png",
  kokiri_mido_6: "assets/images/img_0107.png",
  kokiri_mido_7: "assets/images/img_0107.png",
  kokiri_mido_8: "assets/images/img_0108.png",
  kokiri_mido_9: "assets/images/img_0109.png",
  kokiri_mido_10: "assets/images/img_0109.png",
  kokiri_mido_11: "assets/images/img_0110.png",
  kokiri_mido_12: "assets/images/img_0110.png",
  kokiri_mido_13: "assets/images/img_0108.png",
  kokiri_mido_14: "assets/images/img_0106.png",
  kokiri_mido_15: "assets/images/img_0104.png",
  kokiri_fado_0: "assets/images/img_0111.png",
  kokiri_fado_1: "assets/images/img_0111.png",
  kokiri_fado_2: "assets/images/img_0112.png",
  kokiri_fado_3: "assets/images/img_0113.png",
  kokiri_fado_4: "assets/images/img_0113.png",
  kokiri_fado_5: "assets/images/img_0114.png",
  kokiri_fado_6: "assets/images/img_0115.png",
  kokiri_fado_7: "assets/images/img_0115.png",
  kokiri_fado_8: "assets/images/img_0116.png",
  kokiri_fado_9: "assets/images/img_0117.png",
  kokiri_fado_10: "assets/images/img_0117.png",
  kokiri_fado_11: "assets/images/img_0118.png",
  kokiri_fado_12: "assets/images/img_0118.png",
  kokiri_fado_13: "assets/images/img_0116.png",
  kokiri_fado_14: "assets/images/img_0114.png",
  kokiri_fado_15: "assets/images/img_0112.png",
  kokiri_knowitall_0: "assets/images/img_0119.png",
  kokiri_knowitall_1: "assets/images/img_0119.png",
  kokiri_knowitall_2: "assets/images/img_0120.png",
  kokiri_knowitall_3: "assets/images/img_0120.png",
  kokiri_knowitall_4: "assets/images/img_0121.png",
  kokiri_knowitall_5: "assets/images/img_0121.png",
  kokiri_knowitall_6: "assets/images/img_0120.png",
  kokiri_knowitall_7: "assets/images/img_0120.png",
  kokiri_knowitall_8: "assets/images/img_0122.png",
  kokiri_knowitall_9: "assets/images/img_0122.png",
  kokiri_knowitall_10: "assets/images/img_0123.png",
  kokiri_knowitall_11: "assets/images/img_0123.png",
  kokiri_knowitall_12: "assets/images/img_0122.png",
  kokiri_knowitall_13: "assets/images/img_0120.png",
  kokiri_knowitall_14: "assets/images/img_0121.png",
  kokiri_knowitall_15: "assets/images/img_0119.png",
  kokiri_skullkid_0: "assets/images/img_0124.png",
  kokiri_skullkid_1: "assets/images/img_0125.png",
  kokiri_skullkid_2: "assets/images/img_0126.png",
  kokiri_skullkid_3: "assets/images/img_0127.png",
  kokiri_skullkid_4: "assets/images/img_0128.png",
  kokiri_skullkid_5: "assets/images/img_0129.png",
  kokiri_skullkid_6: "assets/images/img_0130.png",
  kokiri_skullkid_7: "assets/images/img_0131.png",
  stalfos_right_0: "assets/images/img_0132.png",
  stalfos_right_1: "assets/images/img_0133.png",
  stalfos_right_2: "assets/images/img_0134.png",
  stalfos_right_3: "assets/images/img_0135.png",
  stalfos_right_4: "assets/images/img_0136.png",
  stalfos_right_5: "assets/images/img_0137.png",
  stalfos_right_6: "assets/images/img_0138.png",
  stalfos_right_7: "assets/images/img_0139.png",
  stalfos_left_0: "assets/images/img_0140.png",
  stalfos_left_1: "assets/images/img_0141.png",
  stalfos_left_2: "assets/images/img_0142.png",
  stalfos_left_3: "assets/images/img_0143.png",
  stalfos_left_4: "assets/images/img_0144.png",
  stalfos_left_5: "assets/images/img_0145.png",
  stalfos_left_6: "assets/images/img_0146.png",
  stalfos_left_7: "assets/images/img_0147.png",
  stalfos_shoot_right_0: "assets/images/img_0148.png",
  stalfos_shoot_right_1: "assets/images/img_0149.png",
  stalfos_shoot_right_2: "assets/images/img_0150.png",
  stalfos_shoot_right_3: "assets/images/img_0151.png",
  stalfos_shoot_left_0: "assets/images/img_0152.png",
  stalfos_shoot_left_1: "assets/images/img_0153.png",
  stalfos_shoot_left_2: "assets/images/img_0154.png",
  stalfos_shoot_left_3: "assets/images/img_0155.png",
  enemy_poe_f1: "assets/images/img_0156.png",
  enemy_poe_f2: "assets/images/img_0157.png",
  enemy_poe_f3: "assets/images/img_0158.png",
  enemy_poe_f4: "assets/images/img_0159.png",
  enemy_poe_f5: "assets/images/img_0160.png",
  enemy_poe_f6: "assets/images/img_0161.png",
  enemy_poe_green_f1: "assets/images/img_0156.png",
  enemy_poe_green_f2: "assets/images/img_0157.png",
  enemy_poe_green_f3: "assets/images/img_0158.png",
  enemy_poe_green_f4: "assets/images/img_0159.png",
  enemy_poe_green_f5: "assets/images/img_0160.png",
  enemy_poe_green_f6: "assets/images/img_0161.png",
  enemy_poe_green_f7: "assets/images/img_0162.png",
  enemy_poe_green_f8: "assets/images/img_0163.png",
  enemy_poe_green_f9: "assets/images/img_0164.png",
  enemy_poe_green_f10: "assets/images/img_0165.png",
  enemy_poe_green_f11: "assets/images/img_0166.png",
  enemy_poe_green_f12: "assets/images/img_0167.png",
  enemy_poe_red_f1: "assets/images/img_0168.png",
  enemy_poe_red_f2: "assets/images/img_0169.png",
  enemy_poe_red_f3: "assets/images/img_0170.png",
  enemy_poe_red_f4: "assets/images/img_0171.png",
  enemy_poe_red_f5: "assets/images/img_0172.png",
  enemy_poe_red_f6: "assets/images/img_0173.png",
  enemy_poe_red_f7: "assets/images/img_0174.png",
  enemy_poe_red_f8: "assets/images/img_0175.png",
  enemy_poe_red_f9: "assets/images/img_0176.png",
  enemy_poe_red_f10: "assets/images/img_0177.png",
  enemy_poe_red_f11: "assets/images/img_0178.png",
  enemy_poe_red_f12: "assets/images/img_0179.png",
  enemy_poe_purple_f1: "assets/images/img_0180.png",
  enemy_poe_purple_f2: "assets/images/img_0181.png",
  enemy_poe_purple_f3: "assets/images/img_0182.png",
  enemy_poe_purple_f4: "assets/images/img_0183.png",
  enemy_poe_purple_f5: "assets/images/img_0184.png",
  enemy_poe_purple_f6: "assets/images/img_0185.png",
  enemy_poe_purple_f7: "assets/images/img_0186.png",
  enemy_poe_purple_f8: "assets/images/img_0187.png",
  enemy_poe_purple_f9: "assets/images/img_0188.png",
  enemy_poe_purple_f10: "assets/images/img_0189.png",
  enemy_poe_purple_f11: "assets/images/img_0190.png",
  enemy_poe_purple_f12: "assets/images/img_0191.png",
  enemy_poe_blue_f1: "assets/images/img_0192.png",
  enemy_poe_blue_f2: "assets/images/img_0193.png",
  enemy_poe_blue_f3: "assets/images/img_0194.png",
  enemy_poe_blue_f4: "assets/images/img_0195.png",
  enemy_poe_blue_f5: "assets/images/img_0196.png",
  enemy_poe_blue_f6: "assets/images/img_0197.png",
  enemy_poe_blue_f7: "assets/images/img_0198.png",
  enemy_poe_blue_f8: "assets/images/img_0199.png",
  enemy_poe_blue_f9: "assets/images/img_0200.png",
  enemy_poe_blue_f10: "assets/images/img_0201.png",
  enemy_poe_blue_f11: "assets/images/img_0202.png",
  enemy_poe_blue_f12: "assets/images/img_0203.png",
  enemy_deku_f1: "assets/images/img_0204.png",
  enemy_deku_f2: "assets/images/img_0205.png",
  enemy_deku_f3: "assets/images/img_0206.png",
  enemy_deku_f4: "assets/images/img_0207.png",
  enemy_deku_f5: "assets/images/img_0208.png",
  enemy_deku_f6: "assets/images/img_0209.png",
  deku_seed_1: "assets/images/img_0210.png",
  deku_seed_2: "assets/images/img_0211.png",
  deku_seed_3: "assets/images/img_0212.png",
  deku_flower_1: "assets/images/img_0213.png",
  deku_flower_2: "assets/images/img_0214.png",
  gohma_hang_1: "assets/images/img_0215.png",
  gohma_death_6: "assets/images/img_0216.png",
  gohma_death_7: "assets/images/img_0217.png",
  gohma_death_8: "assets/images/img_0218.png",
  gohma_death_9: "assets/images/img_0219.png",
  gohma_death_10: "assets/images/img_0220.png",
  gohma_death_11: "assets/images/img_0221.png",
  gohma_death_12: "assets/images/img_0222.png",
  gohma_death_5: "assets/images/img_0223.png",
  gohma_death_4: "assets/images/img_0224.png",
  gohma_death_3: "assets/images/img_0225.png",
  gohma_death_2: "assets/images/img_0226.png",
  gohma_death_1: "assets/images/img_0227.png",
  gohma_spit_6: "assets/images/img_0228.png",
  gohma_spit_7: "assets/images/img_0229.png",
  gohma_spit_8: "assets/images/img_0230.png",
  gohma_spit_9: "assets/images/img_0231.png",
  gohma_spit_10: "assets/images/img_0232.png",
  gohma_spit_11: "assets/images/img_0233.png",
  gohma_spit_12: "assets/images/img_0234.png",
  gohma_spit_5: "assets/images/img_0235.png",
  gohma_spit_4: "assets/images/img_0236.png",
  gohma_spit_3: "assets/images/img_0237.png",
  gohma_spit_2: "assets/images/img_0238.png",
  gohma_spit_1: "assets/images/img_0234.png",
  gohma_drop_6: "assets/images/img_0239.png",
  gohma_drop_7: "assets/images/img_0239.png",
  gohma_drop_8: "assets/images/img_0240.png",
  gohma_drop_9: "assets/images/img_0241.png",
  gohma_drop_10: "assets/images/img_0242.png",
  gohma_drop_11: "assets/images/img_0243.png",
  gohma_drop_12: "assets/images/img_0234.png",
  gohma_drop_5: "assets/images/img_0240.png",
  gohma_drop_4: "assets/images/img_0241.png",
  gohma_drop_3: "assets/images/img_0242.png",
  gohma_drop_2: "assets/images/img_0243.png",
  gohma_drop_1: "assets/images/img_0234.png",
  gohma_web_6: "assets/images/img_0244.png",
  gohma_web_7: "assets/images/img_0245.png",
  gohma_web_8: "assets/images/img_0246.png",
  gohma_web_9: "assets/images/img_0247.png",
  gohma_web_10: "assets/images/img_0247.png",
  gohma_web_11: "assets/images/img_0248.png",
  gohma_web_12: "assets/images/img_0249.png",
  gohma_web_5: "assets/images/img_0250.png",
  gohma_web_4: "assets/images/img_0251.png",
  gohma_web_3: "assets/images/img_0252.png",
  gohma_web_2: "assets/images/img_0253.png",
  gohma_web_1: "assets/images/img_0254.png",
  gohma_ceil_6: "assets/images/img_0255.png",
  gohma_ceil_7: "assets/images/img_0256.png",
  gohma_ceil_8: "assets/images/img_0257.png",
  gohma_ceil_9: "assets/images/img_0258.png",
  gohma_ceil_10: "assets/images/img_0259.png",
  gohma_ceil_11: "assets/images/img_0260.png",
  gohma_ceil_12: "assets/images/img_0261.png",
  gohma_hang_2: "assets/images/img_0262.png",
  gohma_hang_3: "assets/images/img_0263.png",
  gohma_hang_4: "assets/images/img_0264.png",
  gohma_hang_5: "assets/images/img_0265.png",
  gohma_up_1: "assets/images/img_0266.png",
  gohma_up_2: "assets/images/img_0267.png",
  gohma_up_3: "assets/images/img_0268.png",
  gohma_down_1: "assets/images/img_0269.png",
  gohma_down_2: "assets/images/img_0270.png",
  gohma_down_3: "assets/images/img_0271.png",
  gohma_ceil_1: "assets/images/img_0272.png",
  gohma_ceil_2: "assets/images/img_0273.png",
  gohma_ceil_3: "assets/images/img_0274.png",
  gohma_ceil_4: "assets/images/img_0275.png",
  gohma_ceil_5: "assets/images/img_0276.png",
  gohma_w2c_1: "assets/images/img_0277.png",
  gohma_w2c_2: "assets/images/img_0278.png",
  gohma_w2c_3: "assets/images/img_0279.png",
  gohma_w2c_4: "assets/images/img_0280.png",
  gohma_w2c_5: "assets/images/img_0281.png",
  gohma_c2w_1: "assets/images/img_0282.png",
  gohma_c2w_2: "assets/images/img_0283.png",
  gohma_c2w_3: "assets/images/img_0284.png",
  gohma_c2w_4: "assets/images/img_0285.png",
  gohma_eye_1: "assets/images/img_0286.png",
  gohma_eye_2: "assets/images/img_0287.png",
  gohma_eye_3: "assets/images/img_0288.png",
  gohma_atk_eye_1: "assets/images/img_0289.png",
  gohma_atk_eye_2: "assets/images/img_0290.png",
  gohma_atk_eye_3: "assets/images/img_0291.png",
  gohma_fireball: "assets/images/img_0292.png",
  gohma_lunge_1: "assets/images/img_0293.png",
  gohma_lunge_2: "assets/images/img_0294.png",
  gohma_lunge_3: "assets/images/img_0295.png",
  gohma_lunge_4: "assets/images/img_0296.png",
  gohma_atk_multi_1: "assets/images/img_0297.png",
  gohma_atk_multi_2: "assets/images/img_0298.png",
  gohma_atk_multi_3: "assets/images/img_0299.png",
  gohma_defeat_1: "assets/images/img_0300.png",
  gohma_defeat_2: "assets/images/img_0301.png",
  gohma_defeat_3: "assets/images/img_0302.png",
  gohma_defeat_4: "assets/images/img_0303.png",
  web_tri_1: "assets/images/img_0304.png",
  web_tri_2: "assets/images/img_0305.png",
  web_tri_3: "assets/images/img_0306.png",
  web_tri_4: "assets/images/img_0307.png",
  web_net_1: "assets/images/img_0308.png",
  web_strand_1: "assets/images/img_0309.png",
  web_strand_2: "assets/images/img_0310.png",
  web_strand_3: "assets/images/img_0309.png",
  web_strand_4: "assets/images/img_0310.png",
  vine_temple_1: "assets/images/img_0311.png",
  vine_temple_2: "assets/images/img_0312.png",
  vine_temple_3: "assets/images/img_0313.png",
  vine_temple_4: "assets/images/img_0314.png",
  vine_temple_5: "assets/images/img_0315.png",
  vine_temple_6: "assets/images/img_0316.png",
  vine_temple_7: "assets/images/img_0317.png",
  vine_temple_8: "assets/images/img_0318.png",
  vine_temple_9: "assets/images/img_0319.png",
  owl_statue_closed: "assets/images/img_0320.png",
  owl_statue_open: "assets/images/img_0321.png",
  web_var_1: "assets/images/img_0322.png",
  web_var_1_r: "assets/images/img_0323.png",
  web_var_2: "assets/images/img_0324.png",
  web_var_3: "assets/images/img_0325.png",
  web_var_4: "assets/images/img_0326.png",
  web_var_4_r: "assets/images/img_0327.png",
  web_var_5: "assets/images/img_0328.png"
};
const spriteImages = {};
for (const [key, src] of Object.entries(SPRITE_SRCS)) {
  const img = new Image();
  img.src = src;
  spriteImages[key] = img;
}

function getBiome() {
  if (currentBiomeIdx === 0) {
    return KOKIRI_STAGES[kokiriStageIdx] || KOKIRI_STAGES[0];
  }
  return BIOMES[currentBiomeIdx] || BIOMES[0];
}
let isNewBest = false;
let gameOverTime = 0;
let shakeTimer = 0;
let flashTimer = 0;

// Player (Owl + Hero)
const player = {
  x: 96,
  y: 270,
  vy: 0,
  radius: 17,
  wingPhase: 0,
  invuln: 0,
  tilt: 0
};

const GRAVITY = 0.37;
const FLAP_VEL = -6.7;
const MAX_FALL = 8.8;
const GROUND_H = 68;

// World Entities
let pipes = [];
let pickups = [];
let particles = [];
let gohmaOrbs = [];
let dekuSeeds = [];
let bossDebris = [];
let bossSpikes = [];
let bossSpikeTimer = 90;
let bossWebs = [];
let bossAttackSeqId = 0;
const gohma = {
  active: false,
  x: 450,
  y: 170,
  dir: 1,
  facing: -1,
  webIdx: 2,
  targetWebIdx: 2,
  state: 'enter',
  attackKind: 'eye',
  attackTimer: 65,
  stateTimer: 0,
  seqId: 0,
  seqCounted: false,
  lungeStartY: 170,
  lungeTargetY: 320,
  defeated: false,
  defeatTimer: 0,
  crumbled: false,
  rewardSpawned: false,
  isolated: false
};

function initBossWebs() {
  const ceilY = 38;
  bossWebs = [
    { x: Math.round(LOGICAL_W * 0.28), topY: ceilY, hangY: 135, tri: 'web_var_2', strand: 'web_strand_1', sway: 0.0, vis: 0 },
    { x: Math.round(LOGICAL_W * 0.60), topY: ceilY, hangY: 190, tri: 'web_tri_2', strand: 'web_strand_2', sway: 1.4, vis: 0 },
    { x: Math.round(LOGICAL_W * 0.74), topY: ceilY, hangY: 155, tri: 'web_var_5', strand: 'web_strand_3', sway: 2.7, vis: 1 },
    { x: Math.round(LOGICAL_W * 0.88), topY: ceilY, hangY: 215, tri: 'web_tri_3', strand: 'web_strand_4', sway: 4.1, vis: 0 }
  ];
}
let fireflies = [];
let bgScroll = 0;
let fgScroll = 0;
let pipeTimer = 0;
let mapChunks = [];
let nextChunkIdx = 0;
let lastFloorY = 572;
let lastArchetype = '';
let kokiriHouseQueue = [];
let midoFadoSpawned = false;
let gossipStoneSpawned = false;
let owlStatueSpawned = false;
let skullKidSpawned = false;

function initFireflies() {
  fireflies = [];
  for (let i = 0; i < 24; i++) {
    fireflies.push({
      x: Math.random() * LOGICAL_W,
      y: 60 + Math.random() * (LOGICAL_H - GROUND_H - 90),
      r: 1.5 + Math.random() * 2,
      speedX: -0.25 - Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      amp: 0.3 + Math.random() * 0.5
    });
  }
}

function spawnParticles(x, y, color, count = 8) {
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 1 + Math.random() * 2.8;
    particles.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 0.8,
      life: 24 + Math.floor(Math.random() * 14),
      maxLife: 38,
      color,
      size: 2 + Math.floor(Math.random() * 3)
    });
  }
}

function resetGame() {
  gamePaused = false;
  const _pm = document.getElementById('pause-modal'); if (_pm) _pm.classList.add('hidden');
  const _im = document.getElementById('inventory-modal'); if (_im) _im.classList.add('hidden');
  score = 0;
  rupees = 0;
  currentBiomeIdx = startBiomeIdx;
  kokiriStageIdx = 0;
  spawnedObstacles = 0;
  const lvlSave = getLevelSave(BIOMES[currentBiomeIdx].id);
  maxHearts = Math.max(STARTING_HEARTS, Math.min(MAX_HEARTS_CAP, lvlSave.maxHearts || STARTING_HEARTS));
  hearts = maxHearts;
  bestScore = lvlSave.bestScore || 0;
  nextHeartContainerAt = 20;
  pendingHeartContainer = false;
  floatingTexts = [];
  biomeBanner = { text: getBiome().name, timer: 110 };
  isNewBest = false;
  shakeTimer = 0;
  flashTimer = 0;
  player.x = Math.round(LOGICAL_W * 0.27);
  player.y = Math.round((LOGICAL_H - GROUND_H) * 0.44);
  player.vy = 0;
  player.invuln = 0;
  player.tilt = 0;
  pipes = [];
  pickups = [];
  particles = [];
  gohmaOrbs = [];
  dekuSeeds = [];
  bossDebris = [];
  bossSpikes = [];
  bossSpikeTimer = 90;
  bossWebs = [];
  bossAttackSeqId = 0;
  gohma.active = false;
  gohma.x = LOGICAL_W + 90;
  gohma.y = 170;
  gohma.dir = 1;
  gohma.facing = -1;
  gohma.webIdx = 2;
  gohma.targetWebIdx = 2;
  gohma.state = 'enter';
  gohma.attackKind = 'eye';
  gohma.attackTimer = 65;
  gohma.stateTimer = 0;
  gohma.seqId = 0;
  gohma.seqCounted = false;
  gohma.defeated = false;
  gohma.defeatTimer = 0;
  gohma.crumbled = false;
  gohma.rewardSpawned = false;
  gohma.isolated = false;
  pipeTimer = 35;
  stopSkullKidAudioImmediate();
  mapChunks = [];
  nextChunkIdx = 0;
  lastFloorY = LOGICAL_H - GROUND_H;
  lastArchetype = '';
  if (startBiomeIdx === 0) {
    initKokiriMap();
  }
  lastBgId = '';
  prevSideBiome = null;
  bgFadeAlpha = 1;
}

function syncOverlays() {
  const startEl = document.getElementById('start-screen');
  const startVisible = startEl && !startEl.classList.contains('hidden');
  menuOverlay.classList.toggle('hidden', startVisible || gameState !== STATE.TITLE);
  gameoverOverlay.classList.toggle('hidden', gameState !== STATE.GAMEOVER);
  const inActiveGame = !startVisible && (gameState === STATE.READY || gameState === STATE.PLAYING);
  const pBtn = document.getElementById('pause-btn');
  const iBtn = document.getElementById('inventory-btn');
  if (pBtn) pBtn.classList.toggle('hidden', !inActiveGame);
  if (iBtn) iBtn.classList.toggle('hidden', !inActiveGame);
  const mw = document.getElementById('menu-wallet');
  if (mw) mw.innerHTML = `<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges"><polygon points="8,0 13,4 13,12 8,16 3,12 3,4" fill="#082411"/><polygon points="8,1 12,4 12,12 8,15 4,12 4,4" fill="#1cd44d"/><polygon points="8,1 12,4 8,4 5,6 4,4" fill="#92ffb0"/><rect x="5" y="3" width="2" height="2" fill="#d6ffe2"/><polygon points="10,4 12,4 12,12 8,15 8,12 10,10" fill="#0d8a2d"/><polygon points="8,4 10,5 10,11 8,12 6,11 6,5" fill="#2be85d"/><rect x="7" y="5" width="1" height="4" fill="#92ffb0"/></svg><span>${saveData.bankedRupees} BANKED</span>`;
  const cf = document.getElementById('btn-change-file');
  if (cf) {
    const sp = cf.querySelector('span');
    if (sp) sp.textContent = `FILE ${activeSlotIdx + 1}`;
  }
}
