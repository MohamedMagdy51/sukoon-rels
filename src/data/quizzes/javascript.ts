import type { QuizQuestion } from '../../types/content';

export const javascriptQuizzes: Record<string, QuizQuestion[]> = {
  'javascript/01-event-propagation-and-bubbling': [
    {
      id: 'jep-1',
      difficulty: 'تتبع كود',
      prompt: 'لو المستخدم ضغط على الزرار #child، إيه الترتيب الدقيق اللي هيطبع في الـ Console؟',
      code: `grand.addEventListener('click', () => console.log('A'));
grand.addEventListener('click', () => console.log('B'), { capture: true });
parent.addEventListener('click', () => console.log('C'), { capture: true });
child.addEventListener('click', () => console.log('D'));
parent.addEventListener('click', () => console.log('E'));`,
      codeLang: 'js',
      options: ['A -> B -> C -> D -> E', 'B -> C -> D -> E -> A', 'D -> E -> A -> C -> B', 'B -> C -> D -> A -> E'],
      correctIndex: 1,
      explanation:
        'المرحلة 1 (Capturing من فوق لتحت): B (grand) ثم C (parent). المرحلة 2 (Target): D (child). المرحلة 3 (Bubbling من تحت لفوق): E (parent) ثم A (grand).',
    },
    {
      id: 'jep-2',
      difficulty: 'تحت الكبوت',
      prompt: 'إيه الفرق الدقيق بين e.stopPropagation() و e.stopImmediatePropagation() و e.preventDefault()؟',
      options: [
        'preventDefault بتوقف الـ Bubbling و stopPropagation بتوقف السلوك الافتراضي للمتصفح',
        'stopPropagation توقف انتقال الحدث للعناصر التانية لكن تسيب باقي الـ listeners على نفس العنصر تشتغل؛ stopImmediatePropagation توقف الكل حتى إخواته على نفس العنصر؛ preventDefault توقف سلوك المتصفح الافتراضي فقط بدون إيقاف الانتشار',
        'stopPropagation و stopImmediatePropagation متطابقين تماماً',
        'preventDefault بتوقف مرحلة الـ Capturing فقط',
      ],
      correctIndex: 1,
      explanation:
        'preventDefault ملهاش أي علاقة بوقف الـ Propagation (الحدث بيكمل Bubbling عادي). stopPropagation تمنع الوصول للعناصر الأخرى، بينما stopImmediatePropagation تمنع كمان أي Listeners مسجلة لاحقاً على نفس العنصر.',
    },
    {
      id: 'jep-3',
      difficulty: 'فخ شائع',
      prompt:
        'كتبت console.log(e) جوه click handler، ولما فتحت الكائن في الـ DevTools لقيت e.currentTarget قيمتها null! ليه حصل ده؟',
      options: [
        'لأن الحدث ما عملش Bubbling',
        'لأن currentTarget بتحمل قيمة فقط أثناء لحظة تنفيذ الـ Handler، وأول ما يخلص التنفيذ المتصفح بيصفرها لـ null (لازم تطبع console.log(e.currentTarget) مباشرة)',
        'لأنك استخدمت Arrow Function بدل function عادية',
        'لأن e.target و e.currentTarget بيتمسحوا الاتنين بعد التنفيذ',
      ],
      correctIndex: 1,
      explanation:
        'الـ DevTools بتقرأ خصائص الكائن بشكل Lazy لما تفتحه، وساعتها بيكون الـ Event خلص رحلته فالمتصفح رجّع e.currentTarget إلى null (بعكس e.target اللي بيفضل يشاور على العنصر الهدف).',
    },
    {
      id: 'jep-4',
      difficulty: 'فخ شائع',
      prompt:
        'عملت Event Delegation على <ul>، وجوه كل <li data-id="5"> فيه <span> وأيقونة <svg>. لما المستخدم داس على النص جوه <span>، ليه شرط if (e.target.tagName === "LI") فشل؟ وإيه الحل الاحترافي؟',
      options: [
        'لأن <span> مش بيعمل Bubbling؛ لازم تحط listener على كل <span>',
        'لأن e.target هو أعمق عنصر اتداس عليه فعلياً (<span>) مش الـ <li>؛ الحل الاحترافي استخدام e.target.closest("li[data-id]") مع فحص ul.contains(item)',
        'لأن tagName بترجع حروف صغيرة "li"',
        'لازم تقرأ e.currentTarget.dataset.id بدل e.target',
      ],
      correctIndex: 1,
      explanation:
        'e.target بيشاور على أعمق عنصر اتداس عليه (<span> أو <path> جوه الـ SVG)، و e.currentTarget بيشاور على الـ <ul>! فالحل المضمون دايماً في الـ Delegation هو e.target.closest(...).',
    },
    {
      id: 'jep-5',
      difficulty: 'تحت الكبوت',
      prompt: 'حدث scroll على العناصر الداخلية (زي div بـ overflow: auto) مش بيعمل Bubbling للـ document. إزاي تقدر تسمع لأي scroll في أي عنصر بالصفحة باستخدام Listener واحد على document؟',
      options: [
        'مستحيل في JavaScript؛ لازم تعلق listener على كل div لوحده',
        'تسجّل الـ Listener في مرحلة الـ Capturing عبر document.addEventListener("scroll", fn, { capture: true }) لأن Capturing بيشتغل حتى لو الحدث مش بيعمل Bubble!',
        'تستخدم حدث scrollin بدل scroll',
        'تستخدم event.composedPath()',
      ],
      correctIndex: 1,
      explanation:
        'حتى الأحداث اللي مش بتعمل Bubbling (زي scroll و focus و load) لسه بتمشي في مرحلة الـ Capturing من فوق لتحت! فـ { capture: true } على document بتلقطها كلها.',
    },
    {
      id: 'jep-6',
      difficulty: 'فخ شائع',
      prompt: 'سجلت listener بـ el.addEventListener("click", onClick, { capture: true }). جيت بعدين تمسحه بـ el.removeEventListener("click", onClick) ولقيته لسه شغال! السبب؟',
      options: [
        'لازم تمسحه بـ el.onclick = null',
        'المتصفح بيعامل الـ capture listener والـ bubble listener كاتنين مختلفين تماماً؛ لازم تمرر { capture: true } في removeEventListener كمان!',
        'removeEventListener مش بتشتغل على حدث click',
        'لازم تمرر passive: true',
      ],
      correctIndex: 1,
      explanation:
        'توقيع الإزالة لازم يطابق قيمة capture اللي اتسجل بيها الـ Listener (capture: true)، وإلا removeEventListener بتدور في قائمة الـ Bubbling ومتلاقيش حاجة تمسحها!',
    },
    {
      id: 'jep-7',
      difficulty: 'تحت الكبوت',
      prompt: 'في React 17+، لو علّقت Native listener على <button> جوه #root عبر ref.current.addEventListener("click", e => e.stopPropagation())، إيه اللي هيحصل لـ onClick بتاع React على نفس الـ button أو على الأب بتاعه؟',
      options: [
        'onClick بتاع React هيشتغل الأول وبعدين الـ Native listener',
        'الـ Native listener هيشتغل الأول، و stopPropagation هتمنع الحدث يوصل لـ #root، فـ React onClick مش هيشتغل أصلاً!',
        'React بتتجاهل stopPropagation بتاعة الـ Native DOM',
        'الاتنين هيشتغلوا بالتوازي في نفس اللحظة',
      ],
      correctIndex: 1,
      explanation:
        'React 17+ بتعمل Event Delegation على مستوى #root container. الـ Native listener المعلق على العنصر الداخلي أعمق من #root، فيشتغل أولاً؛ ولو عمل stopPropagation()، الحدث عمره ما هيوصل لـ #root عشان React تسمعه!',
    },
    {
      id: 'jep-8',
      difficulty: 'تتبع كود',
      prompt: 'في الكود التالي، إيه اللي هيطبع لما تدوس على الزرار btn؟',
      code: `btn.addEventListener('click', (e) => {
  console.log('1');
  e.stopPropagation();
});
btn.addEventListener('click', () => {
  console.log('2');
});
parent.addEventListener('click', () => {
  console.log('3');
});`,
      codeLang: 'js',
      options: ['1 فقط', '1 ثم 2 (لأن stopPropagation توقف الصعود لـ parent لكن تسيب باقي الـ listeners على نفس العنصر btn تشتغل)', '1 ثم 2 ثم 3', '1 ثم 3'],
      correctIndex: 1,
      explanation:
        'e.stopPropagation() تمنع انتقال الحدث إلى parent (3)، لكنها لا توقف Listener #2 المسجل على نفس العنصر btn! لإيقاف #2 أيضاً لازم e.stopImmediatePropagation().',
    },
    {
      id: 'jep-9',
      difficulty: 'فخ شائع',
      prompt: 'عايز تعمل Event Delegation على <form> عشان تعرف إمتى أي <input> جواها أخد أو فقد الـ Focus. ليه focus و blur مش هيشتغلوا في الـ Bubbling، وإيه بدائلهم الرسمية؟',
      options: [
        'استخدم click و keydown بدلهم',
        'لأن focus و blur مش بيعملوا Bubbling؛ البديل الرسمي اللي بيعمل Bubbling هو focusin و focusout (أو استخدام focus/blur مع { capture: true })',
        'لأن <form> مبيقبلش listeners',
        'لازم تكتب focus.bubbles = true',
      ],
      correctIndex: 1,
      explanation:
        'أحداث focus و blur و mouseenter و mouseleave لا تعمل Bubbling. للـ Delegation استخدم focusin / focusout أو مرحلة Capturing.',
    },
    {
      id: 'jep-10',
      difficulty: 'تتبع كود',
      prompt: 'إيه اللي هيحصل لو ناديت e.stopPropagation() جوه Listener على grandparent في مرحلة الـ Capturing ({ capture: true }) لما المستخدم يدوس على child؟',
      code: `grandparent.addEventListener('click', (e) => {
  console.log('grand capture');
  e.stopPropagation();
}, { capture: true });

child.addEventListener('click', () => {
  console.log('child clicked');
});`,
      codeLang: 'js',
      options: [
        'child clicked هيطبع الأول وبعدين grand capture',
        'grand capture بس هيطبع، والحدث هيموت في الطريق ومش هيوصل لـ child أصلاً!',
        'stopPropagation مش بتشتغل في Capturing، بتشتغل في Bubbling بس',
        'هيرمي Error لأننا لسه موصلناش للـ Target',
      ],
      correctIndex: 1,
      explanation:
        'stopPropagation بتوقف الحدث في أي مرحلة! لو اتنادت في Capturing من فوق، الحدث يتوقف قبل ما ينزل يوصل للـ Target أصلاً.',
    },
    {
      id: 'jep-11',
      difficulty: 'معماري',
      prompt: 'ليه مهندسين الـ Senior بيحذروا من استخدام e.stopPropagation() عمّال على بطال لحل مشاكل الـ UI (زي منع قفل Dropdown)؟',
      options: [
        'لأنها بطيئة جداً في الـ CPU',
        'لأنها بتعمل "منطقة ميتة" في الصفحة فتكسر أي Dropdown أو Modal تاني معتمد على Click-outside على document، وكمان بتعمي أنظمة الـ Analytics trackers اللي بتسمع فوق!',
        'لأنها بتوقف كمان e.preventDefault()',
        'لأنها هتتلغي من المتصفحات قريباً',
      ],
      correctIndex: 1,
      explanation:
        'إيقاف الانتشار يكسر التواصل بين أجزاء الصفحة المستقلة. البديل الأنضف في Click-outside هو فحص هل الكليك داخل العنصر أم لا عبر !menu.contains(e.target) أو e.composedPath().',
    },
    {
      id: 'jep-12',
      difficulty: 'تحت الكبوت',
      prompt: 'إيه فايدة دالة event.composedPath() وإمتى بتكون أقوى من e.target.closest()؟',
      options: [
        'بترجع مسار ملف الـ JS اللي حصل فيه الحدث',
        'بترجع Array بالمسار الكامل للعناصر اللي الحدث بيمر بيها من أعمق عنصر حتى window (حتى عبر حدود Shadow DOM، وكمان تفضل صحيحة لو العنصر اتشال من الـ DOM لحظة الكليك!)',
        'بتلغي الـ Capturing وتسرّع الـ Bubbling',
        'بترجع إحداثيات الماوس x و y فقط',
      ],
      correctIndex: 1,
      explanation:
        'composedPath() تحفظ لقطة للمسار الكامل وقت انطلاق الحدث، فممتازة مع Shadow DOM ومع حالات Click-outside لو زرار جوه قائمة بيتمسح نفسه من الـ DOM أثناء الكليك!',
    },
    {
      id: 'jep-13',
      difficulty: 'تحت الكبوت',
      prompt: 'عملت React Portal: createPortal(<Modal />, document.body). الـ Modal في الـ HTML DOM موجودة مباشرة تحت <body> بره الـ <div onClick={handleParent}> بتاع الأب. لو دوست جوه الـ Modal، هل handleParent هيشتغل؟',
      options: [
        'لأ، لأن في الـ HTML DOM الـ Modal مش ابن لـ <div onClick>',
        'نعم هيشتغل! لأن React بتمرر الـ Synthetic Events بالـ Bubbling حسب الـ React Component Tree مش الـ HTML DOM Tree!',
        'هيشتغل فقط لو فعلت onClickCapture',
        'هيضرب Warning في الكونسول',
      ],
      correctIndex: 1,
      explanation:
        'دهليز مهم جداً في React Portals: رغم إن العنصر مرسوم في مكان تاني في الـ DOM، شجرة React ما زالت تعتبره ابناً للـ Parent Component، فالأحداث تعمل Bubbling عبر شجرة React عادي جداً!',
    },
    {
      id: 'jep-14',
      difficulty: 'فخ شائع',
      prompt: 'ليه في الـ Event Delegation الاحترافية على <ul> جواه قائمة فرعية متداخلة، ما نكتفيش بـ const item = e.target.closest("li") وبنضيف شرط && menu.contains(item)؟',
      options: [
        'عشان لو menu نفسه جوه <li> أب خارجي في الصفحة، closest("li") لو اتداس على فراغ جوه menu ممكن تطلع لفوق وتلقط الـ <li> اللي بره menu!',
        'عشان closest() بترجع String مش DOM Element',
        'عشان contains() بتوقف الـ Bubbling تلقائياً',
        'ملوش لازمة، مجرد كود إضافي',
      ],
      correctIndex: 0,
      explanation:
        'closest() تصعد في الشجرة حتى <html> بدون توقف! لو ضغطت على padding فاضي في الـ <ul> وكان الـ <ul> نفسه داخل <li> خارجي، closest("li") هتجيبه — وشرط menu.contains(item) يمنع الخطأ ده.',
    },
    {
      id: 'jep-15',
      difficulty: 'تتبع كود',
      prompt: 'ما هي القيم الرقمية الرسمية لخاصية event.eventPhase في مراحل الانتشار التلاتة (Capturing ثم Target ثم Bubbling)؟ وكيف تفحص برمجياً هل الحدث بيعمل Bubble أم لا؟',
      options: [
        '0 ثم 1 ثم 2 | الفحص بـ event.canBubble',
        '1 (Capturing) ثم 2 (Target) ثم 3 (Bubbling) | الفحص بـ event.bubbles (true أو false)',
        '3 ثم 2 ثم 1 | الفحص بـ event.isBubbling',
        '1 (Bubbling) ثم 2 (Target) ثم 3 (Capturing) | الفحص بـ event.bubbles',
      ],
      correctIndex: 1,
      explanation:
        'وفقاً لمواصفات W3C DOM Events: CAPTURING_PHASE = 1، AT_TARGET = 2، BUBBLING_PHASE = 3، وخاصية event.bubbles تخبرك فوراً هل الحدث يتصاعد أم لا.',
    },
  ],
};
