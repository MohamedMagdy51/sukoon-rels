# Textures في Three.js (دليل الاحتراف)

أغلب الناس بتتعامل مع الـ **`Texture`** على إنها "ورق حائط" أو صورة `.jpg`/`.png` بنلزقها على المجسم وخلاص. النظرة السطحية دي هي السبب المباشر في إن موقع 3D حجم ملفاته كلها `5 MB` بس يعمل Crash للمتصفح على الموبايل (`WebGL Context Lost`)، أو إن الأرضية تبان مرعشة ومغبشة في الأفق، أو إن صورة بدّلتها على موديل جاي من Blender تطلع مقلوبة رأساً على عقب!

النهارده هنفهم الـ `Textures` بعيون مهندس جرافيكس فاهم إزاي كارت الشاشة بيخزن الصور في الـ **VRAM** وإزاي الـ **Sampler** جوه الـ Shader بيقرأ منها في أجزاء من النانو ثانية.

---

## 1. الـ Mental Model: الـ Texture مش "صورة"، دي "مصفوفة بيانات في الـ VRAM + قواعد قراءة (Sampler)"!

الصورة الذهنية الصح اللي لازم تبدأ بيها:
> **على كارت الشاشة (GPU)، مفيش حاجة اسمها JPEG ولا PNG! الـ `Texture` هي مصفوفة ضخمة من البيانات الخام (اسم كل خانة فيها `Texel`) محجوزة في الـ VRAM، ومعاها إعدادات هاردوير اسمها `Sampler` بتقول للـ Shader إزاي يقرأ من المصفوفة دي باستخدام إحداثيات `UV` بين `0` و `1`.**

لازم تفصل في دماغك بين **4 مفاهيم** بيكملوا بعض:
1. **الـ `Texel` (Texture Element):** البيكسل الواحد جوه الصورة الأصلية في ذاكرة الكارت (مقارنة بالـ **Pixel / Fragment** اللي هو نقطة على شاشة المستخدم).
2. **الـ `UV Coordinates`:** attribute متخزن في الـ `BufferGeometry` (`itemSize = 2`)، بيحدد لكل نقطة في المثلث مكانها فين على الصورة من `(0, 0)` لـ `(1, 1)`، والـ GPU بيعمل **Interpolation** تلقائي لكل بيكسل جوه المثلث.
3. **الـ `Sampler` (Wrapping & Filtering):** هاردوير مخصص جوه الـ GPU بيجاوب على سؤالين: *"أعمل إيه لو الـ UV عدت الواحد أو قلت عن الصفر؟"* (**Wrapping**)، و *"أعمل إيه لو البيكسل على الشاشة أكبر أو أصغر بكتير من الـ Texel؟"* (**Filtering & Mipmaps**).
4. **الـ Texture مش بس ألوان:** أي جدول بيانات (Lookup Table) عاوز الـ GPU يقرأه بسرعة خارقة بيتخزن كـ Texture! اتجاهات الإضاءة (`normalMap`)، الخشونة والمعدنية (`ORM`)، الارتفاعات (`displacementMap`)، الظلال (`ShadowMap`)، انعكاسات البيئة (`PMREM`)، وحتى إحداثيات وسرعات ملايين الجسيمات في محاكاة الفيزياء (**GPGPU `DataTexture`**)!

---

## 2. الدهاليز تحت الكبوت (Under the Hood — GPU Texture Pipeline)

### أ) رحلة الصورة من السيرفر للـ VRAM — وفخ انفجار الذاكرة!

بص على الرحلة الحقيقية اللي بتحصل لما تكتب `textureLoader.load('wood.jpg')`:

```text
1. Network               2. CPU RAM (Main Thread)          3. CPU → GPU Bus (أول فريم رسم)
──────────────           ────────────────────────          ─────────────────────────────────
wood.jpg (4K)     ──►    فك ضغط الـ JPEG بالكامل    ──►   gl.texImage2D() يرفع البايتات الخام
حجم الملف: 400 KB        لـ RGBA8 غير مضغوط!               + gl.generateMipmap() يولّد هرم النسخ!
                         = 67.1 MB في الرام!               = ~89.5 MB محجوزة في الـ VRAM!
```

#### ⚠️ الصدمة الهندسية: حجم الملف على الديسك خادع تماماً!
صيغ الويب العادية (**JPEG, PNG, WebP, AVIF**) مضغوطة عشان **النقل عبر الإنترنت (Network)**، بس الـ GPU **مبيعرفش يقرأ منها وهي مضغوطة** (لأن الـ GPU محتاج Random Access لأي Texel في نفس اللحظة!).
عشان كده الصورة لازم تتفك لـ `RGBA` (4 بايت لكل بيكسل: Red, Green, Blue, Alpha)، ويتولّد لها نسخ مصغرة (**Mipmaps** بتزود الحجم **33.3% إضافية**)!

احسبها بالمعادلة دي: `VRAM = Width × Height × 4 bytes × 1.333`:
- صورة `1024 × 1024` = **`~5.3 MB`** VRAM.
- صورة `2048 × 2048` = **`~21.3 MB`** VRAM.
- صورة `4096 × 4096` (4K) = **`~89.5 MB`** VRAM (حتى لو ملف الـ JPEG حجمه `300 KB` بس!).
- موديل واحد عليه 5 خرائط 4K (`map`, `normal`, `ORM`, `emissive`, `ao`) = **`~450 MB` VRAM** لمجسم واحد! حط 3 مجسمات زيهم على آيفون أو موبايل أندرويد وهتاخد فوراً شاشة بيضا و **`WebGL Context Lost`**!

#### الحل الاحترافي في الـ Production: صيغة `KTX2` و **Basis Universal**!
بدل PNG/JPG، المحترفين بيحولوا الصور لصيغة **`.ktx2`** (مبنية على ضغط **Basis Universal**: `UASTC` للخرائط الدقيقة كالـ Normal Maps، و `ETC1S` للألوان البسيطة).
- **السر الخارق:** باستخدام `KTX2Loader` (اللي بيشغل WebAssembly جوه Web Workers)، الصورة بتتحول لصيغة يفهمها هاردوير كارت الشاشة **وهي مضغوطة جوه الـ VRAM نفسها** (`ASTC` على الموبايل، `BC7`/`DXT` على الديسكتوب، `ETC2` على أندرويد)!
- النتيجة: استهلاك VRAM **أقل بـ 4 إلى 8 أضعاف**، الـ Mipmaps جاهزة جوه الملف مسبقاً، ورفع فوري للـ GPU من غير أي تجميد (Stutter) على الـ Main Thread!
- *(نصيحة إضافية لو مضطر لـ PNG/JPG: استخدم `ImageBitmapLoader` بدل `TextureLoader` عشان فك ضغط الصورة يحصل في الخلفية بعيد عن الـ Main Thread).*

---

### ب) الـ Texels vs Pixels، اختراع الـ Mipmaps، وفلاتر التنعيم

نادر جداً إن 1 Texel من الصورة يساوي بالظبط 1 Pixel على الشاشة. دايماً إنت في حالة من تلاتة:

#### 1. حالة التكبير — Magnification (`texture.magFilter`)
لما الكاميرا تقرب أوي من حيطة، والـ Texel الواحد يفرش على 30 بيكسل من الشاشة:
- **`THREE.LinearFilter` (الافتراضي):** بيعمل **Bilinear Interpolation** (بياخد متوسط ألوان أقرب 4 Texels حوالين النقطة) ← النتيجة ناعمة، بس لو قربت زيادة عن اللزوم بتبان مغبشة (Blurry).
- **`THREE.NearestFilter`:** بياخد لون أقرب Texel واحد بس من غير أي دمج ← بيدي مربعات حادة واضحة (**إلزامي لألعاب الـ Pixel Art زي Minecraft، ولخرائط التدرج في `MeshToonMaterial`، ولبيانات الـ GPGPU `DataTexture` اللي مينفعش أرقامها تتخلط!**).

#### 2. حالة التصغير — Minification (`texture.minFilter`) وليه اخترعوا الـ Mipmaps؟
تخيل أرضية بلاط أبيض وأسود دقتها `2048×2048`، بس هي بعيدة في آخر المشهد فواخدة على الشاشة مساحة `20×20` بيكسل بس!
ده معناه إن **البيكسل الواحد على الشاشة بيغطي أكتر من 10,000 Texel** في الصورة!
- لو مفيش Mipmaps والـ Shader قرأ عينة واحدة من الصورة الأصلية: البيكسل هيقع بالحظ مرة على أبيض ومرة على أسود. مع أقل حركة للكاميرا بملليمتر، الأفق كله هيرعش ويزغلل بظاهرة بشعة اسمها **Shimmering / Moiré Aliasing**! وكمان أداء الـ GPU هينهار لأن القراءات المتباعدة بتضرب الـ **Texture Cache**!
- **الحل العبقري (`Mipmaps`):** كارت الشاشة بيولّد سلسلة صور كل واحدة نص أبعاد اللي قبلها (`2048 → 1024 → 512 → ... → 1×1`). لما المجسم يبعد، الـ GPU أوتوماتيك يقرأ من النسخة الصغيرة المناسبة لحجمه على الشاشة (بيحسب الـ Mip Level عن طريق مشتقات الـ UV في الهاردوير `dFdx` و `dFdy`)!

```text
Level 0 (2048x2048)   Level 1 (1024x1024)   Level 2 (512x512) ... Level 11 (1x1)
┌─────────────────┐   ┌────────┐            ┌────┐                □
│                 │   │        │            └──┬─┘
│   قريب للكاميرا │   │ متوسط  │               └── بعيد في الأفق (صفر رعشة + كاش سريع!)
└─────────────────┘   └────────┘
(مجموع مساحة كل النسخ المصغرة مع بعض = 33.3% زيادة فقط عن الصورة الأصلية!)
```

أهم اختيارات `texture.minFilter`:
- **`THREE.LinearMipmapLinearFilter` (الافتراضي — Trilinear Filtering):** الأعلى نعومة؛ يدمج 4 Texels من الـ Mip الأكبر + 4 Texels من الـ Mip الأصغر، وبعدين يدمج النتيجتين مع بعض عشان متشوفش خط فاصل بين مستويات الـ Mip!
- **`THREE.LinearMipmapNearestFilter`:** أرخص في الأداء؛ يختار أقرب Mip واحد ويعمل Bilinear جواه.
- **`THREE.LinearFilter` أو `THREE.NearestFilter` (من غير كلمة Mipmap):** بتستخدمهم لما تقفل `texture.generateMipmaps = false` (في صور الـ UI، الفيديو، الـ RenderTargets، والـ DataTextures عشان توفر 33% من الـ VRAM وتلغي وقت توليد الـ Mipmaps).

#### 3. الزوايا المائلة والـ Anisotropic Filtering (`texture.anisotropy`)
ليه طريق الأسفلت أو الأرضية الخشب بتبان **ضبابية وممسوحة جداً على بُعد 10 متر بس** رغم إنك حاطط صورة 4K ومشغّل Trilinear Filtering؟!
- **السبب الهندسي:** لما تبص للأرض بزاوية مائلة (Grazing Angle)، البيكسل الواحد على الشاشة بيسقط على الصورة كـ **مستطيل طويل جداً** (مثلاً عرضه `2 Texels` بس، وطوله في العمق `32 Texels`!).
- الـ Mipmap العادي متصمم لنسبة مربعة (`1:1`)، فبيضطر يختار Mip غامض دمج `32×32`، فيضيع تفاصيل العرض كلها ويطلع الطريق سايح!
- **الحل السحري:** الـ **Anisotropic Filtering** بيسحب عدة عينات على طول محور الميلان!
  ```js
  // الافتراضي في Three.js هو 1 (يعني مطفي!). رفعه لـ 4 أو 8 بيخلي الأرضيات حادة بشكل مذهل بتكلفة بسيطة:
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  ```

---

### ج) الـ Wrapping، تحويلات الـ UV (`repeat`, `offset`, `rotation`, `center`)، ومعمارية `THREE.Source`

#### 1. الـ Wrapping (`wrapS` أفقي على `U`، و `wrapT` رأسي على `V`)
إيه اللي يحصل لو عملت `texture.repeat.set(5, 5)` فبقت قيم الـ UV بتوصل لـ `5.0`؟
- **`THREE.ClampToEdgeWrapping` (الافتراضي!):** أي قيمة فوق `1.0` أو تحت `0.0` بتاخد لون **آخر بيكسل على حافة الصورة وتمطه للأبد**!
- **`THREE.RepeatWrapping`:** بياخد الكسر العشري بس (`fract(uv)`) فيكرر البلاطة جنب بعضها بنظام Seamless.
- **`THREE.MirroredRepeatWrapping`:** يكرر البلاطة ويعكسها زي المراية كل مرة عشان يخفي اللحامات.

#### 2. إزاي `repeat`, `offset`, `rotation` بيشتغلوا تحت الكبوت؟
هم **مش** بيعدّلوا مصفوفة الـ `uv` في الـ `BufferGeometry`!
Three.js بيبني منهم مصفوفة `3x3` اسمها `uvTransform` ويبعتها كـ **Uniform** للـ Shader ويضرب فيها الـ `uv`!
- **فخ الدوران (`rotation` & `center`):** افتراضياً نقطة الارتكاز `texture.center` هي `(0, 0)` (الزاوية الشمال تحت). لو لفيت الصورة بـ `texture.rotation = Math.PI / 4` هتلف حوالين الكورنر وتخرج بره المجسم! لازم تخلّي `texture.center.set(0.5, 0.5)` الأول عشان تلف حوالين نصها.

#### 3. إزاي تكرر نفس الصورة بمقاسات مختلفة على مجسمين من غير مضاعفة الـ VRAM؟ (`texture.clone()` & `THREE.Source`)
لو عندك حيطة طولها 10 متر (`repeat(10, 2)`) وحيطة طولها 3 متر (`repeat(3, 2)`):
- لو استخدمت نفس الكائن `brickTex`، تغيير `repeat` هيضرب الحيطتين!
- لو حملت الصورة مرتين بـ `TextureLoader`، ضاعفت الـ Network والـ VRAM على الفاضي!
- **الحل العبقري في Three.js الحديث:** نادي `const brickTexShort = brickTex.clone()`.
  تحت الكبوت، Three.js بيفصل بيانات البايتات في كائن داخلي اسمه **`THREE.Source` (`texture.source`)**. لما تعمل `.clone()`، الكائنين بيبقى لكل واحد `repeat` و `offset` و `rotation` مستقل، **لكن الاتنين بيشاوروا على نفس الـ `Source` ونفس الـ `WebGLTexture` المحملة في كارت الشاشة بدون بايت واحد زيادة في الـ VRAM!**

---

### د) دهليز الـ `flipY` (لغز الصور المقلوبة مع `glTF`!)

دي واحدة من أشهر الخدع اللي بتجنن المطورين:
- في عالم الـ 2D (HTML / Canvas / ملفات PNG)، النقطة `(0, 0)` مكانها **فوق شمال (Top-Left)**، ومحور `Y` نازل لتحت.
- في معيار **OpenGL / WebGL**، نقطة الأصل `(0, 0)` للـ Texture مكانها **تحت شمال (Bottom-Left)**، ومحور `V` طالع لفوق!
- عشان يريحك، `THREE.Texture` افتراضياً عامل **`texture.flipY = true`** — يعني المتصفح بيقلب صفوف البيكسلات رأسياً وهو بيرفعها للـ GPU عشان الصورة تطلع معدولة على مكعبات Three.js العادية.

**أومال فين المشكلة؟**
معيار **glTF 2.0** العالمي (اللي بتصدره من Blender) اختار رسمياً إن نقطة أصل الـ UV هي **فوق شمال**، فـ `GLTFLoader` بيضبط كل خرائط الموديل على **`flipY = false`**!
> النتيجة: لو جبت موديل تيشيرت `.glb` وحبيت تبدّل اللوجو اللي عليه في الكود بصورة جديدة حملتها بـ `TextureLoader` (اللي عاملها `flipY = true`)، اللوجو هيطلع **مقلوب رأساً على عقب**! الحل في سطر واحد: **`customTex.flipY = false`**!

*(ملاحظة مهمة كمان: الصور المضغوطة `KTX2` والـ `RenderTarget.texture` مبيشتغلش معاهم `flipY = true` على الـ GPU؛ الـ `flipY` بتاعهم دايماً `false`).*

---

### هـ) ترسانة الـ Textures المتخصصة في Three.js

| النوع | بيشتغل إزاي؟ | الاستخدام الاحترافي |
| :--- | :--- | :--- |
| **`CanvasTexture`** | بيربط `<canvas>` 2D كـ Texture | كتابة نص ديناميكي حاد، عدادات عربية، أو رسم تفاعلي على مجسم *(حدّث `tex.needsUpdate = true` بعد كل رسمة فقط!)* |
| **`VideoTexture`** | بيربط عنصر `<video>` بـ GPU | شاشات سينما/تلفزيون جوه الـ 3D *(بيعمل `needsUpdate = true` أوتوماتيك كل فريم، ولازم الفيديو يكون `muted` + `playsInline` عشان الـ Autoplay!)* |
| **`DataTexture`** | بتديله `TypedArray` أرقام خام (`Uint8Array` أو `Float32Array`) | خرائط الضوضاء (Noise)، جداول الألوان (LUTs)، وتخزين أماكن وسرعات ملايين النقط على الـ GPU (**GPGPU**) |
| **`CubeTexture` / HDRI + `PMREMGenerator`** | إضاءة محيطية كاملة بـ 360 درجة بمدى **HDR** (`RGBELoader` / `EXRLoader`) | الـ `PMREMGenerator` بيخبز مستويات الـ Roughness مسبقاً في خريطة واحدة عشان المعادن والزجاج يعكسوا الإضاءة بواقعية مبهرة |
| **`WebGLRenderTarget.texture`** | الكاميرا بترسم المشهد جوه Texture في الـ VRAM بدل الشاشة | المرايات، البوابات (Portals)، كاميرات المراقبة، المياه العاكسة، وكل فلاتر الـ **Post-Processing** |

---

### و) حدود الهاردوير (GPU Limits) و الـ Texture Atlas

1. **الحد الأقصى لأبعاد الصورة (`maxTextureSize`):**
   تقدر تعرفه بـ `renderer.capabilities.maxTextureSize`. على الكمبيوتر غالباً `16384`، بس على موبايلات كتير بيكون **`4096`**! لو رفعت صورة `8192×8192` لموبايل آخره `4096`، Three.js هيحاول يصغرها بـ `<canvas>` على الـ CPU وقت التحميل — وده كفيل يجمّد الموبايل أو يقفله! **قاعدة: متطلعش فوق `2048` للموبايل و `4096` للديسكتوب.**
2. **الحد الأقصى لوحدات الـ Texture في الشيدر الواحد (`maxTextures`):**
   الـ Fragment Shader الواحد على الموبايل غالباً آخره يقرأ من **`16` Texture في نفس الوقت** (شاملة خرائط المادة + الـ Environment Map + كل خرائط الـ Shadow Maps للكشافات!). لو عديت الرقم ده الشيدر هيفشل في الترجمة!
3. **الـ Texture Atlas:**
   بدل ما تحمل 50 صورة لـ 50 يافطة في الشارع (يعني 50 Material و 50 Draw Call)، بتجمعهم كلهم في صورة واحدة كبيرة (**Atlas**)، وتظبط الـ `uv` لكل يافطة في Blender عشان تشاور على المربع بتاعها ← النتيجة: **Material واحدة و Draw Call واحدة للمشهد كله!** *(بس سيب Padding كام بيكسل بين الصور جوه الـ Atlas عشان في الـ Mipmaps البعيدة ألوان الصور المجاورة متسيحش على بعضها — **Texture Bleeding**!).*

---

## 3. أشهر الفخاخ والـ Bugs الحقيقية (✅ الصح و ❌ الغلط)

### فخ 1: تفعيل `repeat` ونسيان `RepeatWrapping` (الصورة بتتمط خطوط!)
```js
// ❌ غلط: الافتراضي هو ClampToEdgeWrapping، فأول مربع بس هيظهر والباقي خطوط ممطوطة بشعة!
const floorTex = loader.load('/tiles.jpg');
floorTex.repeat.set(8, 8);

// ✅ صح: فعّل RepeatWrapping على المحورين S (الأفقي) و T (الرأسي) + sRGB + Anisotropy
const floorTex = loader.load('/tiles.jpg');
floorTex.colorSpace = THREE.SRGBColorSpace;
floorTex.wrapS = THREE.RepeatWrapping;
floorTex.wrapT = THREE.RepeatWrapping;
floorTex.repeat.set(8, 8);
floorTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
```

---

### فخ 2: تبديل Texture على موديل `glTF` فتطلع مقلوبة رأساً على عقب!
```js
// ❌ غلط: TextureLoader بيخلي flipY = true، بينما UV موديلات glTF متصممة على flipY = false!
const newDecal = loader.load('/custom-skin.png');
newDecal.colorSpace = THREE.SRGBColorSpace;
gltfMesh.material.map = newDecal; // ⚠️ الرسمة هتطلع مقلوبة!

// ✅ صح: طابق إعدادات الـ glTF وخلي flipY = false
const newDecal = loader.load('/custom-skin.png');
newDecal.flipY = false;
newDecal.colorSpace = THREE.SRGBColorSpace;
gltfMesh.material.map = newDecal;
```

---

### فخ 3: تعديل `repeat` على Texture متشاركة فيبوّظ باقي المجسمات
```js
// ❌ غلط: الحيطتين بيشاوروا على نفس الـ Texture Object، فتعديل التانية هيضرب الأولى!
matLongWall.map = brickTex;
brickTex.repeat.set(10, 2);

matShortWall.map = brickTex;
brickTex.repeat.set(2, 2); // ⚠️ الحيطة الطويلة بقت (2, 2) هي كمان!

// ✅ صح: استخدم .clone() — مستقل في الـ UV ومبياخدش ولا بايت زيادة في الـ VRAM (بفضل THREE.Source)
const brickShort = brickTex.clone();
brickShort.repeat.set(2, 2);
matShortWall.map = brickShort;
```

---

### فخ 4: Pixel Art أو `DataTexture` طالعة سايحة ومغبشة (Blurry)
```js
// ❌ غلط: LinearFilter + Mipmaps هيسيحوا مربعات الـ Pixel Art ويخلطوا بيانات الـ DataTexture!
const pixelTex = loader.load('/sprite-16x16.png');
pixelTex.colorSpace = THREE.SRGBColorSpace;

// ✅ صح: NearestFilter للتكبير والتصغير + اقفل توليد الـ Mipmaps
const pixelTex = loader.load('/sprite-16x16.png');
pixelTex.colorSpace = THREE.SRGBColorSpace;
pixelTex.magFilter = THREE.NearestFilter;
pixelTex.minFilter = THREE.NearestFilter;
pixelTex.generateMipmaps = false;
```

---

### فخ 5: دوران الصورة بـ `rotation` فيهرب مركزها بره المجسم
```js
// ❌ غلط: center افتراضياً عند (0, 0) تحت شمال، فالدوران هيطرد الصورة بره الكادر!
tex.rotation = Math.PI / 2;

// ✅ صح: انقل نقطة الارتكاز لنص الصورة (0.5, 0.5) الأول
tex.center.set(0.5, 0.5);
tex.rotation = Math.PI / 2;
```

---

### فخ 6: تحميل عشرات صور 4K PNG/JPG وتدمير رامات الموبايل
```js
// ❌ كارثة في Production: 10 صور 4K JPG حجمهم على النت 4MB بس جوه كارت الشاشة = ~900 MB VRAM!
const tex = new THREE.TextureLoader().load('/hero-4k.jpg');

// ✅ صح: استخدم KTX2 (مضغوط جوه الـ VRAM نفسها بـ 6 أضعاف أقل!) + صغّر المقاسات غير الضرورية
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';

const ktx2Loader = new KTX2Loader()
  .setTranscoderPath('/basis/')
  .detectSupport(renderer);

ktx2Loader.load('/hero-2k.ktx2', (tex) => {
  tex.colorSpace = THREE.SRGBColorSpace;
  material.map = tex;
  material.needsUpdate = true;
});
```

---

### فخ 7: الرسم على `CanvasTexture` جوه `animate()` كل فريم بدون داعي!
```js
// ❌ كارثة أداء: رفع بيكسلات الـ Canvas كاملة من الـ CPU للـ GPU ستين مرة في الثانية والصورة أصلاً ثابتة!
function animate() {
  canvasTexture.needsUpdate = true;
  renderer.render(scene, camera);
}

// ✅ صح: نادي needsUpdate = true فقط في اللحظة اللي النص أو الرسمة تتغير فيها فعلياً!
function updateScoreText(newScore) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillText(`Score: ${newScore}`, 20, 50);
  canvasTexture.needsUpdate = true; // يتنادى عند التغيير فقط!
}
```

---

### فخ 8: هالة سوداء (Dark Fringe) حوالين حواف صور الـ PNG الشفافة!
```js
// السبب تحت الكبوت: برامج الجرافيكس أحياناً تحفظ البيكسلات الشفافة تماماً (Alpha = 0) بلون أسود (RGB = 0,0,0).
// لما LinearFilter يدمج بيكسل أبيض عند الحافة مع جاره الشفاف الأسود، بينتج خط رمادي/أسود قبيح على الحواف!

// ✅ الحل 1 (في برنامج التصميم): اعمل Bleed/Dilate لألوان الحواف في المناطق الشفافة قبل التصدير.
// ✅ الحل 2 (لو شغال Blending شفاف في الكود): فعّل premultipliedAlpha أو استخدم alphaTest الحاد:
texture.premultiplyAlpha = true;
texture.needsUpdate = true;
```

---

## 4. ملخص القواعد الذهبية (Cheat Sheet)

- **الـ Mental Model:** `Texture` = بايتات خام في الـ VRAM (`Width × Height × 4 × 1.333`) + قواعد قراءة (`Sampler`). حجم ملف الـ JPG على النت ملوش أي علاقة بحجمها المرعب في كارت الشاشة!
- **للـ Production الحقيقي:** استخدم **`KTX2` / Basis Universal** عشان تفضل الصورة مضغوطة جوه الـ VRAM نفسها، ومتعديش `2048×2048` للموبايل.
- **الـ Filtering:**
  - مشاهد واقعية (أرضيات وطرق مائلة) ← `LinearMipmapLinearFilter` + ارفع **`texture.anisotropy`** لـ `4` أو `8`.
  - Pixel Art / `DataTexture` / `Toon` ← `NearestFilter` + `generateMipmaps = false`.
- **الـ Wrapping والـ UV:** أي `repeat` محتاج `wrapS = wrapT = THREE.RepeatWrapping`، وأي `rotation` محتاج `center.set(0.5, 0.5)`.
- **مشاركة الذكاء (`clone`):** عاوز نفس الصورة بـ `repeat` مختلف؟ استخدم `texture.clone()` — بيشارك نفس الـ `THREE.Source` في الـ VRAM ببلاش!
- **قاعدة `flipY` مع Blender / glTF:** أي Texture خارجية تركّبها على موديل جاي من `GLTFLoader` لازم تديها **`flipY = false`**.
- **الـ Color Space (تذكرة سريعة):** `SRGBColorSpace` لصور الألوان فقط، و `NoColorSpace` لصور البيانات (`normal`, `roughness`, `ORM`, `DataTexture`).
- **تنظيف الـ VRAM:** لما تخلص من Texture مش متشاركة، لازم تنادي **`texture.dispose()`** لأن `material.dispose()` مبتمسحش الصور!
