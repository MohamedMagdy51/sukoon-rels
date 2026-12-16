# دليل الاحتراف — Engineering Handbook (Interactive Learning Platform)

موسوعة تعليمية هندسية عميقة في **React** و **JavaScript** و **Three.js** — تجمع بين الشروحات المفصّلة تحت الكبوت (Under the Hood)، والمعامل العملية التفاعلية (بما فيها معامل **WebGL / Three.js** حقيقية)، والاختبارات القوية بمستوى Senior.

🌐 **الموقع المباشر (GitHub Pages):** https://mohamedmagdy51.github.io/sukoon-rels/

---

## فهارس المواد (Markdown Index)

| المادة | الوصف | الفهرس |
| :--- | :--- | :--- |
| **React** | مفاهيم React العميقة، الـ Fiber والـ Reconciliation، الـ Hooks، الـ State، والـ Routing | [react/README.md](./react/README.md) |
| **JavaScript** | أساسيات ودهاليز JavaScript والـ Browser (DOM Events، Closures، Event Loop، Memory) | [javascript/README.md](./javascript/README.md) |
| **Three.js** | مفاهيم Three.js والـ WebGL، الـ BufferGeometry، الكاميرات، الـ PBR Materials، الـ Textures، والـ Profiling | [threejs/README.md](./threejs/README.md) |

---

## التشغيل المحلي (Local Development)

```bash
npm install
npm run dev
```

## إضافة تصنيف أو درس جديد (Auto-Discovery)

الموقع يكتشف الدروس والتصنيفات تلقائياً وقت البناء:
1. أضف أي درس مترقّم داخل مجلد المادة مثل `react/05-use-effect.md` أو أنشئ مجلد لتصنيف جديد بالكامل مثل `typescript/01-generics.md`.
2. *(اختياري)* أضف أسئلة الكويز في `src/data/quizzes/` واربطها بمعرّف الدرس (`category/slug`).
3. *(اختياري)* أضف معملاً عملياً تفاعلياً في `src/labs/` وسجّله في `src/labs/index.ts`.
4. اعمل `git push` على `main` وسيتم بناء ونشر التحديث تلقائياً على GitHub Pages.
