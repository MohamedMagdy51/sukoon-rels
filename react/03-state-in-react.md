# الـ State في React (دليل الاحتراف الكامل)

الـ **State** هي قلب React وروحها. لو فهمت الـ State صح — مش مجرد `const [x, setX] = useState(0)`، لكن إزاي بتتخزن، وإزاي الـ Snapshots والـ Closures والـ Batching والـ Immutability بيشتغلوا تحت الكبوت — هتختفي من حياتك 80% من أغرب Bugs React!

---

## 1. الـ Mental Model: ليه المتغيرات العادية (`let`) مش بتنفع؟

في React، الـ Component هو مجرد **JavaScript Function** بتتنادى من الأول مع كل Render.

لو حاولت تخزن قيمة في متغير عادي:
```jsx
// ❌ مش هيشتغل أبداً
function Counter() {
  let count = 0;

  function handleClick() {
    count = count + 1; // اتغير في الذاكرة بس!
  }

  return <button onClick={handleClick}>{count}</button>;
}
```
المتغير العادي بيفشل لسببين:
1. **مش بيعيش بين الـ Renders:** مع كل Re-render، الدالة بتتنادى من الصفر و`let count = 0` بترجّعه صفر تاني.
2. **مش بيبلّغ React:** تغيير متغير عادي مش بيقول لـ React إن الشاشة محتاجة تتحدّث (مفيش Trigger لـ Re-render).

**`useState` بيحل المشكلتين مع بعض:**
- بيرجعلك **State Variable (`count`)**: قيمة محفوظة بره الـ Function (جوه الـ **Fiber Node** بتاع الـ Component).
- وبيرجعلك **Setter Function (`setCount`)**: بتحدّث القيمة وتجدول **Re-render** جديد.

---

## 2. الدهليز الأول: State as a Snapshot (أهم مفهوم يفك كل ألغاز React!)

أكبر وهم بيقع فيه اللي بيتعلم React إنه فاكر `setCount(count + 1)` بتغير قيمة `count` فوراً في نفس اللحظة. **لأ!**

> **القاعدة الذهبية:**
> الـ State مش متغير عادي بيتعدل لحظياً؛ الـ State عبارة عن **Snapshot (لقطة ثابتة)** لكل Render.
> استدعاء `setCount` **مش بيغير `count` في الـ Render الحالي** — ده بيطلب من React تعمل **Render جديد** بالقيمة الجديدة!

بص على المثال الشهير ده:
```jsx
function Counter() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1); // setCount(0 + 1)
    setCount(count + 1); // setCount(0 + 1)
    setCount(count + 1); // setCount(0 + 1)
    console.log(count);  // هيطبع 0 مش 3!
  }

  return <button onClick={handleClick}>{count}</button>;
}
```
لما تدوس على الزرار، النتيجة على الشاشة هتبقى **`1`** مش **`3`**!
**ليه؟** لأن في الـ Render ده، قيمة `count` محفورة في الصخر إنها **`0`** طول ما الـ Event Handler ده شغال. الـ 3 سطور كلهم بيقولوا لـ React: "في الـ Render الجاي خلي القيمة `1`".

ونفس الفخ بيحصل مع `setTimeout`:
```jsx
function handleClick() {
  setCount(count + 5);
  setTimeout(() => {
    alert(count); // 😲 هيطبع 0 (القيمة وقت ما دوست على الزرار) مش 5!
  }, 3000);
}
```
لأن الـ `setTimeout` قفلت **Closure** على الـ Snapshot بتاعت الـ Render اللي اتخلقت فيه!

---

## 3. الدهليز التاني: الـ Updater Function (`prev => prev + 1`) و الـ Update Queue

طب لو فعلاً محتاج تبني التحديث الجديد على آخر قيمة وصلتلها في نفس الـ Event Handler (أو جوه Callback قديم)؟
بتبعت **Updater Function** بدل قيمة ثابتة:

```jsx
function handleClick() {
  setCount((prev) => prev + 1); // 0 => 1
  setCount((prev) => prev + 1); // 1 => 2
  setCount((prev) => prev + 1); // 2 => 3
}
```
النتيجة هنا هتبقى **`3`**!

**إيه اللي حصل تحت الكبوت؟**
React مش بتنفذهم فوراً؛ هي بتحطهم في **Update Queue** (طابور تحديثات) جوه الـ Fiber. ولما يبدأ الـ Render الجاي، React بتعدي على الطابور بالترتيب:
- لو العنصر في الطابور **قيمة مباشرة** (`setCount(5)`) ⬅️ استبدل القيمة بـ `5`.
- لو العنصر في الطابور **دالة** (`prev => prev + 1`) ⬅️ نفّذها وبعتلها نتيجة الخطوة اللي قبلها.

> **قانون مهم في الـ Updater Function:**
> لازم تكون **Pure Function** (مفيش جواها Side effects ولا تعديل مباشر على Objects/Arrays)، لأن React في الـ **Strict Mode** (في التطوير) بتشغلها **مرتين** عمداً عشان تكشفلك أي Impurity!

---

## 4. الدهليز التالت: Automatic Batching (تجميع التحديثات)

تخيل عندك Event Handler بيعمل 3 تحديثات ورا بعض:
```jsx
function handleSubmit() {
  setName('أحمد');
  setAge(25);
  setIsSubmitted(true);
}
```
هل React هتعمل 3 Re-renders؟
**لأ!** React بتعمل **Batching**: بتستنى الكود بتاع الـ Handler كله يخلص، وبعدين تجمع التحديثات التلاتة في **Re-render واحد بس**! ده بيمنع "الـ Half-rendered States" (إن الشاشة تتحدث بالاسم الجديد قبل السن الجديد) وبيحافظ على الأداء.

> **تطور جوهري في React 18+:**
> زمان (في React 17 وقبلها)، الـ Batching كان شغال جوه React Event Handlers بس؛ لو كنت ناديت `setState` جوه `setTimeout` أو `fetch().then()` أو Native Event، كانت React بتعمل Re-render مع **كل** `setState`!
> من أول **React 18**، بقى فيه **Automatic Batching** في كل مكان (جوه Promises و `setTimeout` و `async/await` و Native Events).
> *(ولو في حالة نادرة جداً احتجت تلغي الـ Batching وتجبر تحديث فوري للـ DOM، React بتوفر `flushSync` من `react-dom` — بس استخدامها نادر جداً).*

---

## 5. الدهليز الرابع: فين الـ State بتتخزن تحت الكبوت؟ (Fiber Linked List)

الـ State **مش** متخزنة جوه الـ Function بتاعتك، ولا جوه الـ JSX!
React بتعمل شجرة داخلية اسمها **Fiber Tree**. كل Component ظاهر على الشاشة ليه **Fiber Node**، وجوه الـ Fiber Node ده في خاصية اسمها `memoizedState` عبارة عن **Linked List** متخزن فيها كل الـ Hooks بتاعت الـ Component ده بالترتيب:

```text
Fiber Node (<Profile />)
  └── memoizedState:
        Hook 1 (useState: name) ──► Hook 2 (useState: age) ──► Hook 3 (useEffect) ──► null
```

التفصيلة دي لوحدها بتفسّرلك 3 حاجات كانت تبان سحر:
1. **الـ State معزولة لكل Instance:** لو رندرت `<Counter />` مرتين جنب بعض، كل واحد ليه Fiber Node مستقل، فـ State الأول ملهاش أي علاقة بالتاني.
2. **الـ State بتموت مع الـ Unmount:** لو Component اختفى من الشجرة (بـ Conditional Rendering مثلاً)، الـ Fiber Node بتاعه بيتدمر ومعاه الـ `memoizedState` كلها!
3. **قانون الـ Hooks:** ممنوع تحط `useState` جوه `if` أو `for` لأن React بتعرف كل State بـ **ترتيبها في الـ Linked List** مش باسم المتغير!

---

## 6. الدهليز الخامس: الـ Immutability و الـ `Object.is` Bailout

ده من أشهر الأخطاء اللي بتضيع ساعات في الـ Debugging:

```jsx
const [user, setUser] = useState({ name: 'عمر', age: 20 });

// ❌ مصيبة! الشاشة مش هتتحدث أصلاً
function handleUpdate() {
  user.age = 21;
  setUser(user);
}
```

**ليه الشاشة ما اتحدثتش؟**
لأن React قبل ما تعمل Re-render بتقارن القيمة القديمة بالجديدة باستخدام **`Object.is(oldState, newState)`**:
- في الأرقام والـ Strings (`Primitives`): بتقارن القيمة نفسها (`Object.is(1, 2)` ⬅️ `false` ⬅️ اعمل Re-render).
- في الـ Objects والـ Arrays: بتقارن **الـ Reference (العنوان في الذاكرة)** مش المحتوى!

لما تعدل `user.age = 21` وتبعت نفس الـ `user`، العنوان في الذاكرة هو هو (`Object.is(user, user) === true`)، فـ React بتعمل **Bailout** (بتقول: "نفس الـ Reference، مفيش حاجة اتغيرت، مش هعمل Re-render!").

**الحل الاحترافي (Immutability — دايماً اعمل نسخة جديدة):**
```jsx
// ✅ Object Update
setUser((prev) => ({ ...prev, age: 21 }));

// ✅ Array Add
setItems((prev) => [...prev, newItem]);

// ✅ Array Remove
setItems((prev) => prev.filter((item) => item.id !== idToRemove));

// ✅ Array Update Item
setItems((prev) =>
  prev.map((item) => (item.id === id ? { ...item, done: true } : item))
);
```
*(ولو عندك Objects متداخلة بعمق كبير 3-4 مستويات والـ Spread بقى مزعج، استخدم مكتبة **Immer** مع `useImmer` — بتخليك تكتب كود شكله Mutation بس هي تحت الكبوت بتطلع نسخة Immutable نظيفة).*

> **دهليز إضافي (Shallow Copy Warning):**
> الـ Spread Operator `{ ...user }` بيعمل **Shallow Copy** (نسخة سطحية لأول مستوى بس). لو عندك Nested Object زي `user.address.city`، لازم تعمل Spread للـ `address` كمان:
> ```jsx
> setUser((prev) => ({
>   ...prev,
>   address: { ...prev.address, city: 'القاهرة' },
> }));
> ```

---

## 7. الدهليز السادس: Lazy Initialization (`useState(() => ...)`)

بص على السطر ده:
```jsx
// ❌ بطيء ومُهدر للأداء!
const [todos, setTodos] = useState(JSON.parse(localStorage.getItem('todos') || '[]'));
```
في الكود ده، مع إن React بتستخدم الـ Initial Value **في أول Render بس**، إلا إن JavaScript نفسها بتنفذ `JSON.parse(localStorage.getItem(...))` في **كل Re-render** قبل ما تبعت النتيجة لـ `useState` (وبعدين React ترميها في الزبالة!).

**الحل الاحترافي (Lazy Initializer):**
ابعت **دالة** (Function reference) لـ `useState`، ومش تستدعيها:
```jsx
// ✅ بتتنفذ مرة واحدة بس في أول Mount!
const [todos, setTodos] = useState(() => {
  return JSON.parse(localStorage.getItem('todos') || '[]');
});
```
كده React هي اللي هتنادي الدالة دي **مرة واحدة بس** لحظة الـ Mount ومش هتلمسها تاني أبداً في أي Re-render!

---

## 8. الدهليز السابع: أخطر أخطاء تصميم الـ State (State Architecture)

الفرق الحقيقي بين Junior و Senior في React مش في كتابة `useState`، لكن في **قرار: إيه اللي يتحط في State وإيه اللي لأ؟**

### 1) فخ الـ Derived / Redundant State (أشهر غلطة!)
```jsx
// ❌ غلط — State زيادة ملهاش لازمة وبتعمل Sync Bugs
const [firstName, setFirstName] = useState('');
const [lastName, setLastName] = useState('');
const [fullName, setFullName] = useState('');

useEffect(() => {
  setFullName(`${firstName} ${lastName}`);
}, [firstName, lastName]);
```
```jsx
// ✅ صح — احسبها مباشرة أثناء الـ Render!
const [firstName, setFirstName] = useState('');
const [lastName, setLastName] = useState('');
const fullName = `${firstName} ${lastName}`;
```
**القاعدة:** أي قيمة تقدر تحسبها من الـ Props أو الـ State الموجودة (زي `fullName`، `filteredItems`، `totalPrice`، `itemsCount`) ⬅️ **إياك تحطها في State!**

### 2) فخ نسخ الـ Props في State
```jsx
// ❌ فخ!
function Box({ color }) {
  const [boxColor, setBoxColor] = useState(color);
  // لو الأب غيّر color من 'red' لـ 'blue'، boxColor هيفضل 'red' للأبد!
}
```
الـ `useState(initialValue)` بيقرأ القيمة دي **في أول Render بس** وبيتجاهلها بعد كده. ما تنسخش Prop في State إلا لو قاصد إنه يكون قيمة ابتدائية بس (وسمّيه `initialColor` عشان يبقى واضح).

### 3) فخ الـ Contradicting States (الحالات المتناقضة)
```jsx
// ❌ ممكن بالغلط يبقى isLoading: true و isError: true في نفس الوقت!
const [isLoading, setIsLoading] = useState(false);
const [isError, setIsError] = useState(false);
const [isSuccess, setIsSuccess] = useState(false);

// ✅ State Machine بسيطة ومستحيل تتناقض
const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'error' | 'success'
```

### 4) فخ تكرار البيانات (Duplication in State)
لو عندك قائمة منتجات `items` وعايز تخزن المنتج المختار:
- ❌ **غلط:** تخزن الـ Object كله `const [selectedItem, setSelectedItem] = useState(items[0])` ⬅️ لو عدلت اسم المنتج في `items`، الـ `selectedItem` هيفضل فيه الاسم القديم!
- ✅ **صح:** خزّن الـ **`id` بس** `const [selectedId, setSelectedId] = useState(null)` وهات الـ Object نفسه أثناء الـ Render: `const selectedItem = items.find(i => i.id === selectedId)`.

### 5) Lifting State Up (رفع الـ State للأب المشترك)
لو اتنين Components إخوات محتاجين يشاركوا نفس المعلومة ويتحكموا فيها مع بعض، امسح الـ State من الاتنين، وارفعها لـ **أقرب أب مشترك** بينهم، وابعتلهم القيمة ودالة التعديل كـ Props (مبدأ **Single Source of Truth**).

---

## ملخص القواعد الذهبية (Cheat Sheet)

1. الـ State هي **Snapshot ثابتة** لكل Render؛ `setState` بتجدول Render جديد ومش بتغير القيمة في نفس السطر.
2. لما التحديث الجديد يعتمد على القديم ⬅️ استخدم **Updater Function** `prev => ...`.
3. React 18+ بتعمل **Automatic Batching** لكل التحديثات وتجمعهم في Re-render واحد.
4. دايماً تعامل مع الـ Objects والـ Arrays بـ **Immutability** (انسخ وعدل) عشان `Object.is` تكتشف التغيير.
5. لو الـ Initial Value تقيلة (زي `localStorage` أو حسابات معقدة) ⬅️ استخدم **Lazy Initializer** `useState(() => ...)`.
6. **أقل State ممكنة = كود أنظف:** أي حاجة تقدر تتحسب أثناء الـ Render (Derived) ما تحطهاش في State، وخزّن الـ `id` بدل نسخة مكررة من الـ Object، واستخدم `status` واحدة بدل Booleans متناقضة.
