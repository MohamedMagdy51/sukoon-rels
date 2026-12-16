# فهرس تعلّم React (React Index)

[⬅️ الرجوع للفهرس الرئيسي](../README.md)

---

## الدروس والمفاهيم

| # | المفهوم | أهم النقاط والدهاليز | الملف |
| :-: | :--- | :--- | :--- |
| 01 | **Conditional Rendering** | JSX Expressions، القيم اللي React بتتجاهلها vs `0` و `NaN`، Early Return وقانون الـ Hooks، فخ `&&`، Lookup Objects و Eager Evaluation، الـ Reconciliation وحفظ/تصفير الـ State بـ `key` و Position، الفرق بين Unmount و CSS Hiding و `<Activity>` | [01-conditional-rendering.md](./01-conditional-rendering.md) |
| 02 | **Lists & Keys** | الـ `key` كهوية في الـ Fiber Tree، إزاي الـ Diffing Map بتشتغل تحت الكبوت، كارثة فساد الـ State مع `index`، فخ `Math.random()` جوه الـ Render، فين تتحط الـ `key` و `<Fragment key>`، ليه `key` مش Prop، واستخدامها لـ Resetting State | [02-lists-and-keys.md](./02-lists-and-keys.md) |
| 03 | **State in React** | ليه المتغيرات العادية مش بتنفع، State as a Snapshot والـ Closures، Updater Functions و الـ Update Queue، الـ Automatic Batching، تخزين الـ State في Fiber Linked List، الـ Immutability و `Object.is` Bailout، Lazy Initialization، وأخطاء تصميم الـ State (Derived State، Duplication، Contradicting States، Lifting State Up) | [03-state-in-react.md](./03-state-in-react.md) |
| 04 | **React Router & Routing** | MPA vs SPA، دهليز الـ History API (`pushState`/`popstate`)، فخ الـ 404 on Refresh في Production، Nested Routes و `<Outlet />`، الفرق بين `useParams` و `useSearchParams` و `location.state`، فخ `end` في `<NavLink>` و `{ replace: true }`، الـ Protected Routes، الـ Data Routers (`loader`/`action`/`errorElement`)، والـ Code Splitting بـ `React.lazy` | [04-react-router-and-routing.md](./04-react-router-and-routing.md) |
