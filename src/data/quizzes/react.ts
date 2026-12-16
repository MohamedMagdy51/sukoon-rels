import type { QuizQuestion } from '../../types/content';

export const reactQuizzes: Record<string, QuizQuestion[]> = {
  'react/01-conditional-rendering': [
    {
      id: 'rcr-1',
      difficulty: 'فخ شائع',
      prompt: 'لو كانت مصفوفة notifications فاضية ([])، إيه بالظبط اللي React هترسمه في الـ DOM للكود ده؟',
      code: `function Header({ notifications }) {
  return (
    <div>
      {notifications.length && <Badge count={notifications.length} />}
    </div>
  );
}`,
      codeLang: 'jsx',
      options: [
        'مش هترسم أي حاجة لأن 0 قيمة Falsy فـ React بتتجاهلها',
        'هترسم رقم 0 حرفياً جوه الـ <div> على الشاشة',
        'هترمي Runtime Error لأن && محتاجة Boolean في React',
        'هترسم <Badge count={0} />',
      ],
      correctIndex: 1,
      explanation:
        'معامل && في JavaScript بيرجع أول قيمة Falsy يقابلها (اللي هي 0 هنا مش false). وReact بتتجاهل true و false و null و undefined فقط، لكنها بترسم 0 و NaN كنص حقيقي على الشاشة! الحل دايماً Boolean صريح مثل notifications.length > 0.',
    },
    {
      id: 'rcr-2',
      difficulty: 'تحت الكبوت',
      prompt:
        'في الكود التالي، اللاعب أحمد جمع 7 نقط في <Counter />، ثم تحولت isPlayerA إلى false. العداد اللي هيظهر لعمر هيبدأ من كام؟ ولماذا؟',
      code: `function Scoreboard({ isPlayerA }) {
  return (
    <div>
      {isPlayerA ? <Counter person="أحمد" /> : <Counter person="عمر" />}
    </div>
  );
}`,
      codeLang: 'jsx',
      options: [
        'من 0 لأننا عرضنا <Counter /> جديد في فرع الـ else',
        'من 7 لأن نفس الـ Component Type موجود في نفس الـ Position في الـ Fiber Tree فـ React أعادت استخدامه وحافظت على الـ State',
        'من 0 لكن الـ useEffect فقط مش هيتعاد تشغيله',
        'هيضرب Warning في الكونسول ويصفر الـ State',
      ],
      correctIndex: 1,
      explanation:
        'في الـ Reconciliation، React بتقارن الـ Position + Element Type + key. في الفرعين، الابن رقم 0 لـ <div> نوعه Counter ومن غير key مختلف، فـ React بتعتبره نفس الـ Instance وتحدّث الـ prop person فقط وتحتفظ بالـ State! لتصفيرها لازم key مختلف.',
    },
    {
      id: 'rcr-3',
      difficulty: 'تتبع كود',
      prompt:
        'لو غيرنا الكود السابق إلى الشكل ده (اتنين && ورا بعض بدون أي key)، لما isPlayerA تقلب من true لـ false، إيه اللي هيحصل لعداد عمر؟',
      code: `<div>
  {isPlayerA && <Counter person="أحمد" />}
  {!isPlayerA && <Counter person="عمر" />}
</div>`,
      codeLang: 'jsx',
      options: [
        'هيفضل 7 لأننا محطناش key',
        'هيتصفر لـ 0 لأن الـ div فيه مكانين (2 slots): الأول يتحول من Counter لـ false فيتعمله Unmount، والتاني من false لـ Counter فيتعمله Mount جديد',
        'هيظهر عدادين في نفس الوقت',
        'React هتدمجهم في Slot واحد كتحسين أداء (Optimization)',
      ],
      correctIndex: 1,
      explanation:
        'في الـ Fiber Tree، الـ div هنا عنده ابنين ثابتين: [Counter, false] ثم [false, Counter]. تغيّر المكان (Slot Index) يجبر React على Unmount للأول وتدمير الـ State بتاعته وعمل Mount جديد للتاني.',
    },
    {
      id: 'rcr-4',
      difficulty: 'فخ شائع',
      prompt: 'ليه الكود ده فيه Bug خطير ممكن يعمل Crash للتطبيق حتى لو status === "loading"؟',
      code: `function Page({ status, user }) {
  const views = {
    loading: <Spinner />,
    ready: <Profile name={user.profile.name} />,
  };
  return views[status];
}`,
      codeLang: 'jsx',
      options: [
        'لأن JSX مينفعش يتحط كقيمة جوه Object في JavaScript',
        'بسبب Eager Evaluation: جافاسكريبت بتقيّم كل قيم الـ Object فوراً وتقرأ user.profile.name قبل ما توصل لـ return views[status]، فلو user بـ null هيعمل Crash',
        'لأن views[status] مش Expression مسموح بيه في return',
        'لأن React بتعمل Mount للفرعين مع بعض في الـ DOM',
      ],
      correctIndex: 1,
      explanation:
        'بناء الـ Object بيقيّم كل الـ Expressions بداخله فوراً (Eager Evaluation)، فهينفّذ user.profile.name حتى لما status === "loading"! الحل الاحترافي هو جعل القيم Functions (Lazy Evaluation): ready: () => <Profile ... />.',
    },
    {
      id: 'rcr-5',
      difficulty: 'تحت الكبوت',
      prompt: 'ليه ممنوع تعمل Early Return قبل استدعاء useState أو useEffect داخل الـ Component؟',
      code: `function Dashboard({ isLoading }) {
  if (isLoading) return <Spinner />;
  const [tab, setTab] = useState('home');
  return <Tabs active={tab} />;
}`,
      codeLang: 'jsx',
      options: [
        'لأن JSX compiler بيرفض وجود return مرتين في نفس الدالة',
        'لأن React بتخزن الـ Hooks في Linked List بالترتيب داخل الـ Fiber Node، فاختلاف عدد/ترتيب الـ Hooks بين Render والتاني بيكسر الربط ويضرب Error',
        'لأن useState بتعمل Re-render لا نهائي لو جت بعد if',
        'مسموح عادي لكن بيبطّئ الأداء فقط',
      ],
      correctIndex: 1,
      explanation:
        'React لا تتعرف على الـ Hooks بأسماء المتغيرات، بل بترتيب استدعائها في الـ Linked List المخزنة على الـ Fiber Node. لو في Render اتنادى 0 Hooks وفي اللي بعده 1 Hook، الترتيب بينهار.',
    },
    {
      id: 'rcr-6',
      difficulty: 'معماري',
      prompt:
        'المستخدم بيكتب في Form طويلة جوه Component. لو غيرت الـ Wrapper الأب بشرط من <div> لـ <section> حول نفس <BigForm />، إيه اللي هيحصل للبيانات اللي كتبها؟',
      code: `return isFancy
  ? <section className="fancy"><BigForm /></section>
  : <div className="normal"><BigForm /></div>;`,
      codeLang: 'jsx',
      options: [
        'هتفضل محفوظة لأن <BigForm /> نفسه ماتغيرش',
        'هتتمسح بالكامل لأن تغيير نوع العنصر الأب (div ↔ section) يخلي React تهدم الشجرة اللي تحته كلها وتعمل Unmount و Remount لـ BigForm',
        'هتفضل محفوظة لو BigForm بيستخدم useRef بس',
        'React هتحتفظ بالـ DOM nodes وتغير اسم الـ Tag فقط',
      ],
      correctIndex: 1,
      explanation:
        'قاعدة أساسية في الـ Reconciliation: لو تغير Element Type للأب، React بتعتبر إن الشجرة الفرعية كلها اتبدلت، فبتعمل Unmount كامل لكل الأبناء وتعيد بناءهم من الصفر.',
    },
  ],

  'react/02-lists-and-keys': [
    {
      id: 'rlk-1',
      difficulty: 'فخ شائع',
      prompt:
        'عندك قائمة مستخدمين [أحمد، عمر، سارة] باستخدام key={index}، وكل صف فيه <input /> بحالة محلية (useState). كتبت "ملاحظة لأحمد" في أول صف ثم حذفت "أحمد". إيه اللي هيحصل؟',
      options: [
        'صف أحمد يتمسح ومعاه ملاحظته، وعمر يظهر بخانة فاضية',
        'عمر هياخد index = 0 (نفس key={0} بتاعة أحمد)، فـ React هتحتفظ بالـ State بتاعة أحمد وتعرض "ملاحظة لأحمد" قدام عمر!',
        'React هتطلع Exception وتوقف الحذف',
        'كل الصفوف هتتمسح وتتعملها Remount وتتصفر',
      ],
      correctIndex: 1,
      explanation:
        'بما إن key={0} لسه موجودة في الـ Map الجديدة، React بتعتقد إنه نفس الـ Fiber بس الـ prop name اتغير من أحمد لعمر، فبتسيب الـ local state بتاعة أحمد لازقة في عمر وتمسح آخر صف (key={2})!',
    },
    {
      id: 'rlk-2',
      difficulty: 'تحت الكبوت',
      prompt: 'ليه استخدام key={Math.random()} أو key={crypto.randomUUID()} مباشرة جوه الـ JSX Render أسوأ من استخدام index بمراحل؟',
      code: `{items.map((item) => <Row key={crypto.randomUUID()} item={item} />)}`,
      codeLang: 'jsx',
      options: [
        'لأن crypto.randomUUID() بطيء في الـ CPU فقط',
        'لأن في كل Re-render للأب بيتولد key جديد لكل عنصر، فـ React بتعمل Unmount كامل لكل الصفوف وتصفر الـ State وتطرد الـ Focus وتعيد Mount من الصفر كل مرة!',
        'لأن React بتمنع الـ UUID كـ key وتقبل أرقام فقط',
        'لأنها بتسبب Duplicate Keys',
      ],
      correctIndex: 1,
      explanation:
        'الـ key لازم تكون Stable (ثابتة بين الـ Renders). توليد key عشوائي أثناء الـ Render يخلي React لا تجد أي تطابق في الـ Old Fiber Map، فتدمر الشجرة كلها وتبنيها من الصفر مع كل Re-render.',
    },
    {
      id: 'rlk-3',
      difficulty: 'تتبع كود',
      prompt: 'إيه اللي هيطبع في الـ Console لما الـ Component ده يشتغل؟',
      code: `function Card({ key, title }) {
  console.log(key, title);
  return <div>{title}</div>;
}
// الاستخدام:
<Card key="prod-9" title="Keyboard" />`,
      codeLang: 'jsx',
      options: [
        '"prod-9" "Keyboard"',
        'undefined "Keyboard" (+ Warning في React إن key مش prop)',
        'null "Keyboard"',
        'SyntaxError وقت الـ Compile',
      ],
      correctIndex: 1,
      explanation:
        'React بتسحب خاصية key وتحطها على الـ React Element نفسه (element.key) للـ Reconciliation ولا تمررها داخل element.props. لو محتاج القيمة جوه الـ Component لازم تبعتها في prop صريح زي id={item.id}.',
    },
    {
      id: 'rlk-4',
      difficulty: 'فخ شائع',
      prompt: 'أي كود من دول صح لو عايز ترجع عنصرين جنب بعض (<dt> و <dd>) جوه .map() بدون إضافة <div> زيادة في الـ DOM؟',
      options: [
        '< key={item.id}><dt>{item.t}</dt><dd>{item.d}</dd></>',
        '<Fragment key={item.id}><dt>{item.t}</dt><dd>{item.d}</dd></Fragment>',
        '<> <dt key={item.id}>{item.t}</dt> <dd key={item.id}>{item.d}</dd> </>',
        'مينفعش في React؛ لازم تحطهم جوه <div>',
      ],
      correctIndex: 1,
      explanation:
        'الاختصار <>...</> لا يقبل أي attributes بما فيها key. لازم تستورد Fragment من react وتكتب <Fragment key={item.id}>...</Fragment>.',
    },
    {
      id: 'rlk-5',
      difficulty: 'تحت الكبوت',
      prompt: 'هل لازم الـ key تكون Unique على مستوى التطبيق كله (Globally Unique)؟',
      options: [
        'نعم، لو قائمتين مختلفتين في نفس الصفحة فيهم key="1" هيحصل Collision',
        'لأ، لازم تكون Unique فقط بين الإخوات (Siblings) تحت نفس الأب (نفس الـ array/list)',
        'نعم، عشان React بتخزن كل العناصر في Map واحدة عامة على مستوى الـ App',
        'لأ، ومسموح تتكرر بين الإخوات طالما الـ props مختلفة',
      ],
      correctIndex: 1,
      explanation:
        'عملية الـ Reconciliation للـ Lists بتتم على مستوى أبناء نفس الأب (Siblings) فقط، فالمطلوب إنها تكون فريدة وسط إخواتها وثابتة بين الـ Renders.',
    },
    {
      id: 'rlk-6',
      difficulty: 'معماري',
      prompt:
        'عندك صفحة <EditProfile user={selectedUser} /> فيها 6 حقول useState. لما المستخدم يبدّل من بروفايل أحمد لبروفايل عمر، إيه أنضف طريقة React لتصفير الـ 6 states بدون أي useEffect؟',
      options: [
        'تكتب 6 أسطر setState جوه useEffect يراقب selectedUser.id',
        'تحط key={selectedUser.id} على <EditProfile key={selectedUser.id} user={selectedUser} />',
        'تمسح الـ Component بـ setTimeout ثم ترجعه',
        'تخلي الـ 6 states عبارة عن متغيرات let عادية',
      ],
      correctIndex: 1,
      explanation:
        'استخدام key خارج الـ Lists هو Pattern رسمي قوي جداً: لما selectedUser.id يتغير، React بتعمل Unmount للـ Instance القديم و Mount لواحد جديد بـ Initial State نظيفة في خطوة واحدة من غير Re-render إضافي بتاع useEffect!',
    },
  ],

  'react/03-state-in-react': [
    {
      id: 'rs-1',
      difficulty: 'تتبع كود',
      prompt: 'لو count قيمته الحالية 0 وضغطنا على الزرار مرة واحدة، إيه اللي هيتطبع في الـ Console، وإيه القيمة اللي هتظهر على الشاشة بعد الضغط؟',
      code: `function handleClick() {
  setCount(count + 1);
  setCount(count + 1);
  setCount((prev) => prev + 2);
  console.log(count);
}`,
      codeLang: 'jsx',
      options: [
        'في الكونسول: 4 | على الشاشة: 4',
        'في الكونسول: 0 | على الشاشة: 3',
        'في الكونسول: 0 | على الشاشة: 4',
        'في الكونسول: 1 | على الشاشة: 3',
      ],
      correctIndex: 1,
      explanation:
        'أولاً: console.log بتقرأ الـ Snapshot الحالي وهو 0. ثانياً في الـ Update Queue: أول أمرين هم replace بـ (0 + 1 = 1)، فالقيمة بعد تاني أمر هي 1، وبعدين الـ Updater Function بتستلم prev = 1 وترجع 1 + 2 = 3!',
    },
    {
      id: 'rs-2',
      difficulty: 'فخ شائع',
      prompt: 'ليه لما المستخدم يدوس الزرار في الكود ده، العمر على الشاشة مش بيتغير خالص؟',
      code: `const [user, setUser] = useState({ name: 'عمر', age: 20 });

function birthday() {
  user.age += 1;
  setUser(user);
}`,
      codeLang: 'jsx',
      options: [
        'لأن React بتمنع تعديل Objects في StrictMode فقط',
        'لأن React بتقارن القديم بالجديد عبر Object.is(oldState, newState)، ونفس الـ Reference يرجّع true فتعمل Bailout ومش تعمل Re-render',
        'لأن setUser لازم تاخد Updater Function للـ Objects دايماً',
        'لأن عمره ما بيتحدث غير جوه useEffect',
      ],
      correctIndex: 1,
      explanation:
        'React بتقارن الـ Objects بالمرجع (Reference) عبر Object.is. التعديل المباشر (Mutation) بيسيب نفس العنوان في الذاكرة، فـ Object.is(user, user) === true وReact بتتجاهل التحديث تماماً.',
    },
    {
      id: 'rs-3',
      difficulty: 'تحت الكبوت',
      prompt: 'إيه الفرق العملي الحقيقي بين السطرين دول في الأداء لما الـ Component يعمل 50 Re-render؟',
      code: `// A
const [data, setData] = useState(parseHugeJSON());

// B
const [data, setData] = useState(() => parseHugeJSON());`,
      codeLang: 'jsx',
      options: [
        'مفيش فرق؛ React ذكية وبتنفذ A مرة واحدة بس في أول Render',
        'في A، جافاسكريبت بتنفذ parseHugeJSON() خمسين مرة في كل Re-render وReact بترمي النتيجة؛ أما في B (Lazy Initializer) فبتتنفذ مرة واحدة بس عند الـ Mount',
        'في B، الدالة بتتنفذ بشكل Asynchronous',
        'في A بتشتغل على الـ Server بس، و B على الـ Client بس',
      ],
      correctIndex: 1,
      explanation:
        'في A إنت استدعيت الدالة قبل ما تمرر النتيجة لـ useState، فجافاسكريبت هتنفذها في كل Render! أما تمرير دالة () => parseHugeJSON() بيخلي React تستدعيها مرة واحدة فقط وقت أول Mount.',
    },
    {
      id: 'rs-4',
      difficulty: 'معماري',
      prompt: 'عندك قائمة products في State وعايز تخزن المنتج اللي المستخدم اختاره عشان يعرض تفاصيله ويقدر يعدل اسمه. أي تصميم State هو الأصح هندسياً؟',
      options: [
        'const [selectedProduct, setSelectedProduct] = useState(products[0])',
        'const [selectedId, setSelectedId] = useState(null) وتحسب selectedProduct بـ products.find أثناء الـ Render',
        'تعمل useEffect يزامن selectedProduct كل ما products تتغير',
        'تخزن نسخة من selectedProduct في localStorage',
      ],
      correctIndex: 1,
      explanation:
        'تخزين نسخة كاملة من الـ Object يسبب Duplication (مصدرين للحقيقة)، فلو اتعدل اسم المنتج في products هتفضل النسخة في selectedProduct قديمة! تخزين الـ ID بس وحساب الـ Object أثناء الـ Render يحفظ مبدأ Single Source of Truth.',
    },
    {
      id: 'rs-5',
      difficulty: 'تتبع كود',
      prompt: 'في الكود ده، لو الأب غيّر prop اسمه color من "red" إلى "blue"، إيه اللي هيحصل للـ background جوه Box؟',
      code: `function Box({ color }) {
  const [bg, setBg] = useState(color);
  return <div style={{ background: bg }} />;
}`,
      codeLang: 'jsx',
      options: [
        'هيتغير لـ "blue" تلقائياً مع الـ Re-render',
        'هيفضل "red" للأبد لأن القيمة الابتدائية لـ useState بتتقرأ مرة واحدة فقط عند أول Mount وتتجاهلها React بعد كده',
        'هيضرب Infinite Loop',
        'هيتحول لـ undefined',
      ],
      correctIndex: 1,
      explanation:
        'الـ initialState في useState تُستخدم فقط في أول Render. نسخ Prop جوه State بدون سبب يقطع التزامن مع الأب. استخدم الـ prop مباشرة إلا لو قاصد قيمة ابتدائية فقط (وسمّه initialColor).',
    },
    {
      id: 'rs-6',
      difficulty: 'تحت الكبوت',
      prompt: 'في React 18+، لو عملت 3 نداءات setState ورا بعض جوه setTimeout أو بعد await fetch(...)، كام Re-render هيحصل؟',
      code: `setTimeout(() => {
  setA(1);
  setB(2);
  setC(3);
}, 1000);`,
      codeLang: 'jsx',
      options: [
        '3 Re-renders منفصلة لأنها جوه setTimeout بره React Event Handlers',
        'Re-render واحد فقط بفضل ميزة Automatic Batching اللي اتفعلت في كل السياقات من أول React 18',
        '2 Re-renders',
        '0 Re-renders إلا لو استخدمت flushSync',
      ],
      correctIndex: 1,
      explanation:
        'قبل React 18 كان الـ Batching محصور جوه React Event Handlers فقط. من أول React 18، Automatic Batching شغال تلقائياً داخل setTimeout و Promises و Native Events و async/await.',
    },
  ],

  'react/04-react-router-and-routing': [
    {
      id: 'rr-1',
      difficulty: 'فخ شائع',
      prompt:
        'رفعت تطبيق React (بـ BrowserRouter) على Nginx. فتحت الموقع على / واشتغل تمام، تنقلت لـ /products/5 واشتغل تمام، لكن لما دوست Refresh (F5) على /products/5 طلع 404 Not Found من السيرفر! السبب والحل؟',
      options: [
        'React Router مش بيدعم Dynamic Params في الـ Production؛ لازم تستخدم Search Params',
        'المتصفح بعت طلب حقيقي للسيرفر على /products/5 والسيرفر ملقاش ملف بالاسم ده؛ الحل إضافة Fallback/Rewrite Rule ترجّع index.html لكل المسارات غير الملفات',
        'لازم تغيّر كل <Link> لـ <a> عادية',
        'نسيت تضيف <Route path="*" /> في React Router',
      ],
      correctIndex: 1,
      explanation:
        'عند الـ Refresh، الطلب يذهب للسيرفر قبل ما كود React يتحمل أصلاً! فلازم السيرفر يعمل fallback لـ index.html (مثل try_files $uri /index.html في Nginx) عشان التطبيق يتحمل ويقرأ الـ URL.',
    },
    {
      id: 'rr-2',
      difficulty: 'فخ شائع',
      prompt:
        'مستخدم مش مسجل دخول دخل /dashboard فتم تحويله لـ /login. لما داس زرار Back في المتصفح، اتحبس في Loop مش قادر يرجع للـ Home! إيه السبب؟',
      options: [
        'استخدام BrowserRouter بدل HashRouter',
        'عدم تمرير { replace: true } في التحويل، فـ /dashboard فضلت في الـ History Stack ولما يدوس Back بيرجع لها وتعيد تحويله لـ /login!',
        'استخدام <Navigate /> بدل useNavigate()',
        'نسيان passing state={{ from: location }}',
      ],
      correctIndex: 1,
      explanation:
        'بدون replace: true، الـ History بيبقى [Home, /dashboard, /login]. زرار Back يرجّع المستخدم لـ /dashboard اللي بترجع تاني لـ /login فوراً. مع replace: true، /login بتستبدل /dashboard في الـ Stack.',
    },
    {
      id: 'rr-3',
      difficulty: 'تتبع كود',
      prompt: 'عندك <NavLink to="/dashboard">الرئيسية</NavLink>. لما المستخدم يروح لـ /dashboard/settings، ليه لينك "الرئيسية" لسه واخد ستايل Active؟ وإزاي تصلحها؟',
      options: [
        'ده Bug في CSS، لازم تمسح الـ cache',
        'لأن NavLink افتراضياً بيطابق الـ Prefix (/dashboard بداية لـ /dashboard/settings)؛ الحل إضافة خاصية end على <NavLink to="/dashboard" end>',
        'لأن to="/dashboard" مسار مطلق مش نسبي',
        'لازم تحوّله لـ <Link> عادي',
      ],
      correctIndex: 1,
      explanation:
        'الـ NavLink يطابق أي مسار فرعي يبدأ بـ to افتراضياً (مفيد لقسم كامل)، لكن للرابط الرئيسي بتضيف prop اسمه end عشان يطابق المسار التام فقط.',
    },
    {
      id: 'rr-4',
      difficulty: 'تحت الكبوت',
      prompt: 'إيه الميزة المعمارية الأساسية لاستخدام Nested Routes مع <Outlet /> بدل تكرار <Sidebar /> جوه كل صفحة؟',
      options: [
        'بس لتقليل سطور الكود ومفيش فرق في الـ Runtime',
        'إن الـ Layout الأب (والـ Sidebar بالـ State والـ Scroll Position بتاعته) مش بيتعمله Unmount/Remount أثناء التنقل بين الصفحات الفرعية؛ بس اللي جوه <Outlet /> هو اللي بيتغير',
        'عشان <Outlet /> بتمنع إرسال الـ Cookies',
        'لأن React Router v6+ بيمنع وجود Component بره <Outlet />',
      ],
      correctIndex: 1,
      explanation:
        'مع Nested Routes، يظل Layout Route في نفس المكان والنوع داخل الـ Fiber Tree، فـ React تحافظ على الـ State والـ DOM بتاع الـ Sidebar والـ Navbar ولا تعيد بناءهم مع كل تنقل.',
    },
    {
      id: 'rr-5',
      difficulty: 'فخ شائع',
      prompt: 'في مسار /products/:productId، جبت القائمة products (حيث id أرقام زي 42) وعملت الكود ده. ليه product دايماً بتطلع undefined؟',
      code: `const { productId } = useParams();
const product = products.find((p) => p.id === productId);`,
      codeLang: 'jsx',
      options: [
        'لأن useParams بترجع Array مش Object',
        'لأن useParams() دايماً بترجع القيم كـ String ("42")، ومقارنة 42 === "42" بترجع false!',
        'لأن find مينفعش تشتغل جوه Component',
        'لأن الاسم لازم يكون id مش productId',
      ],
      correctIndex: 1,
      explanation:
        'كل قيم الـ URL params والـ searchParams نصوص (Strings) دايماً. المقارنة الصارمة === مع Number هترجع false — لازم تحوّل Number(productId) أو String(p.id).',
    },
    {
      id: 'rr-6',
      difficulty: 'معماري',
      prompt: 'إيه المشكلة الرئيسية اللي حلتها الـ Data Routers (loader + action في createBrowserRouter) مقارنة بجلب الداتا بـ useEffect؟',
      options: [
        'الاستغناء عن HTTP و fetch تماماً',
        'إنهاء الـ Request Waterfalls (جلب الداتا يبدأ فور التنقل بالتوازي مع الكود + إلغاء تلقائي للطلبات القديمة عبر request.signal + Error Boundary معزول لكل Route)',
        'تخزين كل الداتا في localStorage تلقائياً',
        'إلغاء الحاجة لـ History API',
      ],
      correctIndex: 1,
      explanation:
        'مع useEffect الداتا ما تبدأش تتحمل إلا بعد ما الكود يتحمل والـ Component يعمل Mount ويرسم أول مرة (Waterfall بطيء). الـ loader يبدأ الجلب فوراً بالتوازي ويمرر AbortSignal لمنع Race Conditions.',
    },
  ],
};
