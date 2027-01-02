// 中医体质检测数据与评分引擎（改善自用户原版60题体質チェックアプリ，完整保留60题并新增18题快速模式）

window.ConstitutionData = (function () {
  // 6大维度定义（用于SVG雷达图）
  const CATEGORIES = [
    { key: 'temp', label: '手足体温' },
    { key: 'diet', label: '饮食消化' },
    { key: 'excretion', label: '排便排尿' },
    { key: 'energy', label: '体力睡眠' },
    { key: 'skin', label: '汗液皮肤' },
    { key: 'mood', label: '情绪压力' },
  ];

  // 九种中医体质完整档案（联动本App的穴位、艾灸、八段锦、时辰与食疗）
  const CONSTITUTIONS = {
    pinghe: {
      id: 'pinghe',
      name: '平和质（平和）',
      badge: '阴阳气血调和 · 理想体质',
      color: '#4E7A56',
      summary: '阴阳气血平衡，精力充沛、睡眠良好、寒热耐受度佳，是最理想的健康体质。',
      dietPrinciple: '饮食有节、不偏嗜寒热、五谷果蔬均衡即可。',
      goodFoods: ['小米', '山药', '南瓜', '苹果', '黑豆', '应季绿叶菜'],
      avoidFoods: ['过度生冷冰饮', '过油过辣夜宵'],
      drinks: ['温白开水', '淡绿茶', '大麦茶'],
      acupoints: ['足三里', '关元', '涌泉'],
      moxa: '换季或节气（立春/夏至/立秋/冬至）温和灸足三里、关元各10分钟固本。',
      baduanjin: '每日早晚完整练习「八段锦」第一～八式，保持气血通畅。',
      shichen: '顺应十二时辰作息：卯时排便、辰时热早餐、午时小憩、23点前入睡。',
    },
    yangxu: {
      id: 'yangxu',
      name: '阳虚质（陽虚）',
      badge: '阳气不足 · 畏寒怕冷',
      color: '#C24933',
      summary: '阳气偏弱、温煦不足，常表现为手脚冰凉、怕冷喜暖、喜热饮、易疲劳或夜尿偏多。',
      dietPrinciple: '以温补散寒为主，严格避免生冷寒凉饮食。',
      goodFoods: ['生姜', '羊肉', '肉桂', '山药', '洋葱', '南瓜', '核桃', '韭菜'],
      avoidFoods: ['苦瓜', '西瓜', '绿茶', '绿豆', '薏米', '螃蟹', '冰饮'],
      drinks: ['生姜红枣茶', '杜仲枸杞茶', '肉桂红茶', '路易波士茶'],
      acupoints: ['阳池', '命门', '关元', '太溪', '涌泉'],
      moxa: '最适合艾灸！命门、关元、足三里、阳池各温和灸15分钟，最后灸涌泉引火归元。',
      baduanjin: '重点练第六式「两手攀足固肾腰」与第一式「两手托天理三焦」、第八式「背后七颠百病消」。',
      shichen: '酉时（17–19点）静养泡脚补肾，亥时（21–23点）温灸阳池早睡护阳。',
    },
    yinxu: {
      id: 'yinxu',
      name: '阴虚质（陰虚）',
      badge: '阴液亏少 · 虚热干燥',
      color: '#B85443',
      summary: '体内津液阴血偏少，常感口干咽燥、手足心热、皮肤干燥、盗汗、失眠多梦或大便偏干。',
      dietPrinciple: '以滋阴润燥、清虚热为主，少吃辛辣燥烈煎炸食物。',
      goodFoods: ['银耳', '雪梨', '百合', '鸭肉', '黑芝麻', '枸杞', '莲藕', '蜂蜜'],
      avoidFoods: ['辣椒', '花椒', '羊肉（过量）', '烧烤油炸', '烈酒'],
      drinks: ['麦冬百合茶', '菊花枸杞茶', '银耳雪梨汤', '桑葚茶'],
      acupoints: ['太溪', '三阴交', '照海', '涌泉', '复溜'],
      moxa: '阴虚内热重者少灸或不强灸，以按揉太溪、照海、涌泉滋阴降火为主。',
      baduanjin: '重点练第五式「摇头摆尾去心火」与第六式「两手攀足固肾腰」，动作宜柔缓不出大汗。',
      shichen: '丑时（1–3点）深度熟睡养肝阴，午时（11–13点）闭目小憩养心阴。',
    },
    qixu: {
      id: 'qixu',
      name: '气虚质（気虚）',
      badge: '元气不足 · 易倦气短',
      color: '#C28A30',
      summary: '元气偏弱，容易疲劳乏力、说话声音低、活动后气短出汗、抵抗力偏低易感冒。',
      dietPrinciple: '以益气健脾为主，选择温和易消化的营养食材，忌过劳与空腹冷食。',
      goodFoods: ['黄芪（煲汤）', '山药', '小米', '红枣', '鸡肉', '香菇', '土豆', '牛肉'],
      avoidFoods: ['生冷瓜果', '大量白萝卜（破气）', '浓茶', '空腹冷饮'],
      drinks: ['黄芪红枣茶', '党参小米粥', '桂圆红茶'],
      acupoints: ['气海', '足三里', '关元', '太渊', '百会'],
      moxa: '温和灸气海、关元、足三里各10–15分钟，大补元气、提升免疫力。',
      baduanjin: '重点练第一式「两手托天理三焦」、第二式「左右开弓似射雕」与第三式「调理脾胃须单举」。',
      shichen: '辰时（7–9点）吃营养温热早餐，午时小憩30分钟恢复元气。',
    },
    tanshi: {
      id: 'tanshi',
      name: '痰湿质（痰湿）',
      badge: '水湿停聚 · 身重困倦',
      color: '#3E7A74',
      summary: '脾运化水湿能力偏弱，常见头身困重、易倦嗜睡、腹部肥满、痰多、大便黏滞或舌苔厚腻。',
      dietPrinciple: '以健脾祛湿、化痰降浊为主，饮食清淡少油少甜，晚餐宜七分饱。',
      goodFoods: ['炒薏米', '冬瓜', '白萝卜', '赤小豆', '陈皮', '山药', '茯苓', '海带'],
      avoidFoods: ['奶茶甜点', '肥肉油炸', '冷饮啤酒', '黏腻糯米'],
      drinks: ['陈皮普洱茶', '赤小豆炒薏米水', '冬瓜荷叶茶'],
      acupoints: ['阴陵泉', '丰隆', '足三里', '中脘', '水分'],
      moxa: '温和灸中脘、神阙、阴陵泉、丰隆各15分钟，温阳化湿效果极佳。',
      baduanjin: '重点练第三式「调理脾胃须单举」与第一式，配合巳时（9–11点）快走晒太阳。',
      shichen: '巳时（9–11点）脾经当令最宜运动排湿；申时（15–17点）多喝温水促排浊。',
    },
    shire: {
      id: 'shire',
      name: '湿热质（湿熱）',
      badge: '湿热内蕴 · 口苦油腻',
      color: '#B57B2A',
      summary: '湿与热交织，常见面部易出油长痘、口苦口干、易生口疮、小便偏黄、大便黏滞或体味偏重。',
      dietPrinciple: '以清热利湿为主，多吃清爽瓜果蔬菜，戒烟酒、辛辣与烧烤油腻。',
      goodFoods: ['绿豆', '苦瓜', '冬瓜', '黄瓜', '芹菜', '莲藕', '赤小豆', '薏米'],
      avoidFoods: ['烧烤火锅', '辣椒烈酒', '油炸甜腻', '羊肉狗肉'],
      drinks: ['绿豆汤', '菊花决明子茶', '淡竹叶茶', '绿茶'],
      acupoints: ['曲池', '阴陵泉', '内庭', '丰隆', '委中'],
      moxa: '湿热盛时以点按、刮痧清热为主，不建议大面积强灸。',
      baduanjin: '重点练第五式「摇头摆尾去心火」与第七式「攒拳怒目增气力」，保持微微出汗。',
      shichen: '申时（15–17点）多喝温水排毒，子丑时早睡不熬夜以防虚火加重。',
    },
    xueyu: {
      id: 'xueyu',
      name: '血瘀质（血瘀）',
      badge: '血行不畅 · 酸痛黑眼圈',
      color: '#7A4B6A',
      summary: '气血运行偏缓，常见面色偏暗、黑眼圈明显、肩颈腰腿固定酸痛、手足易麻木或女性痛经有血块。',
      dietPrinciple: '以活血化瘀、行气通络为主，多活动身体、忌寒凉凝滞血脉。',
      goodFoods: ['山楂', '黑木耳', '洋葱', '玫瑰花', '黑豆', '三七（遵医嘱）', '醋'],
      avoidFoods: ['冰镇饮料', '高油高脂食物', '过咸食物'],
      drinks: ['山楂玫瑰茶', '红糖生姜茶（偏寒者）', '丹参茶'],
      acupoints: ['血海', '膈俞', '合谷', '太冲', '三阴交'],
      moxa: '温和灸关元、八髎、血海、足三里各10–15分钟，温经通络散瘀。',
      baduanjin: '重点练第二式「左右开弓似射雕」、第四式「五劳七伤往后瞧」与第六式「两手攀足固肾腰」。',
      shichen: '午时养心促血行，戌时（19–21点）散步放松、活血护心包。',
    },
    qiyu: {
      id: 'qiyu',
      name: '气郁质（気鬱）',
      badge: '肝气郁结 · 敏感易焦虑',
      color: '#5B6E8A',
      summary: '情志偏敏感、肝气疏泄不畅，常感胸闷爱叹气、情绪起伏大、压力大、咽喉异物感或伴随失眠。',
      dietPrinciple: '以疏肝理气、解郁安神为主，多亲近自然与音乐，忌独自闷闷不乐。',
      goodFoods: ['陈皮', '玫瑰花', '佛手', '柑橘', '芹菜', '莲藕', '小米', '白萝卜'],
      avoidFoods: ['浓咖啡（过量）', '酗酒', '过甜过腻滞气食物'],
      drinks: ['玫瑰陈皮茶', '茉莉花茶', '合欢花茶', '柠檬温水'],
      acupoints: ['太冲', '膻中', '合谷', '内关', '期门'],
      moxa: '以点揉太冲、推揉膻中、按内关为主；寒郁者可温和灸膻中、足三里。',
      baduanjin: '重点练第七式「攒拳怒目增气力」、第一式「两手托天理三焦」与第四式「五劳七伤往后瞧」。',
      shichen: '戌时（19–21点）散步听音乐舒缓心包；丑时（1–3点）熟睡养肝。',
    },
    tebing: {
      id: 'tebing',
      name: '特禀质（特稟・过敏倾向）',
      badge: '先天敏感 · 易过敏鼻炎',
      color: '#6D7A5E',
      summary: '对外界花粉、尘螨、气温变化或特定食物较为敏感，常有打喷嚏、流清涕、皮肤发痒或换季不适。',
      dietPrinciple: '以益气固表、温和清淡为主，避开已知过敏原与发物。',
      goodFoods: ['山药', '红枣', '小米', '胡萝卜', '百合', '银耳', '西兰花'],
      avoidFoods: ['已知过敏食物', '辛辣刺激', '海鲜发物（发作期）', '冰饮'],
      drinks: ['黄芪红枣茶', '温白开水', '罗汉果淡茶'],
      acupoints: ['迎香', '合谷', '风池', '曲池', '足三里', '血海'],
      moxa: '平时非发作期可温和灸大椎、肺俞、足三里各10分钟，固表防过敏。',
      baduanjin: '重点练第二式「左右开弓似射雕」强健肺卫，配合每天搓热迎香穴。',
      shichen: '寅时（3–5点）保暖护肺，换季时注意大椎与口鼻防风。',
    },
  };

  // 完整60题（保留用户原版全部60道题及AB描述选项，增加精准体质权重与18题快速版标记 quick: true）
  // 权重说明：aTypes 表示选A时增加倾向的体质；bTypes 表示选B时增加倾向的体质
  const QUESTIONS = [
    { id: 1, quick: true, cat: 'temp', text: '手脚容易冰凉吗？（手足の冷えを感じますか？）', optA: '经常冰凉（よく冷える）', optB: '不太会冷（冷えにくい）', aTypes: ['yangxu', 'xueyu'], bTypes: ['pinghe'] },
    { id: 2, quick: true, cat: 'temp', text: '平时更怕冷还是怕热？（寒がりですか、暑がりですか？）', optA: '怕冷（寒がり）', optB: '怕热（暑がり）', aTypes: ['yangxu'], bTypes: ['yinxu', 'shire'] },
    { id: 3, quick: false, cat: 'temp', text: '碰到凉东西会立刻觉得很冷吗？（冷たいものに触れるとすぐ冷たさを感じますか？）', optA: '容易觉得冷（感じやすい）', optB: '不太敏感（感じにくい）', aTypes: ['yangxu'], bTypes: ['pinghe'] },
    { id: 4, quick: false, cat: 'temp', text: '换季时容易身体不舒服或感冒吗？（季節の変わり目に体調を崩しやすいですか？）', optA: '容易不舒服（崩しやすい）', optB: '不太会（崩しにくい）', aTypes: ['qixu', 'tebing'], bTypes: ['pinghe'] },
    { id: 5, quick: false, cat: 'temp', text: '受不了空调或风扇直吹吗？（エアコンや扇風機の風が苦手ですか？）', optA: '很不适应（苦手）', optB: '没问题（平気）', aTypes: ['yangxu', 'qixu'], bTypes: ['pinghe'] },
    { id: 6, quick: true, cat: 'temp', text: '喝水更喜欢热饮还是冷饮？（水は冷たいものと温かいもの、どちらが好きですか？）', optA: '喜欢温热饮（温かい飲み物）', optB: '喜欢冷饮（冷たい飲み物）', aTypes: ['yangxu'], bTypes: ['yinxu', 'shire'] },
    { id: 7, quick: true, cat: 'diet', text: '饭后容易胃胀、不消化吗？（食事の後、胃もたれや膨満感を感じますか？）', optA: '经常觉得胀（感じる）', optB: '不会（感じない）', aTypes: ['tanshi', 'qixu'], bTypes: ['pinghe'] },
    { id: 8, quick: false, cat: 'diet', text: '平时胃口怎么样？（食欲はありますか？）', optA: '不太有胃口（あまりない）', optB: '胃口不错（ある）', aTypes: ['qixu', 'tanshi'], bTypes: ['pinghe'] },
    { id: 9, quick: true, cat: 'diet', text: '平时容易觉得口渴、口干吗？（口の渇きを感じますか？）', optA: '不太渴（あまり渇かない）', optB: '经常口渴（よく渇く）', aTypes: ['yangxu', 'tanshi'], bTypes: ['yinxu', 'shire'] },
    { id: 10, quick: false, cat: 'diet', text: '对味道敏感吗？（味覚は敏感ですか？）', optA: '较敏感（敏感）', optB: '较迟钝（鈍感）', aTypes: ['qiyu'], bTypes: ['tanshi'] },
    { id: 11, quick: true, cat: 'excretion', text: '大便状态偏向哪种？（便の状態はどうですか？）', optA: '偏软/易腹泻（軟便・下痢しやすい）', optB: '偏干/易便秘（便秘がち）', aTypes: ['yangxu', 'tanshi'], bTypes: ['yinxu', 'shire'] },
    { id: 12, quick: false, cat: 'excretion', text: '每天排便规律吗？（排便は毎日ありますか？）', optA: '不太规律（不定期）', optB: '每天规律（毎日）', aTypes: ['tanshi', 'qiyu'], bTypes: ['pinghe'] },
    { id: 13, quick: false, cat: 'excretion', text: '早上起床后很快有便意吗？（朝起きてすぐに便意がありますか？）', optA: '没有（ない）', optB: '有（ある）', aTypes: ['qixu', 'yangxu'], bTypes: ['pinghe'] },
    { id: 14, quick: false, cat: 'excretion', text: '平时排尿次数偏多吗？（排尿の回数は多いですか？）', optA: '偏多（多い）', optB: '正常（普通）', aTypes: ['yangxu'], bTypes: ['pinghe'] },
    { id: 15, quick: true, cat: 'excretion', text: '晚上睡觉需要起夜上厕所吗？（夜間、トイレに起きますか？）', optA: '经常起夜（よく起きる）', optB: '很少起夜（あまり起きない）', aTypes: ['yangxu'], bTypes: ['pinghe'] },
    { id: 16, quick: false, cat: 'excretion', text: '小便颜色偏清淡还是偏黄浓？（尿の色は薄いですか濃いですか？）', optA: '偏清淡（薄い）', optB: '偏黄浓（濃い）', aTypes: ['yangxu'], bTypes: ['shire', 'yinxu'] },
    { id: 17, quick: true, cat: 'energy', text: '平时容易觉得疲劳乏力吗？（疲れやすさを感じますか？）', optA: '很容易累（すぐ疲れる）', optB: '精力还不错（あまり疲れない）', aTypes: ['qixu', 'yangxu'], bTypes: ['pinghe'] },
    { id: 18, quick: false, cat: 'energy', text: '早上起床时觉得有精神吗？（朝起きてすぐに元気が出ますか？）', optA: '提不起劲（出ない）', optB: '比较有精神（出る）', aTypes: ['qixu', 'tanshi'], bTypes: ['pinghe'] },
    { id: 19, quick: false, cat: 'energy', text: '一到下午就特别犯困或疲倦吗？（午後になると特に疲れを感じますか？）', optA: '是的（感じる）', optB: '不会（感じない）', aTypes: ['qixu', 'tanshi'], bTypes: ['pinghe'] },
    { id: 20, quick: false, cat: 'energy', text: '注意力容易持久集中吗？（集中力は続きますか？）', optA: '难以集中（続かない）', optB: '能够集中（続く）', aTypes: ['qixu', 'qiyu'], bTypes: ['pinghe'] },
    { id: 21, quick: true, cat: 'energy', text: '经常觉得头重脚轻、昏沉吗？（頭が重く感じることはありますか？）', optA: '经常有（よくある）', optB: '很少（あまりない）', aTypes: ['tanshi'], bTypes: ['pinghe'] },
    { id: 22, quick: true, cat: 'energy', text: '睡眠质量怎么样？（睡眠の質はどうですか？）', optA: '浅睡易多梦（浅くて夢を見やすい）', optB: '睡得挺深（深く眠れる）', aTypes: ['yinxu', 'qiyu'], bTypes: ['pinghe'] },
    { id: 23, quick: false, cat: 'energy', text: '半夜容易醒来吗？（夜中に目が覚めることはありますか？）', optA: '经常醒（よくある）', optB: '很少醒（あまりない）', aTypes: ['yinxu', 'qiyu'], bTypes: ['pinghe'] },
    { id: 24, quick: false, cat: 'energy', text: '早起后觉得神清气爽吗？（朝起きたとき、すっきりしていますか？）', optA: '不清爽（していない）', optB: '很清爽（している）', aTypes: ['tanshi', 'qixu'], bTypes: ['pinghe'] },
    { id: 25, quick: false, cat: 'skin', text: '平时容易出汗吗？（汗をかきやすいですか？）', optA: '不太出汗（あまりかかない）', optB: '容易出汗（よくかく）', aTypes: ['yangxu'], bTypes: ['qixu', 'shire'] },
    { id: 26, quick: false, cat: 'skin', text: '在意汗味或体味吗？（汗の臭いは気になりますか？）', optA: '比较在意（気になる）', optB: '不在意（気にならない）', aTypes: ['shire', 'tanshi'], bTypes: ['pinghe'] },
    { id: 27, quick: true, cat: 'skin', text: '皮肤容易干燥缺水吗？（皮膚は乾燥しやすいですか？）', optA: '容易干燥（乾燥しやすい）', optB: '比较滋润（しっとりしている）', aTypes: ['yinxu', 'xueyu'], bTypes: ['pinghe'] },
    { id: 28, quick: false, cat: 'skin', text: '皮肤容易发痒或起疹子吗？（肌のかゆみを感じますか？）', optA: '经常觉得痒（よく感じる）', optB: '不会（感じない）', aTypes: ['tebing', 'yinxu'], bTypes: ['pinghe'] },
    { id: 29, quick: false, cat: 'skin', text: '气色看起来红润吗？（顔色は良いですか？）', optA: '偏暗/苍白（良くない）', optB: '气色不错（良い）', aTypes: ['xueyu', 'qixu'], bTypes: ['pinghe'] },
    { id: 30, quick: true, cat: 'skin', text: '有明显的黑眼圈吗？（目の下のくまが気になりますか？）', optA: '较明显（気になる）', optB: '不明显（気にならない）', aTypes: ['xueyu', 'yangxu'], bTypes: ['pinghe'] },
    { id: 31, quick: true, cat: 'mood', text: '平时容易烦躁、发脾气吗？（イライラしやすいですか？）', optA: '容易烦躁（しやすい）', optB: '比较平和（しない）', aTypes: ['qiyu', 'shire'], bTypes: ['pinghe'] },
    { id: 32, quick: false, cat: 'mood', text: '容易情绪低落或叹气吗？（落ち込みやすいですか？）', optA: '容易低落（落ち込みやすい）', optB: '不容易（落ち込みにくい）', aTypes: ['qiyu'], bTypes: ['pinghe'] },
    { id: 33, quick: true, cat: 'mood', text: '平时容易感到精神紧张或压力大吗？（ストレスを感じやすいですか？）', optA: '容易紧张（感じやすい）', optB: '不太会（感じにくい）', aTypes: ['qiyu'], bTypes: ['pinghe'] },
    { id: 34, quick: false, cat: 'mood', text: '和人多聊一会儿会觉得累吗？（人と話すのが疲れますか？）', optA: '容易累（疲れる）', optB: '不觉得累（疲れない）', aTypes: ['qixu', 'qiyu'], bTypes: ['pinghe'] },
    { id: 35, quick: false, cat: 'mood', text: '换季时情绪或状态波动大吗？（季節の変わり目に体調が変わりますか？）', optA: '波动大（変わる）', optB: '比较稳（変わらない）', aTypes: ['tebing', 'qiyu'], bTypes: ['pinghe'] },
    { id: 36, quick: false, cat: 'mood', text: '阴雨天等天气变化容易影响状态吗？（天気の影響を受けやすいですか？）', optA: '容易受影响（受けやすい）', optB: '不太受影响（受けにくい）', aTypes: ['tanshi', 'yangxu'], bTypes: ['pinghe'] },
    { id: 37, quick: false, cat: 'energy', text: '偶尔会有耳鸣现象吗？（耳鳴りがすることがありますか？）', optA: '有（ある）', optB: '没有（ない）', aTypes: ['yinxu', 'yangxu'], bTypes: ['pinghe'] },
    { id: 38, quick: false, cat: 'energy', text: '会觉得头晕或目眩吗？（めまいを感じることがありますか？）', optA: '有（ある）', optB: '没有（ない）', aTypes: ['qixu', 'tanshi'], bTypes: ['pinghe'] },
    { id: 39, quick: false, cat: 'energy', text: '有时会觉得心慌、心悸吗？（動悸がすることがありますか？）', optA: '有（ある）', optB: '没有（ない）', aTypes: ['qixu', 'yinxu'], bTypes: ['pinghe'] },
    { id: 40, quick: false, cat: 'energy', text: '稍微活动就容易气短吗？（息切れしやすいですか？）', optA: '容易气短（しやすい）', optB: '不会（しない）', aTypes: ['qixu'], bTypes: ['pinghe'] },
    { id: 41, quick: false, cat: 'energy', text: '蹲下起身容易眼前发黑或头晕吗？（立ちくらみを感じますか？）', optA: '经常有（よく感じる）', optB: '没有（感じない）', aTypes: ['qixu', 'xueyu'], bTypes: ['pinghe'] },
    { id: 42, quick: true, cat: 'skin', text: '肩颈容易僵硬酸痛吗？（肩こりがありますか？）', optA: '较严重（強い）', optB: '较轻微（弱い）', aTypes: ['xueyu', 'qiyu'], bTypes: ['pinghe'] },
    { id: 43, quick: false, cat: 'energy', text: '经常腰酸或腰痛吗？（腰痛がありますか？）', optA: '有（ある）', optB: '没有（ない）', aTypes: ['yangxu', 'xueyu'], bTypes: ['pinghe'] },
    { id: 44, quick: false, cat: 'energy', text: '膝盖或关节有酸胀不适吗？（膝や関節に違和感がありますか？）', optA: '有（ある）', optB: '没有（ない）', aTypes: ['yangxu', 'tanshi'], bTypes: ['pinghe'] },
    { id: 45, quick: false, cat: 'skin', text: '手脚容易发麻吗？（手足のしびれを感じますか？）', optA: '有发麻感（感じる）', optB: '没有（感じない）', aTypes: ['xueyu'], bTypes: ['pinghe'] },
    { id: 46, quick: false, cat: 'skin', text: '指甲容易脆裂吗？（爪は割れやすいですか？）', optA: '易脆裂（割れやすい）', optB: '较坚韧（割れにくい）', aTypes: ['yinxu', 'xueyu'], bTypes: ['pinghe'] },
    { id: 47, quick: false, cat: 'skin', text: '头发容易干枯毛躁吗？（髪の毛はパサついていますか？）', optA: '偏干枯（パサつく）', optB: '较顺滑（しっとりしている）', aTypes: ['yinxu', 'xueyu'], bTypes: ['pinghe'] },
    { id: 48, quick: true, cat: 'diet', text: '容易长口腔溃疡或牙龈上火吗？（口内炎ができやすいですか？）', optA: '容易长（できやすい）', optB: '很少长（できにくい）', aTypes: ['shire', 'yinxu'], bTypes: ['pinghe'] },
    { id: 49, quick: false, cat: 'diet', text: '刷牙时牙龈容易出血吗？（歯茎からの出血がありますか？）', optA: '有（ある）', optB: '没有（ない）', aTypes: ['shire', 'xueyu'], bTypes: ['pinghe'] },
    { id: 50, quick: false, cat: 'diet', text: '照镜子看舌头颜色偏淡还是偏红？（舌の色はどうですか？）', optA: '偏淡白（淡い）', optB: '偏红（赤い）', aTypes: ['yangxu', 'qixu'], bTypes: ['yinxu', 'shire'] },
    { id: 51, quick: false, cat: 'diet', text: '舌苔偏白厚还是偏黄？（舌苔はどうですか？）', optA: '偏白（白い）', optB: '偏黄（黄色い）', aTypes: ['tanshi', 'yangxu'], bTypes: ['shire'] },
    { id: 52, quick: true, cat: 'excretion', text: '平时痰多或鼻涕偏多吗？（痰や鼻水が多いですか？）', optA: '偏多（多い）', optB: '较少（少ない）', aTypes: ['tanshi'], bTypes: ['pinghe'] },
    { id: 53, quick: false, cat: 'mood', text: '总觉得喉咙有异物感或不太清爽吗？（喉の違和感がありますか？）', optA: '有（ある）', optB: '没有（ない）', aTypes: ['qiyu', 'tanshi'], bTypes: ['pinghe'] },
    { id: 54, quick: false, cat: 'skin', text: '不感冒时也容易打喷嚏、流清涕吗？（くしゃみや鼻水が出やすいですか？）', optA: '容易（出やすい）', optB: '不太会（出にくい）', aTypes: ['tebing', 'qixu'], bTypes: ['pinghe'] },
    { id: 55, quick: true, cat: 'skin', text: '有花粉症、食物或皮肤过敏史吗？（アレルギーがありますか？）', optA: '有（ある）', optB: '没有（ない）', aTypes: ['tebing'], bTypes: ['pinghe'] },
    { id: 56, quick: false, femaleOnly: true, cat: 'excretion', text: '痛经明显吗？（生理痛がありますか？・女性限定）', optA: '较明显（強い）', optB: '较轻微（弱い）', aTypes: ['xueyu', 'yangxu'], bTypes: ['pinghe'] },
    { id: 57, quick: false, femaleOnly: true, cat: 'excretion', text: '月经周期规律稳定吗？（月経の周期は安定していますか？・女性限定）', optA: '不太稳定（不安定）', optB: '较稳定（安定）', aTypes: ['qiyu', 'xueyu'], bTypes: ['pinghe'] },
    { id: 58, quick: false, femaleOnly: true, cat: 'mood', text: '有潮热、心烦等更年期相关不适吗？（更年期の症状を感じますか？・女性限定）', optA: '有感受（感じる）', optB: '没有（感じない）', aTypes: ['yinxu', 'qiyu'], bTypes: ['pinghe'] },
    { id: 59, quick: false, cat: 'skin', text: '整体出汗量偏少还是偏多？（汗の量は多いですか？）', optA: '偏少（少ない）', optB: '偏多（多い）', aTypes: ['yangxu'], bTypes: ['qixu', 'shire'] },
    { id: 60, quick: false, cat: 'energy', text: '总体来说觉得自己元气满满吗？（全体的に元気があるほうですか？）', optA: '感觉元气不足（元気がない）', optB: '比较有活力（元気がある）', aTypes: ['qixu', 'yangxu'], bTypes: ['pinghe'] },
  ];

  // 今日即时症状小自查（修复原版 checkbox 无值问题）
  const DAILY_CONDITIONS = [
    { id: 'cold', label: '手脚冰凉 / 怕冷', action: '今晩用40℃温热水泡脚15分钟，穿上护踝袜保暖。', acupoint: '搓热「涌泉穴」与「阳池穴」各3分钟。', diet: '喝一杯生姜红枣温水，忌冷饮。' },
    { id: 'tired', label: '疲劳乏力 / 没精神', action: '午间闭目小憩20分钟，避免过度耗神。', acupoint: '按揉「足三里」与「气海穴」各3分钟补元气。', diet: '主食选小米粥或山药，补充温热蛋白。' },
    { id: 'stiff', label: '肩颈僵硬 / 腰背酸', action: '起身做3遍八段锦「五劳七伤往后瞧」与「左右开弓」。', acupoint: '按揉「风池穴」「后溪穴」与「肩井穴」。', diet: '多喝温水，避免冷风直吹后颈大椎。' },
    { id: 'sleep', label: '昨晚没睡好 / 多梦', action: '今晚22:30前远离手机，平躺深腹式呼吸5分钟。', acupoint: '睡前轻揉「神门穴」「安眠穴」「内关穴」。', diet: '下午2点后忌咖啡浓茶，晚餐清淡早吃。' },
    { id: 'bloated', label: '胃胀 / 消化不良', action: '饭后慢走15分钟，练八段锦「调理脾胃须单举」。', acupoint: '掌心顺时针摩腹50圈，按「中脘」「足三里」。', diet: '喝一杯温陈皮水，暂停生冷油腻与甜食。' },
    { id: 'irritable', label: '心烦易怒 / 压力大', action: '傍晚散步听舒缓音乐，练八段锦「攒拳怒目增气力」。', acupoint: '按揉「太冲穴」与「膻中穴」疏肝解郁。', diet: '泡一杯玫瑰花陈皮茶或菊花茶。' },
    { id: 'dry', label: '口干咽燥 / 眼干', action: '每用眼40分钟远眺放松，保持室内适当湿度。', acupoint: '按揉「太溪穴」「照海穴」滋阴润燥。', diet: '吃炖雪梨、银耳百合汤，忌辛辣烧烤。' },
    { id: 'edema', label: '身体沉重 / 水肿', action: '上午晒太阳活动筋骨，促进水湿代谢。', acupoint: '按揉小腿内侧「阴陵泉」与外侧「丰隆穴」。', diet: '喝赤小豆炒薏米水或冬瓜汤，晚餐少盐。' },
  ];

  // 常见食材寒热平性味库（修复原版“分组显示”按钮无反应的问题）
  const FOOD_PROPERTIES = [
    // 温热性
    { name: '生姜', nature: '温', note: '温中散寒、发汗解表，阳虚怕冷首选' },
    { name: '肉桂（シナモン）', nature: '温', note: '补火助阳、暖脾胃，适合手脚冰凉' },
    { name: '羊肉', nature: '温', note: '冬季温补肾阳佳品，阴虚湿热宜少食' },
    { name: '红枣', nature: '温', note: '补中益气、养血安神，气虚血虚皆宜' },
    { name: '桂圆', nature: '温', note: '补益心脾、养血安神，易上火者适量' },
    { name: '核桃', nature: '温', note: '温肺补肾、润肠健脑' },
    { name: '洋葱', nature: '温', note: '温中通阳、行气活血' },
    { name: '南瓜', nature: '温', note: '补中益气、健脾暖胃' },
    { name: '韭菜', nature: '温', note: '温补肝肾、助阳固精' },
    { name: '大蒜', nature: '温', note: '温中行滞、解毒杀菌' },
    { name: '陈皮', nature: '温', note: '理气健脾、燥湿化痰，痰湿气郁良友' },
    { name: '红糖', nature: '温', note: '温经散寒、活血暖胃' },
    { name: '牛肉', nature: '温', note: '补脾胃、益气血、强筋骨' },
    { name: '栗子', nature: '温', note: '养胃健脾、补肾强筋' },
    // 平性
    { name: '山药（山薬）', nature: '平', note: '健脾益胃、补肺固肾，九种体质皆宜' },
    { name: '小米', nature: '平', note: '健脾和胃、养心安神，最温和养人' },
    { name: '黑豆', nature: '平', note: '补肾益阴、活血利水' },
    { name: '黑芝麻', nature: '平', note: '补肝肾、益精血、润肠乌发' },
    { name: '苹果', nature: '平', note: '生津润肺、健脾开胃（怕冷可蒸熟吃）' },
    { name: '银耳', nature: '平', note: '滋阴润肺、养胃生津' },
    { name: '枸杞', nature: '平', note: '滋补肝肾、益精明目' },
    { name: '黑木耳', nature: '平', note: '益气补血、润肺活血' },
    { name: '红薯', nature: '平', note: '补中和血、益气通便' },
    { name: '玉米', nature: '平', note: '调中开胃、利湿健脾' },
    { name: '赤小豆', nature: '平', note: '利水消肿、健脾祛湿' },
    { name: '鸡蛋', nature: '平', note: '滋阴润燥、养血安神' },
    // 寒凉性
    { name: '苦瓜（苦瓜/ニガウリ）', nature: '凉', note: '清热泻火、明目解毒；阳虚怕冷者少食' },
    { name: '西瓜', nature: '凉', note: '清热解暑、生津利尿；忌冰镇与冬季多食' },
    { name: '绿豆', nature: '凉', note: '清热解毒、消暑利水，湿热质适宜' },
    { name: '薏米（生）', nature: '凉', note: '利水渗湿、清热排脓（脾虚怕冷宜用炒薏米）' },
    { name: '雪梨', nature: '凉', note: '清热润肺、生津止咳（蒸煮后寒性大减）' },
    { name: '冬瓜', nature: '凉', note: '利水消肿、清热化痰' },
    { name: '黄瓜', nature: '凉', note: '清热利水、生津止渴' },
    { name: '芹菜', nature: '凉', note: '平肝清热、祛风利湿' },
    { name: '莲藕（生）', nature: '凉', note: '生藕清热凉血，熟藕转为温平健脾' },
    { name: '白萝卜', nature: '凉', note: '下气消食、清热化痰，气虚者忌大量生食' },
    { name: '绿茶', nature: '凉', note: '清热提神、利尿消脂，阳虚胃寒少饮' },
    { name: '螃蟹', nature: '凉', note: '大寒之品，食用时务必配生姜与紫苏暖胃' },
    { name: '香蕉', nature: '凉', note: '清热润肠通便，脾胃虚寒者少吃' },
  ];

  const DAILY_TIPS = [
    '✨ 水果尽量常温食用，从冰箱取出放 30 分钟再吃更护脾胃哦！',
    '✨ 每天早上起床先喝一杯温白开水，唤醒大肠经与脾胃阳气。',
    '✨ 艾灸或泡脚后记得喝一杯温水，2小时内不碰冷水不吹冷风。',
    '✨ 午时（11–13点）小憩 15–30 分钟，胜过喝两杯提神咖啡。',
    '✨ 情绪波动时按揉足背「太冲穴」与胸口「膻中穴」，气顺百病消。',
  ];

  function calcBodyStats({ gender, age, height, weight, waist }) {
    const h = Number(height);
    const w = Number(weight);
    const a = Number(age) || 35;
    if (!h || !w || h < 80 || h > 250 || w < 20 || w > 250) return null;

    const hm = h / 100;
    const bmi = w / (hm * hm);
    const stdWeight = 22 * hm * hm;
    // Deurenberg 科学BMI体脂估算公式（修复原版永远卡在55%的Bug）
    const sexVal = gender === 'male' ? 1 : 0;
    let bodyFat = 1.2 * bmi + 0.23 * a - 10.8 * sexVal - 5.4;
    // 若填写了腰围，微调腹部脂肪倾向
    const waistNum = Number(waist);
    if (waistNum >= 45 && waistNum <= 180) {
      const whtr = waistNum / h;
      bodyFat += (whtr - 0.48) * 18;
    }
    bodyFat = Math.max(6, Math.min(48, bodyFat));
    const leanMass = w * (1 - bodyFat / 100);
    const muscleMass = leanMass * (gender === 'male' ? 0.56 : 0.5);

    let bmiLabel = '标准体重';
    if (bmi < 18.5) bmiLabel = '偏瘦';
    else if (bmi >= 24 && bmi < 28) bmiLabel = '偏重';
    else if (bmi >= 28) bmiLabel = '肥胖';

    return {
      bmi: bmi.toFixed(1),
      bmiLabel,
      stdWeight: stdWeight.toFixed(1),
      bodyFat: bodyFat.toFixed(1),
      muscleMass: muscleMass.toFixed(1),
    };
  }

  function evaluateResult(questions, answers) {
    const typeScores = {};
    const typeMax = {};
    Object.keys(CONSTITUTIONS).forEach((k) => {
      typeScores[k] = 0;
      typeMax[k] = 0;
    });

    const catIssue = {};
    const catTotal = {};
    CATEGORIES.forEach((c) => {
      catIssue[c.key] = 0;
      catTotal[c.key] = 0;
    });

    let answeredCount = 0;

    questions.forEach((q) => {
      const ans = answers[q.id];
      (q.aTypes || []).forEach((t) => (typeMax[t] += 2));
      (q.bTypes || []).forEach((t) => (typeMax[t] += 2));

      catTotal[q.cat] += 2;
      if (!ans) return;
      answeredCount++;

      if (ans === 'A') {
        (q.aTypes || []).forEach((t) => (typeScores[t] += 2));
        if (!(q.aTypes || []).includes('pinghe')) catIssue[q.cat] += 2;
      } else if (ans === 'B') {
        (q.bTypes || []).forEach((t) => (typeScores[t] += 2));
        if (!(q.bTypes || []).includes('pinghe')) catIssue[q.cat] += 2;
      } else if (ans === 'C') {
        // 居中倾向各给0.6分
        (q.aTypes || []).forEach((t) => (typeScores[t] += 0.6));
        (q.bTypes || []).forEach((t) => (typeScores[t] += 0.6));
        catIssue[q.cat] += 0.7;
      }
    });

    // 计算各体质百分比
    const ranked = Object.keys(CONSTITUTIONS)
      .filter((k) => k !== 'pinghe')
      .map((k) => {
        const max = Math.max(2, typeMax[k]);
        const pct = Math.min(100, Math.round((typeScores[k] / max) * 100));
        return { id: k, pct, info: CONSTITUTIONS[k] };
      })
      .sort((a, b) => b.pct - a.pct);

    const pinghePct = Math.min(100, Math.round((typeScores.pinghe / Math.max(2, typeMax.pinghe)) * 100));

    // 主体质判定：若所有偏颇体质都 < 35% 且平和分 >= 55%，判为平和质；否则取最高偏颇体质
    let primary = ranked[0].info;
    let secondary = ranked[1] && ranked[1].pct >= 35 ? ranked[1].info : null;
    if (ranked[0].pct < 35 && pinghePct >= 50) {
      primary = CONSTITUTIONS.pinghe;
      secondary = null;
    }

    // 6大维度健康平衡度（100% = 最理想平衡，分数越低越需重点关照）
    const radar = CATEGORIES.map((c) => {
      const ratio = catTotal[c.key] ? catIssue[c.key] / catTotal[c.key] : 0;
      const balanceScore = Math.max(20, Math.min(100, Math.round((1 - ratio) * 100)));
      return { key: c.key, label: c.label, score: balanceScore };
    });

    return {
      answeredCount,
      totalCount: questions.length,
      primary,
      secondary,
      pinghePct,
      ranked,
      radar,
    };
  }

  return {
    CATEGORIES,
    CONSTITUTIONS,
    QUESTIONS,
    DAILY_CONDITIONS,
    FOOD_PROPERTIES,
    DAILY_TIPS,
    calcBodyStats,
    evaluateResult,
  };
})();
