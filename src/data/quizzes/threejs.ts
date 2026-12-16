import type { QuizQuestion } from '../../types/content';

export const threejsQuizzes: Record<string, QuizQuestion[]> = {
  'threejs/01-buffer-geometry': [
    {
      id: 'tbg-1',
      difficulty: 'تحت الكبوت',
      prompt: 'ليه BoxGeometry في Three.js فيها 24 Vertex في الـ position attribute مش 8 Vertices (مع إن المكعب هندسياً ليه 8 زوايا بس)؟',
      options: [
        'عشان BoxGeometry بتكون Non-Indexed',
        'لأن الـ Vertex في الـ GPU باكدج كاملة (position + normal + uv)؛ وكل زاوية بيشترك فيها 3 أوجه بـ 3 Normals مختلفة، فلو دمجتهم في 8 نقط هيتوسط الـ Normal والمكعب يطلع مكوّر (Smooth) مش حاد!',
        'لأن WebGL 2 بتشترط مضاعفات الرقم 24 لأي مكعب',
        'لأن كل وجه فيه 4 مثلثات',
      ],
      correctIndex: 1,
      explanation:
        'نفس الـ Index لا يمكنه حمل أكتر من Normal واحد أو UV واحد. كل وجه من الـ 6 أوجه محتاج 4 Vertices مستقلين بالـ Normal الخاص بالوجه ده (6 × 4 = 24 Vertex) عشان الحواف تطلع حادة وواضحة.',
    },
    {
      id: 'tbg-2',
      difficulty: 'فخ شائع',
      prompt: 'بنيت مثلث Custom بـ BufferGeometry وحطيتله position و MeshStandardMaterial و DirectionalLight، لكن المثلث طلع أسود كحل (أو مختفي تماماً)! إيه أول سببين محتملين؟',
      options: [
        'نسيت تحط uv attribute أو مفيش OrthographicCamera',
        'نسيت تنادي geometry.computeVertexNormals() (فـ StandardMaterial ملقاش normals فطلع أسود) أو ترتيب النقط مع عقارب الساعة CW فحصله Back-Face Culling واختفى!',
        'MeshStandardMaterial لا يعمل مع BufferGeometry المخصص',
        'نسيت تضبط pixelRatio = 2',
      ],
      correctIndex: 1,
      explanation:
        'أي Material بتتفاعل مع النور تحتاج normal attribute لحساب dot(N, L). وكمان لو النقط مترتبة CW قدام الكاميرا، الـ GPU بيقص المثلث كـ Back Face مع FrontSide الافتراضي!',
    },
    {
      id: 'tbg-3',
      difficulty: 'فخ شائع',
      prompt: 'حرّكت كل نقط الـ BufferGeometry في الكود 60 وحدة لليمين وعملت pos.needsUpdate = true، لكن لما تلف الكاميرا بعيد عن (0,0,0) المجسم بيختفي فجأة وهو لسه في نص الشاشة! ليه؟',
      options: [
        'الـ GPU مسح الـ VBO بعد 5 ثواني',
        'لأن geometry.boundingSphere لسه متكاشة عند (0,0,0)؛ فـ Frustum Culling فاكرة المجسم خرج بره الكاميرا! الحل استدعاء geometry.computeBoundingSphere()',
        'بسبب index overflow في Uint16Array',
        'لأن DynamicDrawUsage غير مفعل',
      ],
      correctIndex: 1,
      explanation:
        'الـ Frustum Culling والـ Raycaster بيختبروا الـ boundingSphere المتكاشة مش كل نقطة. لو النقط اتشفتت لمكان جديد لازم تحدثها بـ computeBoundingSphere() (أو تقفل frustumCulled لو التحريك جوه الـ Vertex Shader).',
    },
    {
      id: 'tbg-4',
      difficulty: 'معماري',
      prompt: 'عندك خط 3D أو نظام Particles عدد نقطه بيزيد ديناميكياً من 100 لحد 5000 نقطة أثناء تشغيل التطبيق. إيه الطريقة الاحترافية الصحيحة لتحديث الـ BufferGeometry؟',
      options: [
        'استبدال attribute.array بـ new Float32Array أكبر حجم كل ما نقطة تتضاف',
        'عمل Pre-allocation من البداية لأكبر حجم ممكن (5000 نقطة) مع DynamicDrawUsage والتحكم في الجزء المرسوم بـ geometry.setDrawRange(0, activeCount)',
        'إنشاء new THREE.BufferGeometry() في كل فريم جوه requestAnimationFrame',
        'استخدام THREE.Geometry القديم لأنه ديناميكي',
      ],
      correctIndex: 1,
      explanation:
        'لا يمكنك تكبير حجم VBO محجوز في الـ GPU في مكانه بـ bufferSubData. المعيار الهندسي هو Pre-allocation للحد الأقصى مرة واحدة والتحكم بالجزء المرسوم عبر setDrawRange + addUpdateRange للرفع الجزئي.',
    },
    {
      id: 'tbg-5',
      difficulty: 'تحت الكبوت',
      prompt: 'عملت BufferGeometry فيها 80,000 Vertex وحطيت مصفوفة الـ Index في Uint16Array. إيه اللي هيحصل للشكل؟',
      options: [
        'Three.js هيحوّلها لـ Float32Array تلقائياً',
        'هيحصل Index Overflow لأن أقصى رقم في Uint16 هو 65,535، فأي رقم أعلى هيلف ويرجع لصفر ويشوّه المثلثات! لازم Uint32Array (أو تمرير JS Array عادي لـ setIndex)',
        'الشكل هيترسم بنص الدقة فقط',
        'مفيش أي مشكلة لأن الـ GPU بيدعم 16-bit لمليون نقطة',
      ],
      correctIndex: 1,
      explanation:
        'حد Uint16Array هو 2^16 - 1 = 65,535. فوق العدد ده لازم Uint32Array (ولو مررت JS Array عادي لـ geometry.setIndex(arr) Three.js بتختار تلقائياً بين Uint16 و Uint32).',
    },
    {
      id: 'tbg-6',
      difficulty: 'فخ شائع',
      prompt: 'شلت Mesh من المشهد بـ scene.remove(mesh) ومحتاج تفضي ذاكرة الـ GPU، بس نفس الـ geometry دي مشتركة مع 50 Mesh تانيين لسه في المشهد. هل تنادي geometry.dispose()؟',
      options: [
        'نعم، عشان JavaScript Garbage Collector مبيمسحش الـ VRAM',
        'لأ طبعاً! لأن الـ VBOs مشتركة؛ لو عملتلها dispose() الـ 50 Mesh التانيين هيبوظوا! نادي dispose() فقط لما تتأكد إن مفيش أي Mesh لسه بيستخدمها',
        'نعم، لأن scene.remove بتعمل نسخة مستقلة تلقائياً',
        'مش محتاج dispose() أصلاً لأن Three.js بتمسحها بعد ثانية',
      ],
      correctIndex: 1,
      explanation:
        'مشاركة الـ Geometry ممتازة للأداء، لكن dispose() بتدمر الـ WebGLBuffers في الـ GPU فوراً؛ فلازم ما تتناداش إلا عند التخلص من آخر مستخدم للـ Geometry.',
    },
  ],

  'threejs/02-cameras-and-controls': [
    {
      id: 'tcc-1',
      difficulty: 'تحت الكبوت',
      prompt: 'ليه ضبط PerspectiveCamera بـ near = 0.0001 و far = 1000000 بيسبب Z-Fighting (رعشة وتداخل الأسطح القريبة من بعض)؟',
      options: [
        'لأن كارت الشاشة مش بيقبل أرقام عشرية أصغر من 0.01',
        'لأن توزيع دقة الـ Z-Buffer في PerspectiveCamera غير خطي (1/z)، فأكتر من 90% من الدقة بتتهدر قدام الـ near مباشرة، وباقي المشهد بيتخانق على فتافيت Bits!',
        'لأن الـ FOV بيزيد تلقائياً مع زيادة far',
        'لأن OrbitControls مش بتدعم far أكبر من 1000',
      ],
      correctIndex: 1,
      explanation:
        'معادلة الإسقاط المنظوري تجعل عمق الـ Z-Buffer يتناسب عكسياً مع z (1/z). جعل near صغيراً جداً يستهلك معظم الـ 24-bit precision في أول سنتيمترات، فيفقد الباقي الدقة ويحصل Z-Fighting.',
    },
    {
      id: 'tcc-2',
      difficulty: 'فخ شائع',
      prompt: 'عدّلت camera.aspect و camera.fov جوه event listener بتاع window resize، لكن المشهد لسه ممطوط ومش راضي يتظبط! إيه السطر اللي ناقص؟',
      options: [
        'camera.updateMatrixWorld()',
        'camera.updateProjectionMatrix()',
        'scene.needsUpdate = true',
        'renderer.compile(scene, camera)',
      ],
      correctIndex: 1,
      explanation:
        'تعديل مكان ودوران الكاميرا بيتحدث أوتوماتيك كل فريم في viewMatrix، لكن خصائص العدسة (fov, aspect, near, far, zoom, left/right/top/bottom) لا تعيد حساب projectionMatrix إلا لما تنادي camera.updateProjectionMatrix().',
    },
    {
      id: 'tcc-3',
      difficulty: 'فخ شائع',
      prompt: 'شغال بـ OrthographicCamera وعاوز تعمل Zoom لجوه عشان تكبّر المجسم على الشاشة، فنقّصت orthoCamera.position.z بمقدار 5 وحدات. إيه اللي هيحصل؟',
      options: [
        'المجسم هيكبر للضعف بس من غير تشوه منظور',
        'حجم المجسم على الشاشة مش هيتغير ولا مللي (لحد ما يعدي الـ near ويختفي!)؛ الزوم الحقيقي في Orthographic بيحصل بـ camera.zoom + updateProjectionMatrix()',
        'المجسم هيصغر بالعكس',
        'الكاميرا هتتحول لـ Perspective تلقائياً',
      ],
      correctIndex: 1,
      explanation:
        'في OrthographicCamera أشعة الإسقاط متوازية تماماً، فالبُعد عن الكاميرا لا يغيّر الحجم الظاهري إطلاقاً! لازم تعدّل camera.zoom (أو حدود frustum) وتنادي updateProjectionMatrix().',
    },
    {
      id: 'tcc-4',
      difficulty: 'فخ شائع',
      prompt: 'كتبت camera.lookAt(10, 2, 0) عشان تبص على مبنى معين، لكن عندك OrbitControls شغال في الـ Animation Loop، فالكاميرا بترجع تبص على (0, 0, 0) فوراً! الحل الصح إيه؟',
      options: [
        'تنادي camera.lookAt(10, 2, 0) جوه requestAnimationFrame بعد controls.update()',
        'تعدّل controls.target.set(10, 2, 0) ثم تنادي controls.update() لأن OrbitControls بتجبر الكاميرا تبص على controls.target في كل فريم',
        'تقفل controls.enableDamping',
        'تحط الكاميرا جوه THREE.Group',
      ],
      correctIndex: 1,
      explanation:
        'OrbitControls تحسب موقع الكاميرا بالإحداثيات الكروية حوالين controls.target ثم تنادي camera.lookAt(controls.target) كل update()، فالتعديل الصحيح دائماً عبر controls.target.',
    },
    {
      id: 'tcc-5',
      difficulty: 'تحت الكبوت',
      prompt: 'بتبني كاميرا First-Person (FPS) بتلف يمين/شمال بـ rotation.y وفوق/تحت بـ rotation.x. ليه الكاميرا بتبتدي تميل على جنبها (Roll)؟ وإيه الحل؟',
      options: [
        'بسبب enableDamping = true',
        'لأن الترتيب الافتراضي هو Euler("XYZ") فيطبّق X قبل Y ويميل الأفق؛ الحل تغيير camera.rotation.order = "YXZ" مع Clamp لـ rotation.x بين -90° و +90°',
        'لأن الـ FOV الأفقي أكبر من الرأسي',
        'لازم تبدّل OrbitControls بـ MapControls',
      ],
      correctIndex: 1,
      explanation:
        'في كاميرا FPS لازم تلف حوالين المحور الرأسي للعالم Y (Yaw) أولاً وبعدين ترفع/تنزل راسك محلياً على X (Pitch)، وده بالظبط اللي بيعمله camera.rotation.order = "YXZ".',
    },
    {
      id: 'tcc-6',
      difficulty: 'فخ شائع',
      prompt: 'فعّلت controls.enableDamping = true في OrbitControls، ولاحظت إن نعومة الحركة على شاشة 144Hz أقسى وأسرع بكتير من شاشة 60Hz. إيه السبب والحل؟',
      options: [
        'لأن dampingFactor مش بيشتغل على 144Hz',
        'لأن controls.update() بتتنادى أكتر من ضعف المرات في الثانية بدون deltaTime؛ الحل تمرير delta بالثواني: controls.update(delta)',
        'لازم تخلي devicePixelRatio = 1',
        'لازم تستغني عن requestAnimationFrame وتستخدم setInterval',
      ],
      correctIndex: 1,
      explanation:
        'في Three.js الحديث (r155+)، تمرير delta الزمني لـ controls.update(delta) يجعل الـ Exponential Decay للـ Damping مستقل عن تردد الشاشة (Frame-rate Independent).',
    },
  ],

  'threejs/03-materials': [
    {
      id: 'tmat-1',
      difficulty: 'فخ شائع',
      prompt:
        'عملت كورة ذهب بـ MeshStandardMaterial({ color: 0xffd700, metalness: 1.0, roughness: 0.15 }) وحطيت DirectionalLight قوي في المشهد، لكن الكورة طلعت سودا تماماً ما عدا نقطة لمعة صغيرة! إيه السبب؟',
      options: [
        'لأن roughness 0.15 صغيرة زيادة عن اللزوم',
        'لأن المعدن (metalness = 1) في PBR بيمتص الـ Diffuse تماماً وبيعيش على انعكاس البيئة (IBL)، فمن غير scene.environment أو envMap مفيش حاجة يعكسها فيسود!',
        'لأنك نسيت تعمل computeVertexNormals للكورة',
        'لأن MeshStandardMaterial مش بيدعم المعادن؛ لازم MeshPhysicalMaterial',
      ],
      correctIndex: 1,
      explanation:
        'بحسب فيزياء PBR (Energy Conservation)، الموصلات/المعادن ملهاش لون Diffuse تقريباً وكل مظهرها جاي من انعكاس البيئة المحيطة (scene.environment عبر HDRI + PMREMGenerator أو RoomEnvironment).',
    },
    {
      id: 'tmat-2',
      difficulty: 'تحت الكبوت',
      prompt: 'متى بالظبط تحتاج تكتب material.needsUpdate = true (ومتى بتكون إهدار أداء ملوش لازمة)؟',
      options: [
        'لازم تكتبها بعد أي تغيير في material.color أو roughness أو opacity',
        'تحتاجها فقط عند التغييرات الهيكلية اللي بتغير الـ #defines في الـ Shader (مثل إضافة map كانت null، أو تغيير flatShading / vertexColors / alphaTest من 0 لقيمة موجبة)؛ أما color و roughness فمجرد Uniforms لا تحتاج Recompile!',
        'مطلوبة فقط عند تحديث بيكسلات CanvasTexture',
        'مطلوبة في كل فريم جوه animate()',
      ],
      correctIndex: 1,
      explanation:
        'تغيير Uniforms زي color و roughness رخيص جداً ومبيحتاجش needsUpdate. أما إضافة map لأول مرة أو تغيير flatShading بيغير كود الـ #define في الـ GLSL فيجبر Three.js يعيد ترجمة/اختيار Shader Program عبر material.needsUpdate = true.',
    },
    {
      id: 'tmat-3',
      difficulty: 'فخ شائع',
      prompt: 'أي إعداد Color Space صحيح عند تحميل صورة ألوان (albedoMap) وصورة نتوءات (normalMap) وخشونة (roughnessMap)؟',
      options: [
        'الكل THREE.SRGBColorSpace عشان الألوان تطلع زي Blender',
        'albedoMap تأخذ THREE.SRGBColorSpace، بينما normalMap و roughnessMap و aoMap يفضلوا THREE.NoColorSpace (Linear) لأنهم بيانات رياضية مش ألوان!',
        'الكل THREE.NoColorSpace و الـ Renderer يحولهم',
        'normalMap فقط تأخذ SRGBColorSpace',
      ],
      correctIndex: 1,
      explanation:
        'لو طبّقت sRGB Gamma على normalMap أو roughnessMap، الـ GPU هيرفع القيم الرياضية للأس 2.2 ويبوّظ اتجاهات النور والخشونة بالكامل! sRGB لصور الألوان فقط (map, emissiveMap).',
    },
    {
      id: 'tmat-4',
      difficulty: 'معماري',
      prompt: 'عندك شجرة فيها آلاف أوراق الشجر بصورة PNG شفافة الحواف، ولما عملتلها transparent: true بقت الأوراق بتاكل بعضها وترتيبها بيتشقلب مع دوران الكاميرا! إيه الحل الاحترافي؟',
      options: [
        'تزود renderOrder لكل ورقة',
        'تلغي transparent: true وتستخدم transparent: false + alphaTest: 0.5 عشان تترسم في طابور الـ Opaque بـ Depth Buffer و Early-Z سليم 100%!',
        'تستخدم MeshPhysicalMaterial بـ transmission: 1',
        'تقفل depthTest: false',
      ],
      correctIndex: 1,
      explanation:
        'الأجسام الشفافة بتتفرز بمركز الـ Mesh مش بالمثلثات وده بيعمل Sorting Glitches. لأوراق الشجر والشبك (Cutout)، alphaTest مع transparent: false يعمل discard في الشيدر ويبقيها في الـ Opaque List بترتيب مثالي.',
    },
    {
      id: 'tmat-5',
      difficulty: 'فخ شائع',
      prompt: 'ربطت roughnessMap على MeshStandardMaterial وكتبت { roughness: 0.2, roughnessMap: tex }. ليه السطح طلع بيلمع زي البلاستيك رغم إن الخريطة فيها مناطق خشنة جداً (أبيض = 1.0)؟',
      options: [
        'لأن roughnessMap بتتقرأ من قناة Red بدل Green',
        'لأن الشيدر بيضرب material.roughness × roughnessMap.g! فـ 0.2 ضربت أقصى خشونة (1.0) ونزلتها لـ 0.2! لازم تخلي roughness: 1.0 مع roughnessMap',
        'لأن roughnessMap لا تعمل بدون metalnessMap',
        'لأنك نسيت flipY = true',
      ],
      correctIndex: 1,
      explanation:
        'قيمة roughness (و metalness) بتشتغل كـ Multiplier مضروب في قيمة الخريطة. عشان الخريطة تتحكم بالكامل من 0 لـ 1 لازم تخلي العامل المضروب 1.0.',
    },
    {
      id: 'tmat-6',
      difficulty: 'تحت الكبوت',
      prompt: 'عدّلت اتنين MeshStandardMaterial مختلفين بـ onBeforeCompile بتأثيرين مختلفين، لكن لقيت التاني طلع بنفس تأثير الأولاني بالظبط! السبب؟',
      options: [
        'onBeforeCompile بتشتغل على أول Material في المشهد بس',
        'نسيان تعريف customProgramCacheKey مختلف لكل واحد؛ لأن Three.js مبيقراش جسم دالة onBeforeCompile وهو بيحسب مفتاح الـ Program Cache فيشارك نفس الشيدر!',
        'نسيان toneMapped: false',
        'لأن Program Sharing معطل في WebGL 2',
      ],
      correctIndex: 1,
      explanation:
        'Three.js يبني Cache Key للبرنامج من خصائص الـ Material فقط. لو عدلت الـ GLSL جوه onBeforeCompile لازم تدي كل تعديل مختلف customProgramCacheKey() فريد عشان ميحصلش Cache Collision.',
    },
  ],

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
  ],
};
