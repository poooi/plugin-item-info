import i18next, { type i18n as I18nInstance } from 'i18next'

import enUS from '../i18n/en-US.json'
import jaJP from '../i18n/ja-JP.json'
import koKR from '../i18n/ko-KR.json'
import zhCN from '../i18n/zh-CN.json'
import zhTW from '../i18n/zh-TW.json'

export const LANGUAGES = ['en-US', 'ja-JP', 'ko-KR', 'zh-CN', 'zh-TW'] as const

export type Language = (typeof LANGUAGES)[number]

export const isLanguage = (value: unknown): value is Language =>
  typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value)

// Sample poi `resources` translations for fixture equipment, ships, and areas
// so localized Storybook stories render realistic translated names.
const resourceEnUS: Record<string, string> = {
  '12.7cm連装砲': '12.7cm Twin Gun Mount',
  '20.3cm(3号)連装砲': '20.3cm (No.3) Twin Gun Mount',
  '46cm三連装砲': '46cm Triple Gun Mount',
  '61cm五連装(酸素)魚雷': '61cm Quintuple (Oxygen) Torpedo Mount',
  '零式艦戦52型': 'Type 0 Fighter Model 52',
  '烈風': 'Reppuu',
  '試製秋水': 'Prototype Shuusui',
  '三式水中探信儀': 'Type 3 Active SONAR',
  '22号対水上電探': 'Type 22 Surface Radar',
  '小口径主砲': 'Small Caliber Main Gun',
  '中口径主砲': 'Medium Caliber Main Gun',
  '大口径主砲': 'Large Caliber Main Gun',
  '魚雷': 'Torpedo',
  '艦上戦闘機': 'Carrier-based Fighter',
  '局地戦闘機': 'Land-based Fighter',
  'ソナー': 'Sonar',
  '小型電探': 'Small Radar',
  '吹雪改二': 'Fubuki Kai Ni',
  '綾波改二': 'Ayanami Kai Ni',
  '大和改二': 'Yamato Kai Ni',
  '赤城改二': 'Akagi Kai Ni',
  '北上改二': 'Kitakami Kai Ni',
  '第一航空隊': '1st Air Corps',
  '南西海域': 'Nansei Area',
}

const resourceZhCN: Record<string, string> = {
  '12.7cm連装砲': '12.7cm连装炮',
  '20.3cm(3号)連装砲': '20.3cm(3号)连装炮',
  '46cm三連装砲': '46cm三连装炮',
  '61cm五連装(酸素)魚雷': '61cm五连装(酸素)鱼雷',
  '零式艦戦52型': '零式舰战52型',
  '烈風': '烈风',
  '試製秋水': '试制秋水',
  '三式水中探信儀': '三式水中探信仪',
  '22号対水上電探': '22号对水上电探',
  '小口径主砲': '小口径主炮',
  '中口径主砲': '中口径主炮',
  '大口径主砲': '大口径主炮',
  '魚雷': '鱼雷',
  '艦上戦闘機': '舰上战斗机',
  '局地戦闘機': '局地战斗机',
  'ソナー': '声呐',
  '小型電探': '小型电探',
  '吹雪改二': '吹雪改二',
  '綾波改二': '绫波改二',
  '大和改二': '大和改二',
  '赤城改二': '赤城改二',
  '北上改二': '北上改二',
  '第一航空隊': '第一航空队',
  '南西海域': '南西海域',
}

const resourceKoKR: Record<string, string> = {
  '12.7cm連装砲': '12.7cm 연장포',
  '20.3cm(3号)連装砲': '20.3cm (3호) 연장포',
  '46cm三連装砲': '46cm 삼연장포',
  '61cm五連装(酸素)魚雷': '61cm 오연장(산소)어뢰',
  '零式艦戦52型': '영식함전 52형',
  '烈風': '렛푸',
  '試製秋水': '시제 슈스이',
  '三式水中探信儀': '3식 수중탐신의',
  '22号対水上電探': '22호 대수상전탐',
  '小口径主砲': '소구경주포',
  '中口径主砲': '중구경주포',
  '大口径主砲': '대구경주포',
  '魚雷': '어뢰',
  '艦上戦闘機': '함상전투기',
  '局地戦闘機': '국지전투기',
  'ソナー': '소나',
  '小型電探': '소형전탐',
  '吹雪改二': '후부키 개2',
  '綾波改二': '아야나미 개2',
  '大和改二': '야마토 개2',
  '赤城改二': '아카기 개2',
  '北上改二': '키타카미 개2',
  '第一航空隊': '제1항공대',
  '南西海域': '남서해역',
}

const resourceJaJP: Record<string, string> = Object.fromEntries(
  Object.keys(resourceEnUS).map((key) => [key, key]),
)

const resources = {
  'en-US': { 'poi-plugin-item-info': enUS, resources: resourceEnUS },
  'ja-JP': { 'poi-plugin-item-info': jaJP, resources: resourceJaJP },
  'ko-KR': { 'poi-plugin-item-info': koKR, resources: resourceKoKR },
  'zh-CN': { 'poi-plugin-item-info': zhCN, resources: resourceZhCN },
  'zh-TW': { 'poi-plugin-item-info': zhTW, resources: resourceZhCN },
}

export const i18n: I18nInstance = i18next.createInstance()

i18n.init({
  defaultNS: 'poi-plugin-item-info',
  fallbackLng: 'en-US',
  initAsync: false,
  interpolation: { escapeValue: false },
  lng: 'en-US',
  ns: ['poi-plugin-item-info', 'resources'],
  resources,
})

export const setLanguage = (language: Language) => {
  if (i18n.language !== language) {
    void i18n.changeLanguage(language)
  }
}

// Reproduces poi's host key normalization (`escapeI18nKey` in views/utils/tools.ts).
export const escapeI18nKey = (key: string): string =>
  key.replace(/\.\W/g, '').replace(/\.$/, '').replace(/:\s/g, '').replace(/:$/, '')

export const normalizeResourceKeys = (
  resource: Record<string, string>,
): Record<string, string> => {
  const out: Record<string, string> = {}
  for (const [key, value] of Object.entries(resource)) {
    out[escapeI18nKey(key)] = value
  }
  return out
}

export default i18n
