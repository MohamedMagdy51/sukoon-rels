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
  ],
};
