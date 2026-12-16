# Cameras & Controls في Three.js (دليل الاحتراف)

الـ **Camera** والـ **Controls** هما "عنين المستخدم وإيديه" جوه عالم الـ 3D. ناس كتير بتتعامل مع الكاميرا على إنها مجرد Object بنحطله `position.z = 5` ونرمي عليه `OrbitControls` والسلام، بس أول ما ييجي يعمل Resize للشاشة، أو يعمل Animation للكاميرا، أو يشتغل بـ `OrthographicCamera`، أو يلاقي الأسطح بترعش (**Z-Fighting**) — يبتدي يتخبط ومش فاهم ليه!

في الدرس ده هنفهم الكاميرا والـ Controls من الجذور الرياضية ومن تحت كبوت الـ WebGL والـ GPU.

---

## 1. الـ Mental Model: الكاميرا مش "كاميرا تصوير"، دي "مصفوفتين Math"!

أول وأهم Mental Model لازم ترسّخه في دماغك:
> **في الـ 3D Graphics مفيش حاجة حقيقية اسمها "كاميرا بتصوّر". الكاميرا عبارة عن مصفوفتين `4x4` بيحوّلوا العالم كله لمكعب قياسي صغير عشان الشاشة تقدر ترسمه!**

والمصفوفتين دول هما:
1. **الـ View Matrix (`camera.matrixWorldInverse`):**
   - لو إنت حرّكت الكاميرا `+5` على محور الـ `Z` (لورا)، الـ GPU في الحقيقة **مبيحرّكش الكاميرا**؛ هو بيضرب كل نقطة في العالم في **عكس** مكان الكاميرا (`-5` على الـ `Z`) عشان يخلي الكاميرا دايماً عند `(0, 0, 0)` وباصة ناحية **`-Z`**!
   - يعني في عالم الـ 3D: **"إنت مش بتتحرك في العالم، العالم كله هو اللي بيتحرك ويلف حواليك!"**
2. **الـ Projection Matrix (`camera.projectionMatrix`):**
   - دي اللي بتحدد "العدسة" (هل الحاجات البعيدة تصغر زي عين الإنسان؟ ولا تفضل بنفس حجمها زي الرسم الهندسي؟).
   - مهمتها إنها تضغط كل المنطقة المرئية (**Viewing Frustum**) وتحشرها جوه مكعب قياسي اسمه **NDC (Normalized Device Coordinates)** أبعاده من `-1` لـ `+1` على الـ `X` و `Y` و `Z`. أي نقطة بره المكعب ده بتتقص (**Clipping**) وما تترسمش!

أما الـ **Controls** (`OrbitControls`، `MapControls`، إلخ):
> **الـ Controls مش سحر جوه الكاميرا ولا جوه WebGL — دي مجرد كود JavaScript عادي بيسمع لـ DOM Events (`pointerdown`, `pointermove`, `wheel`) على الـ `<canvas>` ويحسب زوايا وإحداثيات جديدة ويعدّل بيها `camera.position` و `camera.quaternion` كل فريم!**

---

## 2. الدهاليز تحت الكبوت (Under the Hood)

### أ) رحلة النقطة في الـ Vertex Shader (الـ MVP Pipeline)
في كل فريم، الـ Vertex Shader في Three.js بيحسب مكان كل نقطة على الشاشة بالمعادلة الذهبية دي:

```glsl
gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
```

```text
Local Space        World Space         View (Camera) Space       Clip Space / NDC         Screen (Pixels)
(نقط الـ Mesh) ──► (modelMatrix) ──► (viewMatrix =            ──► (projectionMatrix)  ──► (Viewport
                                     camera.matrixWorldInverse)    [-1, 1]³ مكعب           width x height)
```

#### ⚠️ قاعدة ذهبية في Three.js:
- نظام الإحداثيات في Three.js هو **Right-Handed Coordinate System**: الـ `+X` يمين، الـ `+Y` فوق، والـ `+Z` خارج من الشاشة في وشك.
- الكاميرا افتراضياً محطوطة عند `(0, 0, 0)` وباصة ناحية **`-Z`**. عشان كده لما بتعمل `camera.position.z = 5` بتشوف المكعب اللي عند `(0, 0, 0)` قدامك!
- **تعديل مكان/دوران الكاميرا** (`position`, `rotation`, `quaternion`) بيتحدّث أوتوماتيك في `matrixWorldInverse` كل فريم لأن `camera.matrixAutoUpdate = true`.
- **لكن تعديل خصائص العدسة** (`fov`, `aspect`, `near`, `far`, `zoom`, `left/right/top/bottom`) **مبيحدّثش `projectionMatrix` تلقائياً** (توفيراً للحسابات)! لازم تنادي بنفسك:
  ```js
  camera.updateProjectionMatrix();
  ```

---

### ب) أنواع الكاميرات: `PerspectiveCamera` vs `OrthographicCamera`

#### 1. `PerspectiveCamera(fov, aspect, near, far)` — محاكاة عين الإنسان
بتعمل **Frustum** على شكل هرم مقطوع الرأس (الأجسام القريبة تبان كبيرة والبعيدة تبان صغيرة).

```text
                far plane
             ┌─────────────┐
            /               \
           /  Viewing        \   ← الأجسام هنا بتترسم
          /    Frustum        \
         ┌─────────────────────┐
         │     near plane      │
          \                   /
           \    fov (رأسي)   /
            \       │       /
             \      ▼      /
              ● Camera (0,0,0)
```

تفاصيل مهندس Senior لازم يعرفها عن الـ 4 باراميترات:
- **`fov` (Field of View):** دي الزاوية **الرأسية (Vertical FOV)** بالدرجات، **مش الأفقية**!
  - القيم الطبيعية المريحة للعين: `45` إلى `75` درجة.
  - أكبر من `90` بيعمل تشوّه (Fish-eye distortion) عند الأطراف.
  - أقل من `30` بيدي إحساس عدسة Telephoto (بيسطّح العمق).
  - *معلومة دهليزية:* بما إن الـ `fov` رأسي، فكل ما الشاشة تعرض (Ultrawide)، المشهد بيكشف مساحة أكبر يمين وشمال، أما لو الشاشة بالطول (موبايل)، الجوانب بتتقص! لو عايز الـ Horizontal FOV يفضل ثابت على الموبايل، بتحتاج تحسب الـ Vertical FOV ديناميكياً من الـ `aspect`.
- **`aspect`:** نسبة العرض للطول (`window.innerWidth / window.innerHeight`). لو مش مطابقة لأبعاد الـ Canvas، المشهد هيتمط أو يتضغط.
- **`near` و `far` — وفخ الـ Depth Buffer (Z-Fighting)!**
  دي من أهم الدهاليز في كل الـ 3D Graphics:
  الـ GPU بيستخدم **Depth Buffer (Z-Buffer)** (عادةً 24-bit) عشان يعرف أي بيكسل قدام التاني.
  في الـ `PerspectiveCamera`، توزيع دقة الـ Z-Buffer **مش خطي (Non-Linear)**؛ ده بيتوزع بعلاقة عكسية مع العمق ($1/z$)!

  النتيجة الصادمة:
  - لو خليت `near = 0.0001` و `far = 100000`، حوالي **90% أو أكتر من دقة الـ Z-Buffer بتتهدر بين `0.0001` و `0.001`**!
  - باقي الـ `99999.999` وحدة بيتخانقوا على فتافيت Bits!
  - النتيجة؟ سطحين قريبين من بعض (زي سجادة على أرضية، أو لوجو على حيطة) بياخدوا نفس قيمة الـ Depth بالظبط، فالـ GPU بيتلخبط مين قدام مين ويحصل **Z-Fighting** (رعشة وتداخل بشع بين السطحين!).
  - **الحل الهندسي الصح:**
    1. خلّي الـ `near` **أكبر قيمة ممكنة** مشهدك يسمح بيها (مثلاً `0.1` أو `0.5` أو `1` بدل `0.0001`).
    2. خلّي الـ `far` **أصغر قيمة ممكنة** تغطي مشهدك (مثلاً `100` أو `1000` بدل `1e6`).
    3. لو بتبني مشهد فضاء ضخم جداً (من مسمار قدام الكاميرا لكوكب على بُعد ملايين الكيلومترات) ومضطر لمدى عملاق، ساعتها بس استخدم `logarithmicDepthBuffer: true` في الـ `WebGLRenderer` (مع العلم إنه بيزوّد شغل بسيط على الـ Fragment Shader وبيعطل بعض تحسينات الـ Early-Z في الهاردوير).

---

#### 2. `OrthographicCamera(left, right, top, bottom, near, far)` — الرسم الهندسي والـ Isometric
الـ Frustum هنا عبارة عن **صندوق (Box)** أشعته متوازية تماماً — الخطوط المتوازية بتفضل متوازية للأبد ومفيش إحساس بالبُعد (المكعب اللي على بُعد 5 متر حجمه على الشاشة نفس حجم المكعب اللي على بُعد 500 متر!).
- **استخداماتها:** ألعاب الـ Isometric/Strategy، تطبيقات الـ CAD والهندسة المعمارية، الـ 2D UI Overlays، وكمان الـ `DirectionalLight` بيستخدم `OrthographicCamera` تحت الكبوت لحساب الظلال (Shadow Maps)!
- **إزاي تضبط أبعادها صح عشان متتمطش مع الـ Resize:**
  ```js
  const frustumSize = 10; // ارتفاع المساحة المرئية بوحدات العالم
  const aspect = window.innerWidth / window.innerHeight;

  const camera = new THREE.OrthographicCamera(
    (-frustumSize * aspect) / 2, // left
    ( frustumSize * aspect) / 2, // right
      frustumSize / 2,           // top
     -frustumSize / 2,           // bottom
    0.1,                         // near
    1000                         // far
  );
  ```
- **الفرق الجوهري في الـ Zoom:**
  - في الـ `PerspectiveCamera`: لو قرّبت الكاميرا (`position.z` يقل) الشكل بيكبر (وتأثير المنظور بيزيد)، ولو زودت `camera.zoom` (مع `updateProjectionMatrix()`) الشكل بيكبر كأنك بتزوم بعدسة كاميرا (من غير ما تتحرك من مكانك).
  - في الـ `OrthographicCamera`: لو قرّبت `camera.position.z`، **حجم الشكل مش هيكبر ولا مللي!** (لحد ما يعدي الـ `near` ويختفي!). الزوم الحقيقي في الـ Orthographic بيحصل فقط عن طريق **`camera.zoom`** + `camera.updateProjectionMatrix()` (أو تصغير `left/right/top/bottom`).

---

#### 3. كاميرات متخصصة أخرى في Three.js (للعلم بالشيء)
- **`CubeCamera`:** 6 كاميرات `PerspectiveCamera` بزاوية `90°` في الـ 6 اتجاهات بترندر المشهد جوه `WebGLCubeRenderTarget` عشان تعمل **انعكاسات ديناميكية حقيقية (Dynamic Environment Maps)** على الأسطح اللامعة!
- **`ArrayCamera`:** مصفوفة كاميرات بتترسم في نفس الـ Canvas (مفيدة للـ Split-Screen أو Multi-View CAD Editors).
- **`StereoCamera`:** كاميرتين (عين يمين وعين شمال) للـ VR والـ Anaglyph 3D.

---

### ج) دهاليز الدوران: `lookAt`، `up`، الـ Euler Angles و الـ Gimbal Lock، والـ Quaternions

1. **`camera.lookAt(target)` و الـ `up` Vector:**
   لما تنادي `camera.lookAt(x, y, z)`، Three.js بيبني مصفوفة دوران للكاميرا باستخدام الـ **Cross Product** بين اتجاه النظر (`forward`) ومتجه اسمه `camera.up` (افتراضياً `(0, 1, 0)`).
   - **الفخ الخفي:** لو الكاميرا بصّت **لفوق بالظبط `(0, 1, 0)`** أو **لتحت بالظبط `(0, -1, 0)`**، بيبقى اتجاه النظر موازي لـ `camera.up`، فالـ Cross Product بيساوي صفر! وساعتها الكاميرا بتعمل **Flip مفاجئ بـ 180 درجة**.
2. **الـ `Euler` Order و الـ Gimbal Lock (مهم جداً للـ FPS Cameras):**
   افتراضياً في Three.js، ترتيب الدوران `camera.rotation.order` هو **`'XYZ'`**.
   لو بتعمل كاميرا First-Person (بتبص يمين/شمال بالـ `Y` وفوق/تحت بالـ `X`):
   - مع `'XYZ'`: لما تلف الكاميرا على `X` وبعدين `Y`، الكاميرا بتبتدي **تميل بزاوية (Roll)** كأنك طيارة بتقلب!
   - **الحل:** دايماً في كاميرات الـ FPS غيّر الترتيب لـ **`'YXZ'`**:
     ```js
     camera.rotation.order = 'YXZ'; // لف حوالين العالم Y الأول (Yaw)، وبعدين ارفع/نزّل راسك X (Pitch)
     ```
3. **الـ `Quaternion`:**
   تحت الكبوت، Three.js بيخزن كل دورانات الـ `Object3D` والـ `Camera` كـ **Quaternion** (`x, y, z, w`) لأنه مفيهوش Gimbal Lock وتقدر تعمل بيه انتقال ناعم بين اتجاهين باستخدام `camera.quaternion.slerp(targetQuat, alpha)`.

---

### د) الـ Controls تحت الكبوت: إزاي `OrbitControls` شغّال فعلياً؟

كل الـ Controls موجودة في `three/addons/controls/...` (مش جوه `THREE` core) عشان تقدر تعملها Tree-shaking لو مش محتاجها:
```js
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
```

#### 1. رياضيات `OrbitControls` (الإحداثيات الكروية — Spherical Coordinates)
`OrbitControls` مش بيحرك الكاميرا بـ `x, y, z` عشوائياً؛ هو بيخزن **نقطة مركز** اسمها **`controls.target`** (افتراضياً `(0, 0, 0)`).
وفي كل حركة ماوس:
1. بيحسب المتجه `offset = camera.position - controls.target`.
2. بيحوّله لـ **إحداثيات كروية (`THREE.Spherical`)**:
   - **`radius`:** المسافة بين الكاميرا والـ `target` (الـ Zoom/Dolly بالـ Scroll بيغيّر الـ `radius` ده في Perspective، أو بيغيّر `camera.zoom` في Orthographic).
   - **`theta` (Azimuth Angle):** الزاوية الأفقية حوالين محور الـ `Y` (سحب الماوس يمين/شمال).
   - **`phi` (Polar Angle):** الزاوية الرأسية من فوق (`0` = فوق بالظبط، `Math.PI / 2` = مستوى الأفق، `Math.PI` = تحت بالظبط).
3. بيقيّد `phi` بين `minPolarAngle` و `maxPolarAngle` (وبعدها بيعمل clamp بعيد عن `0` و `π` بفرق صغير زي `0.000001` **عشان يمنع فخ انقلاب الـ `lookAt` عند القطبين!**).
4. بيحوّل الـ Spherical تاني لـ `(x, y, z)`، يضيفها على `controls.target`، ويحدّث `camera.position`، **وفي الآخر ينادي `camera.lookAt(controls.target)`**!

```text
             +Y (phi = 0)
              │   ● Camera
              │  /│
              │ / │ radius
          phi │/  │
              ●───┼─────────► +X
         target  /  theta
                /
              +Z
```

#### 2. الـ Damping (النعومة والقصور الذاتي) — وسر `controls.update(delta)`
لما تفعّل:
```js
controls.enableDamping = true;
controls.dampingFactor = 0.05;
```
الـ `OrbitControls` بدل ما يطبّق كل الـ `sphericalDelta` مرة واحدة، بيطبّق نسبة صغيرة منه كل فريم (`dampingFactor`) ويقلل الباقي تدريجياً (Exponential Decay).
- **لازم** تنادي `controls.update()` في كل فريم جوه الـ Animation Loop، وإلا الحركة هتتجمد أو متكملش!
- **معلومة Senior عن الـ Frame Rate:** على شاشة `144Hz` الـ `update()` بيتنادى أكتر من ضعف شاشة `60Hz`، فلو نادت `controls.update()` من غير `deltaTime` الـ Damping هيبقى أسرع وأقسى على الشاشات السريعة! في إصدارات Three.js الحديثة (`r155+`) تقدر تمرر `delta` بالثواني: `controls.update(delta)` عشان النعومة تبقى متطابقة على كل الشاشات.

#### 3. الـ Panning (`screenSpacePanning`)
- `screenSpacePanning = true` (الافتراضي في `OrbitControls`): السحب بزر الماوس اليمين بيحرّك الكاميرا والـ `target` موازي لمستوى الشاشة (فوق/تحت/يمين/شمال).
- `screenSpacePanning = false` (الافتراضي في `MapControls`): السحب بيحرّك الكاميرا والـ `target` موازي للأرضية (مستوى `XZ`) — ممتاز للخرائط والمشاهد المعمارية وألعاب الـ RTS!

#### 4. خريطة سريعة لباقي الـ Controls في Three.js:

| الـ Control | الاستخدام المثالي | ملاحظة تحت الكبوت |
| :--- | :--- | :--- |
| **`OrbitControls`** | استعراض منتج/موديل 3D حوالين نقطة مركز | بيستخدم Spherical Coordinates ومبيسمحش بالشقلبة فوق القطبين |
| **`MapControls`** | خرائط، مدن، معمار، ألعاب RTS | وارث من `OrbitControls` مع `screenSpacePanning = false` وتبديل أزرار الماوس (الشمال Pan واليمين Rotate) |
| **`TrackballControls`** | فحص موديل 3D طبي/هندسي بحرية 360° كاملة | بيستخدم **Quaternions** فبيقدر يلف فوق القطبين ويتشقلب براحته من غير Gimbal Lock أو Flip |
| **`PointerLockControls`** | ألعاب FPS (First-Person) | بيستخدم Browser **Pointer Lock API** (بيخفي الماوس) وبيعتمد على `Euler('YXZ')`، و*مش* بيعمل حركة WASD أوتوماتيك — إنت اللي بتكتبها |
| **`FlyControls`** | محاكاة طيران / مركبات فضائية | حركة حرة في الـ 6 درجات حرية (6-DOF: Pitch, Yaw, Roll + Move) |
| **`TransformControls`** | تحريك/تدوير/تكبير Objects جوه المشهد (زي Blender Gizmo) | ده بيحرك **Meshes** مش الكاميرا، ولازم توقف `OrbitControls` مؤقتاً أثناء السحب! |

> **نصيحة Production من واقع الشغل:**
> لو بتبني تطبيق حقيقي محتاج فيه انتقالات سينمائية ناعمة للكاميرا (`flyTo`، `fitToBox`، `setLookAt` بـ transition مع احترام تدخّل المستخدم)، الـ `OrbitControls` المدمج بيحتاج شغل يدوي كتير؛ ساعتها مكتبة **[camera-controls](https://github.com/yomotsu/camera-controls)** (بتاعة yomotsu) هي المعيار الذهبي في الـ Production ومبنية مخصوص فوق Three.js.

---

### هـ) حيلة الـ Camera Rig (وضع الكاميرا جوه `Object3D` / `Group`)
بما إن `Camera` وارث من `THREE.Object3D`، تقدر تحطه كـ Child جوه `THREE.Group`:
- مفيد جداً لو عاوز تعمل **Camera Shake** (تهز الكاميرا محلياً بينما الـ Rig بيتبع اللاعب)، أو تعمل **Dolly + Crane** زي كاميرات السينما.
- **تحذير مهم:** لو هتستخدم `OrbitControls` مع الكاميرا، خلي الكاميرا مباشرة في الـ Root (أو متعملش Transform معقد للـ Parent بتاعها)، لأن `OrbitControls` بيحسب `position` الكاميرا و `lookAt` بافتراض إنها في نفس الـ Coordinate Space بتاع الـ `target`!

---

## 3. أشهر الفخاخ والـ Bugs الحقيقية (✅ الصح و ❌ الغلط)

### فخ 1: تعديل `aspect` أو `fov` أو `zoom` من غير `updateProjectionMatrix()`
```js
// ❌ غلط: لما تصغّر أو تكبّر الويندو، المشهد هيتمط ومش هيتصلح!
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ✅ صح: لازم تعيد حساب مصفوفة الإسقاط + تحدّث الـ pixelRatio
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix(); // ⚠️ أساسي جداً!
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});
```

---

### فخ 2: مناداة `camera.lookAt()` في وجود `OrbitControls`
```js
// ❌ غلط: OrbitControls.update() بينادي camera.lookAt(controls.target) كل فريم
// وهيمسح اللي إنت عملته فوراً!
camera.position.set(10, 5, 10);
camera.lookAt(5, 2, 0);

// ✅ صح: عدّل controls.target وبعدين نادي controls.update()
camera.position.set(10, 5, 10);
controls.target.set(5, 2, 0);
controls.update();
```

---

### فخ 3: تفعيل `enableDamping = true` ونسيان `controls.update()` في الـ Loop
```js
// ❌ غلط: الـ Damping مش هيشتغل أصلاً أو الحركة هتقف في نص الطريق!
controls.enableDamping = true;
function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}

// ✅ صح: نادي controls.update(delta) في كل فريم قبل الـ render
controls.enableDamping = true;
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  controls.update(delta);
  renderer.render(scene, camera);
}
```

---

### فخ 4: الـ Z-Fighting بسبب `near` صغير جداً و `far` ضخم جداً
```js
// ❌ غلط: 99% من دقة الـ Depth Buffer اتهدرت قدام الكاميرا مباشرة -> الأسطح هترعش!
const camera = new THREE.PerspectiveCamera(60, aspect, 0.0001, 1000000);

// ✅ صح: اضغط الـ Frustum على قد مشهدك الحقيقي بس
const camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 1000);
```

---

### فخ 5: محاولة عمل Zoom في `OrthographicCamera` بتغيير `position.z`
```js
// ❌ غلط: الأشعة متوازية، تقريب الكاميرا مش هيكبّر الشكل (بس هيقصّه لما يعدي الـ near)!
orthoCamera.position.z -= 2;

// ✅ صح: غيّر camera.zoom ونادي updateProjectionMatrix()
orthoCamera.zoom = 2.0;
orthoCamera.updateProjectionMatrix();
```

---

### فخ 6: الكاميرا عند نفس نقطة الـ `target` بالظبط (`radius = 0`)
```js
// ❌ غلط: الكاميرا افتراضياً عند (0,0,0) و controls.target عند (0,0,0)!
// المسافة = 0 فالدوران والزوم بالـ OrbitControls هيبوظوا ومش هيتحركوا!
const camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 100);
const controls = new OrbitControls(camera, renderer.domElement);

// ✅ صح: ابعد الكاميرا عن الـ target الأول (ولو بمسافة صغيرة جداً لو عاوز 360° viewer)
camera.position.set(0, 2, 5);
const controls = new OrbitControls(camera, renderer.domElement);
controls.update();
```

---

### فخ 7: دوران كاميرا FPS بـ `Euler` Order الافتراضي (`'XYZ'`)
```js
// ❌ غلط: مع 'XYZ' لما تبص فوق وتلف يمين الكاميرا بتميل وتدور على جنبها!
camera.rotation.y -= mouseDX * 0.002;
camera.rotation.x -= mouseDY * 0.002;

// ✅ صح: اضبط order = 'YXZ' واقفل الـ Pitch بين -90° و +90°
camera.rotation.order = 'YXZ';
camera.rotation.y -= mouseDX * 0.002;
camera.rotation.x = THREE.MathUtils.clamp(
  camera.rotation.x - mouseDY * 0.002,
  -Math.PI / 2,
   Math.PI / 2
);
```

---

### فخ 8: استخدام `OrbitControls` مع `TransformControls` من غير فصل بينهم
```js
// ❌ غلط: أول ما تمسك سهم الـ TransformControls عشان تحرك مكعب، الكاميرا كلها بتلف معاك!
const orbit = new OrbitControls(camera, renderer.domElement);
const transform = new TransformControls(camera, renderer.domElement);

// ✅ صح: اقفل OrbitControls لحظياً أثناء السحب على الـ Gizmo
transform.addEventListener('dragging-changed', (event) => {
  orbit.enabled = !event.value;
});
```

---

### فخ 9: نسيان `controls.dispose()` في React / SPAs (Memory Leak & Zombie Events)
```js
// ❌ غلط: لما الـ Component يتعمله Unmount، الـ pointer و wheel listeners بتفضل شغالة في الخلفية!

// ✅ صح: نضّف الـ Controls دايماً في الـ cleanup
useEffect(() => {
  const controls = new OrbitControls(camera, renderer.domElement);
  return () => {
    controls.dispose();
  };
}, []);
```

---

## 4. ملخص القواعد الذهبية (Cheat Sheet)

- **الـ Mental Model:** الكاميرا = `viewMatrix` (مقلوب مكانها) + `projectionMatrix` (العدسة). والـ Controls = DOM Event Listeners بتعدّل الكاميرا كل فريم.
- **`updateProjectionMatrix()`:** إلزامية بعد أي تعديل في `fov`، `aspect`، `near`، `far`، `zoom`، أو `left/right/top/bottom`.
- **تجنّب Z-Fighting:** خلّي `near` أكبر ما يمكن (مثلاً `0.1` أو `0.5`) و `far` أصغر ما يمكن على قد مشهدك — الـ Depth Buffer غير خطي ($1/z$).
- **`fov` رأسي مش أفقي:** خد بالك على شاشات الموبايل العمودية إن الجوانب هتتقص لو محسبتش الـ aspect صح.
- **الـ Zoom في `OrthographicCamera`:** بيحصل بـ `camera.zoom` + `updateProjectionMatrix()`، مش بتحريك `position.z`.
- **`OrbitControls` & `target`:** متستعملش `camera.lookAt()` مع `OrbitControls` — عدّل `controls.target` ونادي `controls.update()`.
- **الـ Damping والحدود:** لو `enableDamping = true` لازم `controls.update(delta)` في الـ Animation Loop. ودايماً قيّد المستخدم بـ `minDistance`, `maxDistance`, و `maxPolarAngle = Math.PI / 2 - 0.05` عشان مينزلش تحت الأرضية!
- **FPS Cameras:** دايماً `camera.rotation.order = 'YXZ'` + Clamp للـ `rotation.x`.
- **تنظيف الـ DOM Events:** دايماً نادي `controls.dispose()` عند إزالة المشهد، وافصل `orbit.enabled` أثناء استخدام `TransformControls`.
