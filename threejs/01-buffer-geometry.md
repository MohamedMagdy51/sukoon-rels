# BufferGeometry في Three.js (دليل الاحتراف)

الـ **`BufferGeometry`** هو العمود الفقري لكل حاجة بتترسم في **Three.js** — سواء كانت `Mesh`، أو `Points` (Particles)، أو `Line`، وحتى الـ `InstancedMesh`. كل الأشكال الجاهزة اللي بتستخدمها (`BoxGeometry`، `SphereGeometry`، `PlaneGeometry`...) هي في الحقيقة مجرد Classes وارثة من `BufferGeometry` وبتملى الـ Buffers بتاعتها أوتوماتيك.

فهمك لـ `BufferGeometry` تحت الكبوت هو الخط الفاصل بين واحد "بيستخدم Three.js كـ Wrapper جاهز" وبين مهندس فاهم **WebGL وذاكرة الـ GPU** ويقدر يبني مشاهد بـ 60 FPS بمئات الآلاف من النقط من غير Memory Leaks ولا Bugs غريبة.

---

## 1. الـ Mental Model: الـ `BufferGeometry` مش "شكل"، ده "خريطة ذاكرة للـ GPU"!

أكبر غلطة في الفهم إنك تتخيل الـ `BufferGeometry` إنه "مجموعة نقط ومثلثات" بالمعنى الهندسي البسيط.

الصورة الذهنية الصح:
> **`BufferGeometry` هو جسر مباشر (Thin Wrapper) بين ذاكرة الـ CPU (JavaScript TypedArrays) وذاكرة الـ GPU (VRAM Buffers).**

### ليه Three.js لغى الـ `THREE.Geometry` القديم؟
زمان (قبل إصدار `r125`) كان فيه `THREE.Geometry` اللي بيخزن النقط كـ JavaScript Objects زي `new THREE.Vector3(x, y, z)` والأوجه كـ `new THREE.Face3(a, b, c)`.
المشكلة كانت كارثية للأداء:
1. **الـ GPU مبيفهمش JS Objects** — الـ GPU بيفهم فقط شرائح متصلة من البايتات في الذاكرة (**Contiguous Raw Bytes**).
2. مع كل تعديل، Three.js كان بيضطر يحوّل آلاف الـ Objects لـ `Float32Array` قبل ما يبعتها لكارت الشاشة.
3. كمية الـ Objects دي كانت بتعصر الـ **Garbage Collector (GC)** وتعمل تقطيع (Frame Drops / Stuttering).

فجاء الـ **`BufferGeometry`** عشان يخليك تخزن الداتا من الأول على هيئة **TypedArrays** مسطحة (`Float32Array`، `Uint16Array`، `Uint32Array`) بنفس ترتيب البايتات اللي الـ GPU مستنيه بالظبط!

```text
CPU (JavaScript Heap)                      GPU (VRAM)
─────────────────────                      ──────────
Float32Array [x0,y0,z0, x1,y1,z1, ...]  ──► WebGLBuffer (VBO - position)
Float32Array [nx,ny,nz, ...]            ──► WebGLBuffer (VBO - normal)
Float32Array [u0,v0, u1,v1, ...]        ──► WebGLBuffer (VBO - uv)
Uint16Array  [0, 1, 2,  0, 2, 3]        ──► WebGLBuffer (EBO/IBO - index)
```

---

## 2. الدهاليز تحت الكبوت (Under the Hood — WebGL & GPU Pipeline)

### أ) الـ Attributes والـ VBOs والـ VAOs
كل خاصية بتضيفها عن طريق `geometry.setAttribute(name, bufferAttribute)` بتتحول تحت الكبوت لـ:
1. **`VBO` (Vertex Buffer Object):** مخزن بايتات حقيقي في ذاكرة الـ GPU (`gl.createBuffer()` + `gl.bufferData()`).
2. **`VAO` (Vertex Array Object):** Three.js (في WebGL 2) بيعمل Cache لكل ربطة الـ Attributes (`gl.vertexAttribPointer`) جوه VAO واحد، عشان في كل فريم (60 مرة في الثانية) ما يضيعش وقت يعيد توصيل كل Attribute من الأول.
3. **الربط بالـ Vertex Shader:** الاسم اللي بتديه للـ Attribute هو **نفس الاسم** اللي الـ Vertex Shader بيقراه بالظبط:
   ```glsl
   // جوه الـ Vertex Shader (بيقرأ من الـ BufferGeometry بالاسم!)
   attribute vec3 position; // itemSize = 3
   attribute vec3 normal;   // itemSize = 3
   attribute vec2 uv;       // itemSize = 2
   attribute float aScale;  // Custom Attribute إنت اللي عاملها!
   ```
   عشان كده تقدر تضيف **Custom Attributes** (زي `aRandom` أو `aSpeed` أو `aSize`) وتستخدمها جوه `ShaderMaterial` بحرية تامة!

أشهر الـ Built-in Attributes في Three.js:

| الـ Attribute | المعنى | `itemSize` | نوع الـ Array المعتاد |
| :--- | :--- | :---: | :--- |
| **`position`** | إحداثيات كل نقطة `(x, y, z)` | `3` | `Float32Array` |
| **`normal`** | المتجه العمودي على السطح (أساسي للإضاءة والانعكاس) | `3` | `Float32Array` |
| **`uv`** | إحداثيات فرد الصورة/الـ Texture `(u, v)` من `0` لـ `1` | `2` | `Float32Array` |
| **`color`** | لون لكل نقطة `(r, g, b)` (بيشتغل مع `vertexColors: true`) | `3` | `Float32Array` |

---

### ب) الـ Winding Order و الـ Back-Face Culling (ليه المثلث بيختفي؟)
في عالم الـ 3D والـ WebGL، **كل حاجة في النهاية بتتكسر لمثلثات** (كل 3 نقط ورا بعض = مثلث).
الـ GPU عشان يوفر نص مجهوده، بيعمل حاجة اسمها **Back-Face Culling**: أي مثلث "مديك ضهره" مبيترسمش أصلاً (لأنك المفروض مش شايف جوه المجسمات المقفولة).

طيب الـ GPU بيعرف منين إن المثلث مديك وشه ولا ضهره؟
عن طريق **ترتيب النقط (Winding Order)** من وجهة نظر الكاميرا:
- **عكس عقارب الساعة (Counter-Clockwise / CCW):** ده الـ **Front Face** (الوش — بيترسم افتراضياً مع `THREE.FrontSide`).
- **مع عقارب الساعة (Clockwise / CW):** ده الـ **Back Face** (الضهر — بيتمسح/بيتحجب افتراضياً!).

```text
      v0 (0, 1, 0)                      v0 (0, 1, 0)
         /   \                             /   \
        /     \                           /     \
       ▼       \                         /       ▼
  v1 (-1,-1,0) ──► v2 (1,-1,0)     v1 (-1,-1,0) ◄── v2 (1,-1,0)

  v0 → v1 → v2 (CCW)               v0 → v2 → v1 (CW)
  ✅ Front Face (مرئي)             ❌ Back Face (مخفي بـ Culling)
```

---

### ج) الـ Indexed vs Non-Indexed Geometry (وفخ الـ 24 نقطة في المكعب!)
لو بترسم **مربع (Quad)**، هو عبارة عن مثلثين.
- **Non-Indexed (`gl.drawArrays`):** هتكتب 6 نقط في الـ `position` (وفيه نقطتين متكررين).
- **Indexed (`gl.drawElements`):** بتكتب 4 نقط بس في الـ `position`، وبتبعت مصفوفة `index` (بتروح لـ **EBO/IBO** في الـ GPU) تقول فيها: "ارسم مثلث `[0, 1, 2]` ومثلث `[0, 2, 3]`".

```js
const geometry = new THREE.BufferGeometry();

const positions = new Float32Array([
  -1,  1, 0, // 0: فوق شمال
  -1, -1, 0, // 1: تحت شمال
   1, -1, 0, // 2: تحت يمين
   1,  1, 0  // 3: فوق يمين
]);

geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geometry.setIndex([
  0, 1, 2, // مثلث 1 (CCW)
  0, 2, 3  // مثلث 2 (CCW)
]);
```

#### ⚠️ دهليز مهم جداً: ليه الـ `BoxGeometry` فيه **24 نقطة** مش **8 نقط**؟
في الـ GPU، الـ Vertex مش مجرد `(x, y, z)`؛ الـ Vertex هو **باكدج كاملة** من `(position + normal + uv + color)` عند نفس الـ Index!
في المكعب، كل زاوية بيشترك فيها 3 أوجه، بس:
- الوجه اللي فوق الـ `normal` بتاعه `(0, 1, 0)`.
- الوجه اللي قدام الـ `normal` بتاعه `(0, 0, 1)`.
- الوجه اللي على اليمين الـ `normal` بتاعه `(1, 0, 0)`.

مينفعش نفس الـ Index يشيل 3 قيم `normal` مختلفة! لو جمعتهم في 8 نقط بس وعملت `computeVertexNormals()`، الـ Three.js هيجمع الـ Normals وياخد المتوسط بتاعهم، فالمكعب هيطلع **منعّم وشكله زي الكورة (Smooth Shading)** مش حاد الحواف!
عشان كده المكعب الصح ليه **6 أوجه × 4 نقط = 24 Vertex** (ومع ذلك لسه Indexed لأن كل وجه فيه مثلثين مشتركين في 4 نقط بدل 6).

- لو عاوز حواف حادة (Flat/Sharp Shading) على Geometry فيها Index، يا إما تفكها بـ `geometry.toNonIndexed()` وبعدين `geometry.computeVertexNormals()`، يا إما تستخدم `flatShading: true` على الـ Material.

---

### د) ترتيب الذاكرة: Separate Buffers vs `InterleavedBuffer`
افتراضياً، Three.js بيستخدم نمط **SoA (Structure of Arrays)**:
- Buffer للـ `position` لوحده: `[x0,y0,z0, x1,y1,z1, ...]`
- Buffer للـ `normal` لوحده: `[nx0,ny0,nz0, nx1,ny1,nz1, ...]`
- Buffer للـ `uv` لوحده: `[u0,v0, u1,v1, ...]`

لكن فيه نمط تاني متقدم اسمه **AoS (Array of Structures)** باستخدام **`InterleavedBuffer`** و **`InterleavedBufferAttribute`**:
- Buffer واحد مجمع كل بيانات النقطة جنب بعضها: `[x0,y0,z0, nx0,ny0,nz0, u0,v0,  x1,y1,z1, ...]`
- بتحدد الـ **`stride`** (عدد القيم لكل نقطة، هنا `8`) والـ **`offset`** لكل Attribute (`position: 0`, `normal: 3`, `uv: 6`).

**امتى تستخدمه؟**
- `InterleavedBuffer` ممتاز للـ **Static Meshes** (زي الموديلات اللي جاية من glTF) لأنه بيحسّن الـ **GPU Cache Locality** (الـ GPU بيقرأ كل بيانات النقطة في سحبة ذاكرة واحدة).
- Separate `BufferAttribute` أفضل لو بتحدّث `position` بس كل فريم (عشان متبعتش الـ `uv` والـ `normal` تاني للـ GPU بدون داعي).

---

### هـ) الـ Bounding Box / Bounding Sphere و الـ Frustum Culling
الـ Renderer قبل ما يرسم أي Mesh، بيسأل: "هل الـ Mesh ده جوه مجال رؤية الكاميرا (Camera Frustum)؟"
لو بره الكاميرا، مش هيبعته للـ GPU أصلاً — وده اسمه **Frustum Culling**.

الـ Renderer مش بيختبر كل نقطة في الـ Geometry (ده هيبقى بطيء جداً)؛ هو بيختبر **كورة وهمية محيطة بالشكل (`geometry.boundingSphere`)** بتتحسب مرة واحدة وتتكاش!
نفس الكلام مع الـ **Raycaster** (لما تدوس بالماوس على شكل 3D): بيعمل اختبار سريع مع الـ `boundingSphere` والـ `boundingBox` الأول قبل ما يختبر المثلثات.

> لو حرّكت النقط بتاعة الـ `BufferGeometry` ديناميكياً لمكان بعيد عن مكانها الأصلي ونسيت تنادي `geometry.computeBoundingSphere()`، الـ Frustum Culling هيفضل فاكر الشكل في مكانه القديم، فالشكل **هيختفي فجأة** لما تلف الكاميرا والـ Raycaster مش هيلقطه!

---

### و) التحديث الديناميكي (Dynamic Updates) تحت الكبوت
لما تعدّل قيم في `geometry.attributes.position.array`:
1. **`needsUpdate = true`**: ده مش boolean عادي، ده **Setter** بيزوّد عداد داخلي اسمه `attribute.version++`. في الفريم الجاي، Three.js بيقارن الـ `version` بآخر نسخة مبعوتة للـ GPU، ولما يلاقيهم مختلفين بينادي `gl.bufferSubData()` ويرفع الداتا الجديدة للـ GPU.
2. **تلميح الاستخدام (`setUsage`)**:
   ```js
   // قول للـ GPU driver إن الـ Buffer ده هيتعدل كتير (gl.DYNAMIC_DRAW بدل gl.STATIC_DRAW)
   positionAttr.setUsage(THREE.DynamicDrawUsage);
   ```
3. **الرفع الجزئي (`addUpdateRange`)**:
   لو عندك Buffer فيه 100,000 نقطة وعدّلت أول 50 نقطة بس، متخليش Three.js يرفع الـ 100,000 نقطة للـ GPU!
   ```js
   // ارفع من index 0 لحد 150 رقم (50 نقطة × 3) فقط
   positionAttr.clearUpdateRanges();
   positionAttr.addUpdateRange(0, 50 * 3);
   positionAttr.needsUpdate = true;
   ```
4. **الـ `setDrawRange(start, count)`**:
   بما إنك **مينفعش تكبّر حجم Buffer موجود في الـ GPU**، الحيلة الاحترافية للـ Particles أو الخطوط اللي بتطول مع الوقت هي إنك تحجز أكبر حجم ممكن من الأول (Pre-allocation)، وتتحكم في كام نقطة تترسم بالظبط باستخدام:
   ```js
   geometry.setDrawRange(0, activeVertexCount);
   ```

---

### ز) الـ `groups` (أكثر من Material على نفس الـ `BufferGeometry`)
تقدر ترسم أجزاء مختلفة من نفس الـ `BufferGeometry` بـ Materials مختلفة باستخدام `geometry.addGroup(start, count, materialIndex)` وتدي للـ Mesh مصفوفة `[mat0, mat1]`.
*(ملاحظة أداء: كل Group بيتحوّل لـ **Draw Call** منفصل، فمتبالغش فيهم عشان الـ Draw Calls بتقلل الأداء).*

---

### ح) الذاكرة في الـ GPU والـ `dispose()`
الـ **Garbage Collector** بتاع JavaScript بينضّف رامات الـ CPU فقط، **ملوش سلطة مباشرة على ذاكرة كارت الشاشة (VRAM)**!
لو شلت Mesh من الـ Scene بـ `scene.remove(mesh)` ومناديتش `geometry.dispose()`، الـ VBOs بتاعته بتفضل محجوزة في الـ GPU لحد ما التاب يتقفل (أو يحصل `WebGL Context Lost` ويكراش!).
- **تحذير:** لو نفس الـ `geometry` مستخدمة في 100 Mesh (Shared Geometry — وده Best Practice عظيم)، **إوعى** تعملها `dispose()` إلا لما تتأكد إن مفيش ولا Mesh لسه بيستخدمها!

---

## 3. أشهر الفخاخ والـ Bugs الحقيقية (✅ الصح و ❌ الغلط)

### فخ 1: تعديل النقط في الـ Animation Loop من غير `needsUpdate = true`
```js
// ❌ غلط: بتعدّل في رامات الـ CPU بس، والـ GPU مش حاسس بحاجة!
function animate(time) {
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setZ(i, Math.sin(time + i));
  }
  renderer.render(scene, camera);
}

// ✅ صح: إبلاغ Three.js عشان يرفع التعديل للـ GPU + تحديث الـ normals لو فيه إضاءة
function animate(time) {
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setZ(i, Math.sin(time + i));
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals(); // لو بتستخدم Material بتتفاعل مع الإضاءة
  renderer.render(scene, camera);
}
```

---

### فخ 2: محاولة تغيير حجم الـ `Float32Array` بعد ما الـ Buffer اترفع للـ GPU
```js
// ❌ غلط: WebGL bufferSubData هيفشل أو يعمل Glitch لأن حجم الـ GPU Buffer ثابت بعد أول رسمة!
geometry.attributes.position.array = new Float32Array(newCount * 3);
geometry.attributes.position.needsUpdate = true;

// ✅ صح (الحل الاحترافي): Pre-allocate أكبر حجم محتاجينه + استخدم setDrawRange
const MAX_POINTS = 10000;
const positions = new Float32Array(MAX_POINTS * 3);
const posAttr = new THREE.BufferAttribute(positions, 3);
posAttr.setUsage(THREE.DynamicDrawUsage);

geometry.setAttribute('position', posAttr);
geometry.setDrawRange(0, currentCount); // غيّر ده براحتك في أي وقت!
```
*(لو مضطر فعلاً تعمل Buffer بحجم جديد تماماً، اعمل `new THREE.BufferAttribute(...)` جديد أو اعمل `dispose()` للـ Geometry القديمة وابني واحدة جديدة).*

---

### فخ 3: الشكل بيطلع "أسود تماماً" مع `MeshStandardMaterial`
```js
// ❌ غلط: MeshStandardMaterial محتاج إضاءة + normals عشان يحسب انعكاس النور!
const geometry = new THREE.BufferGeometry();
geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0x00ff00 }));
// النتيجة: أسود كحل (حتى لو فيه إضاءة في الـ Scene) لأن مفيش normal attribute!

// ✅ صح: يا تحسب الـ normals تلقائياً يا تدخلهم بنفسك
geometry.computeVertexNormals();
```

---

### فخ 4: المثلث مرسوم صح بس "مختفي" بسبب الـ Winding Order
```js
// ❌ غلط: النقط مترتبة مع عقارب الساعة (CW) قدام الكاميرا، فبيحصلها Back-Face Culling!
const vertices = new Float32Array([
   0,  1, 0, // فوق
   1, -1, 0, // يمين
  -1, -1, 0  // شمال
]);

// ✅ صح: رتب النقط عكس عقارب الساعة (CCW) عشان تبص للكاميرا
const vertices = new Float32Array([
   0,  1, 0, // فوق
  -1, -1, 0, // شمال
   1, -1, 0  // يمين
]);
// (ومتلجأش لـ side: THREE.DoubleSide كـ "ترقيع" إلا لو الشكل فعلاً ورقة مسطحة محتاج تشوف وشها وضهرها!)
```

---

### فخ 5: اختفاء الشكل فجأة لما تلف الكاميرا بعد تحريك النقط (Stale Bounding Sphere)
```js
// ❌ غلط: حركت كل نقط الشكل 50 وحدة لليمين، بس الـ boundingSphere لسه عند (0,0,0)!
// أول ما (0,0,0) تخرج من الكاميرا، الـ Mesh كله هيختفي فجأة!
for (let i = 0; i < pos.count; i++) {
  pos.setX(i, pos.getX(i) + 50);
}
pos.needsUpdate = true;

// ✅ صح: حدّث الـ boundingSphere (أو اقفل frustumCulled لو الشكل بيتحرك عشوائياً في الـ Shader)
geometry.computeBoundingSphere();
// أو في حالة تعديل النقط جوه Vertex Shader:
// mesh.frustumCulled = false;
```

---

### فخ 6: نسيان حد الـ `65,535` في الـ `Uint16Array` (Index Overflow)
```js
// ❌ غلط: لو عندك 70,000 نقطة وحطيت الـ index في Uint16Array، أي رقم فوق 65535 هيلف ويرجع لصفر ويبوّظ الشكل!
geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(indices), 1));

// ✅ صح: ابعت JS Array عادي لـ setIndex وهي أوتوماتيك هتختار Uint16 أو Uint32 حسب أكبر رقم،
// أو استخدم Uint32Array لو عدد النقط > 65535:
geometry.setIndex(indices); // ذكي وتلقائي
// أو:
geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(indices), 1));
```

---

### فخ 7: عمل `new THREE.BufferGeometry()` جوه الـ `requestAnimationFrame`
```js
// ❌ كارثة: بتحجز VBO جديد في الـ GPU 60 مرة في الثانية = VRAM Memory Leak وكراش أكيد!
function animate() {
  mesh.geometry = createMyDynamicGeometry(time);
  renderer.render(scene, camera);
}

// ✅ صح: ابني الـ BufferGeometry مرة واحدة بره الـ loop، وعدّل الـ array بتاعها جوه الـ loop
// ولو لازم تبدلها، دايماً اعمل oldGeometry.dispose()!
```

---

## 4. ملخص القواعد الذهبية (Cheat Sheet)

- **الـ Mental Model:** `BufferGeometry` = TypedArrays على الـ CPU مرتبطة مباشرة بـ VBOs في الـ GPU.
- **الـ `position` بس مش كفاية للإضاءة:** أي Material بتتفاعل مع النور (`Standard`, `Physical`, `Phong`, `Lambert`) لازمها `normal` — نادي `geometry.computeVertexNormals()`.
- **الـ Winding Order:** رتب نقط المثلث **عكس عقارب الساعة (CCW)** عشان يظهر كـ Front Face ومتضطرش لـ `DoubleSide`.
- **الـ Vertex = باكدج كاملة:** لو نقطتين في نفس المكان بس ليهم `normal` أو `uv` مختلف (زي زوايا المكعب الحادة)، لازم يكونوا **2 Vertices منفصلين** مش نفس الـ Index.
- **التعديل الديناميكي:**
  - دايماً `attr.needsUpdate = true` بعد أي تعديل.
  - استخدم `attr.setUsage(THREE.DynamicDrawUsage)` للـ Buffers اللي بتتحدث كل فريم.
  - استخدم `addUpdateRange(offset, count)` لو بتعدل جزء صغير من Buffer ضخم.
  - **ممنوع تكبير الـ Array في مكانه:** اعمل Pre-allocation لأكبر حجم + تحكم بـ `geometry.setDrawRange(0, count)`.
- **الـ Frustum Culling:** لو عدّلت أماكن النقط بشكل كبير، نادي `geometry.computeBoundingSphere()` (ولو بتحركهم في الـ Vertex Shader، اضبط الـ boundingSphere يدوي أو استخدم `mesh.frustumCulled = false`).
- **تشارك الـ Geometry وتنظيف الذاكرة:** شارك نفس الـ `BufferGeometry` بين الـ Meshes المتشابهة، ولما تستغني عنها نهائياً نادي `geometry.dispose()` عشان تفضّي الـ VRAM.
