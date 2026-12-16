# Conditional Rendering في React (العرض الشرطي — دليل الاحتراف)

الـ **Conditional Rendering** (العرض الشرطي) من بره يبان موضوع سهل: "لو الشرط صح اعرض ده، لو غلط اعرض ده". لكن في الحقيقة هو من أكتر الحاجات اللي بتفصل بين حد "بيكتب رياكت" وحد "فاهم رياكت من جوه"، لأنه مربوط مباشرة بـ **الـ Reconciliation، الـ Fiber Tree، الـ State، والـ Hooks**.

---

## 1. الـ Mental Model الأساسي: إيه اللي بيحصل تحت الكبوت؟

أول قاعدة لازم تترسخ في دماغك: **JSX مش HTML**. الـ JSX مجرد Syntax Sugar بيتحول في الآخر لـ JavaScript عادي (`_jsx(...)` أو `React.createElement(...)`).

وعشان كده جوه الأقواس `{ ... }` في JSX:
- مسموحلك تكتب **Expressions** بس (حاجة بترجع قيمة، زي `a ? b : c` أو `a && b` أو function call).
- ممنوع تكتب **Statements** (زي `if` أو `switch` أو `for`) لأنهم مش بيرجعوا قيمة.

### طب React بتتعامل إزاي مع القيم المختلفة اللي بترجع؟

الجدول ده مهم جداً تحفظه صم:

| القيمة اللي راجعة في JSX | React بتعمل فيها إيه؟ |
| :--- | :--- |
| `true` / `false` | بتتجاهلهم تماماً (مش بترسم حاجة) |
| `null` / `undefined` | بتتجاهلهم تماماً (مش بترسم حاجة) |
| `""` (Empty string) | مش بيظهر حاجة في الـ Web (بس **بيعمل Crash في React Native** لو مش جوه `<Text>`) |
| `0` أو `-0` | **بترسمه على الشاشة كرقم `0`!** |
| `NaN` | **بترسمه على الشاشة ككلمة `NaN`!** |

السطرين الأخيرين دول هما سبب أشهر Bug في تاريخ React.

---

## 2. طرق الـ Conditional Rendering.. وإمتى تستخدم كل واحدة (وبإيه تفخّخك)

### أولاً: الـ Early Return (`if` قبل الـ `return` الرئيسي)

دي أنضف طريقة في حالات الـ **Guard Clauses** (زي: Loading، Error، مفيش داتا، المستخدم مش مسجل دخول).

```jsx
function Profile({ user, isLoading, error }) {
  if (isLoading) return <Spinner />;
  if (error) return <ErrorMessage error={error} />;
  if (!user) return <EmptyState />;

  return (
    <div>
      <h1>{user.name}</h1>
    </div>
  );
}
```

> **دهليز خطير #1 (قانون الـ Hooks):**
> **إياك** تعمل Early Return قبل أي Hook (`useState`, `useEffect`, `useMemo`, ...).
>
> ```jsx
> // ❌ مصيبة وهتضرب Error
> function Profile({ isLoading }) {
>   if (isLoading) return <Spinner />;
>   const [count, setCount] = useState(0); // ❌
>   return <div>{count}</div>;
> }
> ```
>
> **ليه؟** لأن React تحت الكبوت مش بتعرف الـ Hooks بأسمائها، هي بتخزنهم في **Linked List** جوه الـ Fiber Node بالترتيب (أول Hook، تاني Hook، تالت Hook...). لو في Render كان فيه 0 Hooks وفي الـ Render اللي بعده بقى فيه 1 Hook، الترتيب بيضرب وReact بتتجنن وترمي Error.
>
> **القاعدة:** كل الـ Hooks فوق خالص، وبعدها الـ Early Returns.

---

### ثانياً: الـ Ternary Operator (`condition ? A : B`)

ممتاز لما يكون عندك **فرعين واضحين** (يا تعرض ده، يا تعرض ده).

```jsx
return (
  <div>
    {isLoggedIn ? <Dashboard /> : <LoginButton />}
  </div>
);
```

**إمتى بيبقى وحش؟** لما تعمل Nested Ternaries (شرط جوه شرط جوه شرط). الكود بيتحول للغز محدش يعرف يقرأه حتى إنت بعد أسبوع. لو لقيت نفسك بتعمل أكتر من Ternary واحد متداخل، انقله لـ Early Return أو Component منفصل أو Lookup Object.

---

### ثالثاً: الـ Logical AND (`condition && <Component />`)

ممتاز لما عايز تقول: "لو الشرط صح اعرض العنصر ده، لو غلط متعرضش حاجة".

```jsx
{isAdmin && <DeleteButton />}
```

> **دهليز خطير #2 (فخ الرقم `0` الشهير):**
> بص على الكود البريء ده:
>
> ```jsx
> // ❌ Bug مشهور جداً
> {messages.length && <MessageList messages={messages} />}
> ```
>
> لو `messages` فاضية، `messages.length` قيمتها `0`.
> في JavaScript، معامل الـ `&&` مش بيرجع `false`، هو بيرجع **أول قيمة Falsy يقابلها** — اللي هي هنا `0`!
> وزي ما عرفنا فوق، React مش بتتجاهل `0`، فهتلاقي رقم **`0`** طالعلك كده في نص الصفحة!
>
> **الحل الاحترافي:** دايماً خلي الطرف الشمال للـ `&&` عبارة عن **Boolean صريح**:
>
> ```jsx
> // ✅ صح
> {messages.length > 0 && <MessageList messages={messages} />}
> // أو
> {Boolean(messages.length) && <MessageList messages={messages} />}
> // أو
> {!!messages.length && <MessageList messages={messages} />}
> ```
>
> (`messages.length > 0` هي الأفضل لأنها بتتقرأ زي الإنجليزي العادي ومفيهاش لف ودوران).

---

### رابعاً: الـ Nullish Coalescing (`??`) vs الـ Logical OR (`||`)

بتستخدمهم لما عايز تعرض قيمة افتراضية (Fallback).

```jsx
// ❌ لو السعر 0 هيطبع "مجاني" بدل 0
<span>{price || 'مجاني'}</span>

// ✅ بيشتغل فقط لو price هي null أو undefined
<span>{price ?? 'غير محدد'}</span>
```

استخدم `??` كـ Default في دماغك، وما تستخدمش `||` إلا لو فعلاً عايز تعتبر `""` و `0` و `false` قيم فاضية.

---

### خامساً: الـ Lookup Object / Map (بديل `switch` في الحالات الكتيرة)

لو عندك Status فيها 4 أو 5 حالات (`idle`, `loading`, `error`, `success`)، بدل ما تعمل `if/else if` طويلة، المحترفين بيعملوا Object Mapping:

```jsx
const STATUS_COMPONENTS = {
  idle: () => <Welcome />,
  loading: () => <Spinner />,
  error: (err) => <ErrorView error={err} />,
  success: (data) => <Dashboard data={data} />,
};

function Page({ status, data, error }) {
  const renderView = STATUS_COMPONENTS[status];
  return renderView ? renderView(status === 'error' ? error : data) : null;
}
```

> **دهليز خطير #3 (فخ الـ Eager Evaluation في الـ Lookup Objects):**
> ليه فوق كتبنا القيم كـ **Functions** `() => <Dashboard ... />` مش JSX مباشر؟
> بص على الغلطة دي:
>
> ```jsx
> // ❌ خطر جداً!
> const views = {
>   loading: <Spinner />,
>   success: <Dashboard userName={data.user.name} />, // 💥 Crash لو data بـ null!
> };
> return views[status];
> ```
>
> في JavaScript، لما الـ Object ده بيتبني، JS بتحسب **كل القيم اللي جواه فوراً** حتى لو `status === 'loading'`!
> فهتحاول تقرأ `data.user.name` وتعمل Crash قبل ما أصلاً توصل لـ `return views[status]`!
> لما تخليها Functions (Lazy evaluation)، مفيش حاجة بتتنفذ غير الفرع اللي اختارته بس.

---

## 3. أعمق وأهم دهليز: الـ Reconciliation والـ State Preservation

الحتة دي هي اللي فعلاً هتخليك تبص للـ Conditional Rendering بعين Senior Engineer.

اسأل نفسك السؤال ده:
**"لما الشرط يتغير، هل React بتمسح الـ Component القديم وتعمل واحد جديد (Unmount -> Mount)، ولا بتسيب القديم زي ما هو وتغيرله الـ Props بس؟"**

الإجابة بتحدد إذا كانت الـ **State** بتاعت الـ Component هتفضل موجودة ولا هتتصفر، وإذا كان الـ **`useEffect`** هيعيد تشغيله ولا لأ!

React بتقرر ده بناءً على حاجتين في الـ **Fiber Tree**:
1. **المكان (Position)** بتاع العنصر وسط إخواته.
2. **النوع (Type)** بتاع العنصر + الـ **`key`**.

### سيناريو A: فخ الـ Ternary مع نفس الـ Component

```jsx
function Scoreboard({ isPlayerA }) {
  return (
    <div>
      {isPlayerA ? (
        <Counter person="أحمد" />
      ) : (
        <Counter person="عمر" />
      )}
    </div>
  );
}
```

لو أحمد جاب 5 نقط، وبعدين قلبت `isPlayerA` لـ `false` عشان نروح لعمر...
**عداد عمر هيبدأ من 5 مش من 0!**

**ليه؟**
لأن React بتبص على الشجرة:
- قبل التغيير: `div` -> ابنه رقم `0` نوعه `Counter`.
- بعد التغيير: `div` -> ابنه رقم `0` نوعه `Counter`.

React بتقول: "آه، نفس المكان ونفس الـ Component Type! يبقى ده نفس الـ Instance، أنا بس هحدث الـ prop بتاع `person` من أحمد لعمر وهحافظ على الـ State والـ DOM node بتوعه."

**إزاي تحلها وتجبر React تصفر الـ State وتعمل Mount من جديد؟**

#### الطريقة الأولى (الأفضل والأوضح): استخدم `key`
```jsx
{isPlayerA ? (
  <Counter key="ahmed" person="أحمد" />
) : (
  <Counter key="omar" person="عمر" />
)}
```
الـ `key` مش للـ `.map()` بس! الـ `key` هي بطاقة الهوية بتاعت العنصر في React. لما الـ `key` يتغير، React بتعرف فوراً إن ده شخص تاني خالص، فبتعمل **Unmount** للقديم وتصفر الـ State وتعمل **Mount** للجديد.

#### الطريقة التانية (دهليز رهيب في الـ `&&`):
```jsx
<div>
  {isPlayerA && <Counter person="أحمد" />}
  {!isPlayerA && <Counter person="عمر" />}
</div>
```
هنا العداد **هيتصفر** لوحده من غير `key`! ليه؟
لأن الـ `div` هنا دايماً عنده **ابنين (2 slots)** في الـ Fiber Tree:
- لما `isPlayerA === true`: الأبناء هما `[<Counter />, false]`
- لما `isPlayerA === false`: الأبناء هما `[false, <Counter />]`

في المكان `0` كان فيه `Counter` وبقى `false` -> فـ React بتعمله **Unmount**.
في المكان `1` كان فيه `false` وبقى `Counter` -> فـ React بتعمله **Mount** جديد بـ State جديدة!

---

### سيناريو B: فخ تغيير الـ Wrapper

```jsx
function App({ isFancy }) {
  if (isFancy) {
    return (
      <section className="fancy">
        <BigForm />
      </section>
    );
  }
  return (
    <div className="normal">
      <BigForm />
    </div>
  );
}
```

لو المستخدم كتب بيانات في `<BigForm />` وبعدين داس زرار غيّر `isFancy`، **كل اللي كتبه هيتمسح!**
ليه؟ لأن الـ Root اتغير من `div` لـ `section`. وقاعدة React في الـ Reconciliation: **لو الـ Type بتاع الأب اتغير، React بتهد الشجرة اللي تحته كلها وتبنيها من الصفر** حتى لو الأبناء زي ما هما (`<BigForm />`).

**الحل:** ثبت الـ Tag وغير الـ `className` بس:

```jsx
<div className={isFancy ? 'fancy' : 'normal'}>
  <BigForm />
</div>
```

---

## 4. الـ Conditional Rendering vs الإخفاء بـ CSS (`display: none`)

| المقارنة | Conditional Rendering (`isOpen && <Comp />`) | الإخفاء بـ CSS (`hidden` / `display: none`) |
| :--- | :--- | :--- |
| **في الـ DOM** | بيتمسح تماماً من الـ DOM | بيفضل موجود في الـ DOM بس مخفي |
| **الـ State** | بتتمسح وتبدأ من الصفر لما يرجع | بتفضل محفوظة زي ما هي |
| **الـ `useEffect`** | بيشغل الـ Cleanup لما يختفي، ويعيد التنفيذ لما يرجع | بيفضل شغال ومش بيتعمله Cleanup |
| **الأداء (Performance)** | أخف على الـ DOM والـ Memory | أسرع في التبديل المتكرر (Toggle) ومفيش Re-mount |

**القاعدة العملية:**
- استخدم **Conditional Rendering** كأصل في كل حاجة (Modals، Menus، صفحات مختلفة، بيانات حساسة مينفعش تفضل في الـ DOM).
- استخدم **CSS Hiding** (أو `<Activity mode="hidden">` في React 19.2+) لما يكون عندك مثلاً **Tabs** وفيها Form طويلة أو خريطة أو فيديو ومش عايز المستخدم يخسر اللي كتبه أو يعيد التحميل لما ينقل بين التابات ويرجع.

> **معلومة إضافية حديثة (Pro Insight):**
> في **React 19.2**، فريق React نزل Component رسمي اسمه `<Activity mode={isVisible ? 'visible' : 'hidden'}>` عشان يحل المعضلة دي! بيخفي العنصر بـ CSS ويحافظ على الـ State بتاعته، **وفي نفس الوقت** بيعمل Cleanup للـ Effects بتاعته (عشان ميستهلكش موارد في الخلفية) وبيقلل أولوية تحديثاته لحد ما يظهر تاني.

---

## 5. فخاخ سريعة لازم تاخد بالك منها

1. **تعريف Component جوه Component:**
   إياك تعمل كده أبداً (بشرط أو من غير شرط):
   ```jsx
   function Parent({ show }) {
     // ❌ في كل Render ده function reference جديد
     const Child = () => <input />;
     return show ? <Child /> : null;
   }
   ```
   مع كل Re-render للـ `Parent`، React هتشوف `Child` كـ Component Type جديد، فهتعمله Unmount و Mount من جديد، والـ `<input>` هيفقد الـ Focus مع كل حرف تكتبه! دايماً عرف الـ Components بره بعض.

2. **الـ Cleanup بتاع الـ `useEffect` مع Conditional Rendering:**
   لما تخفي Component بـ Conditional Rendering وهو جواه `setInterval` أو Event Listener أو API Request شغال، لو مش كاتب **Cleanup function** في الـ `useEffect` (أو `AbortController` للـ fetch)، هتعمل **Memory Leak**.

3. **ما تكتبش `condition ? <Comp /> : null` لما `condition && <Comp />` تنفع** — إلا لو الطرف الشمال مش Boolean ومكسل تحوله (مع إن تحويله لـ Boolean أنضف).

---

## ملخص القواعد الذهبية (Cheat Sheet)

1. **Guard Clauses** (Loading / Error / Empty) ⬅️ **Early Return** (بعد كل الـ Hooks!).
2. **فرعين (A أو B)** ⬅️ **Ternary `? :`** (من غير Nesting).
3. **اعرض أو متعرضش** ⬅️ **`&&`** (واتأكد إن الطرف الشمال **Boolean** عشان فخ الـ `0`).
4. **أكتر من حالتين** ⬅️ **Lookup Object بقيم Functions** أو Component منفصل.
5. **نفس الـ Component في فرعين ومحتاج تصفر الـ State** ⬅️ اديله **`key`** مختلف.
6. **محتاج تحافظ على الـ State رغم التبديل** ⬅️ ثبّت الـ Position والـ Type (أو اخفيه بـ CSS / `<Activity>`).
