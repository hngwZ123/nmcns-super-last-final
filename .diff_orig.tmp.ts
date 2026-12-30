import fs from 'node:fs';
import path from 'node:path';
import { SEED_ZINE } from './src/data/seedZine';
import { WEEK_META, CLOSER_LOOK_EN, CONCLUSION_EN, UI_TEXT } from './src/i18n/translations';
import { BEHIND_THE_SCENES_NOTES } from './src/utils/behindTheScenes';
import { ASSIGNMENT_PULL_QUOTES } from './src/utils/formatters';

const dir = path.join('public', 'assets', 'aistudio');
const FILE_MAP: Record<string, string> = {
  '00': '00_MUC_LUC_TONG_HOP_33fa8eeb.txt',
  '01': '01_Trang_bia_Cover_a885b6e0.txt',
  '02': '02_Gioi_thieu_Ho_so_About_551796c9.txt',
  '03': '03_Lo_trinh_va_Ban_do_tien_do_Roadmap_Heatmap_cb63526f.txt',
  '04': '04_Du_an_Danh_sach_va_Ghi_chu_Projects_9eabfc60.txt',
  '05': '05_Tuan_01_Quan_ly_tep_tin_Windows_6300bb4d.txt',
  '06': '06_Tuan_02_Tim_kiem_va_Danh_gia_nguon_hoc_thuat_6fc369d0.txt',
  '07': '07_Tuan_03_Ky_nang_Viet_Prompt_R-C-T-E_3930336d.txt',
  '08': '08_Tuan_04_Cong_tac_so_Nhom_38_279502e7.txt',
  '09': '09_Tuan_05_Sang_tao_Infographic_voi_AI_1d609e13.txt',
  '10': '10_Tuan_06_Dao_duc_va_Su_dung_AI_co_trach_nhiem_143fd396.txt',
  '11': '11_Tuan_07_Hoc_lieu_ngoai_ngu_ca_nhan_hoa_AI_c2c91412.txt',
  '12': '12_Ket_luan_Thu_tri_an_va_Lien_he_Conclusion_d76e65c9.txt',
  '13': '13_Thu_muc_Tep_bai_tap_va_Xuat_PDF_Files_Export_cf276bcb.txt',
  '14': '14_Dieu_huong_Phim_tat_va_Am_thanh_UI_Audio_a5a5e7af.txt',
  '15': '15_Mystery_Box_va_Ban_do_3D_b01ea0a1.txt',
  '16': '16_Tu_dien_thuat_ngu_Glossary_2a6d604c.txt',
};
const read = (k: string) => fs.readFileSync(path.join(dir, FILE_MAP[k]), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');

const txtCache: Record<string, string> = {};
for (const k of Object.keys(FILE_MAP)) txtCache[k] = read(k);

const check = (label: string, k: string, val: string) => {
  if (!txtCache[k].includes(val.trim())) {
    console.log(`DIFF [${k}] ${label}\n  CURRENT: ${JSON.stringify(val)}`);
  }
};

// 02
check('profile.bioPara1', '02', SEED_ZINE.profile.bioPara1);
check('profile.bioPara2', '02', SEED_ZINE.profile.bioPara2);
check('profile.closingQuote', '02', SEED_ZINE.profile.closingQuote);
check('UI_TEXT.vi.about.bio1', '02', UI_TEXT.vi.about.bio1);
check('UI_TEXT.vi.about.bio2', '02', UI_TEXT.vi.about.bio2);
check('UI_TEXT.en.about.bio1', '02', UI_TEXT.en.about.bio1);
check('UI_TEXT.en.about.bio2', '02', UI_TEXT.en.about.bio2);
for (const t of SEED_ZINE.closerLookTabs) check(`closerLookTabs.${t.id}.body`, '02', t.body);
for (const [id, v] of Object.entries(CLOSER_LOOK_EN)) check(`CLOSER_LOOK_EN.${id}.body`, '02', v.body);

// 05-11
const weekKeys = ['05', '06', '07', '08', '09', '10', '11'];
SEED_ZINE.projects.forEach((p, idx) => {
  const wk = weekKeys[idx];
  check(`p[${idx}].subtitle`, wk, p.subtitle);
  check(`p[${idx}].questionHeadline`, wk, p.questionHeadline);
  check(`p[${idx}].resultNote`, wk, p.resultNote);
  check(`p[${idx}].obstacleNote`, wk, p.obstacleNote);
  check(`p[${idx}].handlingNote`, wk, p.handlingNote);
  check(`p[${idx}].transferBody`, wk, p.transferBody);
  const wm = WEEK_META.find(w => w.projectId === p.id);
  if (wm) {
    check(`WEEK_META.${p.id}.enSubtitle`, wk, wm.enSubtitle);
    check(`WEEK_META.${p.id}.enTask`, wk, wm.enTask);
    check(`WEEK_META.${p.id}.enResult`, wk, wm.enResult);
    check(`WEEK_META.${p.id}.enObstacle`, wk, wm.enObstacle);
    check(`WEEK_META.${p.id}.enHandling`, wk, wm.enHandling);
  }
  const bts = BEHIND_THE_SCENES_NOTES[p.id];
  if (bts) {
    for (const l of ['vi', 'en'] as const) {
      check(`BTS.${p.id}.${l}.surprising`, '04', bts[l].surprising);
      check(`BTS.${p.id}.${l}.timeConsuming`, '04', bts[l].timeConsuming);
      check(`BTS.${p.id}.${l}.takeaway`, '04', bts[l].takeaway);
    }
  }
  const pq = ASSIGNMENT_PULL_QUOTES[p.id];
  if (pq) {
    check(`PULL.${p.id}.vi`, '04', pq.vi);
    check(`PULL.${p.id}.en`, '04', pq.en);
  }
});

// 12
for (const c of SEED_ZINE.conclusionCards) check(`conclusionCards.${c.id}.body`, '12', c.body);
for (const [id, v] of Object.entries(CONCLUSION_EN)) check(`CONCLUSION_EN.${id}.body`, '12', v.body);
check('UI_TEXT.vi.conclusion.plateQuote', '12', UI_TEXT.vi.conclusion.plateQuote);
check('UI_TEXT.vi.gratitude.para1', '12', UI_TEXT.vi.gratitude.para1);
check('UI_TEXT.vi.gratitude.para2', '12', UI_TEXT.vi.gratitude.para2);
check('UI_TEXT.en.gratitude.para1', '12', UI_TEXT.en.gratitude.para1);
check('UI_TEXT.en.gratitude.para2', '12', UI_TEXT.en.gratitude.para2);

// 13
check('UI_TEXT.vi.files.subtitle', '13', UI_TEXT.vi.files.subtitle);
check('UI_TEXT.en.files.subtitle', '13', UI_TEXT.en.files.subtitle);

// 15
const mb = fs.readFileSync('src/components/zine/MysteryBoxView.jsx', 'utf8');
for (const m of mb.match(/descriptionOpen:\s*(['"`])((?:\\.|(?!\1).)*)\1/g) || []) {
  const inner = m.replace(/^descriptionOpen:\s*['"`]/, '').replace(/['"`]$/, '').replace(/\\'/g, "'");
  check('MysteryBox.descriptionOpen', '15', inner);
}
const f3d = fs.readFileSync('src/components/Folio3dNoticeModal.tsx', 'utf8');
for (const p of f3d.match(/<p[^>]*>([\s\S]*?)<\/p>/g) || []) {
  const txt = p.replace(/<[^>]+>/g, '').replace(/\{' '\}/g, ' ').replace(/&apos;/g, "'").replace(/\s+/g, ' ').trim();
  if (txt.startsWith('{isEn')) continue;
  check('F3D.p', '15', txt);
}
