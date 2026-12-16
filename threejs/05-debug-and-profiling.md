# Debugging, Debug UI & Profiling في Three.js (دليل الاحتراف)

في تطوير الويب العادي (DOM / React)، لما عنصر بيختفي بتفتح **Inspect Element** فتشوف الـ CSS والـ HTML فوراً، ولما داتا بتبوظ بتحط `console.log()` أو Breakpoint.
لكن أول ما تدخل عالم **Three.js و WebGL**، كل اللي جوه الـ `<canvas>` بالنسبة للمتصفح هو **صندوق أسود مصمت**! مفيش شجرة عناصر تفحصها بالماوس، ومفيش `console.log()` جوه كارت الشاشة، وأي غلطة صغيرة في مصفوفة أو Normal أو مقياس بتخلي الشاشة سودا تماماً من غير ولا رسالة Error واحدة!

النهارده هنتعلم إزاي المهندسين الكبار (Senior / Staff Graphics Engineers) بيبنوا "لوحة قيادة وأشعة مقطعية" للمشهد بتاعهم: من الـ **Debug UI (`lil-gui`)**، للـ **Visual Helpers**، لقراءة عدادات الـ **VRAM والـ Draw Calls (`renderer.info`)**، لحد تشريح الفريم بـ **`Spector.js`** وتصحيح الـ **GLSL Shaders**.

---

## 1. الـ Mental Model: الـ GPU "صندوق أسود غير متزامن" — ومينفعش تسوق طيارة من غير عدادات!

عشان تفهم ليه الـ Debugging في الـ 3D مختلف جذرياً، حط الـ 3 حقائق دول في دماغك:

1. **الـ `console.log()` جوه الـ Animation Loop عدوّك الأول:**
   دالة `animate()` بتشتغل **60 لـ 144 مرة في الثانية**. لو طبعت `console.log(mesh.position)` جواها، المتصفح بيضطر ينسخ ويجمّد الكائنات في الذاكرة ويعمل Render لنص الكونسول عشرات المرات في الثانية — النتيجة إن المتصفح نفسه بيهنّج ويديك قراءات أداء مزيّفة تماماً!
2. **الفصل بين الـ CPU والـ GPU:**
   الجافاسكريبت بيبعت أوامر الرسم في طابور (**Command Buffer**) ويمشي يكمل شغله فوراً من غير ما يستنى كارت الشاشة يخلص رسم! فعادي جداً الكود بتاعك ميرميش أي Exception، بينما الـ GPU بيرسم المكعب ورا الكاميرا، أو بحجم `10000` فالكاميرا جواه ومعموله Back-face culling، أو بيحرق `90%` من طاقته في Overdraw إنت مش شايفه!
3. **الـ 3D فن ورياضيات محتاجة التعديل الحيّ (Live Tweaking):**
   مستحيل تظبط مكان إضاءة، أو درجة لون متوافقة مع الـ Tone Mapping، أو سرعة موجة في Shader عن طريق (تعديل الكود ← حفظ ← Reload ← تفرج) 200 مرة!

عشان كده منظومة الـ Debugging الاحترافية في Three.js مبنية على **4 أعمدة أساسية**:
- **العمود 1: Debug UI (`lil-gui` / `Tweakpane` / `Leva`)** ← للتحكم اللحظي في الأرقام والألوان والـ Shaders.
- **العمود 2: Visual Helpers** ← لتحويل المتجهات والكاميرات المخفية لخطوط مرئية في المشهد.
- **العمود 3: GPU Telemetry (`renderer.info` & `stats-gl`)** ← لمراقبة الـ VRAM Leaks، الـ Draw Calls، ووقت الـ CPU مقابل الـ GPU.
- **العمود 4: Frame & Shader Inspection (`Spector.js` & RGB Debugging)** ← لتشريح كل Draw Call وتصحيح الـ GLSL.

---

## 2. الدهاليز تحت الكبوت (Under the Hood)

### أ) الـ Debug UI (`lil-gui`) تحت الكبوت: المراجع، فخ الألوان، وإعادة بناء الـ Geometry!

المعيار الأشهر في Vanilla Three.js هو مكتبة **`lil-gui`** (الوريث الحديث الخفيف لـ `dat.GUI` القديمة، وموجودة جاهزة حتى جوه `three/addons/libs/lil-gui.module.min.js` أو كحزمة مستقلة `npm i lil-gui`). *(بدائل ممتازة: **`Tweakpane`** لو محتاج أزرار تحكم 2D/Graphs، و **`Leva`** لو شغّال React Three Fiber).*

#### 1. إزاي `gui.add(object, 'property')` بيشتغل في الجافاسكريبت؟
لما بتكتب:
```js
gui.add(mesh.position, 'y', -3, 3, 0.01).name('Elevation');
```
ليه معملناش `gui.add(mesh.position.y)` علطول؟
لأن في JavaScript، الأرقام والنصوص (**Primitives**) بتتبعت بالـ **Value** مش بالـ **Reference**! لو بعتّ `mesh.position.y`، المكتبة هيوصلها الرقم `0` ومش هتعرف الرقم ده بتاع مين أصلاً.
عشان كده `lil-gui` بتستلم **(مرجع الكائن `object` + اسم الخاصية كـ String `'y'`)**، ومع كل حركة للـ Slider بتنفذ تحت الكبوت: `object['y'] = newValue`!

> **النتيجة العملية:** لو عندك متغير خاص بيك أو دالة زرار (زي `spin()` أو `waveSpeed`) مش جوه كائن من كائنات Three.js، بتحطهم جوه كائن وسيط موحد اسمه **`debugObject = {}`**.

#### 2. الفخ الأشهر في Three.js الحديث: `gui.addColor()` والـ `Linear-sRGB`!
من أول Three.js `r152+`، نظام إدارة الألوان (`THREE.ColorManagement.enabled = true`) بقى شغال افتراضياً:
- لما تكتب `new THREE.MeshStandardMaterial({ color: '#ff6030' })`، الكلاس `THREE.Color` بيفهم إن النص ده جاي من عالم الويب (**sRGB**)، فبيحوّله فوراً ويخزّن الأرقام الداخلية `.r, .g, .b` بالصيغة الفيزيائية الخطية (**Linear-sRGB**)!
- الكارثة بتحصل لما تكتب `gui.addColor(material, 'color')` مباشرة!
  `lil-gui` بتستخدم `<input type="color">` بتاع المتصفح اللي بيشتغل بـ **sRGB**، فلما تقرأ `.r, .g, .b` الخطية بتعرضلك في الـ Picker لون غلط تماماً، ولما تغير اللون بتكتبه مباشرة من غير تحويل، فتنسخ كود الـ Hex من الـ GUI تحطه في الكود بتاعك تلاقي اللون طلع مختلف خالص في المشهد!

- **الحل الهندسي النظيف (ربط اللون عبر `debugObject` أو `SRGBColorSpace`):**
  ```js
  const debugObject = {
    color: '#ff6030'
  };

  const material = new THREE.MeshStandardMaterial({ color: debugObject.color });

  gui.addColor(debugObject, 'color').onChange((value) => {
    // .set() بتفهم إن النص sRGB وتحوله لـ Linear أوتوماتيك تحت الكبوت!
    material.color.set(value);
  });
  ```

#### 3. ليه مينفعش تعدّل أبعاد الـ Geometry (`width`, `subdivisions`) مباشرة بـ `gui.add`؟
خصائص زي `boxGeometry.parameters.width` هي مجرد **نسخة تذكارية للقراءة فقط** اتسجلت لحظة إنشاء المكعب! تعديلها مش هيحرّك بايت واحد في مصفوفة الـ `Float32Array` اللي اترفعت للـ GPU!
عشان تغيّر عدد التقسيمات (`widthSegments`) بالـ Slider:
1. لازم تستخدم حدث **`.onFinishChange()`** (بيتنفذ مرة واحدة لما تسيب الماوس) بدل `.onChange()` (اللي هيتنفذ عشرات المرات في الثانية وإنت بتسحب!).
2. **لازم تمسح الـ Geometry القديمة من الـ VRAM الأول بـ `mesh.geometry.dispose()`** قبل ما تركّب الجديدة!

#### 4. بوابة الـ `#debug` السرية للـ Production!
متشيلش كود الـ Debug UI قبل الـ Deploy وبعدين ترجع تكتبه لما يظهر Bug على السيرفر! اربطه بالـ URL Hash:
```js
import GUI from 'lil-gui';

if (window.location.hash === '#debug') {
  const gui = new GUI({ title: 'Scene Controls', width: 320 });
  // ضيف كل أدوات التحكم هنا...
  // وتقدر تخفيه وتظهره بزرار H من الكيبورد:
  window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'h') gui.show(gui._hidden);
  });
}
```
كده الموقع نضيف 100% للمستخدم العادي، وأي وقت تحط `#debug` في آخر الرابط على الـ Production تفتح لوحة التحكم الكاملة بتاعتك!

---

### ب) الـ Visual Helpers: حوّل الرياضيات المخفية لخطوط قدام عينك!

قاعدة الألوان الثابتة في كل برامج الـ 3D والـ Helpers: **`RGB = XYZ`**
(**R**ed = محور **`X`**، **G**reen = محور **`Y`**، **B**lue = محور **`Z`**).

| الـ Helper | بيكشفلك إيه بالظبط؟ | تركة تحت الكبوت |
| :--- | :--- | :--- |
| **`AxesHelper(size)`** | نقطة الأصل `(0,0,0)` واتجاه المحاور التلاتة الموجبة | تقدر تضيفه كـ Child جوه أي `Mesh` (`mesh.add(new THREE.AxesHelper(1))`) عشان تشوف محاوره المحلية هو وهو بيلف! |
| **`GridHelper(size, div)`** | شبكة على مستوى الأرضية `XZ` | بيفضح فوراً هل الموديل اللي محمله من Blender حجمه `100` متر ولا `0.01` مللي وهل رجلين الشخصية غرقانة تحت الأرض |
| **`CameraHelper(cam)`** | بيرسم هرم/صندوق الرؤية (**Frustum**) لأي كاميرا | **أهم أداة لتصليح الظلال!** مررله `directionalLight.shadow.camera` وهتشوف بعينك ليه الظل مقطوع أو جودته مكسّرة! |
| **`DirectionalLightHelper` / `SpotLightHelper` / `PointLightHelper`** | مكان مصدر الإضاءة واتجاه شعاعه | لو عدلت `spotLight.angle` أو `target` أو `camera.far` جوه الكود، لازم تنادي **`helper.update()`** عشان الرسمة تتحدث! |
| **`BoxHelper(mesh)` / `Box3Helper`** | الصندوق المحيط الفعلي بالمجسم | ممتاز لكشف مشاكل الـ **Raycasting** والـ **Frustum Culling** ومشاكل نقطة الـ Pivot المرحّلة بعيد عن المجسم |
| **`VertexNormalsHelper`** *(من `addons`)* | بيرسم سهم خارج من كل Vertex يوضح اتجاه الـ `normal` | لو الإضاءة طالعة سودا أو معكوسة على وش معين، ده هيكشفلك فوراً إن الـ Normals مقلوبة لجوه! |

---

### ج) الصندوق الأسود للأداء والذاكرة: `renderer.info` و `stats-gl`!

الكائن **`renderer.info`** هو أهم لوحة تشخيص مدمجة جوه Three.js بدون أي مكتبات خارجية:

```text
renderer.info
 ├── memory
 │    ├── geometries  ◄── عدد الـ BufferGeometries المحجوزة حالياً في الـ VRAM
 │    └── textures    ◄── عدد الـ WebGLTextures المحجوزة حالياً في الـ VRAM
 ├── render
 │    ├── calls       ◄── عدد الـ Draw Calls في الفريم! (أهم رقم للأداء على الإطلاق!)
 │    ├── triangles   ◄── إجمالي المثلثات اللي اترسمت
 │    ├── points      ◄── إجمالي النقاط
 │    └── lines       ◄── إجمالي الخطوط
 └── programs         ◄── مصفوفة كل الـ GLSL Shader Programs المترجمة في الكارت
```

#### 1. إزاي تصطاد الـ VRAM Memory Leak في 5 ثواني؟
افتح الصفحة، اتنقل بين المشاهد أو بدّل الموديلات كذا مرة، وراقب `renderer.info.memory.geometries` و `textures`.
لو الرقم بيفضل **يزيد ومبيرجعش ينزل أبداً** (مثلاً `12 → 24 → 36 → 48`) = إنت رسمياً نسيت تنادي `.dispose()` والموقع هيعمل Crash على الموبايل بعد دقيقتين!

#### 2. فخ الـ Draw Calls (`renderer.info.render.calls`) وأرقام الـ Production:
كارت الشاشة يقدر يرسم **مليون مثلث في Draw Call واحدة** وهو مرتاح، لكنه يشرق ويهنّج لو رسمت **2000 مكعب صغير في 2000 Draw Call منفصلة**! لأن كل Draw Call فيها تجهيز وتبديل حالة (State Switch) بين الـ CPU والـ GPU.
- **الميزانية الذهبية للأداء (60 FPS):**
  - **الموبايل:** استهدف أقل من **`50 - 100` Draw Call** (وأقل من `100K - 300K` مثلث).
  - **الديسكتوب:** استهدف أقل من **`200 - 500` Draw Call** (وأقل من `1M - 2M` مثلث).
  - لقيت الـ Draw Calls عالية لنفس الشكل المتكرر (شجر، طوب، كراسي)؟ حوّلهم فوراً لـ **`InstancedMesh`** أو **`BatchedMesh`** (هتنزل من 1000 Draw Call لـ **Draw Call واحدة**!).

#### 3. الفخ الخفي لـ `renderer.info.autoReset` مع الـ Post-Processing!
افتراضياً `renderer.info.autoReset = true`، يعني Three.js **بيصفّر العداد مع كل نداء لـ `renderer.render()`**!
لما تستخدم `EffectComposer` (عشان تعمل Bloom أو Anti-aliasing)، الفريم الواحد بيتكون من 4 أو 5 تمريرات رسم ورا بعض، وآخر تمريرة (`OutputPass`) بترسم مجرد مستطيل واحد بحجم الشاشة!
فلو قرأت `renderer.info.render.calls` في آخر الفريم، هيطلعلك **`1`** وتفرح، بينما المشهد الحقيقي في أول تمريرة سحب `900` Draw Call!
- **الحل الإلزامي مع تعدد التمريرات:**
  ```js
  renderer.info.autoReset = false;

  function animate() {
    renderer.info.reset(); // صفّر العداد بنفسك مرة واحدة في بداية الفريم!
    composer.render();
    // دلوقتي renderer.info.render.calls شايل المجموع الحقيقي لكل التمريرات والظلال!
  }
  ```

#### 4. الفرق الجوهري بين `stats.js` الكلاسيكي و `stats-gl` الحديث:
- **`stats.js`:** بيقيس وقت الجافاسكريبت (`CPU ms`) والـ `FPS` بس. لو المشكلة في Fragment Shader تقيل جداً على كارت الشاشة (**GPU-Bound**)، ممكن تلاقي `CPU` واخد `1ms` بس بينما الفريم ريت واقع لـ `20 FPS` وتقعد تلف حوالين نفسك!
- **`stats-gl`:** بيستغل إضافة WebGL2 (`EXT_disjoint_timer_query_webgl2`) فيعرضلك 3 عدادات حقيقية جنب بعض: **`FPS` + `CPU ms` + `GPU ms`**! بلمحة واحدة بتعرف العطلة في كود الجافاسكريبت والفيزياء، ولا في الشيدرات والـ Pixels Overdraw!

---

### د) تشريح الفريم بـ `Spector.js` وتصحيح الـ GLSL Shaders

#### 1. أداة `Spector.js` (جهاز الأشعة المقطعية للـ WebGL)
سواء كـ Chrome Extension أو حزمة NPM، لما تدوس زرار التسجيل في **`Spector.js`**، بيلتقط فريم واحد كامل ويفتحهولك Draw Call ورا Draw Call كأنك بتتفرج على المشهد وهو بيتبني طوبة طوبة:
- هتشوف خرائط الـ Shadow Maps اترسمت إزاي الأول.
- هتشوف هل فيه مجسم مستخبي ورا حيطة ولسه بيترسم على الفاضي.
- هتشوف قيم كل الـ `Uniforms`، والـ `Textures` المربوطة، وكود الـ GLSL النهائي بعد ما Three.js فك كل الـ `#include` والـ `#define`!

#### 2. إزاي تعمل `console.log` جوه الـ Shader؟ (Visual RGB Debugging)
بما إن الـ Fragment Shader بيتنفذ على ملايين البيكسلات في نفس اللحظة، مفيش طباعة نصية! وسيلتك الوحيدة هي **تحويل المتغير اللي شاكك فيه للون `gl_FragColor`**:
```glsl
// 1. فحص الـ UVs (المفروض تدريج أسود تحت شمال، أحمر يمين، أخضر فوق، أصفر فوق يمين):
gl_FragColor = vec4(vUv, 0.0, 1.0);

// 2. فحص الـ Normals (مهم جداً: النورمال من -1 لـ +1، والشاشة مبتعرضش سوالب!
// فلازم تحوله للنطاق 0..1 بضربه في 0.5 وجمع 0.5 الأول!):
gl_FragColor = vec4(normalize(vNormal) * 0.5 + 0.5, 1.0);

// 3. فحص هل قيمة معينة عدّت حد معين ولا فيها NaN:
// يلوّن أحمر فاقع لو القيمة أكبر من 1.0 وأخضر لو أقل:
gl_FragColor = myValue > 1.0 ? vec4(1.0, 0.0, 0.0, 1.0) : vec4(0.0, 1.0, 0.0, 1.0);
```

*(معلومة أداء متقدمة: خاصية `renderer.debug.checkShaderErrors` شغالة `true` افتراضياً عشان تطبعلك سطور أخطاء الـ GLSL في الكونسول. في تطبيقات الـ Production الضخمة بعد ما تتأكد إن كل شيدراتك سليمة، قفلها بـ `false` بيسرّع أول فريم لأن فحص حالة الترجمة بيجبر الـ CPU يستنى الـ GPU يرد عليه!).*

---

### هـ) بروتوكول الطوارئ: "ضفت مجسم في الـ Scene والشاشة سودا / المجسم مختفي!"

لما مجسم يختفي تماماً من غير أي Error في الكونسول، امشي على الـ **6 خطوات دول بالترتيب** (بتحل 99% من الحالات في دقيقة):

1. **اختبار الـ Renderer والخلفية:** ادي خلفية ملونة `scene.background = new THREE.Color(0x222233)`. لو لسه أسود ← الـ `<canvas>` واخد عرض/طول `0px` في الـ CSS، أو نسيت تنادي `renderer.render(scene, camera)`!
2. **اختبار الإضاءة والـ Material:** بدّل مادة المجسم مؤقتاً لـ `new THREE.MeshBasicMaterial({ color: 0xff00ff, wireframe: true, side: THREE.DoubleSide })`.
   - لو ظهر دلوقتي! ← المشكلة كانت إضاءة ناقصة، أو معدن من غير `environment`، أو مفيش `normals`، أو `Back-face culling`!
3. **اختبار الكاميرا والـ `near`/`far`:** ضيف `AxesHelper(5)` عند `(0,0,0)` واتأكد إن الكاميرا مش جوه المجسم عند `(0,0,0)`، وإن المجسم مش أبعد من `camera.far` ولا أقرب من `camera.near`.
4. **اختبار المقياس (Scale Explosion / Microscopic):** اطبع **مرة واحدة** بره اللوب صندوق أبعاد الموديل:
   ```js
   const box = new THREE.Box3().setFromObject(model);
   console.log('Min:', box.min, 'Max:', box.max, 'Size:', box.getSize(new THREE.Vector3()));
   ```
   كتير جداً موديلات من الإنترنت بتكون أبعادها `0.0001` (ميكروسكوبية) أو إحداثياتها متشفتة عند `(54000, 0, -92000)` بره الكوكب!
5. **اختبار الـ Frustum Culling:** لو المجسم بيتحرك بـ Custom Vertex Shader أو SkinnedMesh، جرّب `mesh.frustumCulled = false`.
6. **اختبار الطبقات (`camera.layers`):** اتأكد إن `mesh.layers` متطابقة مع `camera.layers` (افتراضياً الكل على Layer `0`).

---

## 3. أشهر الفخاخ والـ Bugs الحقيقية (✅ الصح و ❌ الغلط)

### فخ 1: ربط `gui.addColor` بكائن `material.color` مباشرة (ألوان باهتة وغلط!)
```js
// ❌ غلط: material.color متخزن Linear-sRGB بينما lil-gui بتقرأ وتكتب sRGB!
const material = new THREE.MeshStandardMaterial({ color: '#ff6030' });
gui.addColor(material, 'color'); // اللون في الـ Picker مش هيبقى #ff6030!

// ✅ صح: مرر كود اللون عبر debugObject أو حوّل صراحةً بـ SRGBColorSpace
const debugObject = { surfaceColor: '#ff6030' };
const material = new THREE.MeshStandardMaterial({ color: debugObject.surfaceColor });

gui.addColor(debugObject, 'surfaceColor').onChange((hex) => {
  material.color.set(hex);
});
```

---

### فخ 2: إعادة بناء الـ Geometry جوه `.onChange()` ونسيان `.dispose()`
```js
// ❌ كارثة مزدوجة: بتبني عشرات الـ Geometries في الثانية وإنت بتسحب السلايدر + بتسرّبهم كلهم في الـ VRAM!
gui.add(debugObject, 'subdivisions', 1, 50, 1).onChange((val) => {
  mesh.geometry = new THREE.BoxGeometry(1, 1, 1, val, val, val);
});

// ✅ صح: استخدم onFinishChange (عند إفلات الماوس بس) + فضّي القديمة بـ dispose() الأول!
gui.add(debugObject, 'subdivisions', 1, 50, 1).onFinishChange((val) => {
  mesh.geometry.dispose();
  mesh.geometry = new THREE.BoxGeometry(1, 1, 1, val, val, val);
});
```

---

### فخ 3: تمرير قيمة Primitive أو نسيان ربط الدوال في `lil-gui`
```js
// ❌ غلط: TypeError لأن speed رقم مش Object!
let speed = 1.5;
gui.add(speed, 0, 10);

// ✅ صح: حط كل متغيراتك وأزرار التجربة في debugObject واحد منظم بفولدرات
const debugObject = {
  speed: 1.5,
  resetCamera: () => {
    camera.position.set(0, 2, 5);
    controls.target.set(0, 0, 0);
  }
};
const motionFolder = gui.addFolder('Motion');
motionFolder.add(debugObject, 'speed', 0, 10, 0.1);
motionFolder.add(debugObject, 'resetCamera').name('Reset View');
```

---

### فخ 4: الانخداع برقم `renderer.info.render.calls` مع `EffectComposer`
```js
// ❌ غلط: autoReset بيمسح العداد في كل Pass، فهيطبعلك 1 بس (بتاعة آخر شاشة OutputPass)!
function animate() {
  composer.render();
  console.log(renderer.info.render.calls); // يطبع 1 وهو في الحقيقة راسم 650 Draw Call!
}

// ✅ صح: اقفل autoReset وصفّر العداد يدوي في بداية كل فريم
renderer.info.autoReset = false;

function animate() {
  renderer.info.reset();
  composer.render();
  // دلوقتي القيمة في renderer.info.render.calls حقيقية 100% (وتجنب طباعتها بـ console.log كل فريم؛ اعرضها في DOM أو stats!)
}
```

---

### فخ 5: نسيان `helper.update()` بعد تعديل الكاميرا أو الإضاءة بالـ GUI!
```js
// ❌ غلط: بتغير زاوية الكشاف أو مدى كاميرا الظل بالـ GUI، بس خطوط الـ Helper متجمدة على الشكل القديم!
const shadowCamHelper = new THREE.CameraHelper(dirLight.shadow.camera);
scene.add(shadowCamHelper);

gui.add(dirLight.shadow.camera, 'far', 1, 50).onChange(() => {
  dirLight.shadow.camera.updateProjectionMatrix();
});

// ✅ صح: حدّث مصفوفة الكاميرا الأول وبعدين نادي helper.update()
gui.add(dirLight.shadow.camera, 'far', 1, 50).onChange(() => {
  dirLight.shadow.camera.updateProjectionMatrix();
  shadowCamHelper.update();
});
```

---

### فخ 6: رسم متجهات فيها أرقام سالبة في الـ Fragment Shader للتشخيص
```js
// ❌ غلط: لما vNormal.x يكون -1.0، الشاشة بتقص أي رقم تحت الصفر لـ 0.0 (أسود)،
// فتفتكر نص المجسم بايظ أو بصفر!
gl_FragColor = vec4(vNormal, 1.0);

// ✅ صح: اعمل Remap من [-1, +1] لـ [0, +1] عشان تشوف كل الاتجاهات بوضوح!
gl_FragColor = vec4(vNormal * 0.5 + 0.5, 1.0);
```

---

### فخ 7: `console.log()` جوه `requestAnimationFrame`
```js
// ❌ كارثة: هياكل الرامات وينزّل الفريم ريت النص أول ما تفتح DevTools!
function animate() {
  console.log(camera.position);
  renderer.render(scene, camera);
}

// ✅ صح: يا تربط القيمة بـ .listen() في lil-gui، يا تطبع بزرار Debug عند الطلب بس!
gui.add(camera.position, 'x').listen().disable();
```

---

## 4. ملخص القواعد الذهبية (Cheat Sheet)

- **الـ Mental Model:** الـ GPU صندوق أسود ومفيش `console.log` جوه اللوب ولا جوه الشيدر — اعتمد على **Debug UI + Visual Helpers + `renderer.info` + `Spector.js`**.
- **قواعد `lil-gui` الذهبية:**
  1. ابعت دايماً `(object, 'propName')` وجمّع متغيراتك وأزرارك في `debugObject`.
  2. الألوان دايماً تعدي على `debugObject` + `material.color.set(val)` عشان متقعش في فخ **Linear vs sRGB**.
  3. إعادة بناء الـ Geometry تكون جوه **`.onFinishChange()`** وتسبقها دايماً **`oldGeometry.dispose()`**.
  4. احمي لوحة التحكم ببوابة `window.location.hash === '#debug'`.
- **الـ Visual Helpers:** احفظ قاعدة **`RGB = XYZ`**، واستخدم `CameraHelper(light.shadow.camera)` لضبط الظلال، ومتنساش `helper.update()` بعد أي تغيير.
- **مراقبة الأداء والذاكرة:**
  - راقب `renderer.info.memory` لكشف تسريب الـ VRAM، و `renderer.info.render.calls` لمراقبة الـ Draw Calls (استهدف `< 100` للموبايل).
  - مع الـ Post-Processing لازم **`renderer.info.autoReset = false`** + `renderer.info.reset()` أول الفريم.
  - استخدم **`stats-gl`** بدل `stats.js` القديم عشان تفرّق بين عنق زجاجة الـ **CPU** والـ **GPU**.
- **تصحيح المجسمات المختفية والشيدرات:** جرّب `MeshBasicMaterial({ wireframe: true, side: DoubleSide })` + افحص `Box3().setFromObject(model)`، وجوه الشيدر حوّل الأرقام لألوان مع ترحيل السوالب (`val * 0.5 + 0.5`).
