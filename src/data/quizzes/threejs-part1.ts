import type { QuizQuestion } from '../../types/content';

export const threejsPart1Quizzes: Record<string, QuizQuestion[]> = {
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
    {
      id: 'tbg-7',
      difficulty: 'تحت الكبوت',
      prompt: 'ليه Three.js ألغت كلاس THREE.Geometry القديم في إصدار r125 وأجبرت الكل على BufferGeometry؟',
      options: [
        'لأن THREE.Geometry مكانش بيدعم الألوان',
        'لأن تخزين النقط كآلاف كائنات JS (Vector3 و Face3) كان يعصر الـ Garbage Collector ويضطر Three.js لتحويلها لـ Float32Array قبل إرسالها للـ GPU؛ أما BufferGeometry فيخزن بايتات خام متصلة (TypedArrays) مطابقة للـ GPU مباشرة!',
        'عشان يصغّر حجم ملف three.min.js بـ 5 كيلوبايت بس',
        'لأن WebGL 2 منعت استخدام الـ Arrays العادية',
      ],
      correctIndex: 1,
      explanation:
        'الـ GPU لا يفهم JS Objects ويفهم فقط Contiguous Raw Bytes. الـ BufferGeometry يلغي تكلفة التحويل والضغط على الـ Garbage Collector.',
    },
    {
      id: 'tbg-8',
      difficulty: 'تحت الكبوت',
      prompt: 'إيه اللي بيحصل فعلياً لما تكتب positionAttr.needsUpdate = true في Three.js؟',
      options: [
        'بيبعت فوراً gl.bufferData() في نفس السطر قبل ما الـ Loop يكمل',
        'ده Setter بيزوّد عداد داخلي اسمه attribute.version++، وفي الفريم الجاي Three.js بيقارن الـ version بآخر نسخة مرفوعة وينادي gl.bufferSubData() لرفع التعديلات للـ GPU',
        'بيحذف الـ VBO القديم ويبني واحد جديد',
        'بيعطّل الـ VAO',
      ],
      correctIndex: 1,
      explanation:
        'needsUpdate مش Boolean عادي؛ هو Setter يزيد attribute.version++ بحيث يتكفل الـ Renderer في دورة الرسم القادمة برفع البيانات الجديدة عبر bufferSubData.',
    },
    {
      id: 'tbg-9',
      difficulty: 'معماري',
      prompt: 'عندك Buffer ضخم فيه 100,000 Vertex، وفي كل فريم إنت بتعدّل أول 40 Vertex فقط. إزاي تمنع Three.js من رفع الـ 100,000 Vertex كلهم للـ GPU 60 مرة في الثانية؟',
      options: [
        'تستخدم geometry.setDrawRange(0, 40)',
        'تستخدم positionAttr.clearUpdateRanges() ثم positionAttr.addUpdateRange(0, 40 * 3) ثم positionAttr.needsUpdate = true لرفع الجزء المعدّل فقط!',
        'تقفل attribute.normalized = false',
        'تستخدم InterleavedBuffer',
      ],
      correctIndex: 1,
      explanation:
        'setDrawRange يتحكم في كام نقطة "تُرسَم"، أما addUpdateRange(offset, count) فيتحكم في أي شريحة بايتات "تُرفَع" من الـ CPU للـ GPU في bufferSubData! (وهنا 40 نقطة × 3 إحداثيات = 120 رقم).',
    },
    {
      id: 'tbg-10',
      difficulty: 'معماري',
      prompt: 'إمتى يفضّل استخدام InterleavedBuffer (AoS) وإمتى يفضّل Separate BufferAttributes (SoA)؟',
      options: [
        'InterleavedBuffer دايماً أفضل في كل الحالات',
        'InterleavedBuffer ممتاز للـ Static Meshes (زي موديلات glTF) لتحسين GPU Cache Locality، بينما Separate BufferAttributes أفضل لما بتحدّث position فقط كل فريم عشان متعيدش رفع normal و uv بدون داعي!',
        'Separate Attributes للـ Indexed فقط و Interleaved للـ Non-Indexed فقط',
        'InterleavedBuffer مبيشتغلش مع WebGL 2',
      ],
      correctIndex: 1,
      explanation:
        'في الموديلات الثابتة، تجميع (x,y,z,nx,ny,nz,u,v) جنب بعض يحسن Cache Locality في الـ GPU. أما لو بتعدّل position ديناميكياً ففصله في Buffer مستقل يمنع رفع بيانات ثابتة زي uv كل فريم.',
    },
    {
      id: 'tbg-11',
      difficulty: 'تحت الكبوت',
      prompt: 'إيه وظيفة الـ VAO (Vertex Array Object) اللي Three.js بيكاشها في WebGL 2 لـ BufferGeometry؟',
      options: [
        'حساب الظلال التلقائي',
        'حفظ (Cache) توصيلات كل الـ Attributes والـ VBOs (gl.vertexAttribPointer) في كائن واحد عشان في كل فريم ميعيدش توصيل كل attribute من الأول',
        'توليد الـ Mipmaps للـ Textures',
        'حساب الـ boundingBox تلقائياً',
      ],
      correctIndex: 1,
      explanation:
        'الـ VBO يخزن البايتات الخام، أما الـ VAO فيخزن خريطة الربط (أي VBO مربوط بأي attribute وبأي stride و offset) لتسريع كل Draw Call.',
    },
    {
      id: 'tbg-12',
      difficulty: 'فخ شائع',
      prompt: 'ضفت Custom Attribute للـ BufferGeometry باسم geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1)). إزاي الـ Vertex Shader بيقرأها؟',
      options: [
        'uniform float aScale;',
        'attribute float aScale; (بنفس الاسم تماماً وبـ type متطابق مع itemSize = 1)',
        'varying float aScale;',
        'لازم تبدأ بكلمة custom_ وإلا Three.js يرفضها',
      ],
      correctIndex: 1,
      explanation:
        'الاسم اللي بتديه في geometry.setAttribute هو بالظبط اسم الـ attribute في الـ Vertex Shader، و itemSize يحدد النوع (1 = float، 2 = vec2، 3 = vec3، 4 = vec4).',
    },
    {
      id: 'tbg-13',
      difficulty: 'تتبع كود',
      prompt: 'لو استخدمت geometry.addGroup(start, count, materialIndex) لوضع 4 Materials مختلفة على نفس الـ BufferGeometry، إيه تأثير ده على الـ Draw Calls؟',
      options: [
        'بيفضل Draw Call واحدة لأنها نفس الـ BufferGeometry',
        'كل Group بيتحوّل لـ Draw Call منفصل (يعني 4 Draw Calls بدل 1)، فالمبالغة في الـ groups تضر الأداء!',
        'بتقلل عدد المثلثات للنص',
        'بتلغي الـ Index Buffer',
      ],
      correctIndex: 1,
      explanation:
        'الـ GPU لا يستطيع تبديل Shader/Material في منتصف Draw Call واحدة؛ فكل Group بـ Material مختلف يتطلب Draw Call مستقل.',
    },
    {
      id: 'tbg-14',
      difficulty: 'فخ شائع',
      prompt: 'أنت بتحرك نقط المجسم جوه Custom Vertex Shader (مثلاً موجة كبيرة بـ 20 وحدة) ومش بتعدل الـ position attribute في الـ CPU. لما تلف الكاميرا بعيد شوية المجسم بيختفي فجأة! الحل؟',
      options: [
        'تنادي geometry.computeBoundingSphere() كل فريم',
        'تقفل mesh.frustumCulled = false (أو توسّع boundingSphere يدوياً لتغطي أقصى إزاحة للشيدر)، لأن الـ CPU مش شايف التحريك اللي بيحصل جوه الـ GPU Vertex Shader!',
        'تفعّل DynamicDrawUsage',
        'تغيّر الـ Material لـ DoubleSide',
      ],
      correctIndex: 1,
      explanation:
        'computeBoundingSphere() بتقرأ مصفوفة الـ CPU الأصلية ومش عارفة إن الـ Vertex Shader أزاح النقط 20 وحدة! فلازم توسّع الـ boundingSphere يدوياً أو تضبط mesh.frustumCulled = false.',
    },
    {
      id: 'tbg-15',
      difficulty: 'تتبع كود',
      prompt: 'عندك BufferGeometry فيها Index وتريد حواف حادة (Flat/Sharp Shading) لكل مثلث من غير ما تفعّل flatShading على الـ Material. إيه الخطوتين الصح؟',
      options: [
        'geometry.computeBoundingBox() ثم geometry.center()',
        'const flat = geometry.toNonIndexed() ثم flat.computeVertexNormals() عشان كل مثلث ياخد Vertices و Normals مستقلة غير مشتركة!',
        'geometry.setIndex(null) فقط',
        'geometry.normalizeNormals() فقط',
      ],
      correctIndex: 1,
      explanation:
        'toNonIndexed() تفك مشاركة الـ Vertices بين المثلثات، ولما تنادي computeVertexNormals() بعدها، كل مثلث يحصل على Normal عمودي حاد خاص بيه بدون متوسط مع جيرانه.',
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
    {
      id: 'tcc-7',
      difficulty: 'تحت الكبوت',
      prompt: 'في معادلة الـ MVP Pipeline داخل الـ Vertex Shader: gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0)، ما هي الـ viewMatrix فعلياً؟',
      options: [
        'هي مصفوفة مكان الـ Mesh نفسه',
        'هي camera.matrixWorldInverse — يعني عكس تحويلة الكاميرا بحيث يتحرك العالم كله حوالين الكاميرا لتبقى الكاميرا عند (0,0,0) باصة ناحية -Z',
        'هي مصفوفة مقاس الشاشة width × height',
        'هي مصفوفة الـ Quaternion للـ OrbitControls',
      ],
      correctIndex: 1,
      explanation:
        'في 3D Graphics الكاميرا لا تتحرك فعلياً؛ viewMatrix (مقلوب مصفوفة الكاميرا) تحرّك العالم كله في الاتجاه العكسي ليصبح في فضاء الكاميرا (View Space).',
    },
    {
      id: 'tcc-8',
      difficulty: 'فخ شائع',
      prompt: 'عملت كاميرا جديدة (الافتراضي position = (0,0,0)) وربطتها بـ OrbitControls (الافتراضي target = (0,0,0))، فلاقيت الدوران والزوم بالماوس مش شغالين خالص! إيه السبب؟',
      options: [
        'نسيت تضيف الكاميرا للـ scene بـ scene.add(camera)',
        'المسافة radius بين camera.position و controls.target بتساوي 0، فالإحداثيات الكروية (Spherical) بتنهار! لازم تبعد الكاميرا عن الـ target الأول (مثلاً camera.position.set(0, 2, 5))',
        'لازم تفعّل OrbitControls قبل WebGLRenderer',
        'نسيت تفعّل enableZoom = true',
      ],
      correctIndex: 1,
      explanation:
        'OrbitControls تحسب offset = camera.position - controls.target وتحوله لإحداثيات كروية. لو الـ radius = 0، لا يمكنها التدوير أو التقريب/التبعيد!',
    },
    {
      id: 'tcc-9',
      difficulty: 'تحت الكبوت',
      prompt: 'في PerspectiveCamera(fov, aspect, near, far)، الـ fov هو الزاوية الرأسية (Vertical) ولا الأفقية (Horizontal)؟ وإيه تأثير ده على شاشة الموبايل العمودية؟',
      options: [
        'الزاوية الأفقية، فالشاشة العمودية تكشف مساحة أكبر فوق وتحت',
        'الزاوية الرأسية (Vertical FOV)، فعلى شاشة الموبايل العمودية الجوانب اليمين والشمال بتتقص لو محسبتش الـ FOV ديناميكياً من الـ aspect!',
        'متوسط الزاويتين',
        'ثابتة على 60 درجة في كل الشاشات',
      ],
      correctIndex: 1,
      explanation:
        'بما إن fov رأسي، فالارتفاع المرئي يظل ثابتاً بينما العرض يتقلص على الموبايل العمودي ويتسع على شاشات Ultrawide.',
    },
    {
      id: 'tcc-10',
      difficulty: 'معماري',
      prompt: 'بتبني أداة تحرير 3D زي Blender فيها OrbitControls للكاميرا + TransformControls لتحريك الـ Meshes. لما تمسك سهم الـ TransformControls، الكاميرا بتلف معاك وتبوظ السحب! الحل؟',
      options: [
        'تمسح OrbitControls وتبني كاميرا يدوية',
        'تسمع لحدث dragging-changed على TransformControls وتقفل OrbitControls مؤقتاً: orbit.enabled = !event.value',
        'تحط TransformControls في Scene تانية',
        'تغير screenSpacePanning = false',
      ],
      correctIndex: 1,
      explanation:
        'الحدث dragging-changed في TransformControls مصمم خصيصاً لإيقاف OrbitControls لحظياً طوال فترة سحب الـ Gizmo وإعادتها فور الإفلات.',
    },
    {
      id: 'tcc-11',
      difficulty: 'معماري',
      prompt: 'إيه الفرق الجوهري بين OrbitControls و MapControls و TrackballControls؟',
      options: [
        'كلهم نفس الشيء بأسماء مختلفة',
        'OrbitControls تدور بـ Spherical بدون شقلبة فوق القطبين؛ MapControls وارثة منها بـ screenSpacePanning = false (الـ Pan موازي للأرضية XZ)؛ TrackballControls تستخدم Quaternions فبتلف 360° وتتشقلب فوق القطبين بحرية كاملة!',
        'TrackballControls للـ 2D فقط و MapControls للـ FPS',
        'MapControls بتستخدم OrthographicCamera فقط',
      ],
      correctIndex: 1,
      explanation:
        'اختيار الـ Control الصحيح بيوفر شغل ضخم: MapControls للخرائط والمعمار، OrbitControls لمعارض المنتجات، TrackballControls لفحص مجسمات طبية/هندسية بـ 360°.',
    },
    {
      id: 'tcc-12',
      difficulty: 'فخ شائع',
      prompt: 'في مشروع React/SPA، لو أنشأت OrbitControls جوه useEffect ونسيت تنادي controls.dispose() في الـ cleanup، إيه اللي بيحصل عند التنقل بين الصفحات؟',
      options: [
        'بتتمسح تلقائياً مع الـ Canvas',
        'بتفضل الـ pointer و wheel و keydown listeners شغالة في الذاكرة (Zombie Events + Memory Leak)!',
        'WebGL بيرمي Context Lost فوراً',
        'الكاميرا بتتقلب 180 درجة',
      ],
      correctIndex: 1,
      explanation:
        'الـ Controls بتركّب DOM event listeners على الـ domElement و window؛ فلازم دايماً controls.dispose() عند الـ Unmount.',
    },
    {
      id: 'tcc-13',
      difficulty: 'تحت الكبوت',
      prompt: 'إزاي تمنع المستخدم في OrbitControls إنه ينزل بالكاميرا تحت الأرضية في مشهد معماري؟',
      options: [
        'تضبط controls.minDistance = 0',
        'تضبط controls.maxPolarAngle = Math.PI / 2 - 0.05 (الزاوية القطبية phi من فوق لتحت بتقف قبل مستوى الأفق 90° بشوية)',
        'تضبط controls.enablePan = false',
        'تضبط camera.near = 10',
      ],
      correctIndex: 1,
      explanation:
        'الزاوية القطبية phi في OrbitControls تبدأ من 0 فوق بالظبط و Math.PI / 2 عند الأفق و Math.PI تحت بالظبط. تقييد maxPolarAngle يمنع النزول تحت الأرض.',
    },
    {
      id: 'tcc-14',
      difficulty: 'تحت الكبوت',
      prompt: 'لو بتبني مشهد فضاء عملاق (سفينة على بُعد 1 متر وكوكب على بُعد 10,000,000 متر) ومضطر لمدى near/far ضخم جداً، إيه الحل الخاص في WebGLRenderer وإيه تكلفته؟',
      options: [
        'تفعيل antialias: false',
        'تفعيل logarithmicDepthBuffer: true في WebGLRenderer — يحل Z-Fighting على المدى العملاق لكنه يضيف حساباً في الـ Fragment Shader ويعطل بعض تحسينات Early-Z في الهاردوير',
        'استخدام OrthographicCamera للفضاء',
        'زيادة pixelRatio إلى 4',
      ],
      correctIndex: 1,
      explanation:
        'logarithmicDepthBuffer يعيد توزيع دقة العمق لوغاريتمياً بدل 1/z، وهو الحل للمشاهد الكونية الضخمة لكنه يكتب gl_FragDepth في الـ Fragment Shader فيؤثر على Early-Z.',
    },
    {
      id: 'tcc-15',
      difficulty: 'تحت الكبوت',
      prompt: 'لماذا تعمل OrbitControls clamp داخلي للزاوية phi بعيداً عن 0 و Math.PI بفرق صغير مثل 0.000001؟',
      options: [
        'لتقليل استهلاك البطارية',
        'عشان لو الكاميرا بصت لفوق أو لتحت بالظبط بموازاة camera.up (0,1,0)، ناتج الـ Cross Product في lookAt هيساوي صفر فالكاميرا هتعمل Flip مفاجئ بـ 180 درجة!',
        'عشان تدعم الموبايل',
        'عشان تحافظ على الـ FOV ثابت',
      ],
      correctIndex: 1,
      explanation:
        'عند القطبين بالظبط يتوازى متجه النظر مع camera.up فيفشل الـ Cross Product لحساب محور اليمين؛ الـ epsilon clamp يمنع هذه النقطة الحرجة (Singularity).',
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
    {
      id: 'tmat-7',
      difficulty: 'تحت الكبوت',
      prompt: 'ليه لما مجسم جديد تقيل بـ 10 Materials جداد يدخل مجال الكاميرا لأول مرة، اللعبة بتتجمّد لحظياً 300ms (Shader Compilation Stutter)؟ وإيه الحل في شاشة التحميل؟',
      options: [
        'بسبب بطء JavaScript Garbage Collector',
        'لأن Three.js يعمل Lazy Compilation (لا يترجم الـ GLSL إلا في أول فريم يدخل فيه المجسم الكاميرا)؛ الحل استدعاء await renderer.compileAsync(model, camera, scene) بعد تجهيز الإضاءة والـ environment!',
        'بسبب تفعيل Antialiasing',
        'الحل عمل new Material() جوه Web Worker',
      ],
      correctIndex: 1,
      explanation:
        'compileAsync تترجم الشيدرات مسبقاً (وتستغل KHR_parallel_shader_compile لو مدعوم) قبل ظهور المجسم، بشرط إضافة الأضواء والـ scene.environment أولاً عشان تتطابق الـ #defines.',
    },
    {
      id: 'tmat-8',
      difficulty: 'تحت الكبوت',
      prompt: 'إيه التكلفة الخفية الكبيرة لما تفعّل transmission: 1 في MeshPhysicalMaterial (لعمل زجاج يكسر الضوء)؟',
      options: [
        'بس سطرين math زيادة في Fragment Shader بدون تأثير يذكر',
        'الـ WebGLRenderer بيضطر يعمل Render Pass إضافية للمشهد كله (كل الـ Opaque) جوه transmissionRenderTarget مع توليد Mipmaps للـ Blur قبل ما يرسم الزجاج فوقه!',
        'بيحول كل أضواء المشهد لـ PointLights',
        'بيعطل الـ Depth Buffer للمشهد كله',
      ],
      correctIndex: 1,
      explanation:
        'transmission حقيقية تتطلب صورة مرسومة مسبقاً لكل ما خلف الزجاج؛ فكثرة الـ transmission تزيد العبء على الـ GPU بشكل ملحوظ.',
    },
    {
      id: 'tmat-9',
      difficulty: 'فخ شائع',
      prompt: 'في Particles شفافة (دخان/وهج بـ PointsMaterial و transparent: true)، ليه بتظهر مربعات سوداء بتقصّ الـ Particles اللي وراها؟ وإيه السطر اللي بيصلحها؟',
      options: [
        'تفعيل flatShading: true',
        'لأن depthWrite افتراضياً true حتى مع transparent: true فالمربع الشفاف يكتب عمقه في Z-Buffer ويحجب اللي وراه؛ الحل depthWrite: false!',
        'تفعيل alphaTest: 0.9',
        'تغيير الـ Blending لـ NoBlending',
      ],
      correctIndex: 1,
      explanation:
        'للدخان والوهج والـ Particles الشفافة، دايماً اقفل الكتابة في الـ Depth Buffer (depthWrite: false) حتى لا يحجب الجزء الشفاف ما يقع خلفه.',
    },
    {
      id: 'tmat-10',
      difficulty: 'تحت الكبوت',
      prompt: 'في طوابير الرسم داخل WebGLRenderer، بأي ترتيب بيترسم الـ Opaque List وبأي ترتيب بيترسم الـ Transparent List؟ ولماذا؟',
      options: [
        'الاتنين من الأبعد للأقرب',
        'الـ Opaque يترسم الأول من الأقرب للأبعد (Front-to-Back) للاستفادة من Early-Z Rejection، وبعده الـ Transparent من الأبعد للأقرب (Back-to-Front) لأن معادلة Alpha Blending غير تبديلية!',
        'الـ Transparent الأول ثم الـ Opaque',
        'حسب ترتيب إضافتهم بـ scene.add() فقط',
      ],
      correctIndex: 1,
      explanation:
        'رسم الـ Opaque الأقرب أولاً يخلي الـ GPU يرفض البيكسلات المستخبية وراه قبل تشغيل الـ Fragment Shader (Early-Z). أما الشفاف فلازم Back-to-Front ليُدمج اللون الأمامي فوق الخلفي صح.',
    },
    {
      id: 'tmat-11',
      difficulty: 'معماري',
      prompt: 'عندك مشهد stylized لموبايل ضعيف ومش محتاج إضاءة ديناميكية متحركة، لكن عاوز لمعة وانعكاس معدني شبه واقعي بأعلى FPS ممكن. أي Material هو السلاح السري هنا؟',
      options: [
        'MeshPhysicalMaterial',
        'MeshMatcapMaterial (بيقرأ الإضاءة والانعكاس المخبوزين من صورة كورة واحدة بتكلفة Texture lookup واحدة وصفر كشافات في الـ Scene!)',
        'MeshPhongMaterial مع 8 PointLights',
        'MeshDepthMaterial',
      ],
      correctIndex: 1,
      explanation:
        'MeshMatcapMaterial يربط الـ viewNormal مباشرة بصورة MatCap فبيدي مظهر إضاءة وانعكاس مذهل بأرخص شيدر ممكن وبدون أي Light في الـ Scene.',
    },
    {
      id: 'tmat-12',
      difficulty: 'فخ شائع',
      prompt: 'عملت ليزر أو لون Brand UI باستخدام MeshBasicMaterial({ color: new THREE.Color(4, 0.5, 0.5) }) مع ACESFilmicToneMapping عشان يشغّل UnrealBloomPass، لكن اللون طلع بهتان وضعيف! الحل؟',
      options: [
        'رفع roughness = 1',
        'ضبط toneMapped: false على الـ Material عشان تعفيه من ضغط الـ Tone Mapper فيحتفظ بقيم HDR العالية (>1.0) للـ Bloom أو بلون مطابق 100% للـ CSS!',
        'تغيير colorSpace للـ renderer',
        'تفعيل transparent: true',
      ],
      correctIndex: 1,
      explanation:
        'الـ Tone Mapper يضغط قيم الألوان العالية ناعماً إلى [0..1]، فبيغيّر ألوان الـ Brand الدقيقة ويضعف شدة الـ HDR قبل الـ Bloom. الحل هو toneMapped: false.',
    },
    {
      id: 'tmat-13',
      difficulty: 'تحت الكبوت',
      prompt: 'في تقنية ORM Channel Packing القياسية في glTF، كيف تتوزع القنوات التلاتة R, G, B داخل صورة واحدة؟',
      options: [
        'R = Roughness, G = Metalness, B = Occlusion',
        'R = Ambient Occlusion (aoMap), G = Roughness (roughnessMap), B = Metalness (metalnessMap)',
        'R = Normal X, G = Normal Y, B = Alpha',
        'R = Emissive, G = Albedo, B = Roughness',
      ],
      correctIndex: 1,
      explanation:
        'اختصار ORM يعني حرفياً: O (Red = Occlusion)، R (Green = Roughness)، M (Blue = Metalness) — وThree.js مبرمج يقرأ كل خريطة من قناتها بالظبط في صورة واحدة بدل 3!',
    },
    {
      id: 'tmat-14',
      difficulty: 'فخ شائع',
      prompt: 'مسحت مجسم وناديت mesh.material.dispose(). هل الـ Textures المربوطة به (map, normalMap, roughnessMap) اتمسحت من الـ VRAM؟',
      options: [
        'نعم، material.dispose() بتمسح كل الـ Textures تلقائياً',
        'لأ! material.dispose() لا تمسح الـ Textures أبداً (لأنها قد تكون مشتركة مع Materials تانية) — لازم تلف على خرائط المادة وتنادي texture.dispose() بنفسك!',
        'بتتمسح بعد 10 ثواني بالـ GC',
        'بتمسح map فقط ومبتمسحش normalMap',
      ],
      correctIndex: 1,
      explanation:
        'من أشهر أسباب VRAM Leaks في Three.js: افتراض إن material.dispose() بتنظف الـ Textures! لازم تعمل dispose لكل Texture غير مشتركة صراحةً.',
    },
    {
      id: 'tmat-15',
      difficulty: 'تحت الكبوت',
      prompt: 'لو عملت 50 MeshStandardMaterial بألوان و roughness مختلفين، لكن كلهم عندهم نفس الخرائط (map و normalMap فقط)، كام WebGLProgram بيتعمله Compile في ذاكرة الـ GPU؟',
      options: [
        '50 برنامج منفصل',
        'WebGLProgram واحد فقط بفضل ميزة Program Sharing، وThree.js تبدّل الـ Uniforms لكل واحد في كل Draw Call!',
        '100 برنامج (واحد Vertex وواحد Fragment لكل مادة)',
        '25 برنامج',
      ],
      correctIndex: 1,
      explanation:
        'طالما الهيكل (#defines) متطابق، Three.js يشارك نفس الـ WebGLProgram المترجم في الـ GPU ويغيّر فقط الـ Uniforms (اللون، الخشونة، الـ Texture unit) بين المواد.',
    },
  ],
};
