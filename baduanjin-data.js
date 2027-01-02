// 健身气功·八段锦 完整功法数据（总歌诀、预备/收势、八式分步要领、呼吸配合、对应经络与姿态SVG）

window.BaduanjinData = (function () {
  const OVERVIEW_VERSE = {
    title: '八段锦总歌诀',
    lines: [
      '两手托天理三焦，左右开弓似射雕。',
      '调理脾胃须单举，五劳七伤往后瞧。',
      '摇头摆尾去心火，两手攀足固肾腰。',
      '攒拳怒目增气力，背后七颠百病消。',
    ],
    prep: '【预备式】两脚并步或与肩同宽，膝微屈，百会上领，沉肩坠肘，自然呼吸3次，静心凝神。',
    closing: '【收势】两手叠放于肚脐（神阙/丹田）处，顺逆时针轻摩腹各3圈，静立调息，引气归元。',
  };

  const FORMS = [
    {
      id: 'bdj-1',
      num: '第一式',
      name: '两手托天理三焦',
      meridian: '手少阳三焦经 · 任督二脉',
      organs: '上中下三焦（心肺、脾胃、肝肾）',
      breath: '双手上托时深吸气，下落还原时缓呼气（重复 6–8 次）',
      benefit: '充分拉伸脊柱与躯干前侧，疏通三焦水液与气机通道，改善肩颈僵硬、胸闷与久坐疲劳。',
      steps: [
        '两脚与肩同宽自然站立，双手十指交叉于小腹前，掌心朝上。',
        '吸气，双手缓缓上托至胸前翻掌，继续向上托举过头顶，双臂伸直如托青天，抬头目视手背片刻。',
        '呼气，松开十指，双臂从身体两侧缓缓划弧下落还原，全身放松。',
      ],
      voiceGuide: '第一式，两手托天理三焦。两脚与肩同宽，十指交叉于腹前。慢慢吸气，双手上托至胸前翻掌，向上托举过头顶，拉伸脊柱，略停两秒。缓缓呼气，双臂向两侧划弧下落，沉肩放松。',
      voiceSteps: [
        { text: '第一式，两手托天理三焦。两脚与肩同宽，十指交叉放在小腹前，掌心朝上，先静心站稳。', pauseMs: 2200 },
        { text: '慢慢吸气，双手缓缓上托至胸前翻掌，继续向上托举过头顶，双臂伸直，抬头看手背，充分拉伸脊柱。', pauseMs: 3200 },
        { text: '略停两秒，感受三焦舒展。', pauseMs: 2400 },
        { text: '缓缓呼气，松开十指，双臂从身体两侧慢慢划弧下落还原，沉肩坠肘，全身放松。', pauseMs: 2600 },
      ],
      // Clean expressive posture SVG paths (viewBox 0 0 140 165)
      svg: `
        <circle cx="70" cy="40" r="10" fill="#f1e7d5" stroke="#8a745b" stroke-width="1.8"/>
        <path d="M70 50 L70 96 M70 62 L52 38 L62 20 M70 62 L88 38 L78 20 M60 20 L80 20 M70 96 L58 148 M70 96 L82 148" fill="none" stroke="#2b241f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M70 15 L70 6 M66 10 L70 5 L74 10" fill="none" stroke="#c24933" stroke-width="2" stroke-linecap="round"/>
      `,
    },
    {
      id: 'bdj-2',
      num: '第二式',
      name: '左右开弓似射雕',
      meridian: '手太阴肺经 · 手阳明大肠经',
      organs: '肺脏 · 心肺胸廓',
      breath: '开步拉弓时吸气，收回还原时呼气（左右交替共 6–8 次）',
      benefit: '展肩扩胸、激发肺经与大肠经（合谷、云门、中府），增强心肺功能，缓解驼背与肩背酸痛。',
      steps: [
        '左脚向左开一大步成马步，双手在胸前交叉搭腕。',
        '吸气，左手变“八字掌”向左推出（食指朝上、拇指平伸），右手屈肘向右平拉如拉满弓，目视左食指尖。',
        '呼气，重心略起收回左脚还原；换右侧同样动作。',
      ],
      voiceGuide: '第二式，左右开弓似射雕。向左开步下蹲成马步。吸气，左手成八字掌向左推出，右手向右平拉如开硬弓，展肩扩胸，目视左指尖。呼气，放松收回还原，再换右侧练习。',
      voiceSteps: [
        { text: '第二式，左右开弓似射雕。左脚向左开一大步，屈膝下蹲成马步，双手胸前搭腕。', pauseMs: 2400 },
        { text: '慢慢吸气，左手变八字掌向左推出，右手屈肘向右平拉，像拉开一张硬弓，展肩扩胸，目光注视左食指尖。', pauseMs: 3400 },
        { text: '缓缓呼气，双臂放松，重心略起，收回左脚还原。', pauseMs: 2400 },
        { text: '接着换右侧开步，右手推出，左手拉弓，动作柔和连贯。', pauseMs: 2800 },
      ],
      svg: `
        <circle cx="70" cy="44" r="10" fill="#f1e7d5" stroke="#8a745b" stroke-width="1.8"/>
        <path d="M70 54 L70 98 M70 66 L26 66 M70 66 L94 60 L108 66 M70 98 L46 122 L42 148 M70 98 L94 122 L98 148" fill="none" stroke="#2b241f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M24 66 L14 66 M18 62 L13 66 L18 70 M112 66 L122 66 M118 62 L123 66 L118 70" fill="none" stroke="#c24933" stroke-width="2" stroke-linecap="round"/>
      `,
    },
    {
      id: 'bdj-3',
      num: '第三式',
      name: '调理脾胃须单举',
      meridian: '足太阴脾经 · 足阳明胃经',
      organs: '脾脏 · 胃腑',
      breath: '上下对拉撑举时吸气，还原合掌时呼气（左右交替 6–8 次）',
      benefit: '一升一降牵拉腹腔与脾胃经络，促进胃肠蠕动与消化吸收，改善胃胀、积食与脾虚乏力。',
      steps: [
        '自然站立，双手掌心朝上置于小腹前。',
        '吸气，左手翻掌向上撑举至头顶上方（指尖向右），同时右手掌心向下用力按于右胯旁，上下对拉。',
        '呼气，双手缓缓落回腹前；换右手上举、左手下按交替练习。',
      ],
      voiceGuide: '第三式，调理脾胃须单举。自然站立，双手置于腹前。吸气，左手翻掌向上托举过头，右手掌心向下按于胯旁，上下对拉牵引脾胃。呼气，双手缓缓回落，再换右侧交替练习。',
      voiceSteps: [
        { text: '第三式，调理脾胃须单举。自然站立，双手掌心朝上放在小腹前。', pauseMs: 2200 },
        { text: '慢慢吸气，左手翻掌向上撑举过头顶，同时右手掌心向下用力按在右胯旁，上下对拉，舒展脾胃。', pauseMs: 3400 },
        { text: '缓缓呼气，双手慢慢落回小腹前，全身放松。', pauseMs: 2400 },
        { text: '换右手上举、左手下按，同样上下对拉，一升一降调和脾胃。', pauseMs: 2800 },
      ],
      svg: `
        <circle cx="70" cy="40" r="10" fill="#f1e7d5" stroke="#8a745b" stroke-width="1.8"/>
        <path d="M70 50 L70 96 M70 62 L52 38 L62 18 M70 62 L92 84 L96 104 M70 96 L58 148 M70 96 L82 148" fill="none" stroke="#2b241f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M62 14 L62 6 M58 10 L62 5 L66 10 M96 108 L96 118 M92 114 L96 119 L100 114" fill="none" stroke="#c24933" stroke-width="2" stroke-linecap="round"/>
      `,
    },
    {
      id: 'bdj-4',
      num: '第四式',
      name: '五劳七伤往后瞧',
      meridian: '督脉（大椎） · 手少阳/太阳经',
      organs: '五脏情志 · 颈椎与脑部供血',
      breath: '转头旋臂后瞧时吸气，转回正面时呼气（左右交替 6–8 次）',
      benefit: '柔和旋转颈椎与大椎穴，改善脑部供血、缓解颈肩劳损、眼疲劳及情绪郁结（七伤）。',
      steps: [
        '两脚与肩同宽站立，双臂自然下垂于体侧。',
        '吸气，双臂外旋（掌心向外后方展肩），同时头颈缓缓向左后方转动，眼睛尽力向后下方远眺，躯干保持正直不扭动。',
        '呼气，头颈与双臂缓缓转回正面放松；换向右后方转头。',
      ],
      voiceGuide: '第四式，五劳七伤往后瞧。自然站立，躯干保持正直。吸气，双臂向外旋展肩，头颈缓缓向左后方转动，目光向后远眺，拉伸颈部与大椎。呼气，慢慢转回正面放松，再换右侧。',
      voiceSteps: [
        { text: '第四式，五劳七伤往后瞧。两脚与肩同宽，自然站立，双臂轻垂于身体两侧。', pauseMs: 2200 },
        { text: '慢慢吸气，双臂向外旋转展肩，躯干保持正直不动，头颈缓缓向左后方转动，眼睛尽力向后下方远眺。', pauseMs: 3400 },
        { text: '缓缓呼气，头颈和双臂慢慢转回正面，放松颈肩。', pauseMs: 2400 },
        { text: '再吸气，换向右后方缓缓转头远眺，动作轻柔不着急。', pauseMs: 2800 },
      ],
      svg: `
        <circle cx="70" cy="40" r="10" fill="#f1e7d5" stroke="#8a745b" stroke-width="1.8"/>
        <path d="M70 50 L70 96 M70 62 L46 92 L40 108 M70 62 L94 92 L100 108 M70 96 L58 148 M70 96 L82 148" fill="none" stroke="#2b241f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M56 36 C 46 36, 46 46, 56 46" fill="none" stroke="#c24933" stroke-width="2" stroke-linecap="round"/>
        <path d="M52 33 L56 36 L52 39" fill="none" stroke="#c24933" stroke-width="2" stroke-linecap="round"/>
      `,
    },
    {
      id: 'bdj-5',
      num: '第五式',
      name: '摇头摆尾去心火',
      meridian: '手少阴心经 · 足少阴肾经 · 督脉',
      organs: '心肾相交（降心火、引肾水）',
      breath: '俯身摇转时呼气，起身回正时吸气（左右交替 6–8 次）',
      benefit: '通过脊柱大弧度摇转交通心肾，清泻心火、缓解口舌生疮、心烦失眠与腰背僵硬。',
      steps: [
        '两脚开立大马步，双手扶于两大腿膝上方（拇指朝后、四指朝内）。',
        '上体先向右倾俯身，经前方向左划圆摇转，同时臀部向反方向轻轻摆动，目视右脚跟，再缓缓回正。',
        '换左侧同样俯身划圆摇转（高血压或头晕者幅度宜轻缓）。',
      ],
      voiceGuide: '第五式，摇头摆尾去心火。开步成马步，双手扶于膝上。呼气，上身向右前俯身，向左划圆摇转，尾闾相随摆动，交通心肾去心火。吸气，缓缓回正，再换反方向练习。',
      voiceSteps: [
        { text: '第五式，摇头摆尾去心火。两脚开立成马步，双手扶在膝盖上方，先稳住下盘。', pauseMs: 2400 },
        { text: '缓缓呼气，上身先向右前俯身，经前方向左划圆摇转，同时臀部向反方向轻轻摆动。', pauseMs: 3600 },
        { text: '慢慢吸气，上身缓缓回正，调匀呼吸。', pauseMs: 2400 },
        { text: '接着换左侧俯身划圆摇转，交通心肾，清泻心火。', pauseMs: 2800 },
      ],
      svg: `
        <circle cx="52" cy="54" r="10" fill="#f1e7d5" stroke="#8a745b" stroke-width="1.8"/>
        <path d="M58 62 L72 98 M62 72 L46 106 M66 76 L92 108 M72 98 L44 120 L40 148 M72 98 L96 120 L100 148" fill="none" stroke="#2b241f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M40 42 C 58 28, 86 30, 96 44" fill="none" stroke="#c24933" stroke-width="2" stroke-dasharray="3 2" stroke-linecap="round"/>
      `,
    },
    {
      id: 'bdj-6',
      num: '第六式',
      name: '两手攀足固肾腰',
      meridian: '足太阳膀胱经 · 督脉（命门、肾俞、委中）',
      organs: '肾脏 · 腰脊与下肢筋脉',
      breath: '前俯摩运攀足时呼气，直腰起身时吸气（重复 6–8 次）',
      benefit: '沿背部膀胱经与肾俞、命门、委中一路摩运拉伸，强腰固肾、缓解腰酸腿软与畏寒。',
      steps: [
        '两脚并步或略宽站立，吸气双手上举过头，再经胸前下落贴于后腰肾俞穴。',
        '呼气，双手沿臀部、大腿后侧、腘窝（委中）向下摩运至脚背或攀握双足尖，膝盖尽量伸直，抬头略停。',
        '吸气，双手沿双腿前侧或向上划弧缓缓起身还原（腰椎间盘突出或高血压者勿过度深弯）。',
      ],
      voiceGuide: '第六式，两手攀足固肾腰。吸气，双手贴于后腰肾俞穴。缓缓呼气，双手沿大腿后侧向下摩运，经委中至脚背攀足，拉伸膀胱经与腰脊。吸气，缓缓直腰起身还原。',
      voiceSteps: [
        { text: '第六式，两手攀足固肾腰。自然站立，吸气，双手上举后缓缓下落，贴在后腰肾俞穴上。', pauseMs: 2400 },
        { text: '缓缓呼气，双手沿着臀部、大腿后侧和委中穴一路向下摩运，俯身攀握脚背或脚尖，拉伸膀胱经。', pauseMs: 3600 },
        { text: '保持两秒，微微抬头，感受后背与腰部舒展。', pauseMs: 2400 },
        { text: '慢慢吸气，双手带动上身缓缓直腰起身还原。', pauseMs: 2600 },
      ],
      svg: `
        <circle cx="96" cy="92" r="9.5" fill="#f1e7d5" stroke="#8a745b" stroke-width="1.8"/>
        <path d="M62 86 Q 82 80 90 92 M84 96 L82 142 M62 86 L62 148 M68 88 L72 148" fill="none" stroke="#2b241f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M54 96 L54 134 M50 130 L54 135 L58 130" fill="none" stroke="#c24933" stroke-width="2" stroke-linecap="round"/>
      `,
    },
    {
      id: 'bdj-7',
      num: '第七式',
      name: '攒拳怒目增气力',
      meridian: '足厥阴肝经 · 肝主筋与目',
      organs: '肝脏 · 全身筋骨气力',
      breath: '冲拳瞪目时呼气，旋腕收拳时吸气（左右交替 6–8 次）',
      benefit: '中医讲“肝开窍于目、在体合筋”，怒目冲拳与抓握旋腕可疏泄肝气、强壮筋骨、提振精力。',
      steps: [
        '开步成马步，双手握拳抱于腰间（拳心朝上），两脚五趾抓地。',
        '呼气，左拳向前缓缓用力冲出（拳眼朝上），同时瞪大双眼怒目直视前方。',
        '吸气，左拳变掌外旋抓握成拳收回腰间；换右拳向前冲出交替练习。',
      ],
      voiceGuide: '第七式，攒拳怒目增气力。开步成马步，双拳抱于腰间，脚趾抓地。呼气，左拳向前蓄力冲出，瞪目凝视前方，疏肝增力。吸气，旋腕抓握收拳回腰间，再换右拳冲出。',
      voiceSteps: [
        { text: '第七式，攒拳怒目增气力。开步成马步，双手握拳抱在腰间，十个脚趾轻轻抓地。', pauseMs: 2400 },
        { text: '缓缓呼气，左拳向前蓄力冲出，同时瞪大双眼，怒目直视前方，疏泄肝气。', pauseMs: 3200 },
        { text: '慢慢吸气，左拳变掌外旋，再用力抓握成拳收回腰间。', pauseMs: 2400 },
        { text: '换右拳向前蓄力冲出，左右交替，提振全身气力。', pauseMs: 2800 },
      ],
      svg: `
        <circle cx="70" cy="44" r="10" fill="#f1e7d5" stroke="#8a745b" stroke-width="1.8"/>
        <path d="M70 54 L70 98 M70 66 L32 72 M70 66 L86 84 L78 88 M70 98 L48 122 L44 148 M70 98 L92 122 L96 148" fill="none" stroke="#2b241f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="28" cy="72" r="4.5" fill="#c24933"/>
        <path d="M22 72 L12 72 M16 68 L11 72 L16 76" fill="none" stroke="#c24933" stroke-width="2" stroke-linecap="round"/>
      `,
    },
    {
      id: 'bdj-8',
      num: '第八式',
      name: '背后七颠百病消',
      meridian: '足少阴肾经（涌泉） · 督脉 · 全身脊柱',
      organs: '五脏六腑整体震荡调和',
      breath: '提踵吸气，轻震落地呼气（重复 7 次）',
      benefit: '脚趾抓地提踵刺激足底涌泉与下肢经络，轻震落地柔和传导至脊柱与五脏，消除疲劳、平和气血。',
      steps: [
        '两脚并步站立，百会上领，双臂自然垂于体侧。',
        '吸气，十趾抓地，两脚跟缓缓提起离地，身体向上拔伸略停 1–2 秒。',
        '呼气，脚跟轻柔下落轻震地面（切忌用力猛跺，以脊柱微感舒适震动为宜），重复 7 次后进入收势。',
      ],
      voiceGuide: '第八式，背后七颠百病消。两脚并步站立，百会上领。吸气，脚趾抓地，脚跟缓缓提起略停两秒。呼气，脚跟轻柔下落轻震地面，柔和震荡五脏六腑。重复七次，最后叠掌摩腹收势。',
      voiceSteps: [
        { text: '第八式，背后七颠百病消。两脚并步站立，百会上领，双臂自然垂于身体两侧。', pauseMs: 2200 },
        { text: '慢慢吸气，脚趾抓地，两脚跟缓缓提起离地，身体向上拔伸。', pauseMs: 2800 },
        { text: '略停两秒，稳住重心。', pauseMs: 2000 },
        { text: '缓缓呼气，脚跟轻柔下落，轻轻震动地面，让柔和的震感传遍脊柱与五脏。连续做七次后，叠掌摩腹收势。', pauseMs: 3000 },
      ],
      svg: `
        <circle cx="70" cy="36" r="10" fill="#f1e7d5" stroke="#8a745b" stroke-width="1.8"/>
        <path d="M70 46 L70 92 M70 58 L54 96 M70 58 L86 96 M70 92 L62 138 L58 144 M70 92 L78 138 L82 144" fill="none" stroke="#2b241f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M46 132 L46 144 M42 140 L46 145 L50 140 M94 132 L94 144 M90 140 L94 145 L98 140" fill="none" stroke="#c24933" stroke-width="2" stroke-linecap="round"/>
      `,
    },
  ];

  const SCROLL_PAGES = [
    {
      src: 'assets/baduanjin-guide.jpg',
      shortLabel: '第一 ～ 三式',
      title: '第 1 页 / 共 3 页（第一式 ～ 第三式）',
      caption: '左：第一式 两手托天理三焦 ｜ 中：第二式 左右开弓似射雕 ｜ 右：第三式 调理脾胃须单举',
      formIds: ['bdj-1', 'bdj-2', 'bdj-3'],
    },
    {
      src: 'assets/baduanjin-page2.jpg',
      shortLabel: '第四 ～ 六式',
      title: '第 2 页 / 共 3 页（第四式 ～ 第六式）',
      caption: '左：第四式 五劳七伤往后瞧 ｜ 中：第五式 摇头摆尾去心火 ｜ 右：第六式 两手攀足固肾腰',
      formIds: ['bdj-4', 'bdj-5', 'bdj-6'],
    },
    {
      src: 'assets/baduanjin-page3.jpg',
      shortLabel: '第七 ～ 八式',
      title: '第 3 页 / 共 3 页（第七式 ～ 第八式）',
      caption: '左：第七式 攒拳怒目增气力 ｜ 右：第八式 背后七颠百病消',
      formIds: ['bdj-7', 'bdj-8'],
    },
  ];

  return {
    OVERVIEW_VERSE,
    FORMS,
    SCROLL_PAGES,
  };
})();
