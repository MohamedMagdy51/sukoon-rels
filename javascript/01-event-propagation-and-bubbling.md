# Event Propagation و Event Bubbling في JavaScript (دليل الاحتراف)

الـ **Event Propagation** (انتشار الأحداث) والـ **Event Bubbling** (التصاعد الفقاعي) من أهم المفاهيم الجوهرية في الـ Browser والـ DOM. فهمهم بعمق مش بس هيخليك تكتب JavaScript نضيف، ده كمان هيفسّرلك إزاي **React** نفسها بتشتغل تحت الكبوت، وإزاي تحل مشاكل زي "Click outside to close" والـ Event Delegation من غير صداع.

---

## 1. الـ Mental Model: الحدث مش نقطة، الحدث "رحلة ذهاب وعودة"!

لما يكون عندك HTML متداخل زي ده:

```html
<div id="grandparent">
  <div id="parent">
    <button id="child">اضغط هنا</button>
  </div>
</div>
```

لما المستخدم يدوس على `<button id="child">`:
هو فيزيائياً ما داسش على الـ `<button>` لوحده — هو داس على الـ `<button>`، واللي جوه `parent`، واللي جوه `grandparent`، واللي جوه `<body>`، و`<html>`، و`document`، و`window`!

عشان كده الـ Browser بينفّذ الحدث على **3 مراحل رسمية (Event Phases)** بالترتيب ده:

```text
          window
            │  ▲
         document
            │  ▲
          <html>
            │  ▲
          <body>
            │  ▲
       #grandparent
            │  ▲
         #parent
            │  ▲
  (1) Capturing │  │ (3) Bubbling
    (لتحت)      ▼  │   (لفوق)
         #child  ◄── (2) Target Phase
```

1. **المرحلة الأولى — Capturing Phase (`event.eventPhase === 1`):**
   الحدث بينزل من أعلى الشجرة (`window`) لحد ما يوصل لأب العنصر اللي اتداس عليه. (بنسميها أحياناً Trickling Phase).
2. **المرحلة التانية — Target Phase (`event.eventPhase === 2`):**
   الحدث وصل للعنصر الفعلي اللي حصل عليه الفعل (`#child`).
3. **المرحلة التالتة — Bubbling Phase (`event.eventPhase === 3`):**
   الحدث بيرتد ويطلع تاني لفوق زي الفقاعة في الميه، من `#child` ⬅️ `#parent` ⬅️ `#grandparent` ⬅️ `body` ⬅️ `html` ⬅️ `document` ⬅️ `window`.

> **الخلاصة:** **Event Propagation** هو الاسم الشامل للرحلة كلها (الـ 3 مراحل)، أما **Event Bubbling** فهو المرحلة التالتة بس (الصعود لفوق).

---

## 2. الدهليز الأول: `addEventListener` وإزاي تتحكم في المرحلة

بالـ Default، لما تكتب:
```js
element.addEventListener('click', handler);
```
الـ Listener ده بيسمع في مرحلة الـ **Bubbling** (والـ Target) بس، ومش بيشتغل في مرحلة الـ Capturing.

عشان تخليه يشتغل في مرحلة الـ **Capturing** (قبل ما الحدث يوصل للـ Target أصلاً)، بتبعت `{ capture: true }` (أو `true` كباراميتر تالت):

```js
grandparent.addEventListener('click', () => console.log('1. Grandparent (Capture)'), { capture: true });
parent.addEventListener('click', () => console.log('2. Parent (Capture)'), { capture: true });
child.addEventListener('click', () => console.log('3. Child (Target)'));
parent.addEventListener('click', () => console.log('4. Parent (Bubble)'));
grandparent.addEventListener('click', () => console.log('5. Grandparent (Bubble)'));
```

لما تدوس على `child`، الترتيب اللي هيطبع في الـ Console هيكون بالظبط:
`1 -> 2 -> 3 -> 4 -> 5`.

> **دهليز مهم في `removeEventListener`:**
> لو سجلت listener بـ `{ capture: true }` وجيت تمسحه بعدين، **لازم** تبعت `{ capture: true }` في `removeEventListener` وإلا مش هيتمسح! لأن المتصفح بيعتبر الـ capture listener والـ bubble listener اتنين مختلفين تماماً.

---

## 3. الدهليز التاني: الفرق القاتل بين `event.target` و `event.currentTarget`

دي من أكتر الحاجات اللي بتلخبط حتى ناس شغالة بقالها سنين:

| الخاصية | معناها | بتتغير أثناء الرحلة؟ |
| :--- | :--- | :--- |
| **`event.target`** | **أعمق عنصر حقيقي** حصل عليه الحدث (مثلاً الـ `<span>` أو الـ `<svg>` اللي جوه الـ `<button>`). | ❌ ثابتة طول الرحلة |
| **`event.currentTarget`** | **العنصر اللي الـ Listener متعلّق عليه حالياً** وبيتنفذ دلوقتي. | ✅ بتتغير مع كل محطة في الرحلة |

```js
grandparent.addEventListener('click', (e) => {
  console.log('target:', e.target.id);               // "child"
  console.log('currentTarget:', e.currentTarget.id); // "grandparent"
});
```

> **فخ مشهور جداً في الـ Debugging:**
> لو كتبت `console.log(e)` (طبعت الـ Event Object كله) وبعدين فتحته في الـ DevTools، هتلاقي **`e.currentTarget: null`**!
> **ليه؟** لأن `currentTarget` ليها قيمة بس **لحظة تنفيذ الـ Handler**. أول ما الـ Handler يخلص، المتصفح بيصفرها ويرجعها `null`. فلو عايز تتأكد من قيمتها، اطبعها مباشرة: `console.log(e.currentTarget)`.

---

## 4. الدهليز التالت: `stopPropagation` vs `stopImmediatePropagation` vs `preventDefault`

التلاتة دول الناس بتخلط بينهم طول الوقت، والفرق بينهم جوهري:

### 1) `event.stopPropagation()`
بتوقف الحدث إنه **يكمل رحلته للعناصر التانية** (لو ناديتها في الـ Capturing مش هينزل لتحت، ولو ناديتها في الـ Bubbling مش هيطلع لفوق).
**لكن خد بالك:** لو فيه Listener تاني مسجل على **نفس العنصر**، لسه هيشتغل عادي!

### 2) `event.stopImmediatePropagation()`
أقوى وأعنف: بتوقف الرحلة للعناصر التانية **وكمان بتوقف أي Listener تاني مسجل على نفس العنصر** (اللي اتسجلوا بعده)!

```js
btn.addEventListener('click', (e) => {
  console.log('Listener 1');
  e.stopImmediatePropagation(); // هيوقف Listener 2 وكمان هيوقف الـ Bubbling!
});

btn.addEventListener('click', () => {
  console.log('Listener 2'); // ❌ مش هيشتغل أبداً
});
```

### 3) `event.preventDefault()`
**ملهاش أي علاقة بوقف الـ Propagation!**
دي بس بتوقف **السلوك الافتراضي للمتصفح** (زي إن `<a>` ينقلك لصفحة تانية، أو `<form>` يعمل Reload، أو الكليك يمين يفتح القائمة). الحدث بيفضل يعمل Bubbling لفوق عادي جداً!

> **تحذير Senior Engineer:**
> **إياك تستخدم `e.stopPropagation()` كحل سهل لكل حاجة!**
> ليه؟ لأنك بتعمل "منطقة ميتة" في الصفحة:
> - لو عندك Dropdown أو Modal بيقفل لما تدوس برا (`document.addEventListener('click', close)`), وجيت دوست على زرار فيه `stopPropagation()` ⬅️ الـ Dropdown مش هيقفل!
> - لو عندك نظام Analytics بيسمع الكليكات على `document` ⬅️ هيفقد تتبع الزرار ده!
> البديل الاحترافي غالباً هو إنك تفحص في الأب هل الكليك جوه العنصر ولا لأ (بـ `.closest()` أو `.contains()`).

---

## 5. الدهليز الرابع: Event Delegation (السبب العبقري ورا الـ Bubbling!)

تخيل عندك قائمة فيها **5000 عنصر `<li>`**، أو عناصر بتتضاف وتتمسح ديناميكياً بالـ JS.
- **الطريقة السيئة:** تلف على الـ 5000 عنصر وتعلق `addEventListener` على كل واحد ⬅️ استهلاك Memory عالي + أي عنصر جديد يتضاف مش هيبقى عليه Listener!
- **الطريقة الاحترافية (Event Delegation):** تعلق **Listener واحد بس على الأب (`<ul>`)**، وتستنى الكليك يعمل Bubble لحد الأب!

### فخ `e.target` في الـ Delegation.. وحله بـ `.closest()`
تخيل إن جوه كل `<li>` فيه `<span>` وأيقونة `<svg>`:
```html
<ul id="menu">
  <li data-id="1"><span>الإعدادات</span></li>
  <li data-id="2"><span>الحساب</span></li>
</ul>
```
لو المستخدم داس على كلمة "الإعدادات"، الـ `e.target` هيكون **`<span>`** مش **`<li>`**! فلو عملت `if (e.target.tagName === 'LI')` الكود هيفشل!

**الحل الاحترافي الثابت في كل المشاريع:**

```js
const menu = document.getElementById('menu');

menu.addEventListener('click', (e) => {
  // دوّر على أقرب <li> لفوق من مكان الكليك
  const item = e.target.closest('li[data-id]');

  // اتأكد إننا لقيناه، وإنه فعلاً جوه الـ menu دي (عشان لو فيه nested lists)
  if (!item || !menu.contains(item)) return;

  console.log('تم اختيار العنصر رقم:', item.dataset.id);
});
```

---

## 6. الدهليز الخامس: أحداث مش بتعمل Bubbling! (Non-bubbling Events)

مش كل الأحداث في المتصفح بتعمل Bubbling! لازم تكون عارف أشهر الاستثناءات وبدائلها:

| الحدث (لا يعمل Bubbling) | البديل اللي بيعمل Bubbling | ملاحظة / حيلة احترافية |
| :--- | :--- | :--- |
| `focus` / `blur` | **`focusin` / `focusout`** | استخدم `focusin`/`focusout` في الـ Delegation |
| `mouseenter` / `mouseleave` | **`mouseover` / `mouseout`** | `mouseenter` مصمم مخصوص عشان ميشتغلش لما تدخل للأبناء |
| `scroll` (على عناصر داخلية) | مفيش بديل bubbling | **دهليز عبقري:** تقدر تمسك أي `scroll` في الصفحة من الـ `document` باستخدام **`{ capture: true }`** لأن الـ Capturing بيشتغل حتى لو الحدث مش بيعمل Bubble! |
| `load`, `error`, `abort` (صور/فيديو) | مفيش | بردو تقدر تمسكهم بالـ **Capturing Phase** (`{ capture: true }`) |

وتقدر دايماً تفحص برمجياً هل الحدث بيعمل Bubble ولا لأ عن طريق:
```js
console.log(event.bubbles); // true أو false
```

---

## 7. الدهليز السادس: `event.composedPath()` (خريطة الرحلة الكاملة)

لو عايز تعرف المسار الكامل اللي الحدث ماشي فيه من أول أعمق عنصر لحد `window` (حتى عبر حدود الـ Shadow DOM):

```js
document.addEventListener('click', (e) => {
  console.log(e.composedPath());
  // [button#child, div#parent, div#grandparent, body, html, document, Window]
});
```
دي مفيدة جداً جداً لو بتعمل ميزة "Click outside" مع Web Components أو Shadow DOM أو عناصر ممكن تتمسح من الـ DOM أثناء الـ Click.

---

## 8. الدهليز السابع (ربط مباشر مع React!): إزاي React بتتعامل مع الـ Propagation؟

بما إنك بتتعلم React، المعلومة دي هتفرق معاك جداً:

1. **React نفسها مبنية على Event Delegation:**
   لما تكتب `<button onClick={fn}>` في 1000 عنصر، React **مش بتعلق 1000 listener في الـ DOM**. من أول React 17، React بتعلق Listener واحد على الـ **Root Container** (`#root`)، ولما الحدث يعمل Bubble لحد `#root`، React بتمسكه وتلففه على الـ Synthetic Event System بتاعها.
2. **الـ Capturing في React:**
   لو عايز تسمع في مرحلة الـ Capturing في React، بتضيف كلمة `Capture` لاسم الحدث:
   ```jsx
   <div onClickCapture={() => console.log('Capturing in React!')}>
     <button onClick={() => console.log('Bubbling in React!')}>Click</button>
   </div>
   ```
3. **فخ خلط الـ Native Listeners مع React Listeners:**
   لو علقت Native listener على عنصر جوه `#root` باستخدام `ref.current.addEventListener('click', ...)`:
   - الـ Native listener هيشتغل **قبل** `onClick` بتاع React (لأن React بتسمع فوق عند `#root`).
   - لو عملت `e.stopPropagation()` جوه الـ Native listener ده، **الحدث مش هيوصل لـ `#root` أصلاً** وبالتالي `onClick` بتاع React مش هيشتغل!
4. **دهليز الـ React Portals:**
   لو استخدمت `createPortal(<Modal />, document.body)`، الـ Modal في الـ DOM موجود تحت `body` بره الأب بتاعه، **لكن** في React الـ Events بتعمل Bubbling حسب **الـ React Component Tree** مش الـ DOM Tree! يعني الكليك جوه الـ Portal هيوصل لـ `onClick` بتاع الـ Parent Component في React!

---

## ملخص القواعد الذهبية (Cheat Sheet)

1. **الـ Propagation = 3 مراحل:** `Capturing` (لتحت) ⬅️ `Target` ⬅️ `Bubbling` (لفوق).
2. **`event.target`** هو اللي اتداس عليه فعلاً؛ **`event.currentTarget`** هو اللي عليه الـ Listener حالياً.
3. **`preventDefault()`** بتوقف سلوك المتصفح ومش بتوقف الانتشار؛ **`stopPropagation()`** بتوقف الانتشار للعناصر التانية؛ **`stopImmediatePropagation()`** بتوقف الكل حتى إخواته على نفس العنصر.
4. **قلّل من `stopPropagation()`** عشان متكسرش Click-outside والـ Analytics.
5. **Event Delegation + `.closest()`** هما الطريقة الاحترافية للتعامل مع القوائم الكبيرة والعناصر الديناميكية.
6. الأحداث اللي مش بتعمل Bubble زي `scroll` و `focus`، تقدر تمسكها بالـ **Capturing Phase** (`{ capture: true }`) أو ببدائلها (`focusin` / `focusout`).
