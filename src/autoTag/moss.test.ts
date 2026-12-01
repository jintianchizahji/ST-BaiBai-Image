import { describe, expect, it } from 'vitest';
import { mossPromptValues } from '@/backends/comfyui';
import { describeEntryForNl, isLegacyNl, isNonEnglishNl, parseConvertedNl } from '@/autoTag/charAnchors';
import { DEFAULT_MOSS_SPEC, MOSS_THINKING_NOTE } from '@/autoTag/mossSpec';
import { backendPromptSpec } from '@/autoTag/prompt';
import { settings, type AutoTagSettings } from '@/state/settings';

/** 【bcy】MOSS 纯自然语言风格 */
describe('MOSS 纯自然语言', () => {
  const base = { prompt: '1girl, cowboy shot, 小雪', nl: 'A cowboy shot of a girl.', negative_prompt: 'bad hands', seed: 1 };

  it('工作流有 %nl% 时 %prompt% 置空、nl 原样', () => {
    expect(mossPromptValues(base, true)).toMatchObject({ prompt: '', nl: 'A cowboy shot of a girl.', negative_prompt: 'bad hands' });
  });

  it('只有 %prompt% 时把 nl 放进 %prompt%', () => {
    expect(mossPromptValues(base, false)).toMatchObject({ prompt: 'A cowboy shot of a girl.', nl: '' });
  });

  it('nl 为空时回落 tag,避免空提示词', () => {
    expect(mossPromptValues({ ...base, nl: '  ' }, true)).toEqual({ ...base, nl: '  ' });
  });

  it('backendPromptSpec:nlOnly 用 MOSS 规范,自定义优先', () => {
    const saved = settings.defaultBackend;
    try {
      settings.defaultBackend = 'comfyui';
      const options = { prompts: { mossSpec: '' } } as unknown as AutoTagSettings;
      expect(backendPromptSpec(options, true, false, true)).toBe(DEFAULT_MOSS_SPEC.trim());
      const custom = { prompts: { mossSpec: '我的 MOSS 规范' } } as unknown as AutoTagSettings;
      expect(backendPromptSpec(custom, true, false, true)).toBe('我的 MOSS 规范');
    } finally {
      settings.defaultBackend = saved;
    }
  });

  it('角色外貌 nl:素材不含服装,解析宽容', () => {
    const line = describeEntryForNl({
      name: '小雪',
      fields: { fandom: '', sex: '1girl', hair: 'long black hair', eyes: 'blue eyes', skin: '', body: '', extra: '', outfit: 'school uniform' },
      raw: '',
      desc: '黑长直',
    });
    expect(line).toContain('hair');
    expect(line).toContain('long black hair');
    expect(line).not.toContain('school uniform');
    expect(line).toContain('黑长直');
    expect(parseConvertedNl('<thinking>x</thinking>```json\n{"小雪":"A girl with long black hair."}\n```')).toEqual({
      小雪: 'A girl with long black hair.',
    });
  });

  it('isNonEnglishNl:中文外貌判为不合格,角色名本身是中文不算', () => {
    expect(isNonEnglishNl('小雪', '一个黑色长发、蓝眼睛的少女')).toBe(true);
    expect(isNonEnglishNl('小雪', '小雪, a girl with long black hair and blue eyes.')).toBe(false);
    expect(isNonEnglishNl('Alice', 'A girl with long blonde hair.')).toBe(false);
  });

  it('bcy.19 isLegacyNl:库句必须 She/He 开头的完整句,旧的半句/带名字的要重写', () => {
    expect(isLegacyNl('She is a petite young woman with long black hair and amber eyes.')).toBe(false);
    expect(isLegacyNl('He has short messy brown hair and gray eyes.')).toBe(false);
    expect(isLegacyNl('A girl with long black hair and blue eyes.')).toBe(true);
    expect(isLegacyNl('小雪, a girl with long black hair.')).toBe(true);
    expect(isLegacyNl('Kasumi from Blue Archive, a girl with long black hair.')).toBe(true);
    expect(isLegacyNl('Shelly is a girl.')).toBe(true);
    expect(isLegacyNl('')).toBe(false);
  });

  it('bcy.19~20 MOSS 规范:库句整句照抄、第一句带取景、nl 不写角色名、多人按人分块与防串味', () => {
    expect(DEFAULT_MOSS_SPEC).toContain('原样整句照抄');
    expect(DEFAULT_MOSS_SPEC).toContain('framed from the waist up');
    expect(DEFAULT_MOSS_SPEC).toContain('nl 里不写任何角色名');
    expect(DEFAULT_MOSS_SPEC).not.toContain('Kasumi from Blue Archive');
    expect(DEFAULT_MOSS_SPEC).not.toContain('改写成 She has');
    expect(DEFAULT_MOSS_SPEC).toContain('按角色分块');
    expect(DEFAULT_MOSS_SPEC).toContain('He is a young woman');
    expect(DEFAULT_MOSS_SPEC).toContain('半身/特写禁止写全身姿势词');
    expect(DEFAULT_MOSS_SPEC).toContain('半脱/露胸简化规则');
    expect(DEFAULT_MOSS_SPEC).toContain('3 人及以上同框');
    expect(MOSS_THINKING_NOTE).toContain('取景');
    expect(MOSS_THINKING_NOTE).toContain('按角色分块');
  });
});
