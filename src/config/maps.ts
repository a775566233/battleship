import { MapConfig, MapId } from '../types';

export const MAP_CATALOG: MapConfig[] = [
  {
    id: 'open_ocean',
    name: '纯海大洋 (经典海战)',
    subtitle: '无陆地障碍的广阔大洋，纯粹的战列线对轰、鱼雷突击与航母空战舞台',
    isAmphibious: false,
    islands: [],
  },
  {
    id: 'iwo_jima',
    name: '硫磺岛战役 (1945 史实示例)',
    subtitle: '超大型3D硫磺岛夺岛战！舰炮压制岸防、海军陆战队抢滩，逐点争夺 [A]黑沙滩 [B]折钵山 [C]千鸟机场 [D]元山要塞！',
    isAmphibious: true,
    amphibiousAttacker: 'teamA',
    recommendedRoster: {
      teamA: ['iowa', 'enterprise', 'fletcher', 'fletcher'],
      teamB: [], // Pure island fortress defense by default (user may optionally add defending warships!)
    },
    islands: [
      {
        id: 'iwo-main',
        name: '硫磺岛 (折钵山 & 千鸟机场)',
        x: 1500,
        z: 0,
        avoidRadius: 1480,
        biome: 'volcanic_black',
        owner: 'teamB',
        // Historic ~3km pork-chop silhouette: towering Mount Suribachi in south (-Z), broad Motoyama plateau in center/north (+Z)
        peaks: [
          // Mount Suribachi (折钵山) - iconic steep volcanic cone at southern tip
          { dx: -420, dz: -960, radiusX: 430, radiusZ: 430, height: 235 },
          // Black-sand landing neck & southwestern plain
          { dx: -140, dz: -320, radiusX: 640, radiusZ: 540, height: 52 },
          // Central Motoyama plateau (千鸟机场所在高地)
          { dx: 140, dz: 240, radiusX: 880, radiusZ: 720, height: 64 },
          // Northern volcanic cliffs (元山主防线高地)
          { dx: 360, dz: 840, radiusX: 680, radiusZ: 540, height: 128 },
        ],
        // Long black-sand landing beaches along the western (-X) shoreline facing the approaching US task force
        beaches: [
          { x: 830, z: -520, inwardX: 1060, inwardZ: -440 },
          { x: 825, z: -220, inwardX: 1120, inwardZ: -200 },
          { x: 835, z: 90, inwardX: 1160, inwardZ: 120 },
          { x: 920, z: 420, inwardX: 1260, inwardZ: 440 },
        ],
        coastalBatteries: [
          { id: 'iwo-suribachi-1', label: '折钵山 150mm 岸防炮', x: 1020, z: -900, caliberMm: 150, range: 3100, reloadTime: 7.4 },
          { id: 'iwo-suribachi-2', label: '折钵山 203mm 要塞重炮', x: 1150, z: -780, caliberMm: 203, range: 3400, reloadTime: 9.8 },
          { id: 'iwo-beach-1', label: '黑沙滩 150mm 海岸堡垒', x: 1120, z: -280, caliberMm: 150, range: 2950, reloadTime: 7.6 },
          { id: 'iwo-mid-1', label: '千鸟高地 150mm 岸炮', x: 1340, z: 140, caliberMm: 150, range: 3050, reloadTime: 7.8 },
          { id: 'iwo-north-1', label: '元山高地 203mm 岸防重炮', x: 1760, z: 740, caliberMm: 203, range: 3450, reloadTime: 9.6 },
        ],
        airfield: {
          id: 'iwo-motoyama-af',
          label: '千鸟一号机场',
          x: 1640,
          z: 220,
          heading: 0.22,
          length: 340,
          aircraftReserve: 14,
          torpBomberReserve: 6,
          fighterReserve: 12,
        },
        fortifications: [
          { id: 'iwo-tr-1', label: '黑沙滩前沿战壕线 #1', type: 'trench', x: 980, z: -260, heading: 0.08, length: 78 },
          { id: 'iwo-tr-2', label: '黑沙滩前沿战壕线 #2', type: 'trench', x: 1010, z: -100, heading: -0.06, length: 74 },
          { id: 'iwo-pb-1', label: '黑沙滩机枪暗堡 #1', type: 'pillbox', x: 1030, z: -340, heading: -1.5 },
          { id: 'iwo-pb-2', label: '黑沙滩机枪暗堡 #2', type: 'pillbox', x: 1070, z: -160, heading: -1.5 },
          { id: 'iwo-at-1', label: '黑沙滩 75mm 反坦克碉堡', type: 'at_bunker', x: 1080, z: -220, heading: -1.57 },
          { id: 'iwo-aa-1', label: '折钵山 88mm 高炮防空阵地', type: 'aa_fort', x: 1120, z: -820, heading: 0 },
          { id: 'iwo-aa-2', label: '千鸟机场防空高炮阵地', type: 'aa_fort', x: 1560, z: 260, heading: 0 },
          { id: 'iwo-tr-3', label: '元山主防线战壕群', type: 'trench', x: 1740, z: 720, heading: 0.2, length: 82 },
          { id: 'iwo-at-2', label: '千鸟机场反坦克堡垒', type: 'at_bunker', x: 1490, z: 160, heading: -1.4 },
        ],
        capturePoints: [
          { id: 'iwo-cp-a', code: 'A', name: '黑沙滩滩头阵地', x: 1100, z: -220, radius: 180 },
          { id: 'iwo-cp-b', code: 'B', name: '折钵山高地要塞', x: 1100, z: -860, radius: 190 },
          { id: 'iwo-cp-c', code: 'C', name: '千鸟一号机场', x: 1620, z: 220, radius: 215 },
          { id: 'iwo-cp-d', code: 'D', name: '元山主防线碉堡群', x: 1840, z: 780, radius: 200 },
        ],
        initialGarrison: [
          { type: 'tank', x: 1160, z: -260, label: '九七式中战车 #1' },
          { type: 'tank', x: 1440, z: 160, label: '九七式中战车 #2' },
          { type: 'tank', x: 1760, z: 680, label: '九七式中战车 #3' },
          { type: 'artillery', x: 1180, z: -680, label: '折钵山 120mm 榴弹炮' },
          { type: 'artillery', x: 1740, z: 420, label: '元山 150mm 野战重炮' },
          { type: 'infantry', weapon: 'mg', x: 1020, z: -260, label: '黑沙滩九二式重机枪班' },
          { type: 'infantry', weapon: 'grenade', x: 1050, z: -130, label: '黑沙滩手榴弹反击班' },
          { type: 'infantry', weapon: 'mortar', x: 1140, z: -420, label: '滩头 81mm 迫击炮班' },
          { type: 'infantry', weapon: 'mg', x: 1090, z: -830, label: '折钵山坑道机枪班' },
          { type: 'infantry', weapon: 'flamethrower', x: 1150, z: -880, label: '折钵山喷火阻击班' },
          { type: 'infantry', weapon: 'mg', x: 1560, z: 190, label: '千鸟机场重机枪连' },
          { type: 'infantry', weapon: 'mortar', x: 1670, z: 280, label: '机场迫击炮支援班' },
          { type: 'infantry', weapon: 'grenade', x: 1800, z: 750, label: '元山要塞突击步兵班' },
          { type: 'infantry', weapon: 'mg', x: 1870, z: 820, label: '元山碉堡重机枪班' },
        ],
      },
    ],
  },
  {
    id: 'archipelago',
    name: '太平洋群岛 (海陆岛屿争夺)',
    subtitle: '三座大型热带火山岛散布海域，中央航空岛设3处战略据点，兼顾绕岛海战与多点夺岛陆战',
    isAmphibious: true,
    amphibiousAttacker: 'teamA',
    recommendedRoster: {
      teamA: ['enterprise', 'bismarck', 'prinz_eugen', 'fletcher'],
      teamB: ['akagi', 'yamato', 'fletcher'],
    },
    islands: [
      {
        id: 'arch-center',
        name: '中央航空要塞岛',
        x: 920,
        z: -80,
        avoidRadius: 1140,
        biome: 'tropical',
        owner: 'teamB',
        peaks: [
          { dx: 0, dz: 0, radiusX: 740, radiusZ: 640, height: 86 },
          { dx: 290, dz: -280, radiusX: 460, radiusZ: 420, height: 148 },
          { dx: -180, dz: 280, radiusX: 440, radiusZ: 380, height: 74 },
        ],
        beaches: [
          { x: 240, z: -120, inwardX: 540, inwardZ: -100 },
          { x: 320, z: 240, inwardX: 640, inwardZ: 190 },
          { x: 360, z: -420, inwardX: 660, inwardZ: -320 },
        ],
        coastalBatteries: [
          { id: 'arch-c1', label: '中央岛 150mm 西岸炮', x: 540, z: -240, caliberMm: 150, range: 3000, reloadTime: 7.5 },
          { id: 'arch-c2', label: '中央岛 203mm 火山重炮', x: 1180, z: -320, caliberMm: 203, range: 3350, reloadTime: 9.8 },
          { id: 'arch-c3', label: '中央岛 150mm 南岸炮', x: 760, z: 260, caliberMm: 150, range: 2950, reloadTime: 7.6 },
        ],
        airfield: {
          id: 'arch-af',
          label: '中央岛野战机场',
          x: 940,
          z: 10,
          heading: 0.35,
          length: 310,
          aircraftReserve: 12,
          torpBomberReserve: 6,
          fighterReserve: 10,
        },
        fortifications: [
          { id: 'arch-tr-1', label: '西滩防御战壕', type: 'trench', x: 520, z: -80, heading: 0.1, length: 72 },
          { id: 'arch-pb-1', label: '西滩混凝土机枪碉堡', type: 'pillbox', x: 570, z: -150, heading: -1.5 },
          { id: 'arch-at-1', label: '滩头反坦克暗堡', type: 'at_bunker', x: 610, z: 20, heading: -1.5 },
          { id: 'arch-aa-1', label: '机场高射炮防空阵地', type: 'aa_fort', x: 960, z: -90, heading: 0 },
        ],
        capturePoints: [
          { id: 'arch-cp-a', code: 'A', name: '西海岸登陆滩头', x: 580, z: -80, radius: 175 },
          { id: 'arch-cp-b', code: 'B', name: '中央航空跑道', x: 940, z: 10, radius: 200 },
          { id: 'arch-cp-c', code: 'C', name: '东火山雷达高地', x: 1180, z: -320, radius: 185 },
        ],
        initialGarrison: [
          { type: 'tank', x: 660, z: -90, label: '岛屿守备坦克 #1' },
          { type: 'tank', x: 1020, z: 110, label: '岛屿守备坦克 #2' },
          { type: 'artillery', x: 960, z: -220, label: '岛屿野战榴弹炮' },
          { type: 'infantry', weapon: 'mg', x: 550, z: -70, label: '西滩重机枪班' },
          { type: 'infantry', weapon: 'grenade', x: 640, z: 120, label: '丛林手榴弹伏击班' },
          { type: 'infantry', weapon: 'mortar', x: 900, z: 40, label: '机场迫击炮班' },
          { type: 'infantry', weapon: 'flamethrower', x: 1140, z: -290, label: '火山高地喷火班' },
        ],
      },
      {
        id: 'arch-north',
        name: '北礁哨所岛',
        x: -950,
        z: 2250,
        avoidRadius: 680,
        biome: 'tropical',
        owner: 'teamA',
        peaks: [{ dx: 0, dz: 0, radiusX: 460, radiusZ: 400, height: 110 }],
        beaches: [],
        coastalBatteries: [
          { id: 'arch-n1', label: '北礁红方 150mm 岸炮', x: -860, z: 2060, caliberMm: 150, range: 2950, reloadTime: 7.8 },
        ],
        capturePoints: [],
        initialGarrison: [],
      },
      {
        id: 'arch-south',
        name: '南礁火山岛',
        x: -620,
        z: -2300,
        avoidRadius: 660,
        biome: 'tropical',
        owner: 'teamB',
        peaks: [{ dx: 0, dz: 0, radiusX: 440, radiusZ: 390, height: 118 }],
        beaches: [],
        coastalBatteries: [
          { id: 'arch-s1', label: '南礁蓝方 150mm 岸炮', x: -580, z: -2100, caliberMm: 150, range: 2950, reloadTime: 7.8 },
        ],
        capturePoints: [],
        initialGarrison: [],
      },
    ],
  },
  {
    id: 'strait_fortress',
    name: '海峡要塞 (岸炮海峡突围)',
    subtitle: '双侧大型悬崖要塞扼守海峡，305mm巨型岸炮俯射航道，舰队需压制岸防并登陆占领两岸要塞',
    isAmphibious: true,
    amphibiousAttacker: 'teamA',
    recommendedRoster: {
      teamA: ['bismarck', 'scharnhorst', 'prinz_eugen', 'fletcher'],
      teamB: ['hood', 'warspite', 'fletcher'],
    },
    islands: [
      {
        id: 'strait-east',
        name: '东岸海峡要塞',
        x: 1180,
        z: 1420,
        avoidRadius: 960,
        biome: 'rocky',
        owner: 'teamB',
        peaks: [
          { dx: 0, dz: 0, radiusX: 660, radiusZ: 560, height: 158 },
          { dx: -240, dz: -180, radiusX: 390, radiusZ: 340, height: 62 },
        ],
        beaches: [
          { x: 640, z: 1200, inwardX: 920, inwardZ: 1280 },
          { x: 740, z: 1560, inwardX: 1020, inwardZ: 1500 },
        ],
        coastalBatteries: [
          { id: 'st-e1', label: '东要塞 305mm 巨型岸炮', x: 980, z: 1280, caliberMm: 305, range: 3550, reloadTime: 13.2 },
          { id: 'st-e2', label: '东要塞 150mm 岸炮', x: 1240, z: 1520, caliberMm: 150, range: 2950, reloadTime: 7.5 },
        ],
        capturePoints: [
          { id: 'st-cp-a', code: 'A', name: '东岸巨炮要塞核心', x: 1120, z: 1360, radius: 195 },
        ],
        fortifications: [
          { id: 'st-pb-1', label: '东岸要塞机枪暗堡', type: 'pillbox', x: 860, z: 1270, heading: -1.5 },
          { id: 'st-at-1', label: '东岸反坦克碉堡', type: 'at_bunker', x: 920, z: 1360, heading: -1.5 },
          { id: 'st-aa-1', label: '东岸防空高炮阵地', type: 'aa_fort', x: 1180, z: 1380, heading: 0 },
        ],
        initialGarrison: [
          { type: 'artillery', x: 1180, z: 1440, label: '要塞重型榴弹炮' },
          { type: 'tank', x: 960, z: 1320, label: '要塞防御坦克' },
          { type: 'infantry', weapon: 'mg', x: 900, z: 1260, label: '东岸重机枪堡垒班' },
          { type: 'infantry', weapon: 'mortar', x: 1120, z: 1380, label: '东要塞迫击炮班' },
          { type: 'infantry', weapon: 'grenade', x: 1020, z: 1470, label: '东要塞手榴弹班' },
        ],
      },
      {
        id: 'strait-west',
        name: '西岸炮台岛',
        x: 1080,
        z: -1460,
        avoidRadius: 900,
        biome: 'rocky',
        owner: 'teamB',
        peaks: [
          { dx: 0, dz: 0, radiusX: 620, radiusZ: 520, height: 142 },
          { dx: -200, dz: 140, radiusX: 350, radiusZ: 300, height: 55 },
        ],
        beaches: [
          { x: 590, z: -1320, inwardX: 880, inwardZ: -1360 },
        ],
        coastalBatteries: [
          { id: 'st-w1', label: '西炮台 203mm 岸防炮', x: 920, z: -1340, caliberMm: 203, range: 3300, reloadTime: 9.5 },
          { id: 'st-w2', label: '西炮台 150mm 岸炮', x: 1140, z: -1520, caliberMm: 150, range: 2950, reloadTime: 7.8 },
        ],
        capturePoints: [
          { id: 'st-cp-b', code: 'B', name: '西岸海峡炮台阵地', x: 1040, z: -1420, radius: 190 },
        ],
        initialGarrison: [
          { type: 'artillery', x: 1080, z: -1460, label: '西炮台野战炮' },
          { type: 'tank', x: 940, z: -1380, label: '西岸防御坦克' },
          { type: 'infantry', weapon: 'mg', x: 880, z: -1350, label: '西炮台重机枪班' },
          { type: 'infantry', weapon: 'flamethrower', x: 1040, z: -1430, label: '西炮台喷火守军' },
        ],
      },
    ],
  },
  {
    id: 'sandbox',
    name: '自定义沙盒地图',
    subtitle: '使用沙盒地图编辑器自由设计岛屿、岸防炮、机场机种、夺旗据点、堡垒战壕与舰队出生点！',
    isAmphibious: true,
    amphibiousAttacker: 'teamA',
    islands: [],
  },
];

export function getMapConfig(id: MapId): MapConfig {
  return MAP_CATALOG.find((m) => m.id === id) ?? MAP_CATALOG[0];
}
