// ============================================================
// SiteFlow Seed Data — PRD v4 §3 Reference Data
// Offline fallback: loaded into Dexie on first run
// ============================================================

import type { Trade, LaborRole, PlantCatalog, Constraint, WeatherOption, Site } from '../types';

// ---- Trades (28 from PRD §3A) ----

export const seedTrades: Trade[] = [
  { id: 'trade-01', code: 'CIV', nameEn: 'Civil / Earthworks', nameZh: '土木/土方工程', standardUnit: 'm³', category: 'Civil', primaryLaborTypes: ['operator', 'general-worker'], active: true, sortOrder: 1 },
  { id: 'trade-02', code: 'EXC', nameEn: 'Excavation', nameZh: '挖掘工程', standardUnit: 'm³', category: 'Civil', primaryLaborTypes: ['operator', 'general-worker'], active: true, sortOrder: 2 },
  { id: 'trade-03', code: 'RBD', nameEn: 'Rock Breaking / Drilling', nameZh: '碎石/鑽孔工程', standardUnit: 'm³', category: 'Civil', primaryLaborTypes: ['operator', 'general-worker'], active: true, sortOrder: 3 },
  { id: 'trade-04', code: 'PIL-B', nameEn: 'Piling (Bored)', nameZh: '鑽孔樁工程', standardUnit: 'linear m', category: 'Foundation', primaryLaborTypes: ['operator', 'general-worker'], active: true, sortOrder: 4 },
  { id: 'trade-05', code: 'PIL-D', nameEn: 'Piling (Driven)', nameZh: '打樁工程', standardUnit: 'nos.', category: 'Foundation', primaryLaborTypes: ['operator', 'general-worker'], active: true, sortOrder: 5 },
  { id: 'trade-06', code: 'STL', nameEn: 'Structural Steel', nameZh: '結構鋼鐵工程', standardUnit: 'tonnes', category: 'Structural', primaryLaborTypes: ['skilled-worker', 'general-worker'], active: true, sortOrder: 6 },
  { id: 'trade-07', code: 'RC', nameEn: 'Reinforced Concrete', nameZh: '鋼筋混凝土工程', standardUnit: 'm³', category: 'Structural', primaryLaborTypes: ['skilled-worker', 'semi-skilled-worker', 'general-worker'], active: true, sortOrder: 7 },
  { id: 'trade-08', code: 'BBF', nameEn: 'Bar Bending & Fixing', nameZh: '鋼筋紮鐵工程', standardUnit: 'tonnes', category: 'Structural', primaryLaborTypes: ['skilled-worker'], active: true, sortOrder: 8 },
  { id: 'trade-09', code: 'FW', nameEn: 'Formwork (Timber/Metal)', nameZh: '模板工程', standardUnit: 'm²', category: 'Structural', primaryLaborTypes: ['skilled-worker'], active: true, sortOrder: 9 },
  { id: 'trade-10', code: 'BRK', nameEn: 'Bricklaying / Blockwork', nameZh: '磚石砌築工程', standardUnit: 'm²', category: 'Finishing', primaryLaborTypes: ['skilled-worker', 'general-worker'], active: true, sortOrder: 10 },
  { id: 'trade-11', code: 'PLS', nameEn: 'Plastering / Rendering', nameZh: '批盪/抹灰工程', standardUnit: 'm²', category: 'Finishing', primaryLaborTypes: ['skilled-worker'], active: true, sortOrder: 11 },
  { id: 'trade-12', code: 'TIL', nameEn: 'Tiling', nameZh: '鋪磚工程', standardUnit: 'm²', category: 'Finishing', primaryLaborTypes: ['skilled-worker'], active: true, sortOrder: 12 },
  { id: 'trade-13', code: 'MAR', nameEn: 'Marble / Stone', nameZh: '雲石/石材工程', standardUnit: 'm²', category: 'Finishing', primaryLaborTypes: ['skilled-worker'], active: true, sortOrder: 13 },
  { id: 'trade-14', code: 'PNT', nameEn: 'Painting & Decorating', nameZh: '油漆及裝飾工程', standardUnit: 'm²', category: 'Finishing', primaryLaborTypes: ['skilled-worker'], active: true, sortOrder: 14 },
  { id: 'trade-15', code: 'PLB', nameEn: 'Plumbing & Drainage', nameZh: '水管及排水工程', standardUnit: 'linear m', category: 'MEP', primaryLaborTypes: ['skilled-worker'], active: true, sortOrder: 15 },
  { id: 'trade-16', code: 'ELE', nameEn: 'Electrical Installation', nameZh: '電力安裝工程', standardUnit: 'nos. / points', category: 'MEP', primaryLaborTypes: ['skilled-worker'], dualUnit: 'points', active: true, sortOrder: 16 },
  { id: 'trade-17', code: 'CBL', nameEn: 'Cable Jointing (Power)', nameZh: '電纜接駁工程', standardUnit: 'nos.', category: 'MEP', primaryLaborTypes: ['skilled-worker'], active: true, sortOrder: 17 },
  { id: 'trade-18', code: 'HVAC', nameEn: 'Mechanical (HVAC)', nameZh: '機械通風空調工程', standardUnit: 'nos. / units', category: 'MEP', primaryLaborTypes: ['skilled-worker'], dualUnit: 'units', active: true, sortOrder: 18 },
  { id: 'trade-19', code: 'FIR', nameEn: 'Fire Services Installation', nameZh: '消防設備安裝工程', standardUnit: 'nos. / points', category: 'MEP', primaryLaborTypes: ['skilled-worker'], dualUnit: 'points', active: true, sortOrder: 19 },
  { id: 'trade-20', code: 'BSC', nameEn: 'Bamboo Scaffolding', nameZh: '搭棚工程(竹)', standardUnit: 'm²', category: 'Scaffolding', primaryLaborTypes: ['skilled-worker'], active: true, sortOrder: 20 },
  { id: 'trade-21', code: 'MSC', nameEn: 'Metal Scaffolding', nameZh: '搭棚工程(金屬)', standardUnit: 'm²', category: 'Scaffolding', primaryLaborTypes: ['skilled-worker'], active: true, sortOrder: 21 },
  { id: 'trade-22', code: 'DIV', nameEn: 'Diving / Marine', nameZh: '潛水/海事工程', standardUnit: 'hrs', category: 'Specialist', primaryLaborTypes: ['skilled-worker', 'general-worker'], active: true, sortOrder: 22 },
  { id: 'trade-23', code: 'ASP', nameEn: 'Asphalt / Roadwork', nameZh: '瀝青/道路工程', standardUnit: 'm²', category: 'Civil', primaryLaborTypes: ['operator', 'general-worker'], dualUnit: 'tonnes', active: true, sortOrder: 23 },
  { id: 'trade-24', code: 'LAN', nameEn: 'Landscaping', nameZh: '園境工程', standardUnit: 'm²', category: 'Finishing', primaryLaborTypes: ['general-worker'], active: true, sortOrder: 24 },
  { id: 'trade-25', code: 'CON', nameEn: 'Concreting', nameZh: '混凝土工程', standardUnit: 'm³', category: 'Structural', primaryLaborTypes: ['skilled-worker', 'general-worker'], active: true, sortOrder: 25 },
  { id: 'trade-26', code: 'CWG', nameEn: 'Curtain Wall / Glazing', nameZh: '幕牆/玻璃工程', standardUnit: 'm²', category: 'Structural', primaryLaborTypes: ['skilled-worker'], active: true, sortOrder: 26 },
  { id: 'trade-27', code: 'WPR', nameEn: 'Waterproofing', nameZh: '防水工程', standardUnit: 'm²', category: 'Specialist', primaryLaborTypes: ['skilled-worker'], active: true, sortOrder: 27 },
  { id: 'trade-28', code: 'DEM', nameEn: 'Demolition', nameZh: '拆卸工程', standardUnit: 'm³', category: 'Civil', primaryLaborTypes: ['operator', 'general-worker'], dualUnit: 'm²', active: true, sortOrder: 28 },
];

// ---- Labor Roles (PRD §3B) ----

export const seedLaborRoles: LaborRole[] = [
  { id: 'role-01', nameEn: 'Foreman', nameZh: '管工', category: 'supervision', active: true },
  { id: 'role-02', nameEn: 'Skilled Worker', nameZh: '熟練工人', category: 'skilled', active: true },
  { id: 'role-03', nameEn: 'Semi-Skilled Worker', nameZh: '半熟練工人', category: 'semi-skilled', active: true },
  { id: 'role-04', nameEn: 'General Worker', nameZh: '普通工人', category: 'general', active: true },
  { id: 'role-05', nameEn: 'Operator', nameZh: '操作員', category: 'operator', active: true },
];

// ---- Plant Catalog (PRD §3C) ----

export const seedPlantCatalog: PlantCatalog[] = [
  // Excavators
  { id: 'plant-001', type: 'excavator', nameEn: 'CAT 320', nameZh: 'CAT 320 挖掘機', category: 'excavator', categoryEn: 'Excavators', categoryZh: '挖掘機', brand: 'Caterpillar', model: '320', active: true },
  { id: 'plant-002', type: 'excavator', nameEn: 'CAT 330', nameZh: 'CAT 330 挖掘機', category: 'excavator', categoryEn: 'Excavators', categoryZh: '挖掘機', brand: 'Caterpillar', model: '330', active: true },
  { id: 'plant-003', type: 'excavator', nameEn: 'CAT 349', nameZh: 'CAT 349 挖掘機', category: 'excavator', categoryEn: 'Excavators', categoryZh: '挖掘機', brand: 'Caterpillar', model: '349', active: true },
  { id: 'plant-004', type: 'excavator', nameEn: 'Komatsu PC200', nameZh: '小松 PC200 挖掘機', category: 'excavator', categoryEn: 'Excavators', categoryZh: '挖掘機', brand: 'Komatsu', model: 'PC200', active: true },
  { id: 'plant-005', type: 'excavator', nameEn: 'Komatsu PC300', nameZh: '小松 PC300 挖掘機', category: 'excavator', categoryEn: 'Excavators', categoryZh: '挖掘機', brand: 'Komatsu', model: 'PC300', active: true },
  { id: 'plant-006', type: 'excavator', nameEn: 'Komatsu PC360', nameZh: '小松 PC360 挖掘機', category: 'excavator', categoryEn: 'Excavators', categoryZh: '挖掘機', brand: 'Komatsu', model: 'PC360', active: true },
  { id: 'plant-007', type: 'excavator', nameEn: 'Hitachi ZX200', nameZh: '日立 ZX200 挖掘機', category: 'excavator', categoryEn: 'Excavators', categoryZh: '挖掘機', brand: 'Hitachi', model: 'ZX200', active: true },
  { id: 'plant-008', type: 'excavator', nameEn: 'Hitachi ZX350', nameZh: '日立 ZX350 挖掘機', category: 'excavator', categoryEn: 'Excavators', categoryZh: '挖掘機', brand: 'Hitachi', model: 'ZX350', active: true },
  { id: 'plant-009', type: 'excavator', nameEn: 'Volvo EC210', nameZh: '沃爾沃 EC210 挖掘機', category: 'excavator', categoryEn: 'Excavators', categoryZh: '挖掘機', brand: 'Volvo', model: 'EC210', active: true },
  { id: 'plant-010', type: 'excavator', nameEn: 'Volvo EC350', nameZh: '沃爾沃 EC350 挖掘機', category: 'excavator', categoryEn: 'Excavators', categoryZh: '挖掘機', brand: 'Volvo', model: 'EC350', active: true },
  { id: 'plant-011', type: 'excavator', nameEn: 'Kobelco SK200', nameZh: '神鋼 SK200 挖掘機', category: 'excavator', categoryEn: 'Excavators', categoryZh: '挖掘機', brand: 'Kobelco', model: 'SK200', active: true },
  { id: 'plant-012', type: 'excavator', nameEn: 'Doosan DX225', nameZh: '斗山 DX225 挖掘機', category: 'excavator', categoryEn: 'Excavators', categoryZh: '挖掘機', brand: 'Doosan', model: 'DX225', active: true },
  // Mini Excavators
  { id: 'plant-020', type: 'mini-excavator', nameEn: 'Komatsu PC55', nameZh: '小松 PC55 迷你挖掘機', category: 'mini-excavator', categoryEn: 'Mini Excavators', categoryZh: '迷你挖掘機', brand: 'Komatsu', model: 'PC55', active: true },
  { id: 'plant-021', type: 'mini-excavator', nameEn: 'Komatsu PC78', nameZh: '小松 PC78 迷你挖掘機', category: 'mini-excavator', categoryEn: 'Mini Excavators', categoryZh: '迷你挖掘機', brand: 'Komatsu', model: 'PC78', active: true },
  { id: 'plant-022', type: 'mini-excavator', nameEn: 'CAT 301.8', nameZh: 'CAT 301.8 迷你挖掘機', category: 'mini-excavator', categoryEn: 'Mini Excavators', categoryZh: '迷你挖掘機', brand: 'Caterpillar', model: '301.8', active: true },
  { id: 'plant-023', type: 'mini-excavator', nameEn: 'CAT 308', nameZh: 'CAT 308 迷你挖掘機', category: 'mini-excavator', categoryEn: 'Mini Excavators', categoryZh: '迷你挖掘機', brand: 'Caterpillar', model: '308', active: true },
  { id: 'plant-024', type: 'mini-excavator', nameEn: 'Kubota KX080', nameZh: '久保田 KX080 迷你挖掘機', category: 'mini-excavator', categoryEn: 'Mini Excavators', categoryZh: '迷你挖掘機', brand: 'Kubota', model: 'KX080', active: true },
  { id: 'plant-025', type: 'mini-excavator', nameEn: 'Kubota U35', nameZh: '久保田 U35 迷你挖掘機', category: 'mini-excavator', categoryEn: 'Mini Excavators', categoryZh: '迷你挖掘機', brand: 'Kubota', model: 'U35', active: true },
  { id: 'plant-026', type: 'mini-excavator', nameEn: 'Yanmar ViO35', nameZh: '洋馬 ViO35 迷你挖掘機', category: 'mini-excavator', categoryEn: 'Mini Excavators', categoryZh: '迷你挖掘機', brand: 'Yanmar', model: 'ViO35', active: true },
  // Mobile Cranes
  { id: 'plant-030', type: 'mobile-crane', nameEn: 'Tadano GR-250N', nameZh: '多田野 GR-250N 流動式起重機', category: 'mobile-crane', categoryEn: 'Mobile Cranes', categoryZh: '流動式起重機', brand: 'Tadano', model: 'GR-250N', active: true },
  { id: 'plant-031', type: 'mobile-crane', nameEn: 'Tadano GR-500EX', nameZh: '多田野 GR-500EX 流動式起重機', category: 'mobile-crane', categoryEn: 'Mobile Cranes', categoryZh: '流動式起重機', brand: 'Tadano', model: 'GR-500EX', active: true },
  { id: 'plant-032', type: 'mobile-crane', nameEn: 'Liebherr LTM 1030', nameZh: '利勃海爾 LTM 1030 流動式起重機', category: 'mobile-crane', categoryEn: 'Mobile Cranes', categoryZh: '流動式起重機', brand: 'Liebherr', model: 'LTM 1030', active: true },
  { id: 'plant-033', type: 'mobile-crane', nameEn: 'Kato NK-350', nameZh: '加藤 NK-350 流動式起重機', category: 'mobile-crane', categoryEn: 'Mobile Cranes', categoryZh: '流動式起重機', brand: 'Kato', model: 'NK-350', active: true },
  // Tower Cranes
  { id: 'plant-040', type: 'tower-crane', nameEn: 'Liebherr 132 EC-H', nameZh: '利勃海爾 132 EC-H 塔式起重機', category: 'tower-crane', categoryEn: 'Tower Cranes', categoryZh: '塔式起重機', brand: 'Liebherr', model: '132 EC-H', active: true },
  { id: 'plant-041', type: 'tower-crane', nameEn: 'Liebherr 280 EC-H', nameZh: '利勃海爾 280 EC-H 塔式起重機', category: 'tower-crane', categoryEn: 'Tower Cranes', categoryZh: '塔式起重機', brand: 'Liebherr', model: '280 EC-H', active: true },
  { id: 'plant-042', type: 'tower-crane', nameEn: 'Potain MDT 259', nameZh: '波坦 MDT 259 塔式起重機', category: 'tower-crane', categoryEn: 'Tower Cranes', categoryZh: '塔式起重機', brand: 'Potain', model: 'MDT 259', active: true },
  { id: 'plant-043', type: 'tower-crane', nameEn: 'Zoomlion TC6015', nameZh: '中聯 TC6015 塔式起重機', category: 'tower-crane', categoryEn: 'Tower Cranes', categoryZh: '塔式起重機', brand: 'Zoomlion', model: 'TC6015', active: true },
  // Lorry Cranes
  { id: 'plant-050', type: 'lorry-crane', nameEn: 'Tadano TR-250M', nameZh: '多田野 TR-250M 貨車吊機', category: 'lorry-crane', categoryEn: 'Lorry Cranes', categoryZh: '貨車吊機', brand: 'Tadano', model: 'TR-250M', active: true },
  { id: 'plant-051', type: 'lorry-crane', nameEn: 'Furukawa UNIC-376', nameZh: '古河 UNIC-376 貨車吊機', category: 'lorry-crane', categoryEn: 'Lorry Cranes', categoryZh: '貨車吊機', brand: 'Furukawa', model: 'UNIC-376', active: true },
  // Rollers
  { id: 'plant-060', type: 'roller', nameEn: 'BOMAG BW 120', nameZh: 'BOMAG BW 120 壓路機', category: 'roller', categoryEn: 'Rollers', categoryZh: '壓路機', brand: 'BOMAG', model: 'BW 120', active: true },
  { id: 'plant-061', type: 'roller', nameEn: 'BOMAG BW 177', nameZh: 'BOMAG BW 177 壓路機', category: 'roller', categoryEn: 'Rollers', categoryZh: '壓路機', brand: 'BOMAG', model: 'BW 177', active: true },
  { id: 'plant-062', type: 'roller', nameEn: 'Hamm HD+ 120', nameZh: 'Hamm HD+ 120 壓路機', category: 'roller', categoryEn: 'Rollers', categoryZh: '壓路機', brand: 'Hamm', model: 'HD+ 120', active: true },
  // Concrete Breakers
  { id: 'plant-070', type: 'breaker', nameEn: 'Atlas Copco HB 4200', nameZh: '阿特拉斯 HB 4200 碎石器', category: 'breaker', categoryEn: 'Excavator + Concrete Breaker', categoryZh: '挖掘機配碎石器', brand: 'Atlas Copco', model: 'HB 4200', active: true },
  { id: 'plant-071', type: 'breaker', nameEn: 'Indeco HP 5000', nameZh: 'Indeco HP 5000 碎石器', category: 'breaker', categoryEn: 'Excavator + Concrete Breaker', categoryZh: '挖掘機配碎石器', brand: 'Indeco', model: 'HP 5000', active: true },
  { id: 'plant-072', type: 'breaker', nameEn: 'NPK H-30X', nameZh: 'NPK H-30X 碎石器', category: 'breaker', categoryEn: 'Excavator + Concrete Breaker', categoryZh: '挖掘機配碎石器', brand: 'NPK', model: 'H-30X', active: true },
  // Bored Pile Machines
  { id: 'plant-080', type: 'bored-pile', nameEn: 'Bauer BG 36', nameZh: '寶娥 BG 36 鑽孔樁機', category: 'bored-pile', categoryEn: 'Bored Pile Machines', categoryZh: '鑽孔樁機', brand: 'Bauer', model: 'BG 36', active: true },
  { id: 'plant-081', type: 'bored-pile', nameEn: 'Bauer BG 46', nameZh: '寶娥 BG 46 鑽孔樁機', category: 'bored-pile', categoryEn: 'Bored Pile Machines', categoryZh: '鑽孔樁機', brand: 'Bauer', model: 'BG 46', active: true },
  { id: 'plant-082', type: 'bored-pile', nameEn: 'Liebherr LRB 255', nameZh: '利勃海爾 LRB 255 鑽孔樁機', category: 'bored-pile', categoryEn: 'Bored Pile Machines', categoryZh: '鑽孔樁機', brand: 'Liebherr', model: 'LRB 255', active: true },
  { id: 'plant-083', type: 'bored-pile', nameEn: 'Soilmec SF-70', nameZh: 'Soilmec SF-70 鑽孔樁機', category: 'bored-pile', categoryEn: 'Bored Pile Machines', categoryZh: '鑽孔樁機', brand: 'Soilmec', model: 'SF-70', active: true },
  // Oscillators
  { id: 'plant-090', type: 'oscillator', nameEn: 'Leffer RDM 1500', nameZh: 'Leffer RDM 1500 全迴轉式套管機', category: 'oscillator', categoryEn: 'Oscillators', categoryZh: '全迴轉式套管機', brand: 'Leffer', model: 'RDM 1500', active: true },
  { id: 'plant-091', type: 'oscillator', nameEn: 'Bauer BG 36 + OSC', nameZh: '寶娥 BG 36+OSC 全迴轉式套管機', category: 'oscillator', categoryEn: 'Oscillators', categoryZh: '全迴轉式套管機', brand: 'Bauer', model: 'BG 36 + OSC', active: true },
  { id: 'plant-092', type: 'oscillator', nameEn: 'Mait HR 260', nameZh: 'Mait HR 260 全迴轉式套管機', category: 'oscillator', categoryEn: 'Oscillators', categoryZh: '全迴轉式套管機', brand: 'Mait', model: 'HR 260', active: true },
  // Grabbers
  { id: 'plant-100', type: 'grabber', nameEn: 'Liebherr HS 8040', nameZh: '利勃海爾 HS 8040 抓斗', category: 'grabber', categoryEn: 'Grabbers', categoryZh: '抓斗', brand: 'Liebherr', model: 'HS 8040', active: true },
  { id: 'plant-101', type: 'grabber', nameEn: 'Soilmec SG-40', nameZh: 'Soilmec SG-40 抓斗', category: 'grabber', categoryEn: 'Grabbers', categoryZh: '抓斗', brand: 'Soilmec', model: 'SG-40', active: true },
  // Generators
  { id: 'plant-110', type: 'generator', nameEn: 'Caterpillar DE175', nameZh: 'CAT DE175 發電機', category: 'generator', categoryEn: 'Generators', categoryZh: '發電機', brand: 'Caterpillar', model: 'DE175', active: true },
  { id: 'plant-111', type: 'generator', nameEn: 'Caterpillar DE400', nameZh: 'CAT DE400 發電機', category: 'generator', categoryEn: 'Generators', categoryZh: '發電機', brand: 'Caterpillar', model: 'DE400', active: true },
  { id: 'plant-112', type: 'generator', nameEn: 'Cummins 200 kVA', nameZh: '康明斯 200 kVA 發電機', category: 'generator', categoryEn: 'Generators', categoryZh: '發電機', brand: 'Cummins', model: '200 kVA', active: true },
  { id: 'plant-113', type: 'generator', nameEn: 'Cummins 500 kVA', nameZh: '康明斯 500 kVA 發電機', category: 'generator', categoryEn: 'Generators', categoryZh: '發電機', brand: 'Cummins', model: '500 kVA', active: true },
  // Pumps
  { id: 'plant-120', type: 'pump', nameEn: 'Honda WB20', nameZh: '本田 WB20 抽水機', category: 'pump', categoryEn: 'Pumps', categoryZh: '抽水機', brand: 'Honda', model: 'WB20', active: true },
  { id: 'plant-121', type: 'pump', nameEn: 'Tsurumi KTZ55', nameZh: '鶴見 KTZ55 抽水機', category: 'pump', categoryEn: 'Pumps', categoryZh: '抽水機', brand: 'Tsurumi', model: 'KTZ55', active: true },
  // Concrete Pumps
  { id: 'plant-130', type: 'concrete-pump', nameEn: 'Putzmeister BSF 36Z', nameZh: '普茨邁斯特 BSF 36Z 混凝土泵', category: 'concrete-pump', categoryEn: 'Concrete Pump', categoryZh: '混凝土泵', brand: 'Putzmeister', model: 'BSF 36Z', active: true },
  { id: 'plant-131', type: 'concrete-pump', nameEn: 'Schwing S 36 SX', nameZh: '施維英 S 36 SX 混凝土泵', category: 'concrete-pump', categoryEn: 'Concrete Pump', categoryZh: '混凝土泵', brand: 'Schwing', model: 'S 36 SX', active: true },
  // Wheel Loaders
  { id: 'plant-140', type: 'wheel-loader', nameEn: 'CAT 950', nameZh: 'CAT 950 輪式裝載機', category: 'wheel-loader', categoryEn: 'Wheel Loaders', categoryZh: '輪式裝載機', brand: 'Caterpillar', model: '950', active: true },
  { id: 'plant-141', type: 'wheel-loader', nameEn: 'Komatsu WA320', nameZh: '小松 WA320 輪式裝載機', category: 'wheel-loader', categoryEn: 'Wheel Loaders', categoryZh: '輪式裝載機', brand: 'Komatsu', model: 'WA320', active: true },
  // Bulldozers
  { id: 'plant-150', type: 'bulldozer', nameEn: 'CAT D6', nameZh: 'CAT D6 推土機', category: 'bulldozer', categoryEn: 'Bulldozers', categoryZh: '推土機', brand: 'Caterpillar', model: 'D6', active: true },
  { id: 'plant-151', type: 'bulldozer', nameEn: 'Komatsu D65', nameZh: '小松 D65 推土機', category: 'bulldozer', categoryEn: 'Bulldozers', categoryZh: '推土機', brand: 'Komatsu', model: 'D65', active: true },
  // Concrete Mixers
  { id: 'plant-160', type: 'concrete-mixer', nameEn: 'Sany MC6N', nameZh: '三一 MC6N 混凝土攪拌機', category: 'concrete-mixer', categoryEn: 'Concrete Mixers', categoryZh: '混凝土攪拌機', brand: 'Sany', model: 'MC6N', active: true },
];

// ---- Constraints (PRD §3D) ----

export const seedConstraints: Constraint[] = [
  // Environmental
  { id: 'const-01', category: 'Environmental', categoryZh: '環境', nameEn: 'Low Headroom', nameZh: '低淨空', active: true },
  { id: 'const-02', category: 'Environmental', categoryZh: '環境', nameEn: 'Confined Space', nameZh: '密閉空間', active: true },
  { id: 'const-03', category: 'Environmental', categoryZh: '環境', nameEn: 'Extreme Weather', nameZh: '惡劣天氣', active: true },
  { id: 'const-04', category: 'Environmental', categoryZh: '環境', nameEn: 'High Temperature', nameZh: '高溫', active: true },
  { id: 'const-05', category: 'Environmental', categoryZh: '環境', nameEn: 'Heavy Rain / Typhoon', nameZh: '暴雨/颱風', active: true },
  // Logistical
  { id: 'const-10', category: 'Logistical', categoryZh: '物流', nameEn: 'Material Delay', nameZh: '物料延誤', active: true },
  { id: 'const-11', category: 'Logistical', categoryZh: '物流', nameEn: 'Site Access Issues', nameZh: '地盤出入口問題', active: true },
  { id: 'const-12', category: 'Logistical', categoryZh: '物流', nameEn: 'Tower Crane Downtime', nameZh: '塔吊停機', active: true },
  { id: 'const-13', category: 'Logistical', categoryZh: '物流', nameEn: 'Congestion / Overcrowding', nameZh: '擠迫', active: true },
  // Technical
  { id: 'const-20', category: 'Technical', categoryZh: '技術', nameEn: 'RFI Pending', nameZh: '待批核工程查詢', active: true },
  { id: 'const-21', category: 'Technical', categoryZh: '技術', nameEn: 'Design Conflict', nameZh: '設計衝突', active: true },
  { id: 'const-22', category: 'Technical', categoryZh: '技術', nameEn: 'Permit Issue', nameZh: '許可證問題', active: true },
  { id: 'const-23', category: 'Technical', categoryZh: '技術', nameEn: 'Drawing Revision', nameZh: '圖則修訂', active: true },
  // Resource
  { id: 'const-30', category: 'Resource', categoryZh: '資源', nameEn: 'Labour Shortage', nameZh: '人手不足', active: true },
  { id: 'const-31', category: 'Resource', categoryZh: '資源', nameEn: 'Plant Breakdown', nameZh: '機械故障', active: true },
  { id: 'const-32', category: 'Resource', categoryZh: '資源', nameEn: 'Material Shortage', nameZh: '物料短缺', active: true },
];

// ---- Weather Options (PRD §3E) ----

export const seedWeatherOptions: WeatherOption[] = [
  { id: 'wx-01', nameEn: 'Sunny', nameZh: '晴天', icon: '☀️', active: true, sortOrder: 1 },
  { id: 'wx-02', nameEn: 'Cloudy', nameZh: '多雲', icon: '⛅', active: true, sortOrder: 2 },
  { id: 'wx-03', nameEn: 'Overcast', nameZh: '陰天', icon: '☁️', active: true, sortOrder: 3 },
  { id: 'wx-04', nameEn: 'Light Rain', nameZh: '小雨', icon: '🌧️', active: true, sortOrder: 4 },
  { id: 'wx-05', nameEn: 'Heavy Rain', nameZh: '大雨', icon: '🌧️⛈️', active: true, sortOrder: 5 },
  { id: 'wx-06', nameEn: 'Amber Rainstorm Signal', nameZh: '黃色暴雨警告', icon: '🟡🌧️', active: true, sortOrder: 6, isSignal: true, severity: 'amber' },
  { id: 'wx-07', nameEn: 'Red Rainstorm Signal', nameZh: '紅色暴雨警告', icon: '🔴🌧️', active: true, sortOrder: 7, isSignal: true, severity: 'red' },
  { id: 'wx-08', nameEn: 'Black Rainstorm Signal', nameZh: '黑色暴雨警告', icon: '⚫🌧️', active: true, sortOrder: 8, isSignal: true, severity: 'black' },
  { id: 'wx-09', nameEn: 'Thunderstorm', nameZh: '雷暴', icon: '⛈️', active: true, sortOrder: 9 },
  { id: 'wx-10', nameEn: 'Typhoon Signal No.1', nameZh: '颱風一號信號', icon: '🌀', active: true, sortOrder: 10 },
  { id: 'wx-11', nameEn: 'Typhoon Signal No.3', nameZh: '颱風三號信號', icon: '🌀', active: true, sortOrder: 11 },
  { id: 'wx-12', nameEn: 'Typhoon Signal No.8+', nameZh: '颱風八號或以上信號', icon: '🌀🔴', active: true, sortOrder: 12 },
  { id: 'wx-13', nameEn: 'Hot Weather Warning', nameZh: '炎熱天氣警告', icon: '🌡️', active: true, sortOrder: 13 },
  { id: 'wx-14', nameEn: 'Cold Weather Warning', nameZh: '寒冷天氣警告', icon: '❄️', active: true, sortOrder: 14 },
  { id: 'wx-15', nameEn: 'Foggy / Low Visibility', nameZh: '有霧/能見度低', icon: '🌫️', active: true, sortOrder: 15 },
  { id: 'wx-16', nameEn: 'Windy', nameZh: '大風', icon: '💨', active: true, sortOrder: 16 },
];

// ---- Demo Sites (3 HK construction projects) ----

export const seedSites: Site[] = [
  { id: 'site-01', nameEn: 'Chun Wo - Kai Tak', nameZh: '春沃 - 啟德', projectCode: 'KT-001', active: true, standardProductiveHours: 8.5, addressEn: 'Kai Tak Development Area, Kowloon', addressZh: '九龍啟德發展區' },
  { id: 'site-02', nameEn: 'Chun Wo - Tuen Mun', nameZh: '春沃 - 屯門', projectCode: 'TM-002', active: true, standardProductiveHours: 8.5, addressEn: 'Tuen Mun Area, New Territories', addressZh: '新界屯門區' },
  { id: 'site-03', nameEn: 'Chun Wo - HKCEC', nameZh: '春沃 - 會展', projectCode: 'WNC-003', active: true, standardProductiveHours: 8.5, addressEn: 'Wan Chai, Hong Kong Island', addressZh: '香港島灣仔' },
];
