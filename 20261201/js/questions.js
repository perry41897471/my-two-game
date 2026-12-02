(function (global) {
  'use strict';

  /**
   * 孕前健檢題庫資料
   * 分類涵蓋：營養與葉酸、傳染病與疫苗、遺傳與生育諮詢、生活與環境風險
   */
  const QUESTION_BANK = [
    {
      id: 'Q01',
      category: '營養與葉酸',
      question: '備孕中的女性建議何時開始規律補充「葉酸」，以降低胎兒神經管缺陷風險？',
      options: [
        '至少於懷孕前 1 個月至 3 個月開始每天補充',
        '等到驗出兩條線（確認懷孕）後再開始即可',
        '懷孕滿 6 個月進入第三孕期再補充',
        '產後坐月子期間再一次性大量補充'
      ],
      correctIndex: 0,
      explanation:
        '胎兒的神經管發育在受孕後第 3 至第 4 週即快速進行，許多準媽媽尚未察覺懷孕時就已進入關鍵期。衛生福利部國民健康署建議育齡及備孕女性自孕前至少 1 個月（理想為 1～3 個月）起每天攝取足量葉酸，並持續至懷孕初期。'
    },
    {
      id: 'Q02',
      category: '營養與葉酸',
      question: '根據國健署建議，一般育齡及備孕女性每日葉酸建議攝取量（DRIs）為何？',
      options: [
        '400 微克（μg）',
        '40 微克（μg）',
        '4,000 微克（μg）',
        '只需喝雞精即可完全取代葉酸'
      ],
      correctIndex: 0,
      explanation:
        '一般成人及備孕女性每日建議攝取 400 微克葉酸（懷孕期間增加至每日 600 微克）。可從深綠色葉菜、豆類、肝臟及全穀類攝取，必要時搭配醫師或營養師建議的葉酸補充劑。'
    },
    {
      id: 'Q03',
      category: '營養與葉酸',
      question: '孕前抽血健檢常包含「血紅素與鐵質」檢查，主要目的為何？',
      options: [
        '及早發現缺鐵性貧血，改善母體攜氧能力與降低早產風險',
        '用來提前預測寶寶未來會不會挑食',
        '決定寶寶出生後的血型',
        '單純檢查白血球是否足夠'
      ],
      correctIndex: 0,
      explanation:
        '女性受生理期影響容易出現缺鐵性貧血。懷孕後血容量大幅增加，若孕前即貧血，容易導致孕期頭暈、疲倦，甚至增加胎兒體重過輕或早產風險；孕前先檢查並透過飲食或鐵劑調整最理想。'
    },
    {
      id: 'Q04',
      category: '營養與葉酸',
      question: '孕前健檢若發現「甲狀腺功能異常」（過高或過低）時，應如何處理較為妥當？',
      options: [
        '由醫師評估並穩定控制後再規劃懷孕，可維護受孕力與胎兒發育',
        '完全不需要理會，懷孕後自然會恢復',
        '自行停吃所有含碘食物或自行購買成藥',
        '直接放棄備孕計畫'
      ],
      correctIndex: 0,
      explanation:
        '甲狀腺素與排卵功能、流產風險及胎兒早期腦部神經發育密切相關。透過孕前抽血（如 TSH）及早發現異常並配合新陳代謝科或婦產科醫師穩定治療，多數都能順利迎接健康寶寶。'
    },
    {
      id: 'Q05',
      category: '傳染病與疫苗',
      question: '孕前健檢發現體內沒有「德國麻疹抗體」而接種 MMR 疫苗後，建議至少間隔多久再懷孕？',
      options: [
        '至少間隔 1 個月（約 4 週）後再懷孕',
        '打完隔天就可以立即受孕',
        '必須等滿 3 年才能懷孕',
        '懷孕期間隨時補打都沒有影響'
      ],
      correctIndex: 0,
      explanation:
        'MMR（麻疹、腮腺炎、德國麻疹混合疫苗）屬於活性減毒疫苗，孕婦不宜接種。若孕前檢查抗體陰性，應先接種疫苗並避孕至少 4 週（1 個月），避免懷孕初期感染德國麻疹造成胎兒先天性畸形。'
    },
    {
      id: 'Q06',
      category: '傳染病與疫苗',
      question: '下列哪一項「屬於」孕前健康檢查常見的傳染病篩檢項目，有助於預防母嬰垂直感染？',
      options: [
        '梅毒、愛滋病（HIV）及 B 型肝炎篩檢',
        '足底筋膜炎超音波篩檢',
        '色盲與散光視力檢測',
        '骨質密度手腕檢測'
      ],
      correctIndex: 0,
      explanation:
        '梅毒、HIV 與 B 型肝炎皆可能透過胎盤或分娩過程傳染給胎兒。孕前及早篩檢並接受治療或預防性投藥／疫苗保護，是阻斷母嬰垂直感染最關鍵的第一步。'
    },
    {
      id: 'Q07',
      category: '傳染病與疫苗',
      question: '關於備孕與「水痘疫苗」的關係，下列敘述何者正確？',
      options: [
        '未具免疫力者建議於孕前接種，並避孕至少 1 個月',
        '曾得過水痘且已有抗體的人，每年都必須重複施打',
        '懷孕期間感染水痘完全不會影響胎兒',
        '水痘疫苗是口服藥丸，隨時都能在懷孕初期服用'
      ],
      correctIndex: 0,
      explanation:
        '孕婦若在懷孕期間初次感染水痘，可能引發嚴重肺炎或造成胎兒先天性水痘症候群。水痘疫苗同樣為活性減毒疫苗，不確定是否有抗體的備孕女性可先於孕前抽血確認，若無抗體宜在孕前完成接種並避孕 1 個月。'
    },
    {
      id: 'Q08',
      category: '傳染病與疫苗',
      question: '為什麼牙周病與口腔檢查也常被納入「孕前健康準備」的一環？',
      options: [
        '懷孕荷爾蒙易加重牙齦發炎，且嚴重牙周病與早產風險相關',
        '因為懷孕後完全不能刷牙',
        '洗牙可以幫助胎兒長出乳牙',
        '口腔檢查只和準爸爸有關，與準媽媽無關'
      ],
      correctIndex: 0,
      explanation:
        '孕期荷爾蒙變化會讓牙齦更容易紅腫出血，而嚴重的牙周感染與早產、胎兒體重過輕有關。在孕前先完成洗牙與蛀牙、智齒治療，能讓整個孕期更安心舒適。'
    },
    {
      id: 'Q09',
      category: '遺傳與生育諮詢',
      question: '關於「孕前健康檢查」的受檢對象，下列哪一個觀念最正確？',
      options: [
        '準媽媽與準爸爸都應該一起檢查，雙方健康同樣重要',
        '只有高齡女性才需要做，男性不需要任何檢查',
        '只要第一胎健康，下一胎就絕對不用再做任何檢查',
        '只有家族有人住院過才需要檢查'
      ],
      correctIndex: 0,
      explanation:
        '寶寶的基因與健康來自父母雙方！男性的精液分析、傳染病篩檢與海洋性貧血帶因篩檢同樣重要，夫妻同行健檢還能一同建立備孕共識與互相支持。'
    },
    {
      id: 'Q10',
      category: '遺傳與生育諮詢',
      question: '台灣常見的「海洋性貧血（地中海貧血）」帶因篩檢，在常規血液檢查中最常先看哪項指標？',
      options: [
        '平均紅血球容積（MCV）是否偏小',
        '空腹血糖（AC）是否超過 200',
        '尿酸結晶數量',
        '三酸甘油酯濃度'
      ],
      correctIndex: 0,
      explanation:
        '若全血球計數顯示 MCV ≤ 80 fL 或 MCH ≤ 25 pg，可能為海洋性貧血帶因者（亦需排除缺鐵性貧血）。若夫妻雙方為同型帶因者，胎兒有四分之一機率罹患重型海洋性貧血，透過孕前篩檢可及早接受遺傳諮詢。'
    },
    {
      id: 'Q11',
      category: '遺傳與生育諮詢',
      question: '臺南市政府提供符合資格之市民「婚後孕前健康檢查補助」及「到宅坐月子」等婦幼福利，主要目的為何？',
      options: [
        '減輕準爸媽經濟負擔，從孕前健檢到產後照顧打造友善育兒環境',
        '僅限生滿五胎的家庭才能申請',
        '必須先繳交高額會員費才可查看',
        '補助只提供給醫院，不提供給民眾'
      ],
      correctIndex: 0,
      explanation:
        '臺南市政府整合公益彩券盈餘與市政資源，推動孕前健康檢查補助及到宅坐月子等服務，協助準爸媽在備孕期做好健康把關，產後也能獲得專業支持與照顧。實際資格與項目可洽臺南市政府衛生局及社會局官網查詢。'
    },
    {
      id: 'Q12',
      category: '遺傳與生育諮詢',
      question: '若夫妻任一方家族有已知遺傳性疾病史，或曾有多次不明原因流產，建議在孕前尋求哪項專業服務？',
      options: [
        '至遺傳諮詢門診接受專業家族史評估與基因檢測建議',
        '自行上網購買偏方調養即可',
        '完全隱瞞醫師，等生產當天再說',
        '改吃素食就能改變所有基因排序'
      ],
      correctIndex: 0,
      explanation:
        '有特定遺傳疾病家族史、近親通婚或反覆流產經驗的伴侶，非常建議在懷孕前先諮詢遺傳專科醫師，了解帶因風險與合適的產前或胚胎檢測選項，做好周全準備。'
    },
    {
      id: 'Q13',
      category: '生活與環境風險',
      question: '備孕期間關於「菸、酒與二手菸／三手菸」的防護原則，下列何者正確？',
      options: [
        '準爸媽雙方都應戒菸並避免飲酒，同時遠離二手菸與三手菸環境',
        '只要準媽媽不抽菸，準爸爸在客廳抽菸完全沒關係',
        '每天喝一點紅酒一定有助於胚胎著床',
        '改抽電子煙就對備孕與胎兒完全無害'
      ],
      correctIndex: 0,
      explanation:
        '菸品（含電子煙）中的尼古丁與有害物質會影響精子品質、卵巢功能並增加流產與早產風險；酒精則可能傷害胚胎神經發育，且孕期無安全飲酒量可言。伴侶共同戒菸戒酒是最好的備孕禮物！'
    },
    {
      id: 'Q14',
      category: '生活與環境風險',
      question: '長期「體重過重或過輕」對備孕可能帶來什麼影響？',
      options: [
        '兩者皆可能影響荷爾蒙平衡與排卵規律，維持健康 BMI 有助受孕',
        '體重完全不會影響內分泌或受孕機率',
        '體重越輕越容易懷孕，完全不需要脂肪',
        '只有身高會影響受孕，體重沒有關係'
      ],
      correctIndex: 0,
      explanation:
        '體脂過低可能導致月經失調或無排卵，而肥胖則常伴隨胰島素阻抗、多囊性卵巢症候群及妊娠糖尿病／高血壓風險。孕前將 BMI 調整至 18.5～24 之間的健康範圍，對母嬰都最有利。'
    },
    {
      id: 'Q15',
      category: '生活與環境風險',
      question: '若有長期服用慢性病藥物（如高血壓、糖尿病、免疫疾病或青春痘用藥），備孕前應該怎麼做？',
      options: [
        '主動攜帶用藥清單與主治醫師討論，調整為孕期安全藥物再備孕',
        '一決定備孕就立刻自行停掉所有慢性病藥物',
        '繼續照常吃藥，完全不需要告訴婦產科醫師',
        '把藥量減半就能保證對胎兒安全'
      ],
      correctIndex: 0,
      explanation:
        '部分藥物（例如特定降血壓藥或口服 A 酸）具有致畸胎風險，但若擅自停用慢性病藥物也可能導致母體病情惡化而危害胎兒。正確做法是在孕前請原主治醫師協助評估與替換安全藥物。'
    },
    {
      id: 'Q16',
      category: '生活與環境風險',
      question: '日常生活中若工作或居家常接觸重金屬、有機溶劑或高溫環境，對備孕有什麼提醒？',
      options: [
        '高溫與特定化學暴露可能影響精子生成與胚胎健康，應做好防護並告知醫師',
        '男性經常泡高溫熱水浴或三溫暖可大幅提升精子活力',
        '化學溶劑只要不喝下去就不會進入人體',
        '只有辦公室冷氣太強才算環境風險'
      ],
      correctIndex: 0,
      explanation:
        '睪丸製造精子需要略低於體溫的環境，男性備孕期應避免長時間泡溫泉、三溫暖或將筆電直接置於大腿上；同時夫妻若因職業需接觸鉛、農藥或有機溶劑，應確實配戴防護裝備並在健檢時主動告知醫師。'
    }
  ];

  /**
   * Fisher-Yates 洗牌演算法（不改變原陣列）
   * @template T
   * @param {readonly T[]} items
   * @param {() => number} [rng=Math.random]
   * @returns {T[]}
   */
  function shuffleArray(items, rng) {
    const randomFn = typeof rng === 'function' ? rng : Math.random;
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(randomFn() * (i + 1));
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  /**
   * 自題庫隨機抽取指定題數（不重複），並亂序每題選項同步更新正確答案索引
   * @param {number} [count=4]
   * @param {() => number} [rng=Math.random]
   * @returns {Array<{id:string, category:string, question:string, options:string[], correctIndex:number, explanation:string}>}
   */
  function drawQuizQuestions(count, rng) {
    const requested = typeof count === 'number' && count > 0 ? Math.floor(count) : 4;
    const randomFn = typeof rng === 'function' ? rng : Math.random;
    const safeCount = Math.min(requested, QUESTION_BANK.length);
    const picked = shuffleArray(QUESTION_BANK, randomFn).slice(0, safeCount);

    return picked.map(function (q) {
      const indexedOptions = q.options.map(function (text, idx) {
        return { text: text, isCorrect: idx === q.correctIndex };
      });
      const shuffledOptions = shuffleArray(indexedOptions, randomFn);
      const newCorrectIndex = shuffledOptions.findIndex(function (opt) {
        return opt.isCorrect;
      });

      return {
        id: q.id,
        category: q.category,
        question: q.question,
        options: shuffledOptions.map(function (opt) {
          return opt.text;
        }),
        correctIndex: newCorrectIndex,
        explanation: q.explanation
      };
    });
  }

  global.PreCheckGame = global.PreCheckGame || {};
  global.PreCheckGame.Questions = {
    QUESTION_BANK: QUESTION_BANK,
    shuffleArray: shuffleArray,
    drawQuizQuestions: drawQuizQuestions
  };
})(typeof window !== 'undefined' ? window : globalThis);
