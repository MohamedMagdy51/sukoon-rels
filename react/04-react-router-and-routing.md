# React Router والـ Routing في React (دليل الاحتراف الكامل)

الـ **Routing** هو اللي بيحوّل تطبيق React من "صفحة واحدة ثابتة" لتطبيق كامل بمسارات متعددة، فلاتر في الـ URL، حماية صفحات، وتحميل ذكي للبيانات والكود. عشان تفهم React Router بجد، لازم الأول تفهم **المتصفح نفسه بيعمل إيه في الـ URL تحت الكبوت**.

---

## 1. الـ Mental Model: MPA vs SPA وإزاي Client-Side Routing بيشتغل؟

### في المواقع التقليدية (MPA — Multi-Page Application)
لما تدوس على `<a href="/about">`:
1. المتصفح بيبعت HTTP Request جديد للسيرفر.
2. السيرفر يرجّع ملف HTML كامل من الصفر.
3. المتصفح **بيمسح الصفحة القديمة تماماً** (بكل الـ JavaScript Memory والـ React State) ويعمل **Full Page Reload**.

### في تطبيقات React (SPA — Single-Page Application)
السيرفر بيبعت ملف `index.html` واحد بس ومعاه الـ JavaScript Bundle. بعد كده، **React Router** بيتولى المسؤولية جوه المتصفح!

### إزاي React Router بيغيّر الـ URL من غير Reload؟ (دهليز الـ History API)
React Router مش بيعمل سحر — هو مبني بالكامل فوق **HTML5 History API** في المتصفح:
1. **`window.history.pushState(state, '', '/about')`**: بتغير الـ URL في شريط العنوان وتضيفه للـ History Stack **من غير ما المتصفح يعمل Reload**!
2. **`window.addEventListener('popstate', ...)`**: بتسمع لما المستخدم يدوس زرار **Back** أو **Forward** في المتصفح.
3. React Router بيخزّن الـ `location` الحالي جوه **React Context**. أول ما الـ URL يتغير، الـ Context يتحدث، فـ React تعمل **Re-render** وتعرض الـ Component المطابق للـ URL الجديد!

> **دهليز مهم: ليه مينفعش نستخدم `<a href="/about">` العادية في React؟**
> لأن `<a href>` هتخلي المتصفح يعمل Full Page Reload ويمسح كل الـ React State!
> طب `<Link to="/about">` بتعمل إيه؟ هي في الـ DOM بترسم `<a>` عادية فعلاً (عشان الـ SEO والـ Accessibility وعشان تقدر تعمل Right-click -> Open in new tab)، بس React Router بيحط عليها `onClick` بيعمل **`e.preventDefault()`** وبعدين ينادي `history.pushState`!

---

## 2. الدهليز الأول: أنواع الـ Routers وفخ الـ 404 في الـ Production!

| النوع | شكل الرابط | إمتى تستخدمه؟ |
| :--- | :--- | :--- |
| **`BrowserRouter` / `createBrowserRouter`** | `site.com/products/5` | **الأصل في كل مشاريع الـ Web** — روابط نظيفة وممتازة للـ SEO |
| **`HashRouter`** | `site.com/#/products/5` | فقط لو مش قادر تتحكم في إعدادات السيرفر (زي بعض استضافات الملفات الثابتة أو Electron) |
| **`MemoryRouter`** | مش بيغيّر الـ URL | للـ **Unit Tests** أو React Native |

> **فخ قاتل في الـ Production (404 on Refresh!):**
> على جهازك (`localhost`) كل حاجة شغالة زي الفل. ترفع التطبيق على Server حقيقي (Nginx / Apache / S3)، تدخل `/products/5` وتعمل **Refresh (F5)** ⬅️ يضربلك **404 Not Found**!
>
> **ليه؟**
> لأنك لما عملت Refresh، المتصفح بعت Request حقيقي للسيرفر بيطلب فيه ملف اسمه `/products/5`، والسيرفر مش عنده غير `index.html`!
>
> **الحل:** لازم تضيف **Fallback / Rewrite Rule** على السيرفر تقول فيها: "أي مسار مش ملف حقيقي (CSS/JS/Image)، رجّع `index.html`" عشان React تشتغل وتقرأ الـ URL وتعرض الصفحة الصح:
> - **Nginx:** `try_files $uri /index.html;`
> - **Netlify (`_redirects`):** `/* /index.html 200`
> - **Vercel (`vercel.json`):** rewrite من `/(.*)` إلى `/index.html`.

---

## 3. الدهليز التاني: Nested Routes والـ `<Outlet />` (الـ Layouts الاحترافية)

بدل ما تكرر `<Navbar />` و `<Sidebar />` جوه كل صفحة، بتعمل **Layout Route** وتحط جواه **`<Outlet />`**:

```jsx
// DashboardLayout.jsx
import { Outlet } from 'react-router-dom';

function DashboardLayout() {
  return (
    <div className="layout">
      <Sidebar />
      <main>
        {/* هنا React Router هيرسم الصفحة الفرعية المطابقة */}
        <Outlet />
      </main>
    </div>
  );
}
```

```jsx
<Routes>
  <Route path="/dashboard" element={<DashboardLayout />}>
    {/* يظهر لما الرابط يكون /dashboard بالظبط */}
    <Route index element={<Overview />} />
    {/* مسار نسبي (Relative) -> /dashboard/users */}
    <Route path="users" element={<Users />} />
    <Route path="settings" element={<Settings />} />
  </Route>
</Routes>
```

> **الميزة الذهبية تحت الكبوت:**
> لما تتنقل من `/dashboard/users` إلى `/dashboard/settings`، الـ `<DashboardLayout />` والـ `<Sidebar />` **مش بيتعملهم Unmount ولا Re-mount!**
> يعني الـ State بتاعت الـ Sidebar (زي قائمة مفتوحة أو Scroll position أو Search input) بتفضل محفوظة زي ما هي، واللي بيتغير بس هو اللي جوه `<Outlet />`!

### فخ الـ Relative vs Absolute Paths
- `path="settings"` أو `<Link to="settings">` (من غير `/`) ⬅️ **نسبي (Relative)** للأب الحالي (`/dashboard/settings`).
- `path="/settings"` أو `<Link to="/settings">` (بـ `/`) ⬅️ **مطلق (Absolute)** من الجذر (`/settings`).

---

## 4. الدهليز التالت: الـ 3 طرق لتمرير البيانات في الـ Routing (URL as State)

المحترف مش بيحط كل حاجة في `useState` — فيه بيانات مكانها الطبيعي هو الـ **URL**:

### 1) Dynamic Route Params (`useParams`) — لهوية العنصر (Identity)
```jsx
// Route: /products/:productId
function ProductDetails() {
  const { productId } = useParams();
  // ⚠️ انتبه: productId دايماً String ("42" مش 42)!
  const id = Number(productId);
}
```

### 2) Query / Search Params (`useSearchParams`) — للفلاتر والبحث والـ Pagination
مثال: `/products?category=phones&sort=price&page=2`

```jsx
function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') ?? 'all';
  const page = Number(searchParams.get('page') ?? 1);

  function handleFilter(newCategory) {
    // ✅ بننسخ الـ params القديمة عشان منمسحش الـ sort مثلاً
    setSearchParams((prev) => {
      prev.set('category', newCategory);
      prev.set('page', '1'); // نرجع لأول صفحة لما الفلتر يتغير
      return prev;
    });
  }
}
```

**ليه الـ Search Params أفضل من `useState` للفلاتر؟**
لأن المستخدم لو عمل **Refresh**، أو نسخ اللينك وبعته لصاحبه، أو داس **Back**، الفلاتر والصفحة تفضل زي ما هي بالظبط!

### 3) Location State (`useLocation().state`) — لبيانات مؤقتة مخفية عن الـ URL
```jsx
// عند الإرسال:
<Link to="/login" state={{ from: location.pathname }} />

// عند الاستقبال:
const location = useLocation();
const from = location.state?.from || '/'; // ⚠️ دايماً استخدم ?. لأنها null لو فتح في تاب جديد!
```

---

## 5. الدهليز الرابع: `<Link>` vs `<NavLink>` vs `useNavigate()`

### `<NavLink>` وفخ الـ `end` prop
`<NavLink>` زي `<Link>` بالظبط بس بيديك حالة `isActive` عشان تميّز اللينك المفتوح حالياً:

```jsx
<NavLink
  to="/dashboard"
  end // ⚠️ مهم جداً!
  className={({ isActive }) => (isActive ? 'nav-active' : 'nav-link')}
>
  الرئيسية
</NavLink>
```

> **ليه `end` مهم؟**
> من غير `end`، لما تروح لـ `/dashboard/settings`، React Router هيعتبر `/dashboard` لسه **Active** لأن `/dashboard/settings` بتبدأ بـ `/dashboard`! إضافة `end` بتقوله: "خليه Active فقط لو المسار مطابق بالظبط".

### `useNavigate()` وفخ الـ `{ replace: true }`
بنستخدم `useNavigate()` للتنقل البرمجي (بعد Login أو Form Submit مثلاً):

```jsx
const navigate = useNavigate();

navigate('/dashboard');                 // يضيف للـ History
navigate('/login', { replace: true });  // يستبدل الصفحة الحالية في الـ History
navigate(-1);                           // يرجع خطوة للخلف زي زرار Back
```

> **فخ الـ Back Button Loop:**
> تخيل مستخدم مش مسجل دخول حاول يدخل `/dashboard` فإنت حولته لـ `/login`.
> لو محطتش **`{ replace: true }`**، الـ History هيبقى: `[Home, /dashboard, /login]`.
> لما المستخدم يدوس **Back** من `/login`، هيرجع لـ `/dashboard` ⬅️ اللي هتحوله تاني لـ `/login` ⬅️ **ويتحبس في Loop ومش هيعرف يرجع لـ Home!**
> مع `{ replace: true }`، `/login` بتستبدل `/dashboard` في الـ History ⬅️ `[Home, /login]`.

---

## 6. الدهليز الخامس: Protected Routes (حماية الصفحات)

أنضف Pattern احترافي لحماية مجموعة صفحات مرة واحدة هو استخدام Layout Route:

```jsx
import { Navigate, Outlet, useLocation } from 'react-router-dom';

function ProtectedRoute({ user }) {
  const location = useLocation();

  if (!user) {
    // بنحفظ الصفحة اللي كان عايز يروحها عشان نرجعهولها بعد الـ Login
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
```

```jsx
<Routes>
  <Route path="/login" element={<Login />} />

  {/* كل اللي جوه هنا محمي أوتوماتيك */}
  <Route element={<ProtectedRoute user={user} />}>
    <Route path="/dashboard" element={<Dashboard />} />
    <Route path="/profile" element={<Profile />} />
  </Route>

  {/* Catch-all 404 Route */}
  <Route path="*" element={<NotFound />} />
</Routes>
```

> **دهليز مهم:** ليه استخدمنا Component `<Navigate />` بدل ما نكتب `navigate('/login')` مباشرة جوه الـ `if (!user)`؟
> لأن استدعاء `navigate()` مباشرة أثناء الـ Render بيعمل **Side Effect في الـ Render phase** وده ضد قوانين React وبيعمل Warnings و Bugs. `navigate()` بتتنادى بس جوه **Event Handlers** أو **`useEffect`**؛ أما جوه الـ `return` فتستخدم **`<Navigate />`**.

---

## 7. الدهليز السادس: React Router الحديث (Data Routers — v6.4+ و v7)

في الأسلوب القديم (`<BrowserRouter>` + `useEffect` لجلب الداتا)، كان بيحصل **Request Waterfall (شلال طلبات بطيء)**:
```text
تغيير الـ URL ──► تحميل الكود ──► Mount للـ Component ──► useEffect ──► fetch ──► Spinner ──► عرض البيانات
```

عشان يحل المشكلة دي، React Router الحديث قدّم **Data Routers** (`createBrowserRouter`) مع 3 أسلحة جبارة:

```jsx
import { createBrowserRouter, RouterProvider, useLoaderData } from 'react-router-dom';

const router = createBrowserRouter([
  {
    path: '/products/:id',
    element: <ProductPage />,
    // 1. بيجيب الداتا أول ما المستخدم يبدأ التنقل (قبل/مع الـ Render)
    loader: async ({ params, request }) => {
      const res = await fetch(`/api/products/${params.id}`, {
        signal: request.signal, // ✅ بيلغي الـ fetch تلقائياً لو المستخدم غيّر رأيه وراح صفحة تانية!
      });
      if (!res.ok) throw new Response('Not Found', { status: 404 });
      return res.json();
    },
    // 2. Error Boundary مدمج للـ Route ده بس
    errorElement: <ProductError />,
  },
]);

function ProductPage() {
  const product = useLoaderData(); // الداتا جاهزة فوراً من غير useEffect ولا isLoading!
  return <h1>{product.title}</h1>;
}
```

1. **`loader`**: بيجيب الداتا بالتوازي مع الانتقال، وبيبعت `request.signal` لإلغاء الطلبات القديمة تلقائياً (بيمنع Race Conditions!).
2. **`action`**: بيعالج الـ Mutations (`POST`, `PUT`, `DELETE`) عبر `<Form>` ويعمل **Revalidation** تلقائي لكل الـ loaders المفتوحة.
3. **`errorElement`**: بيعمل Error Boundary معزول لكل Route، فلو صفحة ضربت Error، الـ Navbar وبقية التطبيق يفضلوا شغالين.

*(ملاحظة عن React Router v7: في v7 بقى فيه 3 أوضاع: Declarative Mode، Data Mode، و Framework Mode اللي دمج Remix مع React Router لعمل SSR و File-based routing، لكن كلها مبنية على نفس المفاهيم دي بالظبط).*

---

## 8. الدهليز السابع: الأداء والـ Code Splitting (`React.lazy`)

لو عندك تطبيق فيه 40 صفحة، وعملت `import` عادي لكل الصفحات في ملف الـ Router:
المستخدم اللي فاتح صفحة الـ Login بس هيتحمله كود الـ 40 صفحة كلهم (Bundle ضخم وبطء في أول فتح)!

**الحل الاحترافي (Route-based Code Splitting):**
```jsx
import { lazy, Suspense } from 'react';

const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

// جوه الـ Router:
<Route
  path="/admin"
  element={
    <Suspense fallback={<PageSpinner />}>
      <AdminDashboard />
    </Suspense>
  }
/>
```
كده ملف الـ JS بتاع `AdminDashboard` مش هيتحمّل من السيرفر **إلا لو المستخدم فعلاً دخل `/admin`**!
*(وفي Data Router تقدر تستخدم خاصية `lazy` المدمجة مباشرة في تعريف الـ Route عشان تحمّل الكود والـ `loader` مع بعض بالتوازي).*

---

## ملخص القواعد الذهبية (Cheat Sheet)

1. React Router مبني على **History API** (`pushState` + `popstate`) لتغيير الـ URL من غير Full Page Reload.
2. **ما تنساش Fallback Rule** على السيرفر (`index.html`) عشان الـ Refresh ما يضربش **404** في الـ Production.
3. استخدم **Nested Routes + `<Outlet />`** للـ Layouts عشان الـ Navbar/Sidebar ما يعملوش Re-mount.
4. حط الهوية في **`useParams`** (وانتبه إنها String)، وحط الفلاتر والـ Pagination في **`useSearchParams`** (URL as State).
5. استخدم **`end`** مع `<NavLink>` للـ Parent Routes، واستخدم **`{ replace: true }`** في الـ Redirects عشان ما تعملش Back Button Loop.
6. استخدم **`<Navigate />`** جوه الـ Render، و **`useNavigate()`** جوه الـ Event Handlers فقط.
7. افصل الصفحات التقيلة بـ **`React.lazy` + `Suspense`** عشان الـ Initial Bundle يفضل خفيف وسريع.
