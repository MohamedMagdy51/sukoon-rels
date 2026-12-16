# Materials في Three.js (دليل الاحتراف)

لو الـ `BufferGeometry` بتقول لكارت الشاشة **"فين النقط والمثلثات في الفراغ"**، فالـ **`Material`** هو اللي بيقوله **"ارسم كل بيكسل جوه المثلثات دي بإنهي لون، وإزاي يتفاعل مع النور والانعكاس والشفافية، وبأنهي حالة للـ GPU"**!

ناس كتير بتقف عند `new THREE.MeshStandardMaterial({ color, map })` ومبتعرفش ليه المعدن بيطلع أسود، ليه الألوان بتطلع بهتانة مقارنة بـ Blender، ليه أوراق الشجر بتختفي ورا بعض، أو ليه اللعبة بتتجمّد نص ثانية أول ما مجسم جديد يدخل الكاميرا. النهارده هنفتح الكبوت ونشوف كل ده بالتفصيل.

---

## 1. الـ Mental Model: الـ Material مش "لون وصورة"، ده "Shader Program + Uniforms + GPU State"!

أهم صورة ذهنية لازم تحطها قدامك:
> **الـ `Material` الجاهز في Three.js هو عبارة عن "مصنع شيدرات" (Shader Generator) بيتحوّل تحت الكبوت لـ 3 حاجات:**
> 1. **كود GLSL (Vertex Shader + Fragment Shader)** بيتعمله Compile على الـ GPU.
> 2. **Uniforms** (المتغيرات اللي بتتبعت للشيدر كل فريم زي اللون، الخشونة، الـ Textures، وأماكن الإضاءة).
> 3. **WebGL Render State** (إعدادات الهاردوير أثناء الرسم: تفعيل الـ Blending، الكتابة في الـ Depth Buffer، رسم الوش والضهر، إلخ).

يعني لما بتكتب `new THREE.MeshStandardMaterial({ roughness: 0.4 })`، Three.js في اللحظة دي لسه ما كلمش الـ GPU أصلاً — هو بس جهّز "وصفة" (Configuration Object)، ولما ييجي يترسم فعلياً، بيجمع "الوصفة" دي من قطع GLSL جاهزة عنده اسمها `ShaderChunk` عشان يطلعلك برنامج WebGL حقيقي!

---

## 2. الدهاليز تحت الكبوت (Under the Hood)

### أ) دورة حياة الـ Material جوه `WebGLRenderer`: Lazy Compilation و `#define` vs `Uniforms`

```text
new MeshStandardMaterial()       أول فريم الـ Mesh يدخل الكاميرا        الفريمات اللي بعدها
──────────────────────────       ────────────────────────────────       ──────────────────
مجرد JS Object في الرامات   ──►  WebGLRenderer.initMaterial()     ──►   تحديث Uniforms فقط
(صفر Shader Compilation)         1. يولّد #defines من خصائص المادة       (سريع جداً - صفر Compile)
                                 2. يحسب Program Cache Key
                                 3. لو مش متكاش: gl.compileShader + linkProgram!
```

#### 1. ليه بيحصل تجمّد لحظي (Shader Compilation Stutter)؟
لأن Three.js بيعمل **Lazy Compilation**: مش بيترجم الـ GLSL لحد أول فريم الـ Mesh يتشاف فيه جوه الكاميرا (Frustum). لو الشخصية الرئيسية التقيلة ظهرت فجأة في المشهد بـ 10 Materials جداد مع Shadows و Environment Map، المتصفح بيضطر يعمل Compile و Link لبرامج GLSL متزامنة على الـ Main Thread، وده يجمّد الشاشة 200-500ms!
- **الحل الاحترافي (Pre-compilation):**
  ```js
  // قبل ما تبدأ اللعبة أو تعرض المشهد (أثناء شاشة التحميل):
  // ملاحظة: لازم تحط الإضاءة والـ scene.environment الأول قبل ما تناديها!
  await renderer.compileAsync(model, camera, scene); // بيستغل KHR_parallel_shader_compile لو مدعوم
  scene.add(model);
  ```

#### 2. الفرق المصيري بين تعديل `Uniform` وتعديل `#define` (وسر `material.needsUpdate`)
دي نقطة بتفرق المبتدئ من المحترف:
- **تعديلات رخيصة (Uniforms فقط — صفر Recompilation):**
  لما تعدّل `material.color`، `material.roughness`، `material.metalness`، `material.opacity`، `material.emissiveIntensity`، أو تبدّل `material.map = texture2` (بشرط إنها **أصلاً** كانت شايلة Texture مش `null`):
  Three.js بس بيبعت القيمة الجديدة للـ GPU في الفريم الجاي — مفيش أي إعادة ترجمة للـ Shader!
- **تعديلات هيكلية (`#define` Preprocessor Directives — بتجبر Recompilation):**
  Three.js بيحقن سطور `#define` في أول الـ GLSL (زي `#define USE_MAP` أو `#define FLAT_SHADED` أو `#define USE_VERTEX_COLORS` أو `#define USE_ALPHATEST`).
  لو الـ Material اترسم مرة خلاص، وبعدها غيرت `material.map` من `null` لـ `Texture` (أو العكس)، أو غيرت `flatShading` أو `vertexColors` أو `alphaTest` من `0` لقيمة أكبر من الصفر:
  Three.js مش هياخد باله من نفسه لأن `material.version` ما اتغيرتش! لازم تكتب **`material.needsUpdate = true`** عشان يزود `version++`، ويعيد بناء الـ Cache Key، ويختار/يترجم Shader Program جديد.
- **تحذير:** ما تخلطش بين:
  - `material.needsUpdate = true` ← يعيد فحص وبناء/ترجمة **الـ Shader Program**.
  - `texture.needsUpdate = true` ← يعيد رفع **بيكسلات الصورة/الـ Canvas** لكارت الشاشة.

#### 3. مشاركة البرامج (Program Sharing)
لو عملت 50 `MeshStandardMaterial` بألوان و `roughness` مختلفين، بس كلهم ليهم نفس الهيكل (مثلاً كلهم عندهم `map` و `normalMap` بس):
Three.js ذكي كفاية إنه يبني **WebGLProgram واحد بس** في ذاكرة الـ GPU، ويشاركوه كلهم! بس في كل Draw Call يبدّل الـ Uniforms بتاعت كل Material.

---

### ب) خريطة الـ Materials وتطوّرها (من الأرخص للأكثر واقعية PBR)

| الـ Material | الإضاءة | فكرته تحت الكبوت | إمتى تستخدمه في الشغل الحقيقي؟ |
| :--- | :---: | :--- | :--- |
| **`MeshBasicMaterial`** | ❌ Unlit | أبسط Fragment Shader — بيرجع اللون/الـ Texture وخلاص | الخلفيات، الـ Wireframes، الـ 2D UI، أو مشاهد معمولة لها **Baked Lighting** من Blender |
| **`MeshLambertMaterial`** | ✅ Diffuse | معادلة Lambert (`dot(N, L)`) بس من غير لمعة Specular | أسطح مطفية (خشب خشن، طوب، قماش بسيط) لما تعوز أداء عالي *(من `r145` بقى per-fragment؛ القديم اتنقل لـ `MeshGouraudMaterial` في addons)* |
| **`MeshPhongMaterial`** | ✅ Blinn-Phong | بيضيف لمعة Specular (`shininess`) — نموذج رياضي قديم **مش فيزيائي** (مبيحفظش الطاقة) | ألعاب stylized أو كارتونية أو أجهزة ضعيفة لما تعوز لمعة سريعة مش واقعية |
| **`MeshMatcapMaterial`** | ❌ Unlit (مخبوزة) | بياخد `viewNormal` ويقرأ اللون من صورة كورة واحدة (**MatCap**) فيها النور والانعكاس! | **سلاح سري للأداء!** بيدي إضاءة وانعكاس شبه واقعي بتكلفة **Texture lookup واحدة** وصفر كشافات في الـ Scene |
| **`MeshToonMaterial`** | ✅ Stepped | بيقطع الإضاءة لدرجات حادة باستخدام `gradientMap` (لازمها `NearestFilter`) | أسلوب Anime / Cartoon / Cel-Shading |
| **`MeshNormalMaterial`** | ❌ Diagnostic | بيحوّل اتجاه الـ `Normal` لألوان RGB (`X→R, Y→G, Z→B`) | للـ Debugging (عشان تتأكد إن الـ Normals مظبوطة) أو تأثيرات فنية |
| **`MeshDepthMaterial`** | ❌ Diagnostic | بيكتب بُعد البيكسل عن الكاميرا | للـ Shadow Maps (تحت الكبوت) والـ Post-processing (DOF / Fog) |
| **`MeshStandardMaterial`** | ✅ **PBR** | **Cook-Torrance Microfacet BRDF** + **Energy Conservation** | **الاختيار الافتراضي في 90% من مشاريع الـ 3D الواقعية** |
| **`MeshPhysicalMaterial`** | ✅ **Advanced PBR** | بيزوّد طبقات فوق Standard: `clearcoat`, `transmission`, `sheen`, `iridescence`, `anisotropy` | العربية، الزجاج والمياه الحقيقية، القماش المخملي، فقاعات الصابون — **أغلى في الأداء** |
| **`ShaderMaterial` / `RawShaderMaterial`** | مخصص | بتكتب Vertex + Fragment GLSL بنفسك (`Raw` مبيحقنش الـ built-ins) | الـ VFX، المياه المخصصة، الـ Particles المعقدة، وأي شكل غير تقليدي |

*(معلومة للمستقبل: في الأنظمة الحديثة مع `WebGPURenderer`، Three.js بيتجه لـ **`NodeMaterial`** و **TSL (Three.js Shading Language)** عشان تكتب الشيدر مرة واحدة بالجافاسكريبت ويترجم أوتوماتيك لـ GLSL في WebGL أو WGSL في WebGPU).*

---

### ج) أسرار الـ PBR (`MeshStandardMaterial` & `MeshPhysicalMaterial`)

الـ **PBR (Physically Based Rendering)** قائم على مبدأ فيزيائي اسمه **حفظ الطاقة (Energy Conservation)**:
> الضوء اللي بيسقط على السطح بيتقسم لجزئين فقط: جزء **بينعكس فوراً من السطح (Specular)**، وجزء **بيدخل جوه المادة ويتشتت ويطلع بلونها (Diffuse)** — ومجموعهم عمره ما يزيد عن 100% من الضوء الساقط!

1. **`roughness` (الخشونة من `0` لـ `1`):**
   الفيزياء تحت الكبوت بتفترض إن السطح متكون من مرايات مجهرية صغيرة اسمها **Microfacets**:
   - `0.0`: المرايات كلها باصة في نفس الاتجاه → انعكاس حاد زي المراية.
   - `1.0`: المرايات باصة في كل اتجاه عشوائياً → الضوء بيتشتت واللمعة بتختفي.
2. **`metalness` (المعدنية من `0` لـ `1`):**
   - `0.0` (**Dielectric / عازل:** خشب، بلاستيك، جلد، مية): ليه لون Diffuse واضح وانعكاس أبيض محايد (حوالي 4% فقط عند النظر عمودياً، ويزيد عند الحواف بالـ Fresnel).
   - `1.0` (**Conductor / معدن:** حديد، ذهب، نحاس): **المعدن بيمتص أي ضوء يدخله، فملوش Diffuse تقريباً!** كل لونه بييجي من الـ **Specular Reflection** الملون!
   - **قاعدة PBR الذهبية:** في الواقع المادة يا عازل (`0`) يا معدن (`1`). القيم المتوسطة (`0.4`) تستخدم فقط لو السطح فيه طبقة تراب/طلاء فوق معدن.
   - **النتيجة الكارثية اللي بتلخبط الكل:** بما إن المعدن (`metalness: 1`) بيعيش على انعكاس البيئة حواليه (**IBL - Image Based Lighting**)، لو حطيته في Scene **من غير `scene.environment` أو `material.envMap`**، هيطلع **أسود كحل** حتى لو حاطط 10 كشافات `PointLight`!
3. **تكلفة `transmission` في `MeshPhysicalMaterial`:**
   لما تفعّل `transmission: 1` عشان تعمل كوباية زجاج حقيقية بتكسر الضوء (`ior`, `thickness`):
   تحت الكبوت، الـ `WebGLRenderer` بيعمل **Render Pass إضافية** للمشهد كله (كل الأجسام الـ Opaque) جوه Buffer داخلي اسمه `transmissionRenderTarget` مع توليد Mipmaps (عشان الـ roughness يدي Blur للخلفية!)، وبعدين يرسم الزجاج فوقه! يعني فعلياً ضاعفت جزء كبير من شغل الرسم في الفريم!

---

### د) دهليز الـ Textures، الـ Color Space (sRGB vs Linear)، والـ Tone Mapping

أكتر سبب لمشكلة "الموديل شكله بهتان ومغسول عن Blender":

```text
ملف PNG على الديسك (sRGB Gamma ~2.2)
       │
       ├──► لو دي صورة ألوان (map / emissiveMap):
       │    texture.colorSpace = THREE.SRGBColorSpace
       │    (الـ GPU بيحولها أوتوماتيك لـ Linear جوه الشيدر عشان حسابات النور صح!)
       │
       └──► لو دي صورة بيانات رياضية (normalMap / roughnessMap / metalnessMap / aoMap):
            texture.colorSpace = THREE.NoColorSpace (الافتراضي!)
            (لو حطيتها sRGB هتبوّظ الزوايا والخشونة!)
```

#### 3 تفاصيل هندسية مهمة في الخرائط:
1. **Channel Packing (خريطة ORM في الـ glTF):**
   بدل ما تحمل 3 صور منفصلة للـ AO و Roughness و Metalness، في الـ Production بيتحطوا في صورة واحدة (**R = Occlusion, G = Roughness, B = Metalness**). Three.js مصمم يقرأ كل واحدة من القناة بتاعتها تلقائياً! *(فلو هتضرب `roughness` أو `metalness` مع الخريطة، افتكر إن Three.js بيضرب `material.roughness * roughnessMap.g` — فخلّي `material.roughness = 1.0` لما تستخدم `roughnessMap` عشان متضاعفش التعتيم!).*
2. **معضلة الـ `aoMap` وقناة الـ UV التانية (`uv1` vs `uv2`):**
   - قبل Three.js `r151`، الـ `aoMap` والـ `lightMap` كانوا مبرمجين يقروا غصب عنهم من attribute اسمها `uv2`.
   - من **`r151+`** اتضافت خاصية `texture.channel` (من `0` لـ `3`)، وبقى الافتراضي لكل الخرائط هو **`0` (`uv`)**! فلو موديل عندك عامل Bake للـ AO على الـ UV التانية (`uv1`)، لازم `GLTFLoader` أو إنت بنفسك تحدد: `material.aoMap.channel = 1`.
3. **الـ Tone Mapping (`ACESFilmic` / `AgX`) و `toneMapped`:**
   كل حسابات الإضاءة في الـ Shader بتتم في **HDR Linear Space** (شدة الضوء ممكن توصل `5.0` أو `20.0`). قبل ما الصورة تطلع للشاشة، الـ Renderer بيعمل:
   1. **Tone Mapping** (يضغط القيم العالية بنعومة جوه `0..1` عشان متتحرقش أبيض).
   2. **Linear → sRGB** (`renderer.outputColorSpace = THREE.SRGBColorSpace`).
   - لو عندك لون Brand أو شاشة UI أو ليزر عاوز لونه يطلع **مطابق 100%** من غير ما الـ Tone Mapper يغمّقه، أو عاوز قوة لون تعدي `1.0` عشان تشغل **UnrealBloomPass** بقوة: اقفل **`toneMapped: false`**!

---

### هـ) دهليز الشفافية والترتيب: `Render Lists`, `depthWrite`, `alphaTest`, `renderOrder`

في كل فريم، الـ `WebGLRenderer` بيقسم كل الأجسام المرئية لقائمتين منفصلتين تماماً:

```text
                       [ كل الـ Meshes اللي جوه الكاميرا ]
                                        │
            ┌───────────────────────────┴───────────────────────────┐
            ▼                                                       ▼
   1. Opaque List (transparent: false)                  2. Transparent List (transparent: true)
   ───────────────────────────────────                  ─────────────────────────────────────
   • بتترسم الأول                                       • بتترسم بعد الـ Opaque
   • الترتيب: من الأقرب للأبعد (Front-to-Back)          • الترتيب: من الأبعد للأقرب (Back-to-Front)
   • السبب: Early-Z Rejection في الـ GPU                 • السبب: معادلة الـ Alpha Blending غير تبديلية!
   • depthWrite = true                                  • الفرز بيتم بـ Origin الـ Mesh (مش المثلثات!)
```

#### ليه الترتيب ده بيعمل كوارث (Sorting Glitches)؟
1. **الفرز بيتم على مستوى الـ Mesh كله، مش المثلثات:**
   لو عندك مجسم معقد شفاف (أو مجسمين شفافين متداخلين)، الـ GPU بيرسم كل مثلثات Mesh A وبعدين كل مثلثات Mesh B حسب بُعد **مركز (Origin)** كل Mesh عن الكاميرا. النتيجة إن أوجه من الظهر بتترسم قدام الوش والعكس!
2. **فخ `depthWrite: true` على الأجسام الشفافة:**
   افتراضياً `depthWrite` قيمته `true` حتى لو عملت `transparent: true`!
   لو جزء شفاف بنسبة `opacity: 0.1` اترسم الأول وكتب عمقه في الـ Z-Buffer، لما ييجي جسم شفاف تاني وراه يترسم، الـ Depth Test هيرفضه ويقطعه كأن الأولاني حتة خشب مش زجاج!
3. **الـ 3 حلول الاحترافية للشفافية:**
   - **حالة Cutout (أوراق شجر، شعر، شبك، عشب — البيكسل يا مرئي يا شفاف تماماً):**
     متستخدمش `transparent: true` أصلاً! استخدم **`transparent: false` + `alphaTest: 0.5`**!
     الـ Shader هيعمل `discard;` للبيكسلات الشفافة، والجسم هيفضل في قائمة الـ **Opaque** بترتيب و `depthWrite` مثاليين!
   - **حالة Particles / دخان / نار / Hologram:**
     استخدم **`transparent: true` + `depthWrite: false`** (وعند اللزوم `blending: THREE.AdditiveBlending`).
   - **حالة مجسم شفاف صلب مقفول (كوباية فاضية وعاوز تشوف ضهرها ووشها صح):**
     ارسم نسختين أو Pass الضهر الأول (`side: THREE.BackSide`, `renderOrder: 1`) وبعدين الوش (`side: THREE.FrontSide`, `renderOrder: 2`)، أو استخدم **`alphaHash: true`** (في الإصدارات الحديثة بيعمل Dithering شفاف من غير sorting glitches لما يتنعم بالـ TAA).

---

### و) تخصيص الشيدر بـ `onBeforeCompile` وإدارة الـ VRAM (`dispose`)

- **`onBeforeCompile(shader, renderer)`**:
  بتخليك تعدّل سطور GLSL جوه `MeshStandardMaterial` (مثلاً تحرّك أوراق الشجر بالريح في الـ Vertex Shader) وتحتفظ بكل نظام الإضاءة والظلال الجاهز بتاع Three.js!
  **الشرط الإلزامي:** لازم تعرّف `material.customProgramCacheKey = () => 'wind-shader-v1'`، لأن Three.js مبيقرأش جسم دالة `onBeforeCompile` وهو بيحسب مفتاح الـ Cache!
- **إدارة الذاكرة (`dispose`):**
  نادي `material.dispose()` لما تستغني عن المادة (ومش متشاركة مع أي Mesh تاني).
  **تنبيه خطير:** `material.dispose()` **مبتعملش `dispose()` للـ Textures** اللي جواها (لأن الـ Texture ممكن تكون مستخدمة في Material تانية)! لازم تلف على خرائط المادة وتعمل `texture.dispose()` بنفسك عشان تفضي الـ VRAM.

---

## 3. أشهر الفخاخ والـ Bugs الحقيقية (✅ الصح و ❌ الغلط)

### فخ 1: إضافة `map` (أو تغيير `flatShading`) بعد أول Render من غير `needsUpdate = true`
```js
// ❌ غلط: الماتريال اترسمت من غير USE_MAP، فلما تركّب عليها صورة بعدين مش هتبان!
const mat = new THREE.MeshStandardMaterial({ color: 0xffffff });
renderer.render(scene, camera);

textureLoader.load('/wood.jpg', (tex) => {
  tex.colorSpace = THREE.SRGBColorSpace;
  mat.map = tex; // ⚠️ الشيدر اللي اتعمله Compile مفيهوش #define USE_MAP!
});

// ✅ صح: فعّل needsUpdate عشان Three.js يعيد بناء الـ Shader Program
textureLoader.load('/wood.jpg', (tex) => {
  tex.colorSpace = THREE.SRGBColorSpace;
  mat.map = tex;
  mat.needsUpdate = true; // (لو كنت حاطط صورة Fallback 1x1 من الأول مكنتش هتحتاج Recompile أصلاً!)
});
```

---

### فخ 2: المعدن (`metalness: 1`) طالع أسود تماماً في المشهد
```js
// ❌ غلط: المعادن ملهاش Diffuse، من غير Environment Map هتموت وتسود!
const scene = new THREE.Scene();
scene.add(new THREE.DirectionalLight(0xffffff, 2));
const metal = new THREE.MeshStandardMaterial({
  color: 0xffd700,
  metalness: 1.0,
  roughness: 0.2
}); // النتيجة: شبه أسود ما عدا نقطة لمعة صغيرة!

// ✅ صح: وفّر Environment Map (HDRI + PMREMGenerator أو RoomEnvironment)
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
```

---

### فخ 3: خلط الـ `colorSpace` بين صور الألوان وصور البيانات
```js
// ❌ غلط 1: نسيت SRGBColorSpace في صورة الألوان -> اللون طالع بهتان/مغسول أبيض!
const colorMap = loader.load('/albedo.png');

// ❌ غلط 2: حطيت SRGBColorSpace على الـ normalMap أو roughnessMap -> الإضاءة والانعكاس بايظين!
const normalMap = loader.load('/normal.png');
normalMap.colorSpace = THREE.SRGBColorSpace;

// ✅ صح: sRGB للألوان فقط، و NoColorSpace (Linear) لباقي الخرائط الرياضية
const colorMap = loader.load('/albedo.png');
colorMap.colorSpace = THREE.SRGBColorSpace;

const normalMap = loader.load('/normal.png');
normalMap.colorSpace = THREE.NoColorSpace; // ده الافتراضي أصلاً، سيبه زي ما هو!
```

---

### فخ 4: استخدام `transparent: true` لأوراق الشجر أو الـ Cutout Textures
```js
// ❌ غلط: أوراق الشجر بتاكل اللي وراها أو ترتيبها بيتشقلب لما تلف الكاميرا!
const leafMat = new THREE.MeshStandardMaterial({
  map: leafTexture,
  transparent: true,
  side: THREE.DoubleSide
});

// ✅ صح: Cutout بالـ alphaTest يخليها Opaque فتترسم بترتيب و Depth Buffer سليم 100%
const leafMat = new THREE.MeshStandardMaterial({
  map: leafTexture,
  alphaTest: 0.5,
  transparent: false,
  side: THREE.DoubleSide
});
```

---

### فخ 5: نسيان `depthWrite: false` في الـ Particles الشفافة
```js
// ❌ غلط: مربعات الـ Particles الشفافة بتقصّ الـ Particles اللي وراها وتطلع مربعات سوداء/مقطوعة!
const particleMat = new THREE.PointsMaterial({
  map: glowTex,
  transparent: true,
  blending: THREE.AdditiveBlending
});

// ✅ صح: اقفل الكتابة في الـ Depth Buffer
const particleMat = new THREE.PointsMaterial({
  map: glowTex,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});
```

---

### فخ 6: استخدام `roughnessMap` مع `roughness` غير `1.0`
```js
// ❌ غلط: Three.js بيضرب roughness * roughnessMap.g! لو عاوز تفاصيل الخريطة بالظبط،
// القيمة 0.2 هتقلل خشونة الخريطة كلها للخُمس وتخلي الخشب يلمع زي البلاستيك!
const mat = new THREE.MeshStandardMaterial({
  roughness: 0.2,
  roughnessMap: woodRoughnessTex
});

// ✅ صح: خلّي roughness = 1.0 (أو metalness = 1.0 مع metalnessMap) عشان الخريطة هي اللي تتحكم بالكامل
const mat = new THREE.MeshStandardMaterial({
  roughness: 1.0,
  roughnessMap: woodRoughnessTex
});
```

---

### فخ 7: اتنين `onBeforeCompile` مختلفين من غير `customProgramCacheKey`
```js
// ❌ غلط: الاتنين ليهم نفس الخصائص الأساسية، فالثاني هياخد Shader الأولاني وكود onBeforeCompile بتاعه هيتنسي!
mat1.onBeforeCompile = (shader) => { /* تعديل 1 */ };
mat2.onBeforeCompile = (shader) => { /* تعديل 2 */ };

// ✅ صح: ادي كل واحد Cache Key مميز
mat1.onBeforeCompile = (shader) => { /* تعديل 1 */ };
mat1.customProgramCacheKey = () => 'custom-effect-1';

mat2.onBeforeCompile = (shader) => { /* تعديل 2 */ };
mat2.customProgramCacheKey = () => 'custom-effect-2';
```

---

### فخ 8: نسيان `texture.dispose()` عند مسح الـ Material
```js
// ❌ غلط: material.dispose() مبتفضّيش الـ Textures من ذاكرة كارت الشاشة (VRAM)!
mesh.material.dispose();

// ✅ صح: امسح الخرائط اللي مش متشاركة مع Materials تانية
function disposeMaterialAndTextures(material) {
  for (const key of Object.keys(material)) {
    const value = material[key];
    if (value && typeof value === 'object' && value.isTexture) {
      value.dispose();
    }
  }
  material.dispose();
}
```

---

### فخ 9: ألوان Neon أو Brand UI بهتانة بسبب الـ Tone Mapping
```js
// ❌ غلط: ACESFilmicToneMapping هيغمّق اللون الصافي أو يكسر تطابقه مع الـ CSS، ويضعف الـ Bloom!
const laserMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 0.5, 0.5) });

// ✅ صح: اعفي الماتريال من الـ Tone Mapping
const laserMat = new THREE.MeshBasicMaterial({
  color: new THREE.Color(4, 0.5, 0.5),
  toneMapped: false
});
```

---

## 4. ملخص القواعد الذهبية (Cheat Sheet)

- **الـ Mental Model:** `Material` = GLSL Shader + Uniforms + WebGL Render State (ومبيترجمش غير في أول Render إلا لو ناديت `compileAsync`).
- **`needsUpdate = true`:** استعملها فقط لما تغيّر خاصية هيكلية بتغير الـ `#define`s (زي إضافة `map` كانت `null` أو تغيير `flatShading`/`alphaTest`). تعديل الـ `color`/`roughness`/`opacity` مبيناديش Recompile.
- **المعادن و الـ PBR:** أي `metalness > 0` محتاج **`scene.environment`** (IBL) وإلا هيطلع أسود. ولما تستخدم `roughnessMap` أو `metalnessMap` خلي العامل المضروب `1.0`.
- **الـ Color Space:** `THREE.SRGBColorSpace` لصور الألوان (`map`, `emissiveMap`)، و `THREE.NoColorSpace` (الافتراضي) لصور البيانات (`normalMap`, `roughnessMap`, `metalnessMap`, `aoMap`).
- **الأداء والـ MatCap:** لو مش محتاج إضاءة ديناميكية في مشهد stylized، `MeshMatcapMaterial` بيديك جودة عالية بصفر إضاءة وتكلفة شيدر تافهة. واحذر من كثرة الـ `transmission` في `MeshPhysicalMaterial` لأنه بيعمل Render Pass إضافية.
- **قواعد الشفافية الثلاثة:**
  1. ورق شجر / شبك ← `transparent: false` + `alphaTest: 0.5`.
  2. Particles / وهج ← `transparent: true` + `depthWrite: false`.
  3. ألوان Neon / Bloom / UI دقيقة ← `toneMapped: false`.
- **تجنّب التقطيع والـ Leaks:** نادي `await renderer.compileAsync(model, camera, scene)` في شاشة التحميل، وادي `customProgramCacheKey` مع `onBeforeCompile`، وافتكر دايماً إن `material.dispose()` **مبيعملش `dispose()` للـ Textures**!
