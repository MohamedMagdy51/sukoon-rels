import type { QuizQuestion } from '../../types/content';

export const threejsPart2Quizzes: Record<string, QuizQuestion[]> = {
  'threejs/04-textures': [
    {
      id: 'ttex-1',
      difficulty: 'تحت الكبوت',
      prompt: 'حمّلت صورة JPEG دقتها 4096×4096 حجمها على الديسك 350 KB بس (ومفعّل الـ Mipmaps). تقريباً هتحجز كام في ذاكرة كارت الشاشة (VRAM)؟',
      options: [
        'حوالي 350 KB (نفس حجمها على الديسك)',
        'حوالي 1.5 MB بعد فك الضغط',
        'حوالي 89.5 MB (4096 × 4096 × 4 بايت RGBA × 1.333 للـ Mipmaps)!',
        'حوالي 16 MB فقط',
      ],
      correctIndex: 2,
      explanation:
        'الـ GPU لا يقرأ JPEG مضغوطة؛ بتتفك لـ RGBA8 غير مضغوطة (67.1 MB) + 33.3% زيادة للـ Mipmaps = ~89.5 MB VRAM! لتقليل الـ VRAM الحقيقي لازم صيغ ضغط هاردوير مثل KTX2 (Basis Universal).',
    },
    {
      id: 'ttex-2',
      difficulty: 'فخ شائع',
      prompt: 'جبت موديل تيشيرت .glb من Blender (عبر GLTFLoader)، ولما بدّلت material.map بصورة لوجو جديدة حملتها بـ TextureLoader، اللوجو طلع مقلوب رأساً على عقب! الحل في سطر واحد إيه؟',
      options: [
        'texture.rotation = Math.PI',
        'texture.flipY = false (لأن معيار glTF بيستخدم أصل UV فوق شمال على عكس الافتراضي في TextureLoader وهو flipY = true)',
        'texture.wrapT = THREE.MirroredRepeatWrapping',
        'texture.colorSpace = THREE.NoColorSpace',
      ],
      correctIndex: 1,
      explanation:
        'GLTFLoader يضبط كل الخرائط على flipY = false لتتوافق مع معيار glTF 2.0، بينما TextureLoader الافتراضي يقلبها (flipY = true). سطر customTex.flipY = false يحلها فوراً.',
    },
    {
      id: 'ttex-3',
      difficulty: 'فخ شائع',
      prompt: 'عندك طريق أسفلت طويل بصورة 2K ومفعّل LinearMipmapLinearFilter، ومع ذلك الطريق بيطلع ضبابي وممسوح جداً على بُعد أمتار قليلة لما تبص عليه بزاوية مائلة! الحل الصح؟',
      options: [
        'تحوّل الـ minFilter لـ NearestFilter',
        'ترفع texture.anisotropy (مثلاً Math.min(8, renderer.capabilities.getMaxAnisotropy())) لأن الافتراضي هو 1 (مطفي) والـ Mipmap العادي مصمم لنسبة مربعة 1:1',
        'تقفل generateMipmaps = false',
        'تضاعف texture.repeat',
      ],
      correctIndex: 1,
      explanation:
        'عند الزوايا المائلة (Grazing Angles)، البيكسل يغطي مستطيل ممدود في الـ Texture، فالـ Mipmap المربع يمسح التفاصيل. الـ Anisotropic Filtering يسحب عينات متعددة على محور الميلان فيرجّع الحدة المذهلة!',
    },
    {
      id: 'ttex-4',
      difficulty: 'معماري',
      prompt: 'محتاج تستخدم نفس صورة الطوب على حيطة طويلة بـ repeat(10, 2) وحيطة قصيرة بـ repeat(2, 2) بدون ما تضاعف استهلاك الـ VRAM في كارت الشاشة. تعمل إيه؟',
      options: [
        'تحمّل الصورة مرتين بـ TextureLoader.load()',
        'تستخدم const shortTex = brickTex.clone() — بيديك repeat/offset مستقلين مع مشاركة نفس الـ THREE.Source والـ WebGLTexture في الـ VRAM بدون بايت زيادة!',
        'تعدّل repeat على نفس الـ Texture بين كل رسمة والتانية',
        'تستخدم CanvasTexture وتنسخها بـ drawImage',
      ],
      correctIndex: 1,
      explanation:
        'Three.js الحديث يفصل بيانات البايتات داخل texture.source (THREE.Source). استدعاء texture.clone() ينشئ Wrapper جديد بتحويلات UV مستقلة ويشاور على نفس بيانات الـ GPU في الـ VRAM مجاناً.',
    },
    {
      id: 'ttex-5',
      difficulty: 'فخ شائع',
      prompt: 'عملت floorTex.repeat.set(6, 6) فلقيت المربع الأول بس ظهر وباقي الأرضية عبارة عن خطوط ممطوطة بشعة! وكمان لما عملت rotation = Math.PI / 4 الصورة خرجت بره مكانها! السببين؟',
      options: [
        'نسيت material.needsUpdate = true و flipY = false',
        'الافتراضي للـ Wrapping هو ClampToEdgeWrapping (لازم wrapS = wrapT = RepeatWrapping)، والافتراضي لنقطة ارتكاز الدوران center هو (0, 0) فلازم center.set(0.5, 0.5)',
        'لازم تكون أبعاد الصورة 4K',
        'repeat لا تعمل مع MeshStandardMaterial',
      ],
      correctIndex: 1,
      explanation:
        'ClampToEdgeWrapping يمط آخر بيكسل عند أي UV > 1.0، ولازم RepeatWrapping للتكرار. وبما إن center الافتراضي عند الكورنر (0, 0)، الدوران بيزيح الصورة إلا لو خليت center.set(0.5, 0.5).',
    },
    {
      id: 'ttex-6',
      difficulty: 'فخ شائع',
      prompt: 'بتبني لعبة Pixel Art بصور 16×16 (أو بتخزن إحداثيات فيزياء في DataTexture). ليه الافتراضي في Three.js هيبوّظهم، وإيه الإعداد الصح؟',
      options: [
        'الافتراضي LinearFilter + Mipmaps بيسيحوا مربعات البيكسل ويخلطوا الأرقام الرياضية؛ الحل magFilter = minFilter = THREE.NearestFilter + generateMipmaps = false',
        'الافتراضي NearestFilter فلازم تغيّره لـ LinearFilter',
        'لازم ترفع anisotropy = 16',
        'لازم تفعّل premultiplyAlpha = true',
      ],
      correctIndex: 0,
      explanation:
        'الـ Bilinear/Trilinear Filtering بيدمج ألوان الجيران (Interpolation)، وده يطمس الـ Pixel Art ويدمّر أرقام الـ DataTexture/Toon gradient. NearestFilter مع إيقاف Mipmaps يحافظ على القيم الحادة بالظبط.',
    },
    {
      id: 'ttex-7',
      difficulty: 'تحت الكبوت',
      prompt: 'ليه صيغة KTX2 (Basis Universal) بتوفر 4 لـ 8 أضعاف من الـ VRAM مقارنة بـ WebP و AVIF رغم إن WebP و AVIF حجمهم صغير على الشبكة؟',
      options: [
        'لأن KTX2 بتمسح قناة الـ Alpha',
        'لأن WebP/AVIF مضغوطين للشبكة فقط وبيتفكوا بالكامل لـ RGBA خام جوه كارت الشاشة، أما KTX2 فتُترجم لصيغ ضغط هاردوير (ASTC/BC7/ETC2) يقرأها الـ GPU وهي مضغوطة جوه الـ VRAM نفسها!',
        'لأن KTX2 دقتها القصوى 512×512',
        'لأن KTX2 مبتدعمش Mipmaps',
      ],
      correctIndex: 1,
      explanation:
        'الفرق الجوهري بين Network Compression (PNG/JPG/WebP/AVIF) و GPU Hardware Texture Compression (KTX2 → ASTC/BC7/ETC2) هو إن التانية بتفضل مضغوطة في الـ VRAM نفسه!',
    },
    {
      id: 'ttex-8',
      difficulty: 'تحت الكبوت',
      prompt: 'ليه لما تشوف أرضية بلاط عالية الدقة بعيدة في الأفق بدون Mipmaps بتحصل ظاهرة الرعشة والزغللة البشعة (Shimmering / Moiré Aliasing) وكمان الأداء يقع؟',
      options: [
        'بسبب الـ Z-Fighting في الكاميرا',
        'لأن البيكسل الواحد على الشاشة بيغطي آلاف الـ Texels، فالقراءة العشوائية تقع مرة أبيض ومرة أسود مع أقل حركة وتضرب الـ GPU Texture Cache؛ الـ Mipmaps تحل الاتنين بزيادة 33.3% VRAM فقط!',
        'لأن flipY = true',
        'لأن wrapS = RepeatWrapping',
      ],
      correctIndex: 1,
      explanation:
        'الـ Mipmaps توفر نسخاً متدرجة النصف (2048→1024→...→1) فيقرأ الـ GPU من النسخة المناسبة للمسافة، فينعدم الـ Aliasing وتتحسن كفاءة الـ Texture Cache بشدة.',
    },
    {
      id: 'ttex-9',
      difficulty: 'تحت الكبوت',
      prompt: 'إزاي خصائص texture.repeat و texture.offset و texture.rotation بتشتغل فعلياً تحت الكبوت؟',
      options: [
        'بتلف على مصفوفة الـ uv في BufferGeometry وتضرب كل نقطة في الـ CPU',
        'مبتلمسش الـ BufferGeometry خالص! Three.js بتبني منهم مصفوفة 3×3 اسمها uvTransform وتبعتها كـ Uniform للـ Shader يضرب فيها الـ uv لحظياً',
        'بتعيد رسم الصورة على Canvas مخفي',
        'بتجبر الـ Shader يعمل Recompile كل مرة',
      ],
      correctIndex: 1,
      explanation:
        'بما إنهم بيتجمعوا في مصفوفة Uniform (uvTransform)، فتقدر تحرّك texture.offset كل فريم (زي شلال مية أو سحاب متحرك) بتكلفة تكاد تكون صفر!',
    },
    {
      id: 'ttex-10',
      difficulty: 'فخ شائع',
      prompt: 'عامل CanvasTexture بتعرض عداد نقط (Score) على شاشة جوه المشهد. إيه الكارثة اللي هتحصل لو حطيت canvasTexture.needsUpdate = true جوه دالة animate() كل فريم؟',
      options: [
        'النص هيتقلب بالمقلوب',
        'هترفع بيكسلات الـ Canvas كاملة من رامات الـ CPU لرامات الـ GPU عبر gl.texImage2D ستين مرة في الثانية رغم إن الرقم ثابت! الصح تناديها فقط لحظة ما النتيجة تتغير فعلياً',
        'الـ Canvas هتتمسح وتبقى شفافة',
        'مش هيحصل حاجة لأن Three.js بيتجاهلها',
      ],
      correctIndex: 1,
      explanation:
        'رفع Texture من الـ CPU للـ GPU عملية مكلفة على الـ Bus؛ مع CanvasTexture لا تنادي needsUpdate = true إلا بعد ما ترسم تغيير حقيقي على الـ 2D context فقط.',
    },
    {
      id: 'ttex-11',
      difficulty: 'فخ شائع',
      prompt: 'استخدمت VideoTexture لعرض فيديو على شاشة سينما 3D، بس الفيديو مش راضي يشتغل أوتوماتيك على الموبايل ولا Chrome! إيه أهم خاصيتين HTML لازم تظبطهم على عنصر <video>؟',
      options: [
        'controls و preload="none"',
        'muted = true و playsInline = true (عشان سياسة Autoplay في المتصفحات والموبايل تسمح بتشغيله بدون تدخّل صوتي وميفتحش Fullscreen على iOS!)',
        'loop = false و width = 4096',
        'crossOrigin = "none"',
      ],
      correctIndex: 1,
      explanation:
        'المتصفحات الحديثة تمنع Autoplay لأي فيديو مش muted، وعلى iOS Safari بدون playsInline الفيديو يخرج من الـ 3D ويفتح في مشغل النظام بملء الشاشة.',
    },
    {
      id: 'ttex-12',
      difficulty: 'معماري',
      prompt: 'عندك 50 يافطة مختلفة في شارع 3D. بدل 50 صورة و 50 Material و 50 Draw Call، جمعتهم في صورة واحدة (Texture Atlas)، لكن لما تبعد الكاميرا ألوان اليافطات المتجاورة بتسيح على حواف بعض (Texture Bleeding)! السبب والحل؟',
      options: [
        'السبب عدم تفعيل flipY',
        'في مستويات الـ Mipmaps البعيدة، الفلتر بيدمج بيكسلات المربع مع جاره المباشر في الـ Atlas؛ الحل ترك Padding (مسافة أمان كام بيكسل بلون الحافة) بين كل صورة والتانية جوه الـ Atlas!',
        'الحل استخدام ClampToEdgeWrapping',
        'الحل تكبير الصورة لـ 16K',
      ],
      correctIndex: 1,
      explanation:
        'مع تصغير الـ Mipmaps، البيكسلات المجاورة داخل الـ Atlas بتتجمع مع بعضها. وجود Edge Padding (مثلاً 4–16px حسب الدقة) يمنع تسرب الألوان (Texture Bleeding).',
    },
    {
      id: 'ttex-13',
      difficulty: 'فخ شائع',
      prompt: 'رفعت صورة 8192×8192 لمشهد 3D شغّال على موبايل الـ maxTextureSize بتاعه 4096. إيه اللي هيحصل وقت التحميل؟',
      options: [
        'الـ GPU هيضغطها لـ KTX2 تلقائياً',
        'Three.js هيضطر يصغّر الصورة بـ <canvas> على الـ CPU وقت التحميل مما يجمّد الموبايل أو يعمل Crash! القاعدة: لا تتعدى 2048 للموبايل و 4096 للديسكتوب',
        'هتترسم نص الصورة بس',
        'المتصفح هيتجاهلها بصمت',
      ],
      correctIndex: 1,
      explanation:
        'دائماً احترم renderer.capabilities.maxTextureSize (و maxTextures اللي غالباً 16 وحدة في الشيدر الواحد على الموبايل) لتجنب تجميد الـ CPU وفشل ترجمة الشيدر.',
    },
    {
      id: 'ttex-14',
      difficulty: 'فخ شائع',
      prompt: 'حطيت صورة PNG شفافة (أيقونة أو ورقة) وظهر حوالين حوافها خط/هالة سوداء قبيحة (Dark Fringe)! إيه السبب تحت الكبوت؟',
      options: [
        'لأن الـ MeshStandardMaterial مفيهاش إضاءة كافية',
        'برامج الجرافيكس بتخزّن البيكسلات الشفافة (Alpha=0) بلون RGB أسود (0,0,0)، ولما LinearFilter يدمج بيكسل أبيض عند الحافة مع جاره الشفاف الأسود يطلع خط رمادي/أسود؛ الحل Bleed لألوان الحافة عند التصدير أو premultiplyAlpha / alphaTest',
        'لأنك نسيت colorSpace = SRGBColorSpace',
        'لأن الـ UV معكوسة',
      ],
      correctIndex: 1,
      explanation:
        'الـ Bilinear Interpolation يخلط RGB الجيران حتى لو Alpha الجار = 0! توسيع لون الحواف (Color Dilation / Bleed) أو تفعيل Premultiplied Alpha يحل الهالة السوداء تماماً.',
    },
    {
      id: 'ttex-15',
      difficulty: 'تحت الكبوت',
      prompt: 'إيه دور PMREMGenerator لما تحمل خريطة HDRI (.hdr / .exr) عشان تستخدمها كـ scene.environment؟',
      options: [
        'بيحول الـ HDRI لـ PNG صغيرة للتحميل السريع',
        'بيخبز (Pre-filter) مستويات الـ Roughness المختلفة مسبقاً في خريطة واحدة محسّنة عشان المعادن والزجاج والأسطح الخشنة يعكسوا إضاءة الـ HDRI بواقعية وسرعة خارقة في الـ Shader!',
        'بيشغل الـ Shadows للـ HDRI',
        'بيضغط الصورة بصيغة KTX2',
      ],
      correctIndex: 1,
      explanation:
        'حساب تشتت انعكاس البيئة (IBL) للأسطح الخشنة لحظياً يحتاج مئات العينات لكل بيكسل؛ PMREMGenerator يحسبها مرة واحدة مسبقاً في خريطة mipmapped سريعة القراءة.',
    },
  ],

  'threejs/05-debug-and-profiling': [
    {
      id: 'tdp-1',
      difficulty: 'فخ شائع',
      prompt:
        'في Three.js r152+، كتبت gui.addColor(material, "color") مباشرة في lil-gui، فلاحظت إن اللون اللي في الـ Picker مختلف عن #ff6030 ولما بتنسخه في الكود بيطلع لون تاني خالص! ليه؟',
      options: [
        'لأن lil-gui مش بتدعم كود Hex',
        'لأن material.color متخزن داخلياً كـ Linear-sRGB بينما <input type="color"> في المتصفح بيشتغل sRGB؛ الحل الربط عبر debugObject واستدعاء material.color.set(hex) في onChange',
        'لأن ACESFilmicToneMapping بيعطل lil-gui',
        'لأن material.needsUpdate لازم تتنادى بعد تغيير اللون',
      ],
      correctIndex: 1,
      explanation:
        'مع THREE.ColorManagement، كائن THREE.Color يخزن القيم خطياً (Linear). قراءة وكتابة .r/.g/.b مباشرة من lil-gui تكسر التحويل؛ تمرير النص عبر material.color.set(hex) يقوم بتحويل sRGB → Linear بشكل صحيح.',
    },
    {
      id: 'tdp-2',
      difficulty: 'فخ شائع',
      prompt: 'مستخدم EffectComposer (Post-Processing بـ 5 Passes) وطبع renderer.info.render.calls في آخر الفريم فطلعله رقم 1 فقط رغم إن المشهد فيه 700 مجسم وبيهنج! ليه؟',
      options: [
        'EffectComposer بيدمج الـ 700 مجسم في Draw Call واحدة تلقائياً',
        'لأن renderer.info.autoReset = true افتراضياً فبيصفر العداد مع كل Render Pass، ورقم 1 ده بتاع آخر OutputPass بس! الحل autoReset = false + renderer.info.reset() أول الفريم',
        'لأن renderer.info مبيعدش الأجسام الـ Opaque',
        'لأنك مش مشغّل stats.js',
      ],
      correctIndex: 1,
      explanation:
        'مع تعدد الـ Render Passes، كل استدعاء داخلي لـ renderer.render() بيصفّر العداد لو autoReset = true، فتقرأ فقط تمريرة المربع الأخير! لازم autoReset = false وتصفره يدوياً مرة واحدة في بداية الفريم.',
    },
    {
      id: 'tdp-3',
      difficulty: 'فخ شائع',
      prompt: 'عايز تعمل Slider في lil-gui يغيّر عدد تقسيمات (subdivisions) لمكعب من 1 لـ 50. أي طريقة بتتجنب التقطيع وتسريب الـ VRAM؟',
      options: [
        'gui.add(mesh.geometry.parameters, "widthSegments", 1, 50)',
        'تبديل mesh.geometry جوه .onChange() مباشرة بدون dispose()',
        'إعادة بناء الـ Geometry جوه .onFinishChange() فقط (عند إفلات الماوس) ومناداة mesh.geometry.dispose() أولاً قبل تركيب الجديدة',
        'تعديل attributes.position.count مباشرة',
      ],
      correctIndex: 2,
      explanation:
        'geometry.parameters للقراءة فقط، و onChange بتتضرب عشرات المرات في الثانية أثناء السحب وتسرّب VBOs لو مناديتش dispose(). استخدام onFinishChange + oldGeometry.dispose() هو النمط الاحترافي.',
    },
    {
      id: 'tdp-4',
      difficulty: 'تحت الكبوت',
      prompt: 'الفريم ريت واقع لـ 20 FPS رغم إن stats.js بيقول إن وقت الجافاسكريبت (CPU) هو 1.2ms بس! إيه التفسير وإزاي تقيس العطلة الحقيقية؟',
      options: [
        'الـ Browser قافل الـ FPS على 20 تلقائياً',
        'المشهد GPU-Bound (عنق الزجاجة في كارت الشاشة زي Fragment Shader تقيل أو Overdraw) و stats.js بيقيس CPU بس؛ استخدم stats-gl لقياس CPU ms و GPU ms منفصلين، و Spector.js لتشريح الفريم!',
        'لازم تضيف console.log(performance.now()) جوه animate()',
        'المشكلة أكيد في JavaScript Garbage Collector',
      ],
      correctIndex: 1,
      explanation:
        'الـ CPU بيبعت أوامر الرسم للـ Command Buffer ويمشي بسرعة (1.2ms)، لكن الـ GPU بيختنق وهو ينفذها! stats-gl يستغل EXT_disjoint_timer_query_webgl2 لكشف وقت الـ GPU الفعلي.',
    },
    {
      id: 'tdp-5',
      difficulty: 'تتبع كود',
      prompt: 'بتعمل RGB Debugging لـ vNormal جوه Fragment Shader وكتبت gl_FragColor = vec4(vNormal, 1.0) فلاقيت نص الكورة طالع أسود تماماً! ليه وإيه السطر الصح؟',
      code: `// ❌ نص المجسم طالع أسود
gl_FragColor = vec4(normalize(vNormal), 1.0);`,
      codeLang: 'glsl',
      options: [
        'لأن مفيش إضاءة في الشيدر',
        'لأن قيم الـ Normal بتتراوح بين -1 و +1، وأي قيمة سالبة الشاشة بتقصها لـ 0 (أسود)؛ لازم Remap للنطاق [0, 1] عبر normalize(vNormal) * 0.5 + 0.5',
        'لأن الشيدر محتاج alpha = 0.5',
        'لأن vNormal لازم تتضرب في projectionMatrix',
      ],
      correctIndex: 1,
      explanation:
        'الألوان على الشاشة من 0.0 إلى 1.0 فقط؛ أي مركبة سالبة (-X أو -Y أو -Z) بتتقص لـ 0 وتبان سودا. معادلة val * 0.5 + 0.5 بترحّل [-1, +1] لـ [0, +1] فتقرأ كل الاتجاهات بوضوح.',
    },
    {
      id: 'tdp-6',
      difficulty: 'معماري',
      prompt: 'عندك 1500 شجرة متطابقة في المشهد، و renderer.info.render.calls طالع 1520 Draw Call فالفريم ريت على الموبايل انهار لـ 12 FPS. إيه أكبر تحسين مباشر؟',
      options: [
        'تقليل دقة الـ Texture بس مع ترك الـ 1500 Mesh',
        'دمجهم في THREE.InstancedMesh واحدة (أو BatchedMesh) فينزلوا من 1500 Draw Call إلى Draw Call واحدة فقط!',
        'قفل renderer.debug.checkShaderErrors = false',
        'تحويلهم كلهم لـ Wireframe',
      ],
      correctIndex: 1,
      explanation:
        'الـ GPU يقدر يرسم مئات الآلاف من المثلثات بسهولة في Draw Call واحدة، لكنه بيختنق في الـ State Switches لـ 1500 Draw Call منفصلة! InstancedMesh هي الحل الجذري للأجسام المتكررة.',
    },
    {
      id: 'tdp-7',
      difficulty: 'تحت الكبوت',
      prompt: 'ليه في lil-gui لازم نمرر (object, "propertyName") زي gui.add(mesh.position, "y") ومينفعش نمرر gui.add(mesh.position.y) مباشرة؟',
      options: [
        'عشان lil-gui مكتوبة بـ TypeScript بس',
        'لأن الأرقام (Primitives) في JavaScript بتتبعت بالـ Value مش بالـ Reference؛ فلو بعتّ mesh.position.y هيوصل للمكتبة رقم 0 مجرد ومش هتعرف تعدل مين! لازم مرجع الـ Object + اسم الخاصية',
        'عشان تشتغل مع WebGL 2',
        'لأن mesh.position.y للقراءة فقط',
      ],
      correctIndex: 1,
      explanation:
        'تحت الكبوت، lil-gui بتنفذ object[propName] = newValue مع كل حركة Slider. وعشان كده أي متغيرات مستقلة بنجمعها في كائن وسيط debugObject = {}.',
    },
    {
      id: 'tdp-8',
      difficulty: 'فخ شائع',
      prompt: 'أضفت موديل 3D في الـ Scene والشاشة شغالة (الخلفية ملونة) بس الموديل مختفي تماماً من غير أي Error! عملتله MeshBasicMaterial({ color: 0xff00ff, wireframe: true, side: THREE.DoubleSide }) فظهر فوراً! ده يثبت إن المشكلة كانت إيه؟',
      options: [
        'الكاميرا بعيدة عن الموديل أو حجمه 0.0001',
        'المشكلة كانت في الإضاءة أو الـ Material (مثلاً معدن بدون scene.environment، أو مفيش normals، أو Back-face culling، أو إضاءة ناقصة)!',
        'الـ Canvas واخد height: 0px',
        'الـ layers مش متطابقة',
      ],
      correctIndex: 1,
      explanation:
        'خطوة التبديل المؤقت لـ MeshBasicMaterial + wireframe + DoubleSide في بروتوكول الـ 6 خطوات تعزل تماماً مشاكل الإضاءة والـ Normals والـ Culling والـ PBR عن مشاكل الكاميرا والمقياس!',
    },
    {
      id: 'tdp-9',
      difficulty: 'فخ شائع',
      prompt: 'ضفت CameraHelper(dirLight.shadow.camera) عشان تظبط الظلال، وعدّلت dirLight.shadow.camera.far في الـ GUI مع updateProjectionMatrix()، لكن خطوط الـ Helper فضلت متجمدة على الشكل القديم! السطر اللي ناقص؟',
      options: [
        'scene.remove(helper) ثم scene.add(helper)',
        'helper.update() بعد تعديل الكاميرا أو الإضاءة!',
        'renderer.shadowMap.needsUpdate = true',
        'dirLight.needsUpdate = true',
      ],
      correctIndex: 1,
      explanation:
        'الـ Visual Helpers (زي CameraHelper و DirectionalLightHelper و SpotLightHelper و BoxHelper) لا تعيد بناء خطوطها تلقائياً؛ لازم تنادي helper.update() بعد أي تغيير.',
    },
    {
      id: 'tdp-10',
      difficulty: 'فخ شائع',
      prompt: 'ليه وضع console.log(camera.position) جوه requestAnimationFrame يُعتبر غلطة فادحة في الـ Profiling؟',
      options: [
        'لأنه بيعطل WebGL context',
        'لأنه بيتنادى 60–144 مرة/ثانية، فالمتصفح بينسخ الكائنات ويرسم نص الكونسول باستمرار، مما يهنج المتصفح ويديك قراءات FPS وأداء مزيّفة تماماً! البديل .listen() في lil-gui أو زرار طباعة عند الطلب',
        'لأن console.log بتحذف الـ position',
        'لأن Chrome بيوقف animate() بعد 100 log',
      ],
      correctIndex: 1,
      explanation:
        'الـ Console I/O المتكرر داخل اللوب يخلق ضغطاً هائلاً على الـ Main Thread والـ Memory فيفسد أي قياس أداء.',
    },
    {
      id: 'tdp-11',
      difficulty: 'معماري',
      prompt: 'إزاي تصطاد VRAM Memory Leak في 5 ثواني بدون أي أدوات خارجية؟',
      options: [
        'تفتح Task Manager بتاع الويندوز',
        'تتنقل بين المشاهد أو تبدّل الموديلات كذا مرة وتراقب renderer.info.memory.geometries و textures — لو الأرقام بتزيد ومش بترجع تنزل أبداً، يبقى فيه موارد منسي لها .dispose()!',
        'تشوف حجم ملف dist/index.js',
        'تفحص renderer.info.render.triangles',
      ],
      correctIndex: 1,
      explanation:
        'ارتفاع renderer.info.memory.geometries أو textures بشكل مستمر غير راجع عند تبديل المشاهد هو البصمة القاطعة لتسريب الـ VRAM بسبب نسيان .dispose().',
    },
    {
      id: 'tdp-12',
      difficulty: 'معماري',
      prompt: 'في قاعدة الألوان القياسية لكل Visual Helpers (زي AxesHelper) وبرامج الـ 3D، أي محور يمثله كل لون من RGB؟',
      options: [
        'Red = Z, Green = X, Blue = Y',
        'Red = X, Green = Y, Blue = Z (قاعدة RGB = XYZ)',
        'Red = Y, Green = Z, Blue = X',
        'الألوان بتتغير عشوائياً حسب الـ Camera',
      ],
      correctIndex: 1,
      explanation:
        'القاعدة العالمية الثابتة في Three.js و Blender و Unity و Unreal: RGB = XYZ (أحمر X، أخضر Y، أزرق Z).',
    },
    {
      id: 'tdp-13',
      difficulty: 'معماري',
      prompt: 'إيه الممارسة الاحترافية لإبقاء لوحة Debug UI (`lil-gui`) جاهزة للطوارئ في الـ Production من غير ما يشوفها المستخدم العادي؟',
      options: [
        'تمسح كل كود lil-gui قبل كل Deploy وترجع تكتبه بعدين',
        'تفعّلها بشرط بوابة URL Hash مثل if (window.location.hash === "#debug") (يفضّل كمان مع Dynamic import عشان متتحملش للمستخدم العادي أصلاً!)',
        'تخفيها بـ opacity: 0 بس تسيبها شغالة',
        'تعمل نسختين منفصلتين من المشروع',
      ],
      correctIndex: 1,
      explanation:
        'ربط لوحة التحكم بـ #debug (ومع زرار H للإخفاء السريع) يبقي الموقع نظيفاً للمستخدم العادي ويديك صلاحية فحص وتعديل المشهد حيّاً على الـ Production وقت الحاجة.',
    },
    {
      id: 'tdp-14',
      difficulty: 'تحت الكبوت',
      prompt: 'إيه الفائدة الحقيقية من قفل renderer.debug.checkShaderErrors = false في تطبيق Production ضخم بعد ما تتأكد إن كل شيدراتك سليمة؟',
      options: [
        'بيشغل WebGPU تلقائياً',
        'بيسرّع أول فريم لأنه يلغي فحص حالة ترجمة الشيدر المتزامن اللي بيجبر الـ CPU يستنى رد الـ GPU (Pipeline Stall)!',
        'بيمنع أخطاء الـ JavaScript في الـ Console',
        'بيقلل عدد الـ Draw Calls للنص',
      ],
      correctIndex: 1,
      explanation:
        'سؤال الـ GPU عن gl.getShaderParameter(COMPILE_STATUS) متزامن ويوقف الـ CPU في انتظار الكارت. قفل checkShaderErrors في الـ Production النهائي يزيل هذا التأخير في أول فريم.',
    },
    {
      id: 'tdp-15',
      difficulty: 'معماري',
      prompt: 'ما هي الميزانية الذهبية لعدد الـ Draw Calls (renderer.info.render.calls) لاستهداف 60 FPS بسلاسة على الموبايل مقابل الديسكتوب؟',
      options: [
        'أقل من 5 للموبايل و 20 للديسكتوب',
        'أقل من 50–100 Draw Call للموبايل، وأقل من 200–500 Draw Call للديسكتوب',
        'أقل من 5000 للموبايل و 20000 للديسكتوب',
        'عدد الـ Draw Calls مش مهم؛ عدد المثلثات بس هو المهم',
      ],
      correctIndex: 1,
      explanation:
        'على الموبايل تحديداً الـ Draw Calls هي القاتل الأول للأداء (استهدف < 100)، وتقدر تخفضها دراماتيكياً بـ InstancedMesh و BatchedMesh و Texture Atlases ودمج الـ Geometries الثابتة.',
    },
  ],
};
