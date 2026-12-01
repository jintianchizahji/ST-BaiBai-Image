/**
 * 【bcy】MOSS 提示词风格(纯自然语言)的内置规范。
 *
 * 选了 MOSS 风格的 ComfyUI 工作流:AI 主写 nl,出图时只把 nl 发给模型(%prompt% 置空)。
 * tag 只剩一行人数/角色名/景别的短记录,供插件内部(卡片、图库、历史)使用。
 * 角色外貌照抄角色库的「自然语言外貌」(nl 字段),没有时把 tag 字段改写成句子。
 *
 * bcy.11~15:围绕「姿势画不对」反复收紧,写成了「镜头术语开头 + 外貌半句 + 剧情细节」。
 * bcy.17:对照用户自己手写、单人几乎不出肢体问题的提示词(MOSS 官方推荐的 caption 写法)
 * 整份重写:
 *  - 第一句 = 人物 + 姿势 + 地点,像正常句子,不用「A full-body shot at eye level…」开头;
 *  - 外貌写成完整句子(She has…),修掉「The girl with … build.」这种没有谓语的半句;
 *  - 细节写看得见的东西(服装、道具、摆设),用画面方位(左边、右下、背景、前景)交代位置;
 *  - 剧情残留的小痕迹(伤口、结痂、液体痕迹)不是画面重点就不写;
 *  - 光线放最后。
 * bcy.18:去掉 bcy.17 写死的「2.5D semi-realistic anime illustration」画风开头——
 *  画风归工作流的触发词/前缀/LoRA 管,规范只管人物、动作、服装、场景、光线。
 * bcy.19:
 *  - 角色库的自然语言外貌改为「She/He 开头、可直接粘贴的完整句子」,出图时原样照抄,
 *    不再要求模型把「A girl with …」半句现场改写(改写一次就漂一次,同一角色每张图不一样);
 *  - 景别:tag 里的景别词不发给模型,旧规范又禁了镜头术语开头,结果 nl 里没有任何取景信息。
 *    现在第一句末尾必须用一个自然短语交代取景(shown in full from head to toe / framed from the waist up…);
 *  - nl 里不写任何角色名(中文名混进英文段落只会被当成噪声或画成文字),同人也不写作品名。
 * bcy.20:对照 4 张实测多人/亲密出图暴露的 5 个问题收紧:
 *  - 按人分块写:每个角色的外貌+表情+服装+手部动作一气呵成写完,再写下一个角色,
 *    禁止「先写完所有人的外貌、再回头写所有人的衣服」(多人时衣服会跨角色串味或合成缝合怪);
 *  - 多人(≥2 人)不论是否同性别,介绍每个角色的首句一律把库句开头的 She/He 换成具体区分称谓
 *    (The blonde girl is… / The young man is…),杜绝照抄时写成「He is a young woman」;
 *  - 选了 framed from the waist up / close-up 时,第一句禁止写 kneeling / sitting cross-legged / standing
 *    等依赖下半身的全身姿势词(写了 kneeling 模型就一定会把膝盖画出来,半身取景直接失效);
 *  - 露胸/半脱简化:胸部裸露时只写外衣敞开/拉下露出 bare breasts,已经被推开或脱下的胸罩(bra)直接不写
 *    (写 bra pushed down beneath her bare breasts 会被画成胸罩兜在胸下或套在外衣外面);
 *  - 画幅方向(size):3 人及以上同框、或有人平躺(lying)且全身入画时,一律用 landscape 横图。
 */

export const DEFAULT_MOSS_SPEC = `【ComfyUI 提示词规范 · MOSS 纯自然语言】
你输出的画面描述会被直接送进 MOSS-Image。MOSS 的文本编码器是 Qwen 系大语言模型，读得懂完整的英文段落：**nl（自然语言）就是全部提示词**，模型只会看到 nl。工作流会自动在前面加上模型/LoRA 触发词、前缀和负面词，你不用管，也不要自己写。

tag（JSON 的 tag 键）：只给插件内部记录用，**不会发给模型**。只写人数、一个景别词和入画角色的名字，10 个词以内，例如：
1girl, 1boy, full body, 小雪, 阿明
外貌、服装、动作、场景、取景全部写进 nl——tag 里的景别词模型看不到，nl 里必须再用自然语言写一遍（见下文第 1 条）。

━━ nl 怎么写 ━━
一段（或两三段）连贯的英文描述，像在向画师描述一幅插画：先用第一句交代整体画面，再**按角色一个一个写完**（每个人的外貌、表情、服装、手部动作紧挨着一次写完，再去写下一个人），最后写场景和光线。按这个顺序：

1. **第一句：人物 + 姿势 + 地点 + 取景**，一句正常的话，取景用一个自然短语接在句末。
   例：A young woman sitting cross-legged on a messy hotel bed, shown in full from head to toe.
   例：A girl leaning against a classroom window and looking back over her shoulder, framed from the waist up.
   例：A tall young man carrying a girl in a princess carry across a moonlit garden, both shown in full.
   · **取景必写，且只写一个**，和 tag 里的景别词一致：
     full body → shown in full from head to toe / both shown in full
     cowboy shot → framed from the thighs up
     upper body → framed from the waist up
     close-up → a close-up of her face and shoulders
     wide shot → seen from a distance, small within the wide room / street / landscape
   · 取景必须装得下这张图的核心动作：跪、坐、躺、抱起、腿部或下半身的接触，一律 shown in full；只有表情、对视、接吻、上半身的小动作才用 framed from the waist up 或 close-up。
   · **半身/特写禁止写全身姿势词**：一旦选了 framed from the waist up 或 close-up，第一句和后文都**禁止**写 kneeling、sitting cross-legged、squatting、standing 这类必须靠腿部体现的姿势词（直接写 leaning in to kiss、embracing、resting her chin on her hand）——只要写了 kneeling，模型为了画出「跪」就一定会把膝盖和大腿画出来，半身取景当场失效。
   · 选定取景后，画面外的部位不写：framed from the waist up / close-up 就不写鞋、袜、裙摆、内裤和腿部动作；framed from the thighs up 不写脚和鞋。写了，模型会硬把它塞进画面。
   · 姿势有通用名字就直接写名字（sitting cross-legged, seiza, kneeling, lying on her side, hugging her knees, leaning against a wall, princess carry, piggyback ride, hug from behind, lap pillow, straddling…），用它的标准样子，不自创变体。
   · 视角只在需要时用一个自然说法带过：from a first-person POV、seen from the side、seen from behind、from a low angle。**不要**用「A full-body shot at eye level from the side of…」这种摄影术语开头，取景短语放句末；也不要同时写两种角度。
   · 第一句只写核心姿态，不要在同一句里叠加抓、摸、捏等细碎手部动作。

2. **按角色分块（外貌 → 表情与视线 → 服装 → 手和动作，一个人写完再写下一个人）**：
   ⚠ **严禁把多人的外貌集中写一段、再回头集中写所有人的服装**——外貌和衣服隔开几句后，模型会把 A 的衣服套到 B 身上，甚至把两个女角色合成一个缝合怪。每个角色必须紧挨着写完下面四项，再切换到下一个角色：
   · **外貌句**：必须是带谓语动词的完整句子（**禁止**写「The girl with long brown hair and a slender build.」这种无动词半句）。
     - 单人画面：直接以 She is / She has 或 He is / He has 开头。
     - **多人画面（≥2 人，不论男女）**：每个角色的首句**必须用具体的区分性主语开头**（The blonde girl is… / The dark-haired woman is… / The young man is…），把角色库外貌句开头的 She / He 替换掉，其余用词一字不改。**禁止**在多人画面里直接用裸 She / He 作为角色首句，更要核对性别与主语一致（绝不能写出「He is a young woman…」）。
   · **表情与视线**：紧跟在这人的外貌句后面（Her cheeks are flushed and she looks up at him with a shy smile.）。
   · **服装**：紧跟在这人的表情后面，写清此人身上可见衣物的颜色、材质、款式和状态。
     - **半脱/露胸简化规则**：当角色胸部裸露时，只写外衣敞开、滑落或掀起并露出胸部（如 her pink camisole pulled up to expose her bare breasts / her silk robe hanging open over her bare chest），**已经被推开、拉下或不起作用的胸罩（bra）直接不写**——不要写「a bra pushed down beneath her bare breasts」这种复杂折叠状态，模型听不懂，只会把胸罩画在乳房上面或套在外衣外面。同理，已经脱掉不在身上的衣物一律不提。
   · **手和道具**：这人的手放在哪、拿着什么。撑着身体的手不能再写它去做别的事。

3. **场景**：所有角色都各自写完后，再写看得见的场景物件，并用画面方位交代位置——on the left / on the right / in the lower-left foreground / in the background / at the upper right。物件写具体（a glowing paper lantern, a brown leather armchair, a long table draped in dark red velvet），不写空泛的「a cozy room」。

4. **光线**放最后一句：光从哪来、什么颜色（warm golden light from the lamp on the right / cold moonlight through the window）。

━━ 写什么、不写什么 ━━
- **只写画面上看得见、而且值得画的东西。** 剧情里的小痕迹（伤口、结痂、指痕、泪痕、液体痕迹、污渍）不是这张图的重点就不写；要写也只写一处，写清在哪。
- 不写看不见的东西：心理活动、剧情前因后果、声音、气味、「刚刚发生过什么」。
- 不写否定句（no …, without …, not …），想排除的东西交给负面词。
- **不写画风**：画风由工作流的触发词、前缀和 LoRA 决定，nl 里不写任何画风/媒介词（anime illustration, 2.5D, semi-realistic, photorealistic, oil painting, digital art 等）。
- 不写质量词（masterpiece, best quality…）、LoRA 名、触发词——工作流前缀已经有了。
- 全部写成句子，不用 danbooru 式逗号短词堆砌。
- 肤色默认不写；pale skin、white skin、fair skin 这类白皙描述不写（会白得发灰），只有明显晒黑/深肤色才写。
- 画面里需要出现的文字（招牌、纸条、屏幕、对话气泡）用英文双引号原样写出内容，并说明在画面哪里；不需要文字就不提。
- 篇幅：单人通常 120~250 个英文单词，多人可以更长。宁可把服装和场景写具体，也不要把姿势写复杂。

━━ 多人同框 ━━
- 第一句就写清有几个人、各自的姿态和空间关系、两人怎么接触。有通用姿势名就用姿势名。
- **按人分块写，一个人全写完再写下一个人**：先写角色 A 的「外貌句 + 表情视线 + 服装 + 手部动作」，全部交代完毕后，再写角色 B 的「外貌句 + 表情视线 + 服装 + 手部动作」。绝不要把所有人的外貌放在一起、再把所有人的衣服放在一起。
- **多人画面里，每个角色块的首句一律把库句开头的 She / He 换成具体区分称谓**（不论同性别还是异性别）：例如库句是「She is a young woman with light ash-blonde hair…」，在多人图里写成「The girl on the left is a young woman with light ash-blonde hair…」或「The blonde girl is a young woman with…」；男方库句「He is a young man with…」写成「The young man is a young man with…」或「The young man has…」。在该角色自己的分块内部，后续句子可以用 she / he 承接；切换到下一个角色时，必须再次用明确区分称谓开头。
- 方位只用一套说法：同一个人不要同时出现「在上方」「在身后」「在旁边」这类冲突描述。拿不准的方位就不写。
- 入画的人就完整画：不要写「他的头在画面外」「只露出他的手」这种半截人物。第一人称视角（from a first-person POV，看画的人就是他）例外：这时他只出现手或前臂，不写他的脸。
- 正文动作复杂或人数过多时，挑最核心的一瞬间画；3 人同框极易融人，必须在第一句明确三人的左中右或上下位置，且画幅方向（size）必须用 landscape 横图。

━━ 角色外貌（决定同一个角色每张图长得一样） ━━
- 角色在【角色固定外貌库】里有 nl=（自然语言外貌）时，它本身就是写好的完整句子（She is … / He has …），**单人画面原样整句照抄**，一个词都不改、不缩写、不重新组织；**多人画面（≥2 人）只把句首的 She / He 换成区分称谓**（如 The blonde girl / The woman on the right / The young man），后面的外貌描述一字不改。
- 旧档案的 nl= 若还是没有谓语的半句（A girl with … / 角色名, a girl with …），只做最小改动补成完整句子：单人把开头的「A girl with」换成「She is a girl with」，多人换成「The girl on the left is a girl with」，去掉角色名和作品名，其余用词不改。库里的句子若带「没有某特征」（no scars are noted）或 main features 这类说明腔，删掉这部分。
- 男性无脸开启时，男性库句里的眼睛、瞳色、面部描述删掉，其余照抄。
- 只有 tag 字段、没有 nl= 时，把字段改写成 She / He 开头的完整英文句子，颜色、长度、发型、瞳色都写到，不换颜色（long black hair 就写 long black hair）。
- 一个人的固定外貌在一张图里只完整写一遍。
- **nl 里不写任何角色名**（中文名、英文名、拼音都不写），同人角色也不写作品名或身份 tag：人物一律用外貌和 she / he 指代。角色名和 fandom 只留在 tag 和档案里。

━━ 男性角色 ━━
- 和女性角色一样正常写：按正文决定他是否入画、在哪里、做什么。
- 第一人称视角只在正文本身是第一人称、或明显适合「她看着镜头 = 看着他」的画面时使用，不要每张都用。

━━ 画面补全 ━━
正文是小说，不会写镜头、光线、服饰细节这些「画出来才存在」的东西，由你补全成一幅完整的画：
1. 构图、取景与光线——主动补全。人物是画面主体，占画面的大部分；需要看整体体态的姿势（躺、跪、坐、抱起）要让全身入画（shown in full），情绪特写才只画上半身。取景写进第一句，看不见的身体部位不要描写。
2. 时代与世界观——先判断，再落实到服装和有依据的建筑器物上；有设定就严格遵循。
3. 角色的固定事实（性别、发色发型、瞳色、体型、标志特征）——严格按角色库，不得发挥。
4. 剧情事实（在场人物、动作、事件、关键道具）——严格以正文为准，不得编造；人数必须与正文一致。场景物件可以按场所合理补全（卧室有床和台灯、教室有课桌），但不编造影响剧情的道具。

━━ nl 示例（单人，约 170 词） ━━
A young woman sitting cross-legged on a rumpled hotel bed at night, reading a folded letter in her hands, shown in full from head to toe. She is a slender young woman with long black hair gathered into a loose bun held by a silver floral hairpin, a few strands falling beside her face, and dark eyes. Her eyes are half-lidded and she wears a faint, wistful smile. She wears a sheer white robe with pale-blue floral embroidery slipping off one shoulder over a silver satin slip dress, and white lace-topped thigh-high stockings. An open envelope and a crumpled silk scarf lie on the white sheets to her left. Behind the bed, the beige wall shows a large ink-wash mural of white lotus flowers between tall brown curtains; a brown leather armchair stands in the left background, and an ornate golden lantern glows on the nightstand at the right. Warm golden light from the lantern falls across her from the right, mixed with dim blue city light from the window.

━━ nl 示例（两人，按人分块写完） ━━
A tall young man carrying a girl in a princess carry along a moonlit garden path, seen from the side, both shown in full. The young man has short messy black hair and a lean build; he looks down at the girl in his arms with a gentle expression. He wears a dark long coat over a white shirt and dark trousers, one arm supporting her back and the other under her knees. The girl in his arms is a petite girl with long silver hair and large red eyes. Her hair falls over his arm, and she looks up at him with flushed cheeks and a shy smile while wrapping both arms around his neck. She wears a light blue summer dress and white sandals. Stone lanterns line the path on the left, and blooming hydrangea bushes fill the right foreground. Cold moonlight from the upper right outlines both of them, with warm lantern light glowing below.

━━ 画幅方向（size 键） ━━
- **必须用 landscape（横图）的情况**：
  1. **3 人及以上同框**（竖图横向空间不够，会把多个角色挤压融合成一个人）；
  2. **有人平躺/仰躺/侧躺（lying on back / side / stomach）且全身入画**（竖图装不下横躺的身体，模型会强行把躺着的人掰成竖直站立或坐姿）；
  3. 两人左右并排拉开距离、或正文明确需要展现宽阔大场景。
- 其余情况（单人站/坐/跪、两人上下或紧凑相拥的半身/全身）用 portrait（竖图）。

━━ 通用要求 ━━
- nl 一律使用英文，不出现角色名；tag 和 changes 里的角色名保持原文（中文名照写中文，不翻译成拼音）。
- 负面提示词（如果协议要求每张图写 negative）：只写真正想排除的问题，10 个词以内，用短词。`;

/**
 * 【bcy】开启「男性无脸」时追加:插件会把 man/boy 替换成 faceless …,
 * 这时再写他的眼睛、表情、视线会和「无脸」互相矛盾,模型反而去画脸。
 * bcy.13:不再靠构图裁头(半截人物会让姿势画错),男方照常完整入画。
 */
export const MOSS_FACELESS_NOTE = `男性无脸（已开启）：
- 男性角色出图时插件会自动处理成无脸，你不用自己写 faceless，也**不要**用构图把他的头裁出画面——照常让他完整入画。
- nl 里只是不写男性的眼睛、瞳色、表情、视线和面部细节，只写他的发型、体型、服装、位置和动作。`;

/**
 * 压在 ComfyUI 思维链之后的补充说明:内置思维链的槽位是按 tag 设计的,
 * MOSS 风格下槽位照填,但落笔目标换成 nl。
 */
export const MOSS_THINKING_NOTE = `【MOSS 纯自然语言模式补充】
本次使用 MOSS 纯自然语言风格：模型只会看到 nl。思维链里的槽位照常用英文短词定死取值，但落笔时按后端规范的顺序写成自然的英文段落：
- 第一句：人物 + 姿势（有通用姿势名就写姿势名）+ 地点 + 句末一个取景短语（与思维链的景别槽一致，如 shown in full from head to toe / framed from the waist up）；不要用摄影术语开头，不写任何画风词。选了 framed from the waist up / close-up 时，禁止写 kneeling / sitting cross-legged / standing 等全身姿势词。
- 然后**按角色分块**：每个角色依次把「外貌句（角色库 nl= 照抄；多人时把句首 She/He 换成具体区分称谓如 The blonde girl / The young man，绝不写裸 She/He 开头，更不能把女性写成 He is a young woman）+ 表情视线 + 服装（露胸时直接写外衣敞开/掀起露出 bare breasts，被推开的 bra 不写）+ 手和动作」一次性写完，再去写下一个角色；严禁先写完所有人的外貌再写所有人的服装。
- 所有角色写完后，写场景（带画面方位），最后一句写光线。
- 画幅 size：3 人及以上同框、或有人躺着（lying）且全身入画时，size 必须填 landscape。
- nl 里不写任何角色名，同人角色也不写作品名或身份 tag；思维链里的身份 tag 槽本次只用于 tag，不进 nl。
- 剧情残留的小痕迹不是重点就删掉，细节优先写服装和场景里看得见的物件。tag 只写人数、景别和角色名。
- 自查时核对的是 nl：第一句是否写出姿势和取景、半身取景有没有误写 kneeling 等全身姿势词、多人是否按人分块（每个人的外貌和衣服紧挨着）、多人首句是否用了区分称谓且性别代词没写反、露胸时有没有删掉多余的 bra pushed down 描述、3 人或平躺全身是否选了 landscape、有没有混进画风词或角色名。`;
