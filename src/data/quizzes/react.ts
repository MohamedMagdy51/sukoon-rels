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
        'معامل && في JavaScript بيرجع أول قيمة Falsy يقابلها (وهي 0 هنا مش false). وReact بتتجاهل true و false و null و undefined فقط، لكنها بترسم 0 و NaN كنص حقيقي على الشاشة! الحل دايماً Boolean صريح مثل notifications.length > 0.',
    },
    {
      id: 'rcr-2',
      difficulty: 'تحت الكبوت',
      prompt:
        'اللاعب أحمد جمع 7 نقط في <Counter />، ثم تحولت isPlayerA إلى false. العداد اللي هيظهر لعمر هيبدأ من كام؟ ولماذا؟',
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
        'في الـ Reconciliation، React بتقارن Position + Element Type + key. في الفرعين الابن رقم 0 لـ <div> نوعه Counter ومن غير key مختلف، فـ React بتعتبره نفس الـ Instance وتحدّث الـ prop فقط وتحتفظ بالـ State!',
    },
    {
      id: 'rcr-3',
      difficulty: 'تتبع كود',
      prompt:
        'لو غيرنا الكود السابق إلى اتنين && ورا بعض بدون أي key، لما isPlayerA تقلب من true لـ false، إيه اللي هيحصل لعداد عمر؟',
      code: `<div>
  {isPlayerA && <Counter person="أحمد" />}
  {!isPlayerA && <Counter person="عمر" />}
</div>`,
      codeLang: 'jsx',
      options: [
        'هيفضل 7 لأننا محطناش key',
        'هيتصفر لـ 0 لأن الـ div فيه مكانين (2 slots): الأول يتحول من Counter لـ false فيتعمله Unmount، والتاني من false لـ Counter فيتعمله Mount جديد',
        'هيظهر عدادين في نفس الوقت',
        'React هتدمجهم في Slot واحد كتحسين أداء',
      ],
      correctIndex: 1,
      explanation:
        'في الـ Fiber Tree، الـ div هنا عنده ابنين ثابتين: [Counter, false] ثم [false, Counter]. تغيّر الـ Slot Index يجبر React على Unmount للأول وتدمير الـ State وعمل Mount جديد للتاني.',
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
    {
      id: 'rcr-7',
      difficulty: 'تتبع كود',
      prompt: 'أي قيمة من القيم التالية لو رجعت مباشرة جوه { ... } في JSX على الويب، React هتطبعها فعلياً على الشاشة ومش هتتجاهلها؟',
      options: ['null و undefined', 'true و false', 'NaN و 0 و -0', 'كل القيم Falsy بتتجالها React بالتساوي'],
      correctIndex: 2,
      explanation:
        'React تتجاهل فقط true و false و null و undefined. أما الأرقام (حتى 0 و -0 و NaN) فتُحول لنص وتُرسم في الـ DOM!',
    },
    {
      id: 'rcr-8',
      difficulty: 'فخ شائع',
      prompt: 'في الكود التالي، لو السعر price بيساوي 0 (منتج مجاني)، إيه اللي هيظهر في A مقارنة بـ B؟',
      code: `// A
<span>{price || 'غير متاح'}</span>

// B
<span>{price ?? 'غير متاح'}</span>`,
      codeLang: 'jsx',
      options: [
        'الاتنين هيعرضوا 0',
        'A هتعرض "غير متاح" لأن || بتعتبر 0 قيمة Falsy، بينما B هتعرض 0 لأن ?? بتشيك على null و undefined فقط',
        'A هتعرض 0 و B هتعرض "غير متاح"',
        'الاتنين هيعرضوا "غير متاح"',
      ],
      correctIndex: 1,
      explanation:
        'Nullish Coalescing (??) لا يستبدل القيمة إلا لو كانت null أو undefined فقط، فيحافظ على القيم الشرعية مثل 0 و "" و false بعكس ||.',
    },
    {
      id: 'rcr-9',
      difficulty: 'فخ شائع',
      prompt: 'ليه ممنوع تكتب statement زي if (...) جوه أقواس JSX مباشرة؟',
      code: `return <div>{if (isOpen) { return <Modal />; }}</div>;`,
      codeLang: 'jsx',
      options: [
        'لأن React بتمنع الشروط جوه div',
        'لأن JSX بيتحوّل لاستدعاءات دوال مثل _jsx("div", { children: ... })، والـ arguments للدالة في JS لازم تكون Expressions بترجع قيمة مش Statements',
        'لأن كلمة return ممنوعة جوه if',
        'عشان الأداء بس لكنها بتشتغل في JS العادية',
      ],
      correctIndex: 1,
      explanation:
        'JSX مجرد Syntax Sugar لـ JavaScript function calls. وجوه أي argument لقوس دالة في JS مسموح فقط بـ Expressions (مثل ? : و && واستدعاء الدوال) وليس Statements.',
    },
    {
      id: 'rcr-10',
      difficulty: 'فخ شائع',
      prompt: 'في الكود ده، كل ما المستخدم يكتب حرف واحد جوه <input /> الـ Focus بيضيع فوراً! إيه السبب الحقيقي؟',
      code: `function Parent() {
  const [val, setVal] = useState('');
  const ChildInput = () => (
    <input value={val} onChange={(e) => setVal(e.target.value)} />
  );
  return <div>{true && <ChildInput />}</div>;
}`,
      codeLang: 'jsx',
      options: [
        'استخدام true && قبل <ChildInput />',
        'تعريف Component ChildInput جوه Parent بيديله Function Reference جديد في كل Render، فـ React تشوفه Component Type جديد وتعمله Unmount/Mount مع كل حرف!',
        'لأن Arrow Functions لا تدعم useState',
        'لأن onChange مفيهاش e.preventDefault()',
      ],
      correctIndex: 1,
      explanation:
        'في كل Re-render لـ Parent، يتخلق Function Object جديد لـ ChildInput. في الـ Reconciliation، OldType !== NewType، فـ React تمسح الـ <input> القديم وتبني واحد جديد فيضيع الـ Focus.',
    },
    {
      id: 'rcr-11',
      difficulty: 'معماري',
      prompt: 'عندك Tabs فيها خريطة تفاعلية تقيلة وفورم كبيرة ومش عايز المستخدم يخسر اللي كتبه لما ينقل لتاب تانية ويرجع. إيه الفرق الجوهري بين الإخفاء بـ CSS (display: none) وبين Conditional Rendering؟',
      options: [
        'مفيش فرق غير سرعة الـ Animation',
        'Conditional Rendering بيعمل Unmount (يمسح الـ DOM والـ State ويشغل cleanup للـ Effects)، أما CSS display: none بيسيبه Mounted ومحافظ على الـ State والـ DOM لكن الـ Effects بتفضل شغالة في الخلفية',
        'display: none بيمسح الـ State بعد 5 ثواني',
        'Conditional Rendering بيسيب الـ State محفوظة في Fiber Node',
      ],
      correctIndex: 1,
      explanation:
        'Conditional Rendering يدمر الـ Fiber ويحرر الذاكرة ويشغل Cleanup. الإخفاء بـ CSS يحافظ على الـ State والـ DOM لكنه يبقي الـ Effects والـ Timers شغالة.',
    },
    {
      id: 'rcr-12',
      difficulty: 'تحت الكبوت',
      prompt: 'في React 19.2+، إيه المشكلة المعمارية اللي بيحلها الـ Component الرسمي <Activity mode="hidden" | "visible">؟',
      options: [
        'بديل لـ React Router للتنقل بين الصفحات',
        'بيجمع ميزة CSS Hiding (يحافظ على الـ State والـ DOM) مع ميزة Unmount (يعمل Cleanup للـ Effects ويقلل أولوية تحديثات المكون المخفي عشان ميستهلكش موارد في الخلفية)',
        'بيعمل Lazy Load للصور فقط',
        'بيمنع Re-render للأب للأبد',
      ],
      correctIndex: 1,
      explanation:
        '<Activity> (سابقاً Offscreen) يحل المعضلة الكلاسيكية بين Conditional Rendering و CSS Hiding: يخفي الـ UI مع الحفاظ على State لكنه يفصل الـ Effects مؤقتاً ويدفع التحديثات لأولوية منخفضة.',
    },
    {
      id: 'rcr-13',
      difficulty: 'فخ شائع',
      prompt: 'عندك Component جواه setInterval و fetch request. لو أخفيته بـ Conditional Rendering ({show && <LiveTicker />}) ونسيت تكتب Cleanup Function في useEffect، إيه اللي هيحصل؟',
      options: [
        'React بتوقف أي setInterval جوه Component اتعمله Unmount تلقائياً',
        'الـ Component بيتعمله Unmount من الشاشة لكن الـ setInterval بيفضل شغال للأبد في الذاكرة ويسبب Memory Leak ومشاكل أداء!',
        'المتصفح بيرمي Error ويقفل الصفحة',
        'الـ setInterval بيقف لكن الـ fetch بيكمل فقط',
      ],
      correctIndex: 1,
      explanation:
        'المتصفح مبيقفلش الـ Timers ولا Event Listeners ولا Fetch requests تلقائياً عند Unmount؛ لازم ترجّع Cleanup Function في useEffect تنادي clearInterval و abort().',
    },
    {
      id: 'rcr-14',
      difficulty: 'فخ شائع',
      prompt: 'إيه الخطر الإضافي لو كتبت {userName && <Greeting name={userName} />} في React Native لما userName تكون "" (Empty String)؟',
      options: [
        'مفيش أي مشكلة، زي الويب بالظبط',
        'الـ && بترجع "" (نص فاضي) وفي React Native أي نص String مباشر خارج <Text> بيعمل Crash فوري للتطبيق!',
        'بتعرض كلمة empty على الشاشة',
        'بتعمل Infinite Loop',
      ],
      correctIndex: 1,
      explanation:
        'في الويب، الـ "" مبتبانش على الشاشة. لكن في React Native وجود أي نص (حتى "") خارج <Text> يرمي Error: "Text strings must be rendered within a <Text> component". دايماً حوّل لـ Boolean صريح Boolean(userName).',
    },
    {
      id: 'rcr-15',
      difficulty: 'معماري',
      prompt: 'لو عندك 5 حالات لصفحة (idle, loading, error, empty, ready)، أي أسلوب كتابة هو الأنظف والأكثر أماناً من الـ Eager Evaluation ومن تشابك القراءة؟',
      options: [
        '5 Ternaries متداخلة ورا بعض جوه نفس الـ JSX',
        'Lookup Object قيمه JSX مباشر زي { ready: <View data={data.items} /> }',
        'Early Returns بعد الـ Hooks، أو Lookup Object قيمه Functions (Lazy Evaluation) أو Component مخصص لكل حالة',
        'استخدام display: none لكل الـ 5 حالات مع بعض',
      ],
      correctIndex: 2,
      explanation:
        'الـ Early Returns (بعد كل الـ Hooks) أو الـ Lookup Object بقيم Functions تمنع الـ Nested Ternary Hell وتمنع أخطاء Eager Evaluation في نفس الوقت.',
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
    {
      id: 'rlk-7',
      difficulty: 'تحت الكبوت',
      prompt: 'عندك مصفوفة فيها 1000 عنصر، وضفت عنصر جديد في أول المصفوفة (Prepend). إيه الفرق في عدد تعديلات الـ DOM بين استخدام index كـ key وبين استخدام id ثابت؟',
      options: [
        'الاتنين هيعملوا عملية إضافة واحدة بس',
        'مع index كـ key، كل عنصر اتشفت مكانه بـ 1 فـ React هتضطر تعدل الـ 1000 عنصر كلهم! أما مع id ثابت فـ React بتلاقي الـ 1000 القدام في الـ Fiber Map وتعملهم Reuse وتضيف عنصر واحد بس',
        'مع index أسرع لأن الأرقام أسرع من الـ Strings في JS',
        'مع id ثابت React بتمسح الـ 1000 عنصر وتبنيهم تاني',
      ],
      correctIndex: 1,
      explanation:
        'بدون key ثابت، React تقارن بالترتيب index 0 مع 0 و 1 مع 1... فتظن إن كل العناصر اتغيرت وتعدل الـ 1000 DOM node! مع key ثابت بتبني Hash Map وتعمل Reuse للعناصر الموجودة.',
    },
    {
      id: 'rlk-8',
      difficulty: 'تحت الكبوت',
      prompt: 'إيه اللي بيحصل فعلياً جوه خوارزمية Reconciliation لو عنصرين إخوات ليهم نفس الـ key (Duplicate Keys)؟',
      options: [
        'React بتزود _1 و _2 عليهم تلقائياً ومفيش أي Bug',
        'في الـ Map الداخلية للـ Old Fibers، العنصر التاني بيدوس على الأول (Collision)، فتختفي عناصر أو تتكرر غلط أو تتداخل الـ States مع Warning في الـ Console',
        'المتصفح بيعمل Reload للصفحة',
        'العنصر التاني بس بيتجاهل الـ CSS بتاعه',
      ],
      correctIndex: 1,
      explanation:
        'React تستخدم Map<key, Fiber> لمطابقة الإخوات؛ تكرار نفس الـ key يسبب Collision في الـ Map ويفقد React القدرة على تتبع العناصر بدقة.',
    },
    {
      id: 'rlk-9',
      difficulty: 'فخ شائع',
      prompt: 'فين الخطأ في الكود ده؟ وليه لسه بيطلع Warning في React رغم إننا كتبنا key؟',
      code: `function TodoItem({ todo }) {
  return <li key={todo.id}>{todo.text}</li>;
}
function TodoList({ todos }) {
  return <ul>{todos.map((t) => <TodoItem todo={t} />)}</ul>;
}`,
      codeLang: 'jsx',
      options: [
        'لازم key تكون String مش Number',
        'الـ key محطوطة جوه TodoItem على <li> بدل ما تتحط على <TodoItem key={t.id} /> مباشرة جوه الـ .map()!',
        'ممنوع استخدام <li> جوه Component منفصل',
        'الـ key لازم تتحط على <ul> كمان',
      ],
      correctIndex: 1,
      explanation:
        'القاعدة الذهبية: الـ key تتحط دايماً على أقرب عنصر راجع مباشرة من الـ .map() — هنا <TodoItem key={t.id} todo={t} />. وضعها على <li> جوه TodoItem ملوش أي قيمة في الـ map.',
    },
    {
      id: 'rlk-10',
      difficulty: 'معماري',
      prompt: 'المستخدم بيضيف مهام جديدة محلياً (Client-side) والداتا لسه مرجعتش من Database فملهاش id. إمتى وفين تولّد لها id للـ key؟',
      options: [
        'جوه الـ JSX: key={crypto.randomUUID()}',
        'مرة واحدة لحظة إنشاء المهمة جوه الـ Event Handler (handleAddTodo) وتخزّنه جوه الـ Object في الـ State',
        'تستخدم todo.text كـ key حتى لو المستخدم ممكن يكتب مهمتين بنفس النص',
        'تستخدم Date.now() جوه الـ .map()',
      ],
      correctIndex: 1,
      explanation:
        'توليد الـ ID مرة واحدة عند إنشاء العنصر وتخزينه في الـ State بيضمن إنه Unique وكمان Stable بين كل الـ Re-renders اللاحقة.',
    },
    {
      id: 'rlk-11',
      difficulty: 'معماري',
      prompt: 'متى يكون استخدام index كـ key آمن ومقبول هندسياً بدون أي Bugs؟',
      options: [
        'دايماً آمن طالما المصفوفة أقل من 50 عنصر',
        'فقط لو تحققت الـ 3 شروط معاً: القائمة Static (لا إضافة ولا حذف)، لا يُعاد ترتيبها ولا تتفلتر، والعناصر ملهاش ID طبيعي (مثل Skeleton loaders أو 5 نجوم ثابتة)',
        'آمن في أي قائمة فيها Checkbox لكن مفيهاش Input text',
        'حرام مطلق ومرفوض في 100% من الحالات حتى لو Skeletons',
      ],
      correctIndex: 1,
      explanation:
        'لو العناصر ثابتة تماماً ولا يتغير ترتيبها أو عددها أبداً (زي Skeletons ثابتة)، فالـ index بيكون Unique و Stable. بمجرد وجود إضافة/حذف/ترتيب/فلترة يصبح index فخاً خطيراً.',
    },
    {
      id: 'rlk-12',
      difficulty: 'فخ شائع',
      prompt: 'عندك قائمة عناصر بتعملها Sort أبجدي أو Filter بالبحث، وكل عنصر فيه CSS Transition عند الظهور أو <video> شغال. إيه اللي بيحصل لو مستخدم index كـ key؟',
      options: [
        'كل فيديو بينتقل بسلاسة لمكانه الجديد',
        'الـ DOM nodes بتفضل في أماكنها (نفس الـ index) وبتتبدل الـ props فوقها فقط، فالـ Focus والـ Animations وحالة تشغيل الـ <video> بتتخبط وتتنقل للعناصر الغلط!',
        'React بتوقف الـ Sort تلقائياً',
        'الـ Filter بس بيشتغل والـ Sort بيفشل',
      ],
      correctIndex: 1,
      explanation:
        'حتى لو مفيش useState محلي، عناصر الـ DOM نفسها ليها Uncontrolled State (زي الـ Focus، موضع الفيديو، الـ Scroll الداخلي، و CSS animations) واللي كلها بتتبهدل مع key={index}!',
    },
    {
      id: 'rlk-13',
      difficulty: 'تتبع كود',
      prompt: 'في React، إيه اللي هيحصل لو نسيت تحط key خالص على عناصر راجعة من .map()؟',
      options: [
        'التطبيق هيعمل Crash فوري ومش هيرسم القائمة',
        'React هتطبع Warning في Development وهتتعامل تحت الكبوت كأنك كتبت key={index} بالظبط (نفس فخاخ الـ index!)',
        'React هتولّد UUID تلقائي لكل عنصر',
        'React هترسم أول عنصر بس',
      ],
      correctIndex: 1,
      explanation:
        'الافتراضي في React بدون key هو المقارنة بالـ Index — يعني نفس مشاكل الأداء وفساد الـ State بتاعت key={index} بالظبط، زائد Warning في الكونسول.',
    },
    {
      id: 'rlk-14',
      difficulty: 'فخ شائع',
      prompt: 'ليه استخدام key={item.name} في قائمة منتجات أو مستخدمين يعتبر اختيار محفوف بالمخاطر حتى لو الأسماء حالياً مختلفة؟',
      options: [
        'لأن React مبتحبش النصوص العربية في key',
        'لأن الاسم ممكن يتكرر (Duplicate key) أو المستخدم يعدّل اسمه (فيغيّر الـ key ويعمل Unmount/Remount للصف ويفقد الـ Focus وسط الكتابة!)',
        'لأن الـ key لازم تكون رقم فقط',
        'لأن item.name أطول من 5 حروف',
      ],
      correctIndex: 1,
      explanation:
        'لو استخدمت حقل قابل للتعديل زي name كـ key، مع أول حرف تعدله في الاسم الـ key بيتغير فيعمل Unmount للـ input ويطير الـ Focus! الـ key لازم تكون Immutable ID لا يتغير أبداً.',
    },
    {
      id: 'rlk-15',
      difficulty: 'تحت الكبوت',
      prompt: 'في بنية الـ React Element Object الداخلية الناتجة عن _jsx(Card, { id: 5 }, "card-5")، فين بالظبط بتتخزن "card-5"؟',
      options: [
        'جوه element.props.key',
        'كخاصية منفصلة مباشرة على الـ Element نفسه: element.key (وليست داخل element.props)',
        'جوه window.__REACT_KEYS__',
        'كـ attribute اسمه data-key على الـ DOM node',
      ],
      correctIndex: 1,
      explanation:
        'الـ React Element شكله { $$typeof, type, key: "card-5", props: { id: 5 } }. وعشان كده key مش موجودة جوه props ولا تظهر في الـ HTML DOM.',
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
    {
      id: 'rs-7',
      difficulty: 'تتبع كود',
      prompt: 'لو count حالياً 0، وضغطت الزرار، إيه اللي هيتطبع في alert بعد 3 ثواني؟',
      code: `function handleClick() {
  setCount(count + 5);
  setTimeout(() => {
    alert(count);
  }, 3000);
}`,
      codeLang: 'jsx',
      options: [
        '5 لأن الشاشة اتحدثت خلال 3 ثواني',
        '0 لأن دالة setTimeout قفلت Closure على Snapshot الـ Render اللي اتخلقت فيه وقت الضغط (count = 0)',
        'undefined',
        '10',
      ],
      correctIndex: 1,
      explanation:
        'الـ State Snapshot ثابتة لكل Render. دالة الـ setTimeout التقطت متغير count من الـ Render وقت الضغطة (0)، حتى لو حصلت 10 Renders جديدة خلال الـ 3 ثواني!',
    },
    {
      id: 'rs-8',
      difficulty: 'فخ شائع',
      prompt: 'إيه الخطأ في الكود ده عند تحديث Nested Object جوه State؟',
      code: `const [user, setUser] = useState({ name: 'أحمد', address: { city: 'القاهرة', zip: 11511 } });

function changeCity() {
  const copy = { ...user };
  copy.address.city = 'الإسكندرية';
  setUser(copy);
}`,
      codeLang: 'jsx',
      options: [
        'الكود سليم 100% لأننا عملنا { ...user }',
        'الـ Spread بيعمل Shallow Copy لأول مستوى فقط، فـ copy.address لسه بيشاور على نفس Object القديم وعملنا Mutation مباشر في الـ State القديمة! الصح نسخ address كمان: { ...user, address: { ...user.address, city: "الإسكندرية" } }',
        'ممنوع تعديل Strings جوه State',
        'لازم تستخدم JSON.stringify قبل setUser',
      ],
      correctIndex: 1,
      explanation:
        'الـ Shallow Copy تنسخ المستوى الأول فقط وتترك الكائنات المتداخلة بنفس المرجع. تعديل copy.address.city يعدّل user.address في الـ Snapshot الحالية (ويمكن يكسر React.memo على مكون ابن بياخد address كـ prop!).',
    },
    {
      id: 'rs-9',
      difficulty: 'تحت الكبوت',
      prompt: 'ليه لازم الـ Updater Function جوه setState(prev => ...) تكون Pure Function بدون Mutation أو Side Effects؟',
      options: [
        'لأن جافاسكريبت بترفض أي Mutation جوه Arrow Function',
        'لأن React في Strict Mode (أثناء التطوير) بتشغّل الـ Updater Function مرتين عمداً لاكتشاف أي Impurity، فلو فيها Mutation مثل prev.push(...) هتتكرر الإضافة مرتين!',
        'عشان تشتغل على الـ Web Workers',
        'لأن React بترمّي SyntaxError لو فيها console.log',
      ],
      correctIndex: 1,
      explanation:
        'React تستدعي الـ Updater Functions مرتين في Strict Mode للتحقق من نقائها (Purity). أي Mutation مباشر زي prev.push(item) هيضيف العنصر مرتين ويفضح الـ Bug فوراً!',
    },
    {
      id: 'rs-10',
      difficulty: 'معماري',
      prompt: 'ليه تخزين firstName و lastName و fullName مع بعض في 3 useState ومزامنة fullName بـ useEffect يعتبر Anti-Pattern سيئ؟',
      options: [
        'لأن useState مش بتقبل أكتر من متغيرين نصيين',
        'لأن fullName هي Derived State (تُحسب مباشرة أثناء الـ Render: const fullName = `${firstName} ${lastName}`)؛ وضعها في State + useEffect يسبب Re-render زيادة غير ضروري ومشاكل Sync Bugs',
        'لأن useEffect لا تعمل مع Strings',
        'لأنها بتمنع الـ Batching',
      ],
      correctIndex: 1,
      explanation:
        'أي قيمة يمكن اشتقاقها مباشرة من Props أو State الحالية (مثل fullName، filteredList، totalPrice) يجب حسابها أثناء الـ Render ولا تُوضع أبداً في State منفصلة.',
    },
    {
      id: 'rs-11',
      difficulty: 'معماري',
      prompt: 'إيه المشكلة في تصميم 3 Booleans منفصلين: isLoading و isError و isSuccess لحالة طلب API؟ وإيه البديل الأفضل؟',
      options: [
        'الـ Booleans أبطأ في الـ Memory من النصوص',
        'ممكن بسهولة يحصل Contradicting State (حالة مستحيلة مثل isLoading: true و isSuccess: true في نفس الوقت لو نسيت تصفر واحدة!)؛ البديل State Machine واحدة: status = "idle" | "loading" | "error" | "success"',
        'React بتمنع وجود أكتر من Boolean state في نفس المكون',
        'البديل تخزينهم في useRef',
      ],
      correctIndex: 1,
      explanation:
        'جعل الحالات المستحيلة "غير قابلة للتمثيل" (Make impossible states impossible) عبر متغير status واحد يقضي تماماً على تعارض الـ Booleans.',
    },
    {
      id: 'rs-12',
      difficulty: 'تحت الكبوت',
      prompt: 'فين بالظبط React بتخزّن قيم الـ State بتاعة Component معين بين الـ Renders؟',
      options: [
        'جوه الـ JSX Object اللي بيرجع من الـ Component',
        'جوه خاصية memoizedState (عبارة عن Linked List من الـ Hooks) على الـ Fiber Node الخاص بالـ Component في شجرة React',
        'جوه sessionStorage بتاع المتصفح',
        'كـ Static properties على دالة الـ Component نفسها',
      ],
      correctIndex: 1,
      explanation:
        'تخزين الـ State على الـ Fiber Node هو اللي بيفسر ليه كل Instance من <Counter /> ليه State مستقلة، وليه الـ State بتتمسح عند Unmount، وليه ترتيب الـ Hooks إلزامي!',
    },
    {
      id: 'rs-13',
      difficulty: 'فخ شائع',
      prompt: 'في الكود ده، ليه إضافة عنصر لمصفوفة بـ items.push(x) ثم setItems(items) بتفشل، وإيه الطريقة الصح؟',
      options: [
        'لأن push بترجع طول المصفوفة مش المصفوفة، بالإضافة إنها بتعدل نفس المرجع (Mutation)؛ الصح setItems(prev => [...prev, x])',
        'لأن push اتلغت في ES2022',
        'الصح استخدام items.sort() قبل setItems',
        'الصح استخدام items.splice() ثم setItems(items)',
      ],
      correctIndex: 0,
      explanation:
        'دوال زي push و pop و splice و sort بتعدّل الـ Array في مكانها (Mutating). في React نستخدم دوال Immutable ترجع Array جديدة مثل [...prev, x] و filter و map و toSorted.',
    },
    {
      id: 'rs-14',
      difficulty: 'تحت الكبوت',
      prompt: 'في حالة نادرة جداً (مثلاً محتاج تقرأ ارتفاع الـ DOM فوراً بعد setState عشان تعمل scroll لآخر رسالة شات بدون انتظار Batching)، إيه الدالة الرسمية اللي بتوفرها react-dom؟',
      options: ['forceRender()', 'flushSync(() => setState(...))', 'syncBatch()', 'immediateState()'],
      correctIndex: 1,
      explanation:
        'flushSync من react-dom تجبر React على تطبيق التحديث ورسم الـ DOM بشكل متزامن فوراً (تُستخدم بحذر شديد وعند الضرورة القصوى فقط لأنها تعطل الـ Batching).',
    },
    {
      id: 'rs-15',
      difficulty: 'معماري',
      prompt: 'عندك اتنين Sibling Components (SearchBar و ResultsList) محتاجين يتشاركوا نفس قيمة نص البحث query. إيه المبدأ الأساسي في React لحل ده؟',
      options: [
        'عمل useState لـ query في كل واحد ومزامنتهم بـ window events',
        'Lifting State Up: رفع state الـ query لأقرب أب مشترك بين الاتنين وتمرير القيمة ودالة التعديل كـ Props (Single Source of Truth)',
        'تخزين query في document.title',
        'تمرير Prop من الابن للأب مباشرة',
      ],
      correctIndex: 1,
      explanation:
        'تدفق البيانات في React أحادي الاتجاه (Top-down). لمشاركة State بين إخوات نرفعها لأقرب أب مشترك (Lifting State Up).',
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
    {
      id: 'rr-7',
      difficulty: 'تحت الكبوت',
      prompt: 'إزاي <Link to="/about"> بتغيّر الـ URL في شريط العنوان من غير ما المتصفح يعمل Full Page Reload، ومع ذلك تقدر تعمل عليها Right-Click -> Open in new tab؟',
      options: [
        'بترسم <button> عادي وتضيفله قائمة سياق مخصصة',
        'بترسم <a href="/about"> حقيقية في الـ DOM (للـ SEO و Right-Click)، وعند الكليك العادي بتعمل e.preventDefault() وتنادي window.history.pushState() وتحدّث Context الـ Router',
        'بتستخدم iframe مخفي في الخلفية',
        'بتعدّل window.location.href مباشرة',
      ],
      correctIndex: 1,
      explanation:
        'استخدام <a> حقيقية مع e.preventDefault() + History API (pushState/popstate) يعطينا أفضل ما في العالمين: SEO و Accessibility وسلوك المتصفح الطبيعي + تنقل SPA فوري بدون Reload.',
    },
    {
      id: 'rr-8',
      difficulty: 'فخ شائع',
      prompt: 'جوه ProtectedRoute، ليه من الغلط إنك تنادي navigate("/login") مباشرة جوه جسم الـ Component (في الـ Render)، وإيه الصح؟',
      code: `// ❌ غلط
function ProtectedRoute({ user }) {
  const navigate = useNavigate();
  if (!user) {
    navigate('/login');
    return null;
  }
  return <Outlet />;
}`,
      codeLang: 'jsx',
      options: [
        'لأن useNavigate لا تعمل جوه Layout Routes',
        'لأن استدعاء navigate() مباشرة أثناء الـ Render يعمل Side Effect في مرحلة الـ Render ويضرب Warnings/Bugs؛ الصح إرجاع Component <Navigate to="/login" replace /> في الـ JSX (أو استدعاء navigate جوه Event Handler/Effect)',
        'لأن return null ممنوعة مع Outlet',
        'الكود سليم ومفيش فيه أي مشكلة',
      ],
      correctIndex: 1,
      explanation:
        'مرحلة الـ Render في React لازم تكون Pure. استخدم <Navigate /> كـ declarative redirect في الـ return، واحصر useNavigate() في الـ Event Handlers (زي بعد Submit فورم) أو Effects.',
    },
    {
      id: 'rr-9',
      difficulty: 'معماري',
      prompt: 'عندك صفحة منتجات فيها فلاتر (القسم، الترتيب، رقم الصفحة). ليه تخزينهم في useSearchParams في الـ URL أفضل بكتير من useState عادي؟',
      options: [
        'لأن useSearchParams أسرع في الذاكرة من useState',
        'عشان الفلاتر تفضل محفوظة لو المستخدم عمل Refresh، ويقدر ينسخ اللينك ويبعته لصاحبه فيفتح نفس النتائج بالظبط، وزرار Back يرجّعه للفلتر السابق!',
        'لأن useState مبتخزنش Strings',
        'عشان السيرفر يمسح الـ Cache تلقائياً',
      ],
      correctIndex: 1,
      explanation:
        'مبدأ "URL as State": أي حالة تمثّل ما يراه المستخدم على الصفحة (بحث، فلاتر، Pagination، تبويب نشط) مكانها الطبيعي هو الـ Query String عبر useSearchParams.',
    },
    {
      id: 'rr-10',
      difficulty: 'فخ شائع',
      prompt: 'بعت بيانات مؤقتة عبر <Link to="/login" state={{ from: "/checkout" }} />، وجوه Login كتبت const target = location.state.from. إمتى الكود ده هيعمل TypeError Crash؟',
      options: [
        'عمره ما هيعمل Crash لأن state دايماً Object',
        'لو المستخدم فتح رابط /login مباشرة في تاب جديد أو كتب الرابط بإيده في شريط العنوان — ساعتها location.state بتكون null! فلازم Optional Chaining: location.state?.from || "/"',
        'فقط لو استخدمت HashRouter',
        'لو الـ from فيها شرطة مائلة /',
      ],
      correctIndex: 1,
      explanation:
        'location.state بتعيش فقط داخل الـ History entry اللي اتنقلت منه بـ Link/navigate؛ أي دخول مباشر على الرابط بيخلي location.state قيمتها null.',
    },
    {
      id: 'rr-11',
      difficulty: 'تحت الكبوت',
      prompt: 'ليه HashRouter (site.com/#/products/5) مش بيضرب 404 على Refresh حتى على استضافة ملفات ثابتة بدون Rewrite Rules؟',
      options: [
        'لأنه بيحفظ كل الصفحات في Service Worker',
        'لأن المتصفح وفقاً لمعيار HTTP لا يرسل أبداً الجزء اللي بعد علامة # (Hash Fragment) للسيرفر؛ السيرفر بيشوف طلب لـ / (index.html) بس وReact بتقرأ اللي بعد # محلياً',
        'لأنه بيبعت طلب POST بدل GET',
        'لأنه مش بيستخدم React Context',
      ],
      correctIndex: 1,
      explanation:
        'الـ Hash Fragment محلي 100% في المتصفح ولا يُرسل للسيرفر أبداً، فبيحل مشكلة 404 على استضافات زي GitHub Pages (على حساب شكل الرابط والـ SEO).',
    },
    {
      id: 'rr-12',
      difficulty: 'تتبع كود',
      prompt: 'أنت حالياً على المسار /dashboard/users. إيه الفرق بين الرابطين دول؟',
      code: `// A
<Link to="settings">إعدادات</Link>

// B
<Link to="/settings">إعدادات</Link>`,
      codeLang: 'jsx',
      options: [
        'الاتنين هيودوك لـ /dashboard/settings',
        'A نسبي (Relative) فيوديك لـ /dashboard/users/settings (أو بالنسبة للـ Route الحالي)، أما B مطلق (Absolute بسبب /) فيوديك مباشرة للجذر /settings',
        'A بيفتح في تاب جديد و B في نفس التاب',
        'B هيعمل Full Page Reload',
      ],
      correctIndex: 1,
      explanation:
        'الشرطة المائلة / في بداية المسار تعني مسار مطلق (Absolute) من جذر التطبيق؛ بدونها يكون المسار نسبياً (Relative) للمسار الحالي.',
    },
    {
      id: 'rr-13',
      difficulty: 'معماري',
      prompt: 'تطبيقك فيه 40 صفحة من ضمنها لوحة Admin تقيلة جداً (2MB رسوم بيانية وجداول). لو عملت import عادي لكل الصفحات في ملف الـ Router، إيه اللي هيحصل؟ وإيه الحل؟',
      options: [
        'Vite هيعمل Code Splitting لكل صفحة تلقائياً حتى مع import العادي',
        'المستخدم اللي بيزور صفحة الـ Login بس هيحمّل كود الـ 40 صفحة كلهم في الـ Initial Bundle! الحل Route-based Code Splitting عبر React.lazy(() => import(...)) + <Suspense> (أو route.lazy في Data Router)',
        'الحل استخدام HashRouter بدل BrowserRouter',
        'الحل تقليل عدد الـ Routes إلى 5 بس',
      ],
      correctIndex: 1,
      explanation:
        'الـ static import بيدمج كل الصفحات في نفس الـ Bundle. استخدام dynamic import عبر React.lazy يخلي كود كل صفحة يتحمل On-demand فقط عند زيارتها.',
    },
    {
      id: 'rr-14',
      difficulty: 'تتبع كود',
      prompt: 'في Nested Route لـ /dashboard، إيه وظيفة السطر <Route index element={<Overview />} />؟',
      options: [
        'بيرسم Overview في كل الصفحات الفرعية تحت /dashboard',
        'بيرسم Overview داخل <Outlet /> فقط لما الرابط يكون /dashboard بالظبط ومفيش مسار فرعي بعده',
        'بيعرف إن Overview هي الصفحة رقم 404',
        'بيرجع المستخدم لـ /',
      ],
      correctIndex: 1,
      explanation:
        'الـ Index Route هو الابن الافتراضي اللي بيملى الـ <Outlet /> لما يطابق رابط الأب بالظبط (/dashboard) بدون أي child segment إضافي.',
    },
    {
      id: 'rr-15',
      difficulty: 'تحت الكبوت',
      prompt: 'في Data Router، لو مستخدم داس على منتج #1 (الـ loader بتاعه بطيء) وقبل ما يخلص غيّر رأيه وداس على منتج #2، إزاي بتمنع Race Condition وتلغي الـ fetch القديم؟',
      options: [
        'تمنع المستخدم يدوس على أي لينك أثناء التحميل',
        'تمرر request.signal اللي React Router بيبعتها للـ loader مباشرة لـ fetch(url, { signal: request.signal }) فـ Router بيلغي الطلب القديم تلقائياً!',
        'تستخدم setTimeout قبل كل fetch',
        'تخزن الـ fetch في localStorage',
      ],
      correctIndex: 1,
      explanation:
        'React Router تنشئ AbortController لكل تنقل وتمرر request.signal للـ loader؛ لو بدأ تنقل جديد قبل انتهاء القديم، تقوم بإلغائه فوراً تلقائياً لمنع Race Conditions.',
    },
  ],
};
