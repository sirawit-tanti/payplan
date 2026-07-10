# PayPlan – Full Source Code

เอกสารนี้รวม Full File Code ของไฟล์ข้อความทั้งหมดในโปรเจกต์ โดยไม่รวม `node_modules`, `dist`, `package-lock.json` และไฟล์ PNG ที่สร้างได้จาก `npm run generate-icons`.

## Project Tree

```text
.gitignore
README.md
eslint.config.js
index.html
netlify.toml
package.json
postcss.config.js
public/_headers
public/icon-source.svg
public/icons/apple-touch-icon.png
public/icons/icon-192.png
public/icons/icon-512.png
public/icons/icon-maskable-512.png
scripts/generate-icons.mjs
src/App.tsx
src/components/AppLayout.tsx
src/components/ConfirmDialog.tsx
src/components/EmptyState.tsx
src/components/ErrorBoundary.tsx
src/components/MoneyText.tsx
src/components/MonthPicker.tsx
src/components/PwaUpdatePrompt.tsx
src/components/StatusBadge.tsx
src/components/Toast.tsx
src/db/database.ts
src/db/defaults.ts
src/db/initialize.ts
src/hooks/useMonthData.ts
src/hooks/useOnlineStatus.ts
src/hooks/useSettings.ts
src/index.css
src/main.tsx
src/pages/AccountsPage.tsx
src/pages/BackupPage.tsx
src/pages/CardDetailPage.tsx
src/pages/CardFormPage.tsx
src/pages/CardsPage.tsx
src/pages/CategoriesPage.tsx
src/pages/DashboardPage.tsx
src/pages/ForecastPage.tsx
src/pages/InstallmentDetailPage.tsx
src/pages/InstallmentFormPage.tsx
src/pages/InstallmentsPage.tsx
src/pages/MorePage.tsx
src/pages/PlannerPage.tsx
src/pages/RecurringFormPage.tsx
src/pages/RecurringPage.tsx
src/pages/SettingsPage.tsx
src/pages/TransactionFormPage.tsx
src/pages/sharedLabels.ts
src/schemas/backup.ts
src/schemas/models.ts
src/services/backupService.ts
src/services/calculationService.ts
src/services/csvService.ts
src/services/installmentService.ts
src/services/occurrenceSync.ts
src/services/recurringService.ts
src/services/repository.ts
src/services/sampleDataService.ts
src/services/storageService.ts
src/tests/calculation.test.ts
src/tests/date.test.ts
src/tests/installment.test.ts
src/tests/money.test.ts
src/tests/recurring.test.ts
src/types/backup.ts
src/types/models.ts
src/utils/date.ts
src/utils/id.ts
src/utils/labels.ts
src/utils/money.ts
tailwind.config.ts
tsconfig.app.json
tsconfig.json
tsconfig.node.json
vercel.json
vite.config.ts
```

## `.gitignore`

```text
node_modules/
dist/
coverage/
.DS_Store
*.local
.vscode/
```

## `README.md`

```md
# PayPlan – Personal Expense & Installment Planner

PayPlan คือ Mobile-first PWA สำหรับวางแผนรายรับ ค่าใช้จ่าย บัตรเครดิต และรายการผ่อนแบบ Local-first ใช้งานคนเดียว ข้อมูลทั้งหมดเก็บใน IndexedDB ของอุปกรณ์ ไม่มี Backend, REST API, Login, Analytics, Tracking หรือ Cloud Sync

> สำคัญ: การล้าง Safari Site Data, การลบข้อมูลเว็บไซต์ หรือการลบ PWA อาจทำให้ IndexedDB หาย ควร Export Backup ไปเก็บใน Files หรือ iCloud Drive เป็นประจำ

## Architecture

- **UI:** React + TypeScript Strict + Tailwind CSS
- **Routing:** React Router `HashRouter` รองรับ Static Hosting โดยไม่ต้องตั้ง Rewrite
- **Local database:** Dexie บน IndexedDB พร้อม Database Version 1 และโครงสร้างรองรับ Migration
- **Validation:** React Hook Form + Zod
- **Business logic:** แยก Money, Date, Credit-card cycle, Monthly summary, Forecast, Recurring และ Installment services ออกจาก React components
- **PWA:** `vite-plugin-pwa` สร้าง Manifest, Service Worker, Offline App Shell และ Update Prompt
- **Testing:** Vitest ครอบคลุม logic สำคัญ 23 กรณี
- **Backup:** JSON แบบตรวจ Schema, Merge/Replace ภายใน IndexedDB transaction, Web Share API และ Download fallback
- **CSV:** UTF-8 BOM สำหรับเปิดภาษาไทยใน Excel

## ฟีเจอร์หลักที่มีใน MVP

- Dashboard รายเดือน พร้อมรายรับ ภาระ เงินคงเหลือ รายการค้าง บัตรใกล้ครบกำหนด กราฟย้อนหลัง 6 เดือน และหมวดใช้จ่ายสูงสุด
- Monthly Planner พร้อมค้นหา กรองประเภท กรองสถานะ แก้ไข ลบ/ข้ามเดือน และทำเครื่องหมายว่าชำระแล้ว
- รายรับ ค่าใช้จ่าย เงินออม และเงินลงทุน
- รายการประจำหลายความถี่ พร้อม Recurring Occurrence แยกแต่ละเดือน
- การแก้รายการประจำแบบเฉพาะเดือนนี้, ตั้งแต่เดือนนี้เป็นต้นไป และทั้งรายการ
- บัญชีเงินสด ธนาคาร และ E-Wallet
- บัตรเครดิตหลายใบ พร้อมคำนวณเดือนเข้ารอบบิล เดือนชำระ และ Due Date อัตโนมัติ
- ใบแจ้งยอดรวมรายการจ่ายเต็ม รายการประจำผ่านบัตร และรายการผ่อน
- บันทึกชำระใบแจ้งยอดแบบเต็มจำนวนหรือบางส่วน โดยไม่เพิ่มค่าใช้จ่ายซ้ำ
- รายการผ่อนแบบยอดเท่ากัน, เศษสตางค์งวดสุดท้าย หรือกำหนดยอดแต่ละงวดเอง
- Forecast 12 หรือ 24 เดือน พร้อมเดือนติดลบ ภาระสูงสุด เดือนผ่อนลดลง และเดือนผ่อนทั้งหมดสิ้นสุด
- หมวดหมู่เริ่มต้น ปรับสี Icon และสถานะเปิดใช้งาน
- Backup/Restore JSON, Export CSV, Backup Reminder และ Persistent Storage request
- Dark Mode, System Theme, ซ่อนยอดเงิน และ Sample Data ที่ผู้ใช้ต้องกดโหลดเอง

## Browser เป้าหมาย

- Safari บน iPhone
- Chrome
- Microsoft Edge

บาง Web API เช่น Web Share API และ Persistent Storage อาจมีความสามารถต่างกันตาม Browser โดย PayPlan มี Download fallback สำหรับ Backup

## Requirements

- Node.js 20 ขึ้นไป แนะนำ Node.js 22 LTS
- npm 10 ขึ้นไป
- Browser ที่รองรับ IndexedDB และ Service Worker

## คำสั่งสร้างโปรเจกต์ตั้งแต่ต้น

คำสั่งอ้างอิงสำหรับสร้างโครง Vite ใหม่:

```bash
npm create vite@6 payplan -- --template react-ts
cd payplan
```

ติดตั้ง Runtime dependencies:

```bash
npm install @hookform/resolvers@3.9.1 date-fns@4.1.0 dexie@4.0.11 dexie-react-hooks@1.1.7 lucide-react@0.468.0 react@18.3.1 react-dom@18.3.1 react-hook-form@7.54.2 react-router-dom@7.1.1 recharts@3.9.2 zod@3.24.1
```

ติดตั้ง Development dependencies:

```bash
npm install -D @eslint/js@9.17.0 @types/node@22.10.5 @types/react@18.3.18 @types/react-dom@18.3.5 @vitejs/plugin-react@4.3.4 autoprefixer@10.4.20 eslint@9.17.0 eslint-plugin-react-hooks@5.1.0 eslint-plugin-react-refresh@0.4.16 globals@15.14.0 postcss@8.5.1 sharp@0.33.5 tailwindcss@3.4.17 typescript@5.7.2 typescript-eslint@8.19.1 vite@6.0.6 vite-plugin-pwa@0.21.1 vitest@2.1.8
```

เมื่อดาวน์โหลดโปรเจกต์นี้มาแล้ว ใช้เพียง:

```bash
npm install
```

## Generate PWA Icons

ต้นฉบับ Icon อยู่ที่ `public/icon-source.svg` และ Script อยู่ที่ `scripts/generate-icons.mjs`

```bash
npm run generate-icons
```

ไฟล์ที่ได้:

- `public/icons/icon-192.png`
- `public/icons/icon-512.png`
- `public/icons/icon-maskable-512.png`
- `public/icons/apple-touch-icon.png`

## Run Development

```bash
npm run dev
```

เปิด:

```text
http://localhost:5173
```

Vite ถูกตั้งให้ฟัง `0.0.0.0` จึงเปิดผ่านเครื่องอื่นในวง LAN เดียวกันได้

## ตรวจ TypeScript และ Lint

```bash
npm run typecheck
npm run lint
```

## Run Tests

รันครั้งเดียว:

```bash
npm run test
```

Watch mode:

```bash
npm run test:watch
```

Test ครอบคลุม:

- บาท ↔ สตางค์ และ Money format
- ธันวาคมข้ามไปมกราคม
- กุมภาพันธ์และปีอธิกสุรทิน
- Due date ที่ไม่มีในบางเดือน
- วันตัดรอบ 28, 29, 30, 31
- ซื้อก่อนวันตัดรอบ, ในวันตัดรอบ และหลังวันตัดรอบ
- ยอดผ่อนหารไม่ลงตัวและเศษสตางค์งวดสุดท้าย
- รายการผ่อนข้ามปี
- Statement calculation
- Monthly summary และ Forecast
- Overdue detection
- การไม่หัก Statement Payment ซ้ำ
- Recurring Occurrence

## ตรวจ IndexedDB

บน Chrome หรือ Edge:

1. เปิด PayPlan
2. กด `F12`
3. ไปที่ **Application**
4. เปิด **Storage > IndexedDB**
5. เลือก `payplan-db`
6. ตรวจตาราง:
   - settings
   - accounts
   - creditCards
   - categories
   - transactions
   - recurringRules
   - recurringOccurrences
   - installmentPlans
   - installmentSchedules
   - statementPayments

อย่าแก้ IndexedDB ตรง ๆ ในการใช้งานจริง ยกเว้นกำลัง Debug และมี Backup แล้ว

## ทดสอบ Offline บนคอม

Service Worker ทำงานชัดเจนที่สุดจาก Production Build:

```bash
npm run build
npm run preview
```

เปิด `http://localhost:4173` แล้ว:

1. เปิดหน้าแอปอย่างน้อยหนึ่งครั้งขณะ Online
2. เปิด DevTools > Application > Service Workers และตรวจว่า Service Worker ทำงาน
3. เปิด DevTools > Network แล้วเลือก **Offline**
4. Reload หน้า
5. เปิด Dashboard, Planner และแก้ข้อมูล
6. Reload อีกครั้งและตรวจว่าข้อมูลยังอยู่ใน IndexedDB
7. กลับเป็น Online เพื่อทดสอบ Update Prompt ในเวอร์ชันถัดไป

`vite-plugin-pwa` ใน Dev mode ถูกเปิดไว้ แต่การทดสอบ Release ควรใช้ `npm run build` และ `npm run preview`

## เปิดจาก iPhone ผ่าน Local Network

ใช้สำหรับทดสอบ Responsive UI และ Form บน iPhone:

1. ให้คอมและ iPhone ต่อ Wi-Fi วงเดียวกัน
2. บน Windows เปิด Command Prompt:

```bash
ipconfig
```

3. หา IPv4 Address เช่น `192.168.1.25`
4. รัน:

```bash
npm run dev
```

5. เปิด Safari บน iPhone:

```text
http://192.168.1.25:5173
```

6. ถ้าเปิดไม่ได้ ให้ Allow Node.js ผ่าน Windows Firewall สำหรับ Private Network

ข้อจำกัด: Safari บน iPhone ต้องใช้ HTTPS สำหรับการทดสอบ PWA/Service Worker แบบสมบูรณ์ การเปิดผ่าน HTTP ใน LAN เหมาะสำหรับดูหน้าจอและทดสอบ Form ส่วนการ Add to Home Screen และ Offline จริงควรใช้ URL ที่ Deploy แล้วผ่าน HTTPS

## Build Production

```bash
npm run build
```

ผลลัพธ์อยู่ใน:

```text
dist/
```

ตรวจ Production Build:

```bash
npm run preview
```

## Deploy บน Vercel

1. Push โปรเจกต์ขึ้น GitHub
2. Import repository ใน Vercel
3. Framework Preset: Vite
4. Build Command: `npm run build`
5. Output Directory: `dist`
6. Deploy

`vercel.json` ตั้ง `sw.js` เป็น `no-cache` เพื่อช่วยให้ตรวจพบเวอร์ชันใหม่

## Deploy บน Cloudflare Pages

1. เชื่อม Git repository กับ Cloudflare Pages
2. Build Command: `npm run build`
3. Build Output Directory: `dist`
4. Node version: 20 หรือ 22
5. Deploy

ไฟล์ `public/_headers` จะถูกคัดลอกเข้า `dist` และกำหนด `sw.js` เป็น `no-cache`

## Deploy บน Netlify

โปรเจกต์มี `netlify.toml` แล้ว:

```toml
[build]
  command = "npm run build"
  publish = "dist"
```

สามารถ Import Git repository แล้ว Deploy ได้โดยใช้ค่าจากไฟล์นี้

## Add to Home Screen บน iPhone

1. เปิด URL ที่ Deploy แล้วด้วย Safari
2. กดปุ่ม Share
3. เลือก **Add to Home Screen**
4. ตรวจชื่อ `PayPlan` แล้วกด Add
5. เปิดแอปจาก Icon บน Home Screen
6. ใช้งานขณะ Online อย่างน้อยหนึ่งครั้งเพื่อให้ App Shell ถูก Cache
7. ปิด Internet แล้วเปิดจาก Home Screen เพื่อตรวจ Offline
8. ไปที่ **เพิ่มเติม > Backup & Restore** และ Export Backup ครั้งแรก
9. แนะนำให้เก็บไฟล์ใน iCloud Drive หรือ Files นอกโฟลเดอร์ Download ชั่วคราว

## Backup

### Export JSON

ไปที่:

```text
เพิ่มเติม > Backup & Restore > สำรองข้อมูลทั้งหมด
```

ชื่อไฟล์ตัวอย่าง:

```text
payplan-backup-2026-07-10-103000.json
```

ไฟล์มี Backup version, App version, Exported at และข้อมูลทุกตาราง

### Import JSON

1. เลือกไฟล์ JSON
2. PayPlan ตรวจ JSON และ Zod Schema
3. ตรวจจำนวนข้อมูลก่อน Import
4. เลือก:
   - **Merge:** รวมข้อมูลและอัปเดตรายการ UUID เดิม
   - **Replace:** ลบข้อมูลปัจจุบันก่อนนำเข้า
5. ยืนยัน Import

การ Import ทำใน IndexedDB transaction หากส่วนใดล้มเหลวจะไม่ทิ้งข้อมูลแบบครึ่ง ๆ กลาง ๆ

### Export CSV

รองรับ:

- transactions.csv
- installment-plans.csv
- installment-schedules.csv
- credit-card-statements.csv
- monthly-summary.csv

CSV ใส่ UTF-8 BOM เพื่อให้ Excel อ่านภาษาไทยได้

## Persistent Storage

ไปที่:

```text
เพิ่มเติม > ตั้งค่า > ขอ Persistent Storage
```

Browser อาจอนุญาตหรือปฏิเสธตามนโยบายของแต่ละระบบ การได้รับ Persistent Storage ช่วยลดโอกาสถูกลบอัตโนมัติ แต่ไม่รับประกันว่าข้อมูลจะไม่หายและไม่สามารถแทน Backup ได้

## ข้อมูลบัตรเครดิตที่ PayPlan ไม่เก็บ

- เลขบัตรเต็ม
- CVV
- PIN
- OTP
- Username หรือ Password ของธนาคาร

PayPlan เก็บเพียงชื่อเรียกบัตร ผู้ออกบัตร เลขท้าย 4 หลัก วงเงิน วันตัดรอบ วันครบกำหนด สี และหมายเหตุ

## Checklist ก่อนใช้งานจริง

- [ ] `npm install` สำเร็จ
- [ ] `npm run generate-icons` สำเร็จ
- [ ] `npm run typecheck` ผ่าน
- [ ] `npm run lint` ผ่าน
- [ ] `npm run test` ผ่านทั้งหมด
- [ ] `npm run build` ผ่านและมี `dist/sw.js`
- [ ] เพิ่มบัญชีอย่างน้อยหนึ่งบัญชี
- [ ] เพิ่มบัตรเครดิตและตรวจวันตัดรอบ/วันครบกำหนด
- [ ] เพิ่มรายการซื้อก่อนวันตัดรอบ ในวันตัดรอบ และหลังวันตัดรอบ แล้วตรวจเดือนชำระ
- [ ] เพิ่มแผนผ่อนและตรวจงวดแรก/งวดสุดท้าย
- [ ] เพิ่มรายการประจำและแก้ยอดเฉพาะเดือนหนึ่ง
- [ ] ตรวจ Dashboard และ Planner ในมุมมอง “ตามเดือนที่ต้องชำระเงินจริง”
- [ ] บันทึกชำระใบแจ้งยอดและตรวจว่ายอดรวมไม่ถูกหักซ้ำ
- [ ] ทดสอบ Dark Mode และซ่อนยอดเงิน
- [ ] ทดสอบ Offline หลังเปิด Online อย่างน้อยหนึ่งครั้ง
- [ ] Export Backup JSON และทดลอง Import บนอุปกรณ์ทดสอบ
- [ ] เก็บ Backup แรกไว้ใน Files หรือ iCloud Drive
- [ ] ทดสอบ Add to Home Screen ผ่าน HTTPS

## คำสั่งที่ต้องรันตามลำดับ

```bash
npm install
npm run generate-icons
npm run typecheck
npm run lint
npm run test
npm run dev
```

ก่อน Deploy:

```bash
npm run build
npm run preview
```

## Commit Message แนะนำ

```text
feat: build PayPlan local-first expense and installment PWA
```
```

## `eslint.config.js`

```js
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'node_modules'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: { ecmaVersion: 2022, globals: globals.browser },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-explicit-any': 'error'
    }
  }
);
```

## `index.html`

```html
<!doctype html>
<html lang="th">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#0f766e" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="apple-mobile-web-app-title" content="PayPlan" />
    <link rel="apple-touch-icon" href="./icons/apple-touch-icon.png" />
    <title>PayPlan</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

## `netlify.toml`

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[headers]]
  for = "/sw.js"
  [headers.values]
    Cache-Control = "no-cache"
```

## `package.json`

```json
{
  "name": "payplan",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --host 0.0.0.0",
    "build": "tsc -b && vite build",
    "preview": "vite preview --host 0.0.0.0",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc -b --pretty false",
    "lint": "eslint . --max-warnings 0",
    "generate-icons": "node scripts/generate-icons.mjs"
  },
  "dependencies": {
    "@hookform/resolvers": "3.9.1",
    "date-fns": "4.1.0",
    "dexie": "4.0.11",
    "dexie-react-hooks": "1.1.7",
    "lucide-react": "0.468.0",
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "react-hook-form": "7.54.2",
    "react-router-dom": "7.1.1",
    "recharts": "3.9.2",
    "zod": "3.24.1"
  },
  "devDependencies": {
    "@eslint/js": "9.17.0",
    "@types/node": "22.10.5",
    "@types/react": "18.3.18",
    "@types/react-dom": "18.3.5",
    "@vitejs/plugin-react": "4.3.4",
    "autoprefixer": "10.4.20",
    "eslint": "9.17.0",
    "eslint-plugin-react-hooks": "5.1.0",
    "eslint-plugin-react-refresh": "0.4.16",
    "globals": "15.14.0",
    "postcss": "8.5.1",
    "sharp": "0.33.5",
    "tailwindcss": "3.4.17",
    "typescript": "5.7.2",
    "typescript-eslint": "8.19.1",
    "vite": "6.0.6",
    "vite-plugin-pwa": "0.21.1",
    "vitest": "2.1.8"
  }
}
```

## `postcss.config.js`

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  }
};
```

## `public/_headers`

```text
/sw.js
  Cache-Control: no-cache
```

## `public/icon-source.svg`

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#0f766e"/>
  <path d="M128 156c0-22 18-40 40-40h176c22 0 40 18 40 40v200c0 22-18 40-40 40H168c-22 0-40-18-40-40V156Z" fill="#f0fdfa"/>
  <path d="M176 196h160M176 248h112M176 300h80" stroke="#0f766e" stroke-width="28" stroke-linecap="round"/>
  <circle cx="334" cy="314" r="58" fill="#14b8a6"/>
  <path d="M334 284v60M304 314h60" stroke="#fff" stroke-width="18" stroke-linecap="round"/>
</svg>
```

## `scripts/generate-icons.mjs`

```js
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

await mkdir('public/icons', { recursive: true });
const source = 'public/icon-source.svg';
const jobs = [
  ['public/icons/icon-192.png', 192],
  ['public/icons/icon-512.png', 512],
  ['public/icons/apple-touch-icon.png', 180]
];
for (const [output, size] of jobs) {
  await sharp(source).resize(size, size).png().toFile(output);
}
await sharp(source)
  .resize(384, 384)
  .extend({ top: 64, bottom: 64, left: 64, right: 64, background: '#0f766e' })
  .png()
  .toFile('public/icons/icon-maskable-512.png');
console.log('Generated PayPlan PWA icons.');
```

## `src/App.tsx`

```tsx
import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { useSettings } from './hooks/useSettings';
import { DashboardPage } from './pages/DashboardPage';
import { PlannerPage } from './pages/PlannerPage';
import { TransactionFormPage } from './pages/TransactionFormPage';
import { CardsPage } from './pages/CardsPage';
import { CardFormPage } from './pages/CardFormPage';
import { CardDetailPage } from './pages/CardDetailPage';
import { MorePage } from './pages/MorePage';
import { ForecastPage } from './pages/ForecastPage';
import { InstallmentsPage } from './pages/InstallmentsPage';
import { InstallmentFormPage } from './pages/InstallmentFormPage';
import { InstallmentDetailPage } from './pages/InstallmentDetailPage';
import { RecurringPage } from './pages/RecurringPage';
import { RecurringFormPage } from './pages/RecurringFormPage';
import { AccountsPage } from './pages/AccountsPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { BackupPage } from './pages/BackupPage';
import { SettingsPage } from './pages/SettingsPage';

function ThemeController() {
  const settings = useSettings();
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => document.documentElement.classList.toggle('dark', settings.themeMode === 'DARK' || (settings.themeMode === 'SYSTEM' && media.matches));
    apply(); media.addEventListener('change', apply); return () => media.removeEventListener('change', apply);
  }, [settings.themeMode]);
  return null;
}

export default function App() {
  return <HashRouter><ThemeController/><Routes><Route element={<AppLayout/>}><Route index element={<DashboardPage/>}/><Route path="planner" element={<PlannerPage/>}/><Route path="add" element={<TransactionFormPage/>}/><Route path="cards" element={<CardsPage/>}/><Route path="cards/new" element={<CardFormPage/>}/><Route path="cards/:id" element={<CardDetailPage/>}/><Route path="cards/:id/edit" element={<CardFormPage/>}/><Route path="more" element={<MorePage/>}/><Route path="forecast" element={<ForecastPage/>}/><Route path="installments" element={<InstallmentsPage/>}/><Route path="installments/new" element={<InstallmentFormPage/>}/><Route path="installments/:id" element={<InstallmentDetailPage/>}/><Route path="recurring" element={<RecurringPage/>}/><Route path="recurring/new" element={<RecurringFormPage/>}/><Route path="recurring/:id/edit" element={<RecurringFormPage/>}/><Route path="accounts" element={<AccountsPage/>}/><Route path="categories" element={<CategoriesPage/>}/><Route path="backup" element={<BackupPage/>}/><Route path="settings" element={<SettingsPage/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Route></Routes></HashRouter>;
}
```

## `src/components/AppLayout.tsx`

```tsx
import { BarChart3, CalendarDays, CirclePlus, CreditCard, Home, MoreHorizontal, WifiOff } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { PwaUpdatePrompt } from './PwaUpdatePrompt';

const navItems = [
  { to: '/', label: 'หน้าหลัก', icon: Home },
  { to: '/planner', label: 'แผนรายเดือน', icon: CalendarDays },
  { to: '/add', label: 'เพิ่ม', icon: CirclePlus, center: true },
  { to: '/cards', label: 'บัตรเครดิต', icon: CreditCard },
  { to: '/more', label: 'เพิ่มเติม', icon: MoreHorizontal }
];

export function AppLayout() {
  const online = useOnlineStatus();
  return <div className="page-shell">
    {!online && <div className="safe-top sticky top-0 z-30 flex items-center justify-center gap-2 bg-amber-500 px-3 pb-2 text-sm font-semibold text-slate-950"><WifiOff size={16}/>กำลังใช้งานแบบออฟไลน์</div>}
    <main className="mx-auto w-full max-w-3xl px-4 pb-4"><Outlet /></main>
    <nav className="safe-bottom fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 px-2 pt-2 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto grid max-w-3xl grid-cols-5 items-end">
        {navItems.map(({ to, label, icon: Icon, center }) => <NavLink key={to} to={to} className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium ${isActive ? 'text-brand-700 dark:text-brand-500' : 'text-slate-500'} ${center ? '-mt-7' : ''}`}>
          {center ? <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-700 text-white shadow-lg ring-4 ring-white dark:ring-slate-950"><Icon size={28}/></span> : <Icon size={22}/>}<span>{label}</span>
        </NavLink>)}
      </div>
    </nav>
    <PwaUpdatePrompt />
  </div>;
}

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return <header className="safe-top mb-5 flex items-start justify-between gap-3"><div><h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>{description && <p className="mt-1 text-sm text-slate-500">{description}</p>}</div>{action}</header>;
}

export function SectionLink({ to, title, description, icon: Icon = BarChart3 }: { to: string; title: string; description: string; icon?: typeof BarChart3 }) {
  return <NavLink to={to} className="card flex items-center gap-4 transition active:scale-[.99]"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-500"><Icon/></span><span className="min-w-0 flex-1"><span className="block font-semibold">{title}</span><span className="block text-sm text-slate-500">{description}</span></span><span aria-hidden>›</span></NavLink>;
}
```

## `src/components/ConfirmDialog.tsx`

```tsx
import { X } from 'lucide-react';
export function ConfirmDialog({ open, title, description, confirmText = 'ยืนยัน', danger = false, onConfirm, onClose }: { open: boolean; title: string; description: string; confirmText?: string; danger?: boolean; onConfirm: () => void | Promise<void>; onClose: () => void }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-50 flex items-end bg-slate-950/50 p-0 sm:items-center sm:justify-center sm:p-4" role="dialog" aria-modal="true"><div className="safe-bottom w-full rounded-t-3xl bg-white p-5 dark:bg-slate-900 sm:max-w-md sm:rounded-3xl"><div className="flex items-start justify-between gap-3"><div><h2 className="text-lg font-bold">{title}</h2><p className="mt-2 text-sm text-slate-500">{description}</p></div><button type="button" aria-label="ปิด" onClick={onClose}><X/></button></div><div className="mt-6 grid grid-cols-2 gap-3"><button type="button" className="btn-secondary" onClick={onClose}>ยกเลิก</button><button type="button" className={danger ? 'btn-danger' : 'btn-primary'} onClick={() => void onConfirm()}>{confirmText}</button></div></div></div>;
}
```

## `src/components/EmptyState.tsx`

```tsx
import { Inbox } from 'lucide-react';
export function EmptyState({ title, description }: { title: string; description?: string }) { return <div className="card py-10 text-center"><Inbox className="mx-auto text-slate-400" size={40}/><p className="mt-3 font-semibold">{title}</p>{description && <p className="mt-1 text-sm text-slate-500">{description}</p>}</div>; }
```

## `src/components/ErrorBoundary.tsx`

```tsx
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';

interface State { hasError: boolean; message: string; }
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false, message: '' };
  static getDerivedStateFromError(error: Error): State { return { hasError: true, message: error.message }; }
  componentDidCatch(error: Error, info: ErrorInfo): void { console.error(error, info); }
  render() {
    if (this.state.hasError) return <main className="grid min-h-dvh place-items-center p-6"><div className="card max-w-md text-center"><CircleAlert className="mx-auto mb-3 text-red-500" size={40}/><h1 className="text-xl font-bold">แอปเกิดข้อผิดพลาด</h1><p className="mt-2 text-sm text-slate-500">{this.state.message}</p><button type="button" className="btn-primary mt-4" onClick={() => location.reload()}>เปิดแอปใหม่</button></div></main>;
    return this.props.children;
  }
}
```

## `src/components/MoneyText.tsx`

```tsx
import { useSettings } from '../hooks/useSettings';
import { formatMoney } from '../utils/money';

export function MoneyText({ cents, className = '' }: { cents: number; className?: string }) {
  const settings = useSettings();
  return <span className={className}>{formatMoney(cents, settings.hideAmounts)}</span>;
}
```

## `src/components/MonthPicker.tsx`

```tsx
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { MonthKey } from '../types/models';
import { addMonthsToKey, formatMonthThai } from '../utils/date';

export function MonthPicker({ value, onChange }: { value: MonthKey; onChange: (value: MonthKey) => void }) {
  return <div className="flex items-center justify-between rounded-2xl bg-white p-2 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
    <button type="button" aria-label="เดือนก่อนหน้า" className="grid min-h-11 min-w-11 place-items-center rounded-xl active:bg-slate-100 dark:active:bg-slate-800" onClick={() => onChange(addMonthsToKey(value, -1))}><ChevronLeft /></button>
    <label className="relative text-center font-bold"><span>{formatMonthThai(value)}</span><input className="absolute inset-0 cursor-pointer opacity-0" type="month" value={value} onChange={(event) => onChange(event.target.value as MonthKey)} /></label>
    <button type="button" aria-label="เดือนถัดไป" className="grid min-h-11 min-w-11 place-items-center rounded-xl active:bg-slate-100 dark:active:bg-slate-800" onClick={() => onChange(addMonthsToKey(value, 1))}><ChevronRight /></button>
  </div>;
}
```

## `src/components/PwaUpdatePrompt.tsx`

```tsx
import { RefreshCw, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
export function PwaUpdatePrompt() {
  const { needRefresh: [needRefresh, setNeedRefresh], updateServiceWorker } = useRegisterSW();
  if (!needRefresh) return null;
  return <div className="fixed bottom-24 left-4 right-4 z-40 mx-auto max-w-lg rounded-2xl bg-slate-950 p-4 text-white shadow-xl"><div className="flex items-start gap-3"><RefreshCw className="mt-0.5 shrink-0"/><div className="flex-1"><p className="font-semibold">มี PayPlan เวอร์ชันใหม่</p><p className="mt-1 text-sm text-slate-300">กดรีเฟรชเพื่อโหลดไฟล์แอปเวอร์ชันล่าสุด ข้อมูลในเครื่องจะไม่ถูกลบ</p></div><button type="button" aria-label="ปิด" onClick={() => setNeedRefresh(false)}><X/></button></div><button type="button" className="mt-3 w-full rounded-xl bg-white px-4 py-2.5 font-semibold text-slate-950" onClick={() => void updateServiceWorker(true)}>รีเฟรชตอนนี้</button></div>;
}
```

## `src/components/StatusBadge.tsx`

```tsx
import type { TransactionStatus } from '../types/models';
import { statusLabels } from '../utils/labels';

const styles: Record<TransactionStatus, string> = {
  PLANNED: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
  PENDING: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  PAID: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  PARTIAL: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
  OVERDUE: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300',
  SKIPPED: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300',
  CANCELLED: 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
};
export function StatusBadge({ status }: { status: TransactionStatus }) { return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}>{statusLabels[status]}</span>; }
```

## `src/components/Toast.tsx`

```tsx
/* eslint-disable react-refresh/only-export-components */
import { CheckCircle2, CircleAlert, X } from 'lucide-react';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

interface ToastItem { id: number; message: string; type: 'success' | 'error'; }
interface ToastContextValue { showToast: (message: string, type?: ToastItem['type']) => void; }
const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const showToast = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = Date.now() + Math.random();
    setItems((current) => [...current, { id, message, type }]);
    window.setTimeout(() => setItems((current) => current.filter((item) => item.id !== id)), 3500);
  }, []);
  const value = useMemo(() => ({ showToast }), [showToast]);
  return <ToastContext.Provider value={value}>
    {children}
    <div className="fixed left-4 right-4 top-[max(1rem,env(safe-area-inset-top))] z-[100] mx-auto flex max-w-lg flex-col gap-2">
      {items.map((item) => <div key={item.id} className={`flex items-center gap-3 rounded-2xl p-3 text-white shadow-lg ${item.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'}`}>
        {item.type === 'success' ? <CheckCircle2 size={20} /> : <CircleAlert size={20} />}
        <p className="flex-1 text-sm font-medium">{item.message}</p>
        <button type="button" aria-label="ปิด" onClick={() => setItems((current) => current.filter((toast) => toast.id !== item.id))}><X size={18} /></button>
      </div>)}
    </div>
  </ToastContext.Provider>;
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}
```

## `src/db/database.ts`

```ts
import Dexie, { type EntityTable } from 'dexie';
import type {
  Account,
  AppSettings,
  Category,
  CreditCard,
  InstallmentPlan,
  InstallmentSchedule,
  RecurringOccurrence,
  RecurringRule,
  StatementPayment,
  Transaction
} from '../types/models';

export class PayPlanDatabase extends Dexie {
  settings!: EntityTable<AppSettings, 'id'>;
  accounts!: EntityTable<Account, 'id'>;
  creditCards!: EntityTable<CreditCard, 'id'>;
  categories!: EntityTable<Category, 'id'>;
  transactions!: EntityTable<Transaction, 'id'>;
  recurringRules!: EntityTable<RecurringRule, 'id'>;
  recurringOccurrences!: EntityTable<RecurringOccurrence, 'id'>;
  installmentPlans!: EntityTable<InstallmentPlan, 'id'>;
  installmentSchedules!: EntityTable<InstallmentSchedule, 'id'>;
  statementPayments!: EntityTable<StatementPayment, 'id'>;

  constructor() {
    super('payplan-db');
    this.version(1).stores({
      settings: 'id, updatedAt',
      accounts: 'id, type, isActive, updatedAt',
      creditCards: 'id, issuer, isActive, updatedAt',
      categories: 'id, name, isActive, updatedAt',
      transactions: 'id, monthKey, paymentMonth, billingMonth, type, status, categoryId, accountId, creditCardId, recurringOccurrenceId, updatedAt',
      recurringRules: 'id, type, frequency, isActive, categoryId, creditCardId, updatedAt',
      recurringOccurrences: 'id, &[recurringRuleId+monthKey], recurringRuleId, monthKey, status, creditCardId, updatedAt',
      installmentPlans: 'id, creditCardId, status, startMonth, endMonth, updatedAt',
      installmentSchedules: 'id, &[installmentPlanId+installmentNumber], installmentPlanId, monthKey, status, updatedAt',
      statementPayments: 'id, &[creditCardId+statementMonth], creditCardId, statementMonth, status, updatedAt'
    });
  }
}

export const db = new PayPlanDatabase();
```

## `src/db/defaults.ts`

```ts
import type { AppSettings, Category } from '../types/models';
import { currentMonthKey } from '../utils/date';
import { createId, nowIso } from '../utils/id';

export const APP_VERSION = '1.0.0';

export function createDefaultSettings(): AppSettings {
  const now = nowIso();
  return {
    id: 'app-settings',
    ownerName: 'เจ้าของ PayPlan',
    currency: 'THB',
    dateFormat: 'TH_SHORT',
    forecastStartMonth: currentMonthKey(),
    forecastMonths: 12,
    themeMode: 'SYSTEM',
    hideAmounts: false,
    backupReminderDays: 14,
    calculationView: 'PAYMENT_MONTH',
    appVersion: APP_VERSION,
    createdAt: now,
    updatedAt: now
  };
}

const categorySeeds: Array<[string, string, string, Category['appliesTo']]> = [
  ['บ้าน', 'House', '#0f766e', ['EXPENSE']],
  ['รถยนต์', 'Car', '#2563eb', ['EXPENSE']],
  ['มอเตอร์ไซค์', 'Bike', '#4f46e5', ['EXPENSE']],
  ['อาหาร', 'Utensils', '#ea580c', ['EXPENSE']],
  ['สัตว์เลี้ยง', 'PawPrint', '#db2777', ['EXPENSE']],
  ['สุขภาพ', 'HeartPulse', '#dc2626', ['EXPENSE']],
  ['ช้อปปิ้ง', 'ShoppingBag', '#9333ea', ['EXPENSE']],
  ['ความบันเทิง', 'Gamepad2', '#7c3aed', ['EXPENSE']],
  ['Subscription', 'Repeat2', '#0891b2', ['EXPENSE']],
  ['ครอบครัว', 'Users', '#c2410c', ['EXPENSE']],
  ['ท่องเที่ยว', 'Plane', '#0284c7', ['EXPENSE']],
  ['หนี้สิน', 'Landmark', '#b91c1c', ['EXPENSE']],
  ['เงินออม', 'PiggyBank', '#16a34a', ['SAVING']],
  ['การลงทุน', 'ChartNoAxesCombined', '#15803d', ['INVESTMENT']],
  ['รายได้', 'WalletCards', '#0d9488', ['INCOME']],
  ['อื่น ๆ', 'CircleEllipsis', '#64748b', ['INCOME', 'EXPENSE', 'SAVING', 'INVESTMENT']]
];

export function createDefaultCategories(): Category[] {
  const now = nowIso();
  return categorySeeds.map(([name, icon, color, appliesTo]) => ({
    id: createId(), name, icon, color, appliesTo, isActive: true, createdAt: now, updatedAt: now
  }));
}
```

## `src/db/initialize.ts`

```ts
import { db } from './database';
import { createDefaultCategories, createDefaultSettings } from './defaults';

export async function initializeDatabase(): Promise<void> {
  const settingsCount = await db.settings.count();
  if (settingsCount === 0) await db.settings.add(createDefaultSettings());
  const categoryCount = await db.categories.count();
  if (categoryCount === 0) await db.categories.bulkAdd(createDefaultCategories());
}
```

## `src/hooks/useMonthData.ts`

```ts
import { useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import type { MonthKey } from '../types/models';
import { ensureRecurringOccurrences } from '../services/occurrenceSync';

export function useMonthData(monthKey: MonthKey) {
  useEffect(() => { void ensureRecurringOccurrences([monthKey]); }, [monthKey]);
  const transactions = useLiveQuery(() => db.transactions.toArray(), [], []);
  const occurrences = useLiveQuery(() => db.recurringOccurrences.where('monthKey').equals(monthKey).toArray(), [monthKey], []);
  const schedules = useLiveQuery(() => db.installmentSchedules.where('monthKey').equals(monthKey).toArray(), [monthKey], []);
  const plans = useLiveQuery(() => db.installmentPlans.toArray(), [], []);
  const rules = useLiveQuery(() => db.recurringRules.toArray(), [], []);
  const cards = useLiveQuery(() => db.creditCards.toArray(), [], []);
  const categories = useLiveQuery(() => db.categories.toArray(), [], []);
  const accounts = useLiveQuery(() => db.accounts.toArray(), [], []);
  return { transactions, occurrences, schedules, plans, rules, cards, categories, accounts };
}
```

## `src/hooks/useOnlineStatus.ts`

```ts
import { useEffect, useState } from 'react';

export function useOnlineStatus(): boolean {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true); const off = () => setOnline(false);
    window.addEventListener('online', on); window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  return online;
}
```

## `src/hooks/useSettings.ts`

```ts
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import type { AppSettings } from '../types/models';
import { createDefaultSettings } from '../db/defaults';

export function useSettings(): AppSettings {
  return useLiveQuery(() => db.settings.get('app-settings'), []) ?? createDefaultSettings();
}
```

## `src/index.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color-scheme: light; }
:root.dark { color-scheme: dark; }
html, body, #root { min-height: 100%; }
body { margin: 0; background: #f8fafc; color: #0f172a; -webkit-tap-highlight-color: transparent; }
.dark body { background: #020617; color: #e2e8f0; }
.safe-top { padding-top: max(1rem, env(safe-area-inset-top)); }
.safe-bottom { padding-bottom: max(0.75rem, env(safe-area-inset-bottom)); }
.page-shell { min-height: 100dvh; padding-bottom: calc(5.5rem + env(safe-area-inset-bottom)); }
@layer components {
  .card { @apply rounded-2xl bg-white p-4 shadow-card ring-1 ring-slate-200/60 dark:bg-slate-900 dark:ring-slate-800; }
  .btn-primary { @apply inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 font-semibold text-white transition active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50; }
  .btn-secondary { @apply inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 font-medium text-slate-700 transition active:scale-[.98] dark:bg-slate-800 dark:text-slate-100; }
  .btn-danger { @apply inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 font-semibold text-white transition active:scale-[.98]; }
  .input { @apply min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:focus:ring-brand-900; }
  .label { @apply mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200; }
  .section-title { @apply text-lg font-bold tracking-tight; }
}
```

## `src/main.tsx`

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { initializeDatabase } from './db/initialize';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastProvider } from './components/Toast';

async function bootstrap(): Promise<void> {
  await initializeDatabase();
  const root = document.getElementById('root');
  if (!root) throw new Error('ไม่พบ root element');
  ReactDOM.createRoot(root).render(<React.StrictMode><ErrorBoundary><ToastProvider><App/></ToastProvider></ErrorBoundary></React.StrictMode>);
}

void bootstrap();
```

## `src/pages/AccountsPage.tsx`

```tsx
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/AppLayout';
import { EmptyState } from '../components/EmptyState';
import { MoneyText } from '../components/MoneyText';
import { useToast } from '../components/Toast';
import { db } from '../db/database';
import type { Account, AccountType } from '../types/models';
import { createId, nowIso } from '../utils/id';
import { bahtToSatang, satangToBaht } from '../utils/money';

const typeLabels: Record<AccountType, string> = { CASH: 'เงินสด', BANK: 'บัญชีธนาคาร', EWALLET: 'E-Wallet' };
interface AccountDraft { name: string; type: AccountType; bank: string; initialBalance: string; notes: string; isActive: boolean; }
const emptyDraft: AccountDraft = { name: '', type: 'BANK', bank: '', initialBalance: '0', notes: '', isActive: true };
export function AccountsPage() {
  const { showToast } = useToast(); const accounts = useLiveQuery(() => db.accounts.toArray(), [], []); const [draft, setDraft] = useState<AccountDraft>(emptyDraft); const [editing, setEditing] = useState<Account | null>(null); const [open, setOpen] = useState(false);
  const showForm = (account?: Account) => { setEditing(account ?? null); setDraft(account ? { name: account.name, type: account.type, bank: account.bank ?? '', initialBalance: String(satangToBaht(account.initialBalanceCents)), notes: account.notes ?? '', isActive: account.isActive } : emptyDraft); setOpen(true); };
  const save = async () => { if (!draft.name.trim()) return showToast('กรุณากรอกชื่อบัญชี', 'error'); const now = nowIso(); const payload = { name: draft.name.trim(), type: draft.type, bank: draft.bank || undefined, initialBalanceCents: bahtToSatang(draft.initialBalance), notes: draft.notes || undefined, isActive: draft.isActive, updatedAt: now }; if (editing) await db.accounts.update(editing.id, payload); else await db.accounts.add({ ...payload, id: createId(), createdAt: now }); setOpen(false); showToast('บันทึกบัญชีแล้ว'); };
  const remove = async (id: string) => { if (!confirm('ลบบัญชีนี้หรือไม่?')) return; await db.accounts.delete(id); showToast('ลบบัญชีแล้ว'); };
  return <><PageHeader title="บัญชี" description="ใช้ระบุแหล่งเงิน ไม่ใช่ระบบบัญชีคู่" action={<div className="flex gap-2"><Link to="/more" className="btn-secondary !min-h-10 !px-3"><ArrowLeft size={18}/></Link><button type="button" className="btn-primary !min-h-10 !px-3" onClick={() => showForm()}><Plus size={18}/>เพิ่ม</button></div>}/>{accounts.length === 0 ? <EmptyState title="ยังไม่มีบัญชี"/> : <div className="space-y-3">{accounts.map((account) => <article key={account.id} className="card flex items-center justify-between gap-3"><div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold dark:bg-slate-800">{typeLabels[account.type]}</span><h2 className="mt-2 font-bold">{account.name}</h2><p className="text-xs text-slate-500">{account.bank || 'ไม่ระบุธนาคาร'} · {account.isActive ? 'เปิดใช้' : 'ปิดใช้'}</p><MoneyText cents={account.initialBalanceCents} className="mt-1 block text-sm text-slate-500"/></div><div className="flex gap-1"><button type="button" className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 dark:bg-slate-800" onClick={() => showForm(account)}><Pencil size={17}/></button><button type="button" className="grid h-10 w-10 place-items-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950" onClick={() => void remove(account.id)}><Trash2 size={17}/></button></div></article>)}</div>}{open && <div className="fixed inset-0 z-50 flex items-end bg-slate-950/50 sm:items-center sm:justify-center"><div className="safe-bottom w-full rounded-t-3xl bg-white p-5 dark:bg-slate-900 sm:max-w-lg sm:rounded-3xl"><div className="flex items-center justify-between"><h2 className="text-lg font-bold">{editing ? 'แก้ไขบัญชี' : 'เพิ่มบัญชี'}</h2><button type="button" onClick={() => setOpen(false)}><X/></button></div><div className="mt-5 space-y-4"><div><label className="label" htmlFor="accountName">ชื่อบัญชี</label><input id="accountName" className="input" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })}/></div><div><label className="label" htmlFor="accountType">ประเภท</label><select id="accountType" className="input" value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value as AccountType })}>{Object.entries(typeLabels).map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></div><div><label className="label" htmlFor="bank">ธนาคาร/ผู้ให้บริการ</label><input id="bank" className="input" value={draft.bank} onChange={(event) => setDraft({ ...draft, bank: event.target.value })}/></div><div><label className="label" htmlFor="initialBalance">ยอดเริ่มต้น (บาท)</label><input id="initialBalance" className="input" type="number" step="0.01" value={draft.initialBalance} onChange={(event) => setDraft({ ...draft, initialBalance: event.target.value })}/></div><label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="h-5 w-5" checked={draft.isActive} onChange={(event) => setDraft({ ...draft, isActive: event.target.checked })}/><span>เปิดใช้งาน</span></label><div><label className="label" htmlFor="accountNotes">หมายเหตุ</label><textarea id="accountNotes" className="input" rows={3} value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })}/></div><button type="button" className="btn-primary w-full" onClick={() => void save()}>บันทึกบัญชี</button></div></div></div>}</>;
}
```

## `src/pages/BackupPage.tsx`

```tsx
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Download, FileJson, Share2, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/AppLayout';
import { useToast } from '../components/Toast';
import { db } from '../db/database';
import { backupCounts, importBackup, parseBackup, saveBackupFile } from '../services/backupService';
import { exportInstallmentPlansCsv, exportInstallmentSchedulesCsv, exportMonthlySummaryCsv, exportStatementsCsv, exportTransactionsCsv } from '../services/csvService';
import { calculateForecast } from '../services/calculationService';
import { ensureRecurringOccurrences } from '../services/occurrenceSync';
import type { ImportMode, PayPlanBackup } from '../types/backup';
import { addMonthsToKey, currentMonthKey } from '../utils/date';
import { nowIso } from '../utils/id';

export function BackupPage() {
  const { showToast } = useToast(); const inputRef = useRef<HTMLInputElement>(null); const [pending, setPending] = useState<PayPlanBackup | null>(null); const [mode, setMode] = useState<ImportMode>('MERGE');
  const months = useMemo(() => Array.from({ length: 12 }, (_, index) => addMonthsToKey(currentMonthKey(), index)), []); useEffect(() => { void ensureRecurringOccurrences(months); }, [months]);
  const transactions = useLiveQuery(() => db.transactions.toArray(), [], []); const occurrences = useLiveQuery(() => db.recurringOccurrences.where('monthKey').anyOf(months).toArray(), [], []); const schedules = useLiveQuery(() => db.installmentSchedules.where('monthKey').anyOf(months).toArray(), [], []); const settings = useLiveQuery(() => db.settings.get('app-settings'), [], undefined);
  const summaries = calculateForecast(months, transactions, occurrences, schedules, settings?.calculationView ?? 'PAYMENT_MONTH');
  const exportBackup = async () => { try { await saveBackupFile(); await db.settings.update('app-settings', { lastBackupAt: nowIso(), updatedAt: nowIso() }); showToast('สร้างไฟล์ Backup แล้ว'); } catch (error) { showToast(error instanceof Error ? error.message : 'ส่งออกไม่สำเร็จ', 'error'); } };
  const chooseFile = async (file?: File) => { if (!file) return; try { const backup = parseBackup(await file.text()); setPending(backup); } catch (error) { showToast(error instanceof Error ? error.message : 'อ่านไฟล์ไม่สำเร็จ', 'error'); } finally { if (inputRef.current) inputRef.current.value = ''; } };
  const confirmImport = async () => { if (!pending) return; try { await importBackup(pending, mode); setPending(null); showToast(mode === 'MERGE' ? 'รวมข้อมูลจาก Backup แล้ว' : 'แทนที่ข้อมูลด้วย Backup แล้ว'); } catch (error) { showToast(error instanceof Error ? error.message : 'Import ไม่สำเร็จ', 'error'); } };
  return <><PageHeader title="Backup & Restore" description="ไฟล์ JSON เป็นสำเนาข้อมูลทั้งหมดของ IndexedDB" action={<Link to="/more" className="btn-secondary !min-h-10 !px-3"><ArrowLeft size={18}/>กลับ</Link>}/><section className="card"><FileJson className="text-brand-700" size={30}/><h2 className="mt-3 text-lg font-bold">Export Backup</h2><p className="mt-1 text-sm text-slate-500">บน iPhone ระบบจะเปิด Share Sheet เพื่อบันทึกเข้า Files หรือ iCloud Drive หากรองรับ มิฉะนั้นจะดาวน์โหลดไฟล์</p><button type="button" className="btn-primary mt-4 w-full" onClick={() => void exportBackup()}><Share2 size={18}/>สำรองข้อมูลทั้งหมด</button></section><section className="mt-4 card"><Upload className="text-blue-600" size={30}/><h2 className="mt-3 text-lg font-bold">Import Backup</h2><p className="mt-1 text-sm text-slate-500">ระบบตรวจ Schema, Backup version และนำเข้าภายใน IndexedDB transaction</p><input ref={inputRef} className="hidden" type="file" accept="application/json,.json" onChange={(event) => void chooseFile(event.target.files?.[0])}/><button type="button" className="btn-secondary mt-4 w-full" onClick={() => inputRef.current?.click()}><Upload size={18}/>เลือกไฟล์ JSON</button></section><section className="mt-4 card"><Download className="text-violet-600" size={30}/><h2 className="mt-3 text-lg font-bold">Export CSV</h2><p className="mt-1 text-sm text-slate-500">ใช้ UTF-8 BOM เพื่อให้ภาษาไทยเปิดใน Excel ได้ถูกต้อง</p><div className="mt-4 grid grid-cols-2 gap-2"><button type="button" className="btn-secondary text-sm" onClick={() => void exportTransactionsCsv()}>transactions.csv</button><button type="button" className="btn-secondary text-sm" onClick={() => void exportInstallmentPlansCsv()}>installment-plans.csv</button><button type="button" className="btn-secondary text-sm" onClick={() => void exportInstallmentSchedulesCsv()}>installment-schedules.csv</button><button type="button" className="btn-secondary text-sm" onClick={() => void exportStatementsCsv()}>statements.csv</button><button type="button" className="btn-secondary col-span-2 text-sm" onClick={() => exportMonthlySummaryCsv(summaries)}>monthly-summary.csv</button></div></section>{pending && <div className="fixed inset-0 z-50 flex items-end bg-slate-950/50 sm:items-center sm:justify-center"><div className="safe-bottom max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 dark:bg-slate-900 sm:max-w-lg sm:rounded-3xl"><h2 className="text-lg font-bold">ตรวจพบ PayPlan Backup</h2><p className="mt-1 text-sm text-slate-500">เวอร์ชัน {pending.backupVersion} · App {pending.appVersion}</p><div className="mt-4 grid grid-cols-2 gap-2">{Object.entries(backupCounts(pending)).map(([name, count]) => <div key={name} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800"><p className="text-xs text-slate-500">{name}</p><p className="text-lg font-bold">{count}</p></div>)}</div><fieldset className="mt-5"><legend className="label">วิธีนำเข้า</legend><label className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><input type="radio" name="mode" checked={mode === 'MERGE'} onChange={() => setMode('MERGE')}/><span><b>Merge</b><span className="block text-xs text-slate-500">รวมข้อมูลและอัปเดตรายการ UUID เดิม</span></span></label><label className="mt-2 flex items-start gap-3 rounded-xl border border-red-200 p-3 dark:border-red-900"><input type="radio" name="mode" checked={mode === 'REPLACE'} onChange={() => setMode('REPLACE')}/><span><b>Replace</b><span className="block text-xs text-red-600">ลบข้อมูลปัจจุบันทั้งหมดก่อนนำเข้า</span></span></label></fieldset><div className="mt-5 grid grid-cols-2 gap-3"><button type="button" className="btn-secondary" onClick={() => setPending(null)}>ยกเลิก</button><button type="button" className={mode === 'REPLACE' ? 'btn-danger' : 'btn-primary'} onClick={() => void confirmImport()}>ยืนยัน Import</button></div></div></div>}</>;
}
```

## `src/pages/CardDetailPage.tsx`

```tsx
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, CheckCircle2, Pencil, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../components/AppLayout';
import { EmptyState } from '../components/EmptyState';
import { MoneyText } from '../components/MoneyText';
import { MonthPicker } from '../components/MonthPicker';
import { useToast } from '../components/Toast';
import { db } from '../db/database';
import type { MonthKey, StatementStatus } from '../types/models';
import { calculateDueDate, currentMonthKey, formatDateThai, formatMonthThai, todayBangkok } from '../utils/date';
import { createId, nowIso } from '../utils/id';
import { bahtToSatang, satangToBaht } from '../utils/money';

export function CardDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [month, setMonth] = useState<MonthKey>(currentMonthKey());
  const [paymentAmount, setPaymentAmount] = useState('0');
  const [paymentAccountId, setPaymentAccountId] = useState('');
  const card = useLiveQuery(() => db.creditCards.get(id), [id]);
  const transactions = useLiveQuery(() => db.transactions.where('creditCardId').equals(id).toArray(), [id], []);
  const plans = useLiveQuery(() => db.installmentPlans.where('creditCardId').equals(id).toArray(), [id], []);
  const allSchedules = useLiveQuery(() => db.installmentSchedules.toArray(), [], []);
  const rules = useLiveQuery(() => db.recurringRules.toArray(), [], []);
  const occurrences = useLiveQuery(() => db.recurringOccurrences.where('creditCardId').equals(id).toArray(), [id], []);
  const payments = useLiveQuery(() => db.statementPayments.where('creditCardId').equals(id).reverse().sortBy('statementMonth'), [id], []);
  const accounts = useLiveQuery(() => db.accounts.filter((item) => item.isActive).toArray(), [], []);

  const planIds = new Set(plans.map((item) => item.id));
  const schedules = allSchedules.filter((item) => planIds.has(item.installmentPlanId));
  const full = transactions.filter((item) => item.billingMonth === month && item.type === 'EXPENSE' && !['SKIPPED', 'CANCELLED'].includes(item.status));
  const recurring = occurrences.filter((item) => item.monthKey === month && item.type === 'EXPENSE' && !['SKIPPED', 'CANCELLED'].includes(item.status));
  const installments = schedules.filter((item) => item.monthKey === month && item.status !== 'SKIPPED');
  const fullCents = full.reduce((sum, item) => sum + item.amountCents, 0);
  const recurringCents = recurring.reduce((sum, item) => sum + (item.actualAmountCents ?? item.plannedAmountCents), 0);
  const installmentCents = installments.reduce((sum, item) => sum + item.amountCents, 0);
  const totalCents = fullCents + recurringCents + installmentCents;
  const paid = payments.find((item) => item.statementMonth === month);

  useEffect(() => {
    setPaymentAmount(String(satangToBaht(paid?.paidAmountCents ?? totalCents)));
    setPaymentAccountId(paid?.accountId ?? '');
  }, [month, paid?.paidAmountCents, paid?.accountId, totalCents]);

  if (!card) return <><PageHeader title="รายละเอียดบัตร"/><EmptyState title="ไม่พบบัตรเครดิต"/></>;

  const saveStatementPayment = async () => {
    try {
      const paidAmountCents = bahtToSatang(paymentAmount);
      if (paidAmountCents < 0 || paidAmountCents > totalCents) throw new Error('ยอดชำระต้องอยู่ระหว่าง 0 ถึงยอดใบแจ้งยอด');
      const status: StatementStatus = paidAmountCents === 0 ? 'PENDING' : paidAmountCents >= totalCents ? 'PAID' : 'PARTIAL';
      const now = nowIso();
      await db.statementPayments.put({
        id: paid?.id ?? createId(),
        creditCardId: card.id,
        statementMonth: month,
        dueDate: calculateDueDate(month, card.dueDay, card.dueMonthOffset),
        amountCents: totalCents,
        paidAmountCents,
        status,
        paidAt: paidAmountCents > 0 ? todayBangkok() : undefined,
        accountId: paymentAccountId || undefined,
        createdAt: paid?.createdAt ?? now,
        updatedAt: now
      });
      showToast('บันทึกการชำระใบแจ้งยอดแล้ว โดยไม่เพิ่มค่าใช้จ่ายซ้ำ');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'บันทึกการชำระไม่สำเร็จ', 'error');
    }
  };

  const remove = async () => {
    if (!confirm('ลบบัตรนี้หรือไม่? รายการเดิมจะยังอยู่แต่ไม่สามารถอ้างอิงบัตรนี้ได้')) return;
    await db.creditCards.delete(card.id);
    showToast('ลบบัตรแล้ว');
    navigate('/cards');
  };

  const statementItems = [
    ...full.map((item) => ({ id: item.id, name: item.name, cents: item.amountCents, detail: item.merchant ?? 'ซื้อแบบจ่ายเต็ม' })),
    ...recurring.map((item) => ({ id: item.id, name: rules.find((rule) => rule.id === item.recurringRuleId)?.name ?? 'รายการประจำ', cents: item.actualAmountCents ?? item.plannedAmountCents, detail: 'รายการประจำ' })),
    ...installments.map((item) => ({ id: item.id, name: plans.find((plan) => plan.id === item.installmentPlanId)?.name ?? 'รายการผ่อน', cents: item.amountCents, detail: `งวด ${item.installmentNumber}/${plans.find((plan) => plan.id === item.installmentPlanId)?.totalInstallments ?? '?'}` }))
  ];

  return <>
    <PageHeader title={card.name} description={`${card.issuer} •••• ${card.last4}`} action={<Link to="/cards" className="btn-secondary !min-h-10 !px-3"><ArrowLeft size={18}/>กลับ</Link>}/>
    <MonthPicker value={month} onChange={setMonth}/>
    <div className="mt-4 rounded-3xl p-5 text-white shadow-lg" style={{ background: `linear-gradient(135deg, ${card.color}, #0f172a)` }}><p className="text-sm text-white/70">วงเงิน</p><MoneyText cents={card.limitCents} className="mt-1 block text-2xl font-extrabold"/><div className="mt-6 grid grid-cols-2 gap-4"><div><p className="text-xs text-white/70">ยอดรวมรอบนี้</p><MoneyText cents={totalCents} className="font-bold"/></div><div><p className="text-xs text-white/70">วงเงินคงเหลือประมาณ</p><MoneyText cents={Math.max(0, card.limitCents - totalCents)} className="font-bold"/></div></div><p className="mt-4 text-xs text-white/70">ตัดรอบวันที่ {card.statementDay} · ครบกำหนด {formatDateThai(calculateDueDate(month, card.dueDay, card.dueMonthOffset))}</p></div>
    <div className="mt-4 grid grid-cols-2 gap-2"><Link to={`/cards/${card.id}/edit`} className="btn-secondary text-sm"><Pencil size={17}/>แก้ไขบัตร</Link><button type="button" className="btn-secondary text-sm text-red-600" onClick={() => void remove()}><Trash2 size={17}/>ลบบัตร</button></div>
    <section className="mt-5 card"><h2 className="section-title">ใบแจ้งยอด {formatMonthThai(month)}</h2><div className="mt-4 space-y-3 text-sm"><div className="flex justify-between"><span>รายการจ่ายเต็ม</span><MoneyText cents={fullCents}/></div><div className="flex justify-between"><span>รายการประจำผ่านบัตร</span><MoneyText cents={recurringCents}/></div><div className="flex justify-between"><span>ยอดผ่อน</span><MoneyText cents={installmentCents}/></div><div className="border-t border-slate-200 pt-3 dark:border-slate-800"><div className="flex justify-between text-base font-bold"><span>ยอดรวม</span><MoneyText cents={totalCents}/></div></div><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800"><p className="text-xs text-slate-500">สถานะ: {paid?.status === 'PAID' ? 'ชำระแล้ว' : paid?.status === 'PARTIAL' ? 'ชำระบางส่วน' : 'รอชำระ'}</p><div className="mt-3 grid grid-cols-2 gap-3"><div><label className="label" htmlFor="statementPaidAmount">ยอดที่ชำระแล้วรวม</label><input id="statementPaidAmount" className="input" type="number" min="0" step="0.01" value={paymentAmount} onChange={(event) => setPaymentAmount(event.target.value)}/></div><div><label className="label" htmlFor="statementAccount">บัญชีที่ใช้ชำระ</label><select id="statementAccount" className="input" value={paymentAccountId} onChange={(event) => setPaymentAccountId(event.target.value)}><option value="">ไม่ระบุ</option>{accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}</select></div></div><button type="button" className="btn-primary mt-3 w-full" onClick={() => void saveStatementPayment()}><CheckCircle2 size={18}/>บันทึกการชำระใบแจ้งยอด</button></div><p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-800">รายการชำระบัตรถูกเก็บในตารางการชำระหนี้แยก จึงไม่ถูกนำไปหักเป็นค่าใช้จ่ายรอบที่สอง</p></div></section>
    <section className="mt-5"><h2 className="section-title mb-3">รายการในรอบบิล</h2><div className="space-y-3">{statementItems.map((item) => <article key={item.id} className="card flex items-center justify-between gap-3"><div><p className="font-semibold">{item.name}</p><p className="text-xs text-slate-500">{item.detail}</p></div><MoneyText cents={item.cents} className="font-bold"/></article>)}{statementItems.length === 0 && <EmptyState title="ไม่มีรายการในรอบบิลนี้"/>}</div></section>
    <section className="mt-5"><h2 className="section-title mb-3">รายการผ่อนของบัตร</h2><div className="space-y-3">{plans.map((plan) => <Link key={plan.id} to={`/installments/${plan.id}`} className="card flex items-center justify-between gap-3"><div><p className="font-semibold">{plan.name}</p><p className="text-xs text-slate-500">{plan.totalInstallments} งวด · สิ้นสุด {formatMonthThai(plan.endMonth)}</p></div><span aria-hidden>›</span></Link>)}{plans.length === 0 && <EmptyState title="ไม่มีรายการผ่อนของบัตรนี้"/>}</div></section>
    <section className="mt-5"><h2 className="section-title mb-3">ประวัติการชำระ</h2><div className="space-y-3">{payments.map((item) => <article key={item.id} className="card flex justify-between gap-3"><div><p className="font-semibold">{formatMonthThai(item.statementMonth)}</p><p className="text-xs text-slate-500">{item.paidAt ? `ชำระ ${formatDateThai(item.paidAt)} · ${item.status === 'PARTIAL' ? 'บางส่วน' : 'ครบแล้ว'}` : 'ยังไม่ชำระ'}</p></div><MoneyText cents={item.paidAmountCents} className="font-bold"/></article>)}{payments.length === 0 && <EmptyState title="ยังไม่มีประวัติการชำระ"/>}</div></section>
  </>;
}
```

## `src/pages/CardFormPage.tsx`

```tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Save } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import { PageHeader } from '../components/AppLayout';
import { useToast } from '../components/Toast';
import { db } from '../db/database';
import { createId, nowIso } from '../utils/id';
import { bahtToSatang, satangToBaht } from '../utils/money';

const schema = z.object({
  name: z.string().min(1, 'กรุณากรอกชื่อบัตร'), issuer: z.string().min(1, 'กรุณากรอกธนาคารหรือผู้ออกบัตร'),
  last4: z.string().regex(/^\d{4}$/, 'กรอกตัวเลข 4 หลัก'), limit: z.coerce.number().positive('วงเงินต้องมากกว่า 0'),
  statementDay: z.coerce.number().int().min(1).max(31), dueDay: z.coerce.number().int().min(1).max(31), dueMonthOffset: z.coerce.number().int().min(0).max(1),
  color: z.string().min(1), isActive: z.boolean(), notes: z.string().optional()
});
type Values = z.infer<typeof schema>;
export function CardFormPage() {
  const { id } = useParams(); const isEdit = Boolean(id); const navigate = useNavigate(); const { showToast } = useToast();
  const card = useLiveQuery(() => id ? db.creditCards.get(id) : undefined, [id]);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: '', issuer: '', last4: '', limit: 50000, statementDay: 20, dueDay: 10, dueMonthOffset: 1, color: '#0f766e', isActive: true, notes: '' } });
  useEffect(() => { if (card) reset({ name: card.name, issuer: card.issuer, last4: card.last4, limit: satangToBaht(card.limitCents), statementDay: card.statementDay, dueDay: card.dueDay, dueMonthOffset: card.dueMonthOffset, color: card.color, isActive: card.isActive, notes: card.notes }); }, [card, reset]);
  const submit = async (values: Values) => { const now = nowIso(); const data = { ...values, dueMonthOffset: values.dueMonthOffset as 0 | 1, limitCents: bahtToSatang(values.limit), updatedAt: now }; const { limit: _limit, ...payload } = data; void _limit; if (id) await db.creditCards.update(id, payload); else await db.creditCards.add({ ...payload, id: createId(), createdAt: now }); showToast(isEdit ? 'แก้ไขบัตรแล้ว' : 'เพิ่มบัตรแล้ว'); navigate('/cards'); };
  return <><PageHeader title={isEdit ? 'แก้ไขบัตรเครดิต' : 'เพิ่มบัตรเครดิต'} action={<Link to={id ? `/cards/${id}` : '/cards'} className="btn-secondary !min-h-10 !px-3"><ArrowLeft size={18}/>กลับ</Link>}/><form className="space-y-4" onSubmit={handleSubmit(submit)}><div className="card space-y-4"><div><label className="label" htmlFor="name">ชื่อเรียกบัตร</label><input id="name" className="input" {...register('name')}/>{errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}</div><div><label className="label" htmlFor="issuer">ธนาคารหรือผู้ออกบัตร</label><input id="issuer" className="input" {...register('issuer')}/></div><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="last4">เลขท้าย 4 หลัก</label><input id="last4" className="input" inputMode="numeric" maxLength={4} {...register('last4')}/>{errors.last4 && <p className="mt-1 text-xs text-red-600">{errors.last4.message}</p>}</div><div><label className="label" htmlFor="limit">วงเงิน (บาท)</label><input id="limit" className="input" type="number" step="0.01" {...register('limit')}/></div></div><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="statementDay">วันตัดรอบ</label><input id="statementDay" className="input" type="number" min="1" max="31" {...register('statementDay')}/></div><div><label className="label" htmlFor="dueDay">วันครบกำหนด</label><input id="dueDay" className="input" type="number" min="1" max="31" {...register('dueDay')}/></div></div><div><label className="label" htmlFor="dueMonthOffset">ครบกำหนดในเดือน</label><select id="dueMonthOffset" className="input" {...register('dueMonthOffset')}><option value="0">เดือนเดียวกับรอบบิล</option><option value="1">เดือนถัดจากรอบบิล</option></select></div><div><label className="label" htmlFor="color">สีประจำบัตร</label><input id="color" className="h-12 w-full rounded-xl border border-slate-300 bg-white p-1 dark:border-slate-700 dark:bg-slate-950" type="color" {...register('color')}/></div><label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="h-5 w-5" {...register('isActive')}/><span>เปิดใช้งานบัตรนี้</span></label><div><label className="label" htmlFor="notes">หมายเหตุ</label><textarea id="notes" className="input" rows={3} {...register('notes')}/></div></div><button type="submit" className="btn-primary sticky bottom-24 w-full" disabled={isSubmitting}><Save size={19}/>บันทึกบัตรเครดิต</button></form></>;
}
```

## `src/pages/CardsPage.tsx`

```tsx
import { useLiveQuery } from 'dexie-react-hooks';
import { CreditCard as CreditCardIcon, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/AppLayout';
import { EmptyState } from '../components/EmptyState';
import { MoneyText } from '../components/MoneyText';
import { db } from '../db/database';
import { currentMonthKey } from '../utils/date';

export function CardsPage() {
  const cards = useLiveQuery(() => db.creditCards.toArray(), [], []);
  const transactions = useLiveQuery(() => db.transactions.toArray(), [], []);
  const schedules = useLiveQuery(() => db.installmentSchedules.where('monthKey').equals(currentMonthKey()).toArray(), [], []);
  const plans = useLiveQuery(() => db.installmentPlans.toArray(), [], []);
  const occurrences = useLiveQuery(() => db.recurringOccurrences.where('monthKey').equals(currentMonthKey()).toArray(), [], []);
  const planMap = new Map(plans.map((item) => [item.id, item]));
  return <>
    <PageHeader title="บัตรเครดิต" description="เก็บเฉพาะชื่อบัตรและเลขท้าย 4 หลัก" action={<Link to="/cards/new" className="btn-primary !min-h-10 !px-3"><Plus size={18}/>เพิ่มบัตร</Link>}/>
    {cards.length === 0 ? <EmptyState title="ยังไม่มีบัตรเครดิต" description="เพิ่มบัตรเพื่อให้ระบบคำนวณรอบบิลและเดือนชำระอัตโนมัติ"/> : <div className="space-y-4">{cards.map((card) => {
      const full = transactions.filter((item) => item.creditCardId === card.id && item.billingMonth === currentMonthKey() && item.type === 'EXPENSE' && !['CANCELLED', 'SKIPPED'].includes(item.status)).reduce((sum, item) => sum + item.amountCents, 0);
      const recurring = occurrences.filter((item) => item.creditCardId === card.id && item.type === 'EXPENSE' && !['CANCELLED', 'SKIPPED'].includes(item.status)).reduce((sum, item) => sum + (item.actualAmountCents ?? item.plannedAmountCents), 0);
      const installment = schedules.filter((item) => planMap.get(item.installmentPlanId)?.creditCardId === card.id && item.status !== 'SKIPPED').reduce((sum, item) => sum + item.amountCents, 0);
      const used = full + recurring + installment;
      return <Link key={card.id} to={`/cards/${card.id}`} className="block rounded-3xl p-5 text-white shadow-lg transition active:scale-[.99]" style={{ background: `linear-gradient(135deg, ${card.color}, #0f172a)` }}><div className="flex items-start justify-between"><div><p className="text-sm text-white/70">{card.issuer}</p><h2 className="mt-1 text-xl font-extrabold">{card.name}</h2><p className="mt-1 tracking-[0.25em] text-white/80">•••• {card.last4}</p></div><CreditCardIcon size={34}/></div><div className="mt-8 grid grid-cols-2 gap-4"><div><p className="text-xs text-white/70">ยอดรอบปัจจุบัน</p><MoneyText cents={used} className="mt-1 block text-lg font-bold"/></div><div><p className="text-xs text-white/70">วงเงินคงเหลือประมาณ</p><MoneyText cents={Math.max(0, card.limitCents - used)} className="mt-1 block text-lg font-bold"/></div></div><div className="mt-4 flex justify-between text-xs text-white/70"><span>ตัดรอบวันที่ {card.statementDay}</span><span>ครบกำหนดวันที่ {card.dueDay}</span></div></Link>;
    })}</div>}
    <div className="mt-5 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-900"><b>ความเป็นส่วนตัว:</b> PayPlan ไม่เก็บเลขบัตรเต็ม, CVV, PIN, OTP หรือรหัสธนาคาร และไม่มีการส่งข้อมูลออกจากอุปกรณ์</div>
  </>;
}
```

## `src/pages/CategoriesPage.tsx`

```tsx
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Pencil, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/AppLayout';
import { useToast } from '../components/Toast';
import { db } from '../db/database';
import type { Category, TransactionType } from '../types/models';
import { createId, nowIso } from '../utils/id';
import { transactionTypeLabels } from '../utils/labels';

const iconOptions = ['House', 'Car', 'Bike', 'Utensils', 'PawPrint', 'HeartPulse', 'ShoppingBag', 'Gamepad2', 'Repeat2', 'Users', 'Plane', 'Landmark', 'PiggyBank', 'ChartNoAxesCombined', 'WalletCards', 'CircleEllipsis'];
interface Draft { name: string; icon: string; color: string; isActive: boolean; appliesTo: TransactionType[]; }
const emptyDraft: Draft = { name: '', icon: 'CircleEllipsis', color: '#64748b', isActive: true, appliesTo: ['EXPENSE'] };
export function CategoriesPage() {
  const { showToast } = useToast(); const categories = useLiveQuery(() => db.categories.toArray(), [], []); const [draft, setDraft] = useState<Draft>(emptyDraft); const [editing, setEditing] = useState<Category | null>(null); const [open, setOpen] = useState(false);
  const showForm = (category?: Category) => { setEditing(category ?? null); setDraft(category ? { name: category.name, icon: category.icon, color: category.color, isActive: category.isActive, appliesTo: category.appliesTo } : emptyDraft); setOpen(true); };
  const toggleType = (type: TransactionType) => setDraft((current) => ({ ...current, appliesTo: current.appliesTo.includes(type) ? current.appliesTo.filter((item) => item !== type) : [...current.appliesTo, type] }));
  const save = async () => { if (!draft.name.trim() || draft.appliesTo.length === 0) return showToast('กรอกชื่อและเลือกประเภทอย่างน้อยหนึ่งประเภท', 'error'); const now = nowIso(); const payload = { ...draft, name: draft.name.trim(), updatedAt: now }; if (editing) await db.categories.update(editing.id, payload); else await db.categories.add({ ...payload, id: createId(), createdAt: now }); setOpen(false); showToast('บันทึกหมวดหมู่แล้ว'); };
  return <><PageHeader title="หมวดหมู่" description="ปิดใช้งานแทนการลบ เพื่อไม่ให้รายการเก่าสูญเสียหมวด" action={<div className="flex gap-2"><Link to="/more" className="btn-secondary !min-h-10 !px-3"><ArrowLeft size={18}/></Link><button type="button" className="btn-primary !min-h-10 !px-3" onClick={() => showForm()}><Plus size={18}/>เพิ่ม</button></div>}/><div className="space-y-3">{categories.map((category) => <article key={category.id} className="card flex items-center gap-3"><span className="h-11 w-11 rounded-xl" style={{ backgroundColor: category.color }}/><div className="min-w-0 flex-1"><h2 className="font-bold">{category.name}</h2><p className="truncate text-xs text-slate-500">{category.appliesTo.map((type) => transactionTypeLabels[type]).join(', ')} · {category.isActive ? 'เปิดใช้' : 'ปิดใช้'}</p></div><button type="button" className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 dark:bg-slate-800" onClick={() => showForm(category)}><Pencil size={17}/></button></article>)}</div>{open && <div className="fixed inset-0 z-50 flex items-end bg-slate-950/50 sm:items-center sm:justify-center"><div className="safe-bottom max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 dark:bg-slate-900 sm:max-w-lg sm:rounded-3xl"><div className="flex items-center justify-between"><h2 className="text-lg font-bold">{editing ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่'}</h2><button type="button" onClick={() => setOpen(false)}><X/></button></div><div className="mt-5 space-y-4"><div><label className="label" htmlFor="categoryName">ชื่อหมวดหมู่</label><input id="categoryName" className="input" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })}/></div><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="icon">ชื่อ Icon</label><select id="icon" className="input" value={draft.icon} onChange={(event) => setDraft({ ...draft, icon: event.target.value })}>{iconOptions.map((icon) => <option key={icon}>{icon}</option>)}</select></div><div><label className="label" htmlFor="categoryColor">สี</label><input id="categoryColor" className="h-12 w-full rounded-xl border p-1 dark:bg-slate-950" type="color" value={draft.color} onChange={(event) => setDraft({ ...draft, color: event.target.value })}/></div></div><fieldset><legend className="label">ใช้กับประเภท</legend><div className="grid grid-cols-2 gap-2">{(Object.keys(transactionTypeLabels) as TransactionType[]).map((type) => <label key={type} className="flex min-h-11 items-center gap-2 rounded-xl bg-slate-50 px-3 dark:bg-slate-800"><input type="checkbox" checked={draft.appliesTo.includes(type)} onChange={() => toggleType(type)}/><span className="text-sm">{transactionTypeLabels[type]}</span></label>)}</div></fieldset><label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="h-5 w-5" checked={draft.isActive} onChange={(event) => setDraft({ ...draft, isActive: event.target.checked })}/><span>เปิดใช้งาน</span></label><button type="button" className="btn-primary w-full" onClick={() => void save()}>บันทึกหมวดหมู่</button></div></div></div>}</>;
}
```

## `src/pages/DashboardPage.tsx`

```tsx
import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, Archive, ArrowDownCircle, ArrowUpCircle, CalendarClock, Eye, EyeOff, PiggyBank, ReceiptText, WalletCards } from 'lucide-react';
import { db } from '../db/database';
import { PageHeader } from '../components/AppLayout';
import { MonthPicker } from '../components/MonthPicker';
import { MoneyText } from '../components/MoneyText';
import { useSettings } from '../hooks/useSettings';
import { addMonthsToKey, calculateDueDate, currentMonthKey, formatDateThai, formatMonthThai } from '../utils/date';
import type { MonthKey } from '../types/models';
import { calculateMonthlySummary } from '../services/calculationService';
import { ensureRecurringOccurrences } from '../services/occurrenceSync';
import { nowIso } from '../utils/id';
import { formatMoney } from '../utils/money';
import { saveBackupFile } from '../services/backupService';
import { useToast } from '../components/Toast';

export function DashboardPage() {
  const settings = useSettings();
  const { showToast } = useToast();
  const [month, setMonth] = useState<MonthKey>(currentMonthKey());
  const sixMonths = useMemo(() => Array.from({ length: 6 }, (_, index) => addMonthsToKey(month, index - 5)), [month]);
  useEffect(() => { void ensureRecurringOccurrences(sixMonths); }, [sixMonths]);
  const transactions = useLiveQuery(() => db.transactions.toArray(), [], []);
  const occurrences = useLiveQuery(() => db.recurringOccurrences.where('monthKey').anyOf(sixMonths).toArray(), [sixMonths.join(',')], []);
  const schedules = useLiveQuery(() => db.installmentSchedules.where('monthKey').anyOf(sixMonths).toArray(), [sixMonths.join(',')], []);
  const plans = useLiveQuery(() => db.installmentPlans.where('status').equals('ACTIVE').toArray(), [], []);
  const categories = useLiveQuery(() => db.categories.toArray(), [], []);
  const cards = useLiveQuery(() => db.creditCards.filter((item) => item.isActive).toArray(), [], []);
  const summary = calculateMonthlySummary(month, transactions, occurrences, schedules, settings.calculationView);
  const chartData = sixMonths.map((monthKey) => {
    const item = calculateMonthlySummary(monthKey, transactions, occurrences, schedules, settings.calculationView);
    return { month: formatMonthThai(monthKey).replace(/\s\d+$/, ''), รายรับ: item.incomeCents / 100, รายจ่าย: item.totalObligationCents / 100, คงเหลือ: item.remainingCents / 100 };
  });
  const categoryMap = new Map(categories.map((item) => [item.id, item.name]));
  const categoryTotals = new Map<string, number>();
  transactions.filter((item) => item.type === 'EXPENSE' && ((settings.calculationView === 'PAYMENT_MONTH' && (item.paymentMonth ?? item.monthKey) === month) || (settings.calculationView === 'PURCHASE_MONTH' && item.monthKey === month))).forEach((item) => categoryTotals.set(categoryMap.get(item.categoryId ?? '') ?? 'อื่น ๆ', (categoryTotals.get(categoryMap.get(item.categoryId ?? '') ?? 'อื่น ๆ') ?? 0) + item.amountCents));
  occurrences.filter((item) => item.monthKey === month && item.type === 'EXPENSE').forEach((item) => categoryTotals.set(categoryMap.get(item.categoryId ?? '') ?? 'อื่น ๆ', (categoryTotals.get(categoryMap.get(item.categoryId ?? '') ?? 'อื่น ๆ') ?? 0) + (item.actualAmountCents ?? item.plannedAmountCents)));
  const topCategories = [...categoryTotals.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const activeStatuses = new Set(['PLANNED', 'PENDING', 'PARTIAL', 'OVERDUE']);
  const upcomingItems = [
    ...occurrences.filter((item) => item.monthKey === month && activeStatuses.has(item.status)).map((item) => ({ name: categoryMap.get(item.categoryId ?? '') ? `${categoryMap.get(item.categoryId ?? '')}: รายการประจำ` : 'รายการประจำ', dueDate: item.dueDate, cents: item.actualAmountCents ?? item.plannedAmountCents })),
    ...transactions.filter((item) => item.monthKey === month && item.paymentMethod !== 'CREDIT_CARD' && activeStatuses.has(item.status)).map((item) => ({ name: item.name, dueDate: item.date, cents: item.amountCents }))
  ].sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 3);
  const earliestCard = cards
    .map((card) => ({ card, dueDate: calculateDueDate(month, card.dueDay, card.dueMonthOffset) }))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
  const backupAgeDays = settings.lastBackupAt ? Math.floor((Date.now() - new Date(settings.lastBackupAt).getTime()) / 86400000) : Number.POSITIVE_INFINITY;
  const backupDue = backupAgeDays >= settings.backupReminderDays;
  const toggleAmounts = async () => { await db.settings.update('app-settings', { hideAmounts: !settings.hideAmounts, updatedAt: nowIso() }); };
  const backupNow = async () => { try { await saveBackupFile(); await db.settings.update('app-settings', { lastBackupAt: nowIso(), updatedAt: nowIso() }); showToast('สำรองข้อมูลเรียบร้อยแล้ว'); } catch (error) { showToast(error instanceof Error ? error.message : 'สำรองข้อมูลไม่สำเร็จ', 'error'); } };

  const stats = [
    { label: 'รายรับทั้งหมด', value: summary.incomeCents, icon: ArrowUpCircle, tone: 'text-emerald-600' },
    { label: 'ภาระทั้งหมด', value: summary.totalObligationCents, icon: ArrowDownCircle, tone: 'text-red-600' },
    { label: 'เงินคงเหลือ', value: summary.remainingCents, icon: WalletCards, tone: summary.remainingCents >= 0 ? 'text-brand-700' : 'text-red-600' },
    { label: 'เงินออมและลงทุน', value: summary.savingCents + summary.investmentCents, icon: PiggyBank, tone: 'text-blue-600' }
  ];

  return <>
    <PageHeader title="PayPlan" description={`ภาพรวมของ ${settings.ownerName}`} action={<button type="button" className="btn-secondary !min-h-10 !px-3" onClick={() => void toggleAmounts()}>{settings.hideAmounts ? <Eye size={18}/> : <EyeOff size={18}/>}</button>} />
    <MonthPicker value={month} onChange={setMonth}/>
    {backupDue && <div className="mt-4 flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-900"><Archive className="mt-0.5 shrink-0"/><div className="flex-1"><p className="font-semibold">ควรสำรองข้อมูลตอนนี้</p><p className="mt-1 text-sm">{settings.lastBackupAt ? `สำรองครั้งล่าสุดเมื่อ ${backupAgeDays} วันที่แล้ว` : 'ยังไม่เคยสำรองข้อมูลบนอุปกรณ์นี้'}</p><button type="button" className="mt-3 rounded-xl bg-amber-900 px-3 py-2 text-sm font-semibold text-white dark:bg-amber-300 dark:text-amber-950" onClick={() => void backupNow()}>สำรองข้อมูลตอนนี้</button></div></div>}
    <section className="mt-4 grid grid-cols-2 gap-3">
      {stats.map(({ label, value, icon: Icon, tone }) => <article key={label} className="card"><Icon className={tone} size={22}/><p className="mt-3 text-xs text-slate-500">{label}</p><MoneyText cents={value} className={`mt-1 block text-lg font-extrabold ${tone}`}/></article>)}
    </section>
    <section className="mt-4 card"><h2 className="section-title">รายละเอียดภาระเดือนนี้</h2><div className="mt-4 space-y-3 text-sm">
      {[['ค่าใช้จ่ายประจำ', summary.recurringCents], ['ค่าใช้จ่ายทั่วไป', summary.generalExpenseCents], ['บัตรเครดิตแบบจ่ายเต็ม', summary.creditCardFullCents], ['ยอดผ่อน', summary.installmentCents], ['เงินออม', summary.savingCents], ['เงินลงทุน', summary.investmentCents]].map(([label, value]) => <div key={String(label)} className="flex justify-between gap-3"><span className="text-slate-500">{label}</span><MoneyText cents={Number(value)} className="font-semibold"/></div>)}
    </div></section>
    <section className="mt-4 card"><div className="flex items-center justify-between"><h2 className="section-title">ย้อนหลัง 6 เดือน</h2><span className="text-xs text-slate-500">บาท</span></div><div className="mt-4 h-56"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="month" fontSize={11}/><YAxis hide/><Tooltip formatter={(value) => formatMoney(Number(value) * 100, settings.hideAmounts)}/><Area type="monotone" dataKey="รายรับ" stroke="#0d9488" fill="#ccfbf1"/><Area type="monotone" dataKey="รายจ่าย" stroke="#dc2626" fill="#fee2e2"/><Area type="monotone" dataKey="คงเหลือ" stroke="#2563eb" fill="#dbeafe"/></AreaChart></ResponsiveContainer></div></section>
    <section className="mt-4 grid gap-3 sm:grid-cols-2"><article className="card"><div className="flex items-center gap-2"><ReceiptText className="text-brand-700"/><h2 className="section-title">สถานะสำคัญ</h2></div><div className="mt-4 space-y-3 text-sm"><div className="flex justify-between"><span>รายการยังไม่ได้จ่าย</span><b>{summary.unpaidCount} รายการ</b></div><div className="flex justify-between"><span>รายการผ่อนที่ยังไม่หมด</span><b>{plans.length} รายการ</b></div><div className="flex justify-between"><span>บัตรเครดิตที่เปิดใช้</span><b>{cards.length} ใบ</b></div>{earliestCard && <div className="border-t border-slate-200 pt-3 dark:border-slate-800"><p className="text-xs text-slate-500">บัตรที่ครบกำหนดเร็วที่สุด</p><div className="mt-1 flex justify-between gap-2"><b>{earliestCard.card.name}</b><span>{formatDateThai(earliestCard.dueDate)}</span></div></div>}</div></article><article className="card"><div className="flex items-center gap-2"><CalendarClock className="text-violet-600"/><h2 className="section-title">รายการใกล้ครบกำหนด</h2></div><div className="mt-4 space-y-3 text-sm">{upcomingItems.length === 0 ? <p className="text-slate-500">ไม่มีรายการรอชำระที่ระบุวันที่</p> : upcomingItems.map((item) => <div key={`${item.name}-${item.dueDate}`}><div className="flex justify-between gap-3"><span className="truncate">{item.name}</span><MoneyText cents={item.cents} className="shrink-0 font-semibold"/></div><p className="text-xs text-slate-500">{formatDateThai(item.dueDate)}</p></div>)}</div></article></section>
    <section className="mt-4 card"><div className="flex items-center gap-2"><CalendarClock className="text-violet-600"/><h2 className="section-title">หมวดที่ใช้มากที่สุด</h2></div><div className="mt-4 space-y-3 text-sm">{topCategories.length === 0 ? <p className="text-slate-500">ยังไม่มีข้อมูลในเดือนนี้</p> : topCategories.map(([name, cents], index) => <div key={name} className="flex items-center justify-between"><span>{index + 1}. {name}</span><MoneyText cents={cents} className="font-semibold"/></div>)}</div></section>
    {summary.remainingCents < 0 && <div className="mt-4 flex items-center gap-3 rounded-2xl bg-red-50 p-4 text-red-800 dark:bg-red-950/40 dark:text-red-300"><AlertTriangle/><p className="text-sm font-semibold">เงินคงเหลือเดือนนี้ติดลบ ควรทบทวนค่าใช้จ่ายที่ลดได้หรือเลื่อนรายการที่ยังไม่จำเป็น</p></div>}
  </>;
}
```

## `src/pages/ForecastPage.tsx`

```tsx
import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Download, TrendingDown, TriangleAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/AppLayout';
import { MoneyText } from '../components/MoneyText';
import { db } from '../db/database';
import { useSettings } from '../hooks/useSettings';
import { calculateForecast } from '../services/calculationService';
import { exportMonthlySummaryCsv } from '../services/csvService';
import { ensureRecurringOccurrences } from '../services/occurrenceSync';
import type { MonthKey } from '../types/models';
import { addMonthsToKey, currentMonthKey, formatMonthThai } from '../utils/date';

export function ForecastPage() {
  const settings = useSettings(); const [startMonth, setStartMonth] = useState<MonthKey>(settings.forecastStartMonth || currentMonthKey()); const [count, setCount] = useState<12 | 24>(settings.forecastMonths);
  const months = useMemo(() => Array.from({ length: count }, (_, index) => addMonthsToKey(startMonth, index)), [startMonth, count]);
  useEffect(() => { void ensureRecurringOccurrences(months); }, [months]);
  const transactions = useLiveQuery(() => db.transactions.toArray(), [], []); const occurrences = useLiveQuery(() => db.recurringOccurrences.where('monthKey').anyOf(months).toArray(), [months.join(',')], []); const schedules = useLiveQuery(() => db.installmentSchedules.where('monthKey').anyOf(months).toArray(), [months.join(',')], []); const plans = useLiveQuery(() => db.installmentPlans.toArray(), [], []);
  const summaries = calculateForecast(months, transactions, occurrences, schedules, settings.calculationView); const highest = summaries.reduce((best, item) => item.totalObligationCents > best.totalObligationCents ? item : best, summaries[0] ?? { monthKey: startMonth, totalObligationCents: 0 } as (typeof summaries)[number]); const negative = summaries.filter((item) => item.remainingCents < 0); const allInstallmentsEnd = plans.filter((item) => item.status !== 'CANCELLED').sort((a, b) => a.endMonth.localeCompare(b.endMonth)).at(-1)?.endMonth;
  return <><PageHeader title="ประมาณการล่วงหน้า" description="ใช้รายการประจำ รายการที่บันทึกไว้ และตารางผ่อนใน IndexedDB" action={<Link to="/more" className="btn-secondary !min-h-10 !px-3"><ArrowLeft size={18}/>กลับ</Link>}/><div className="card grid grid-cols-2 gap-3"><div><label className="label" htmlFor="forecastStart">เดือนเริ่มต้น</label><input id="forecastStart" className="input" type="month" value={startMonth} onChange={(event) => setStartMonth(event.target.value as MonthKey)}/></div><div><label className="label" htmlFor="forecastCount">จำนวนเดือน</label><select id="forecastCount" className="input" value={count} onChange={(event) => setCount(Number(event.target.value) as 12 | 24)}><option value="12">12 เดือน</option><option value="24">24 เดือน</option></select></div><button type="button" className="btn-secondary col-span-2" onClick={() => exportMonthlySummaryCsv(summaries)}><Download size={18}/>Export monthly-summary.csv</button></div><section className="mt-4 grid grid-cols-2 gap-3"><article className="card"><TriangleAlert className="text-amber-600"/><p className="mt-2 text-xs text-slate-500">เดือนภาระสูงสุด</p><p className="font-bold">{formatMonthThai(highest.monthKey)}</p><MoneyText cents={highest.totalObligationCents} className="text-sm text-slate-500"/></article><article className="card"><TrendingDown className="text-blue-600"/><p className="mt-2 text-xs text-slate-500">ผ่อนทั้งหมดสิ้นสุด</p><p className="font-bold">{allInstallmentsEnd ? formatMonthThai(allInstallmentsEnd) : 'ไม่มีรายการผ่อน'}</p><p className="text-sm text-slate-500">เดือนติดลบ {negative.length} เดือน</p></article></section><section className="mt-5 space-y-3">{summaries.map((item, index) => { const previousInstallment = summaries[index - 1]?.installmentCents; const reduced = previousInstallment !== undefined && item.installmentCents < previousInstallment; return <article key={item.monthKey} className={`card ${item.remainingCents < 0 ? 'ring-red-300 dark:ring-red-900' : ''}`}><div className="flex items-start justify-between gap-3"><div><h2 className="font-bold">{formatMonthThai(item.monthKey)}</h2>{reduced && <p className="mt-1 text-xs font-semibold text-emerald-600">ภาระผ่อนลดลง <MoneyText cents={previousInstallment - item.installmentCents}/></p>}{item.remainingCents < 0 && <p className="mt-1 text-xs font-semibold text-red-600">เงินคงเหลือติดลบ</p>}</div><div className="text-right"><p className="text-xs text-slate-500">เงินคงเหลือ</p><MoneyText cents={item.remainingCents} className={`font-extrabold ${item.remainingCents < 0 ? 'text-red-600' : 'text-brand-700'}`}/></div></div><div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-2 text-sm"><div className="flex justify-between"><span className="text-slate-500">รายรับ</span><MoneyText cents={item.incomeCents}/></div><div className="flex justify-between"><span className="text-slate-500">ประจำ</span><MoneyText cents={item.recurringCents}/></div><div className="flex justify-between"><span className="text-slate-500">ทั่วไป</span><MoneyText cents={item.generalExpenseCents}/></div><div className="flex justify-between"><span className="text-slate-500">บัตรเครดิต</span><MoneyText cents={item.creditCardFullCents}/></div><div className="flex justify-between"><span className="text-slate-500">ผ่อน</span><MoneyText cents={item.installmentCents}/></div><div className="flex justify-between"><span className="text-slate-500">ออม/ลงทุน</span><MoneyText cents={item.savingCents + item.investmentCents}/></div></div><div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-sm font-bold dark:border-slate-800"><span>ภาระรวม</span><MoneyText cents={item.totalObligationCents}/></div></article>; })}</section></>;
}
```

## `src/pages/InstallmentDetailPage.tsx`

```tsx
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Check } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '../components/AppLayout';
import { EmptyState } from '../components/EmptyState';
import { MoneyText } from '../components/MoneyText';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../components/Toast';
import { db } from '../db/database';
import { calculateInstallmentRemaining } from '../services/installmentService';
import { formatMonthThai, todayBangkok } from '../utils/date';
import { nowIso } from '../utils/id';

export function InstallmentDetailPage() {
  const { id = '' } = useParams(); const { showToast } = useToast(); const plan = useLiveQuery(() => db.installmentPlans.get(id), [id]); const schedules = useLiveQuery(() => db.installmentSchedules.where('installmentPlanId').equals(id).sortBy('installmentNumber'), [id], []); const card = useLiveQuery(() => plan ? db.creditCards.get(plan.creditCardId) : undefined, [plan?.creditCardId]);
  if (!plan) return <><PageHeader title="รายละเอียดรายการผ่อน"/><EmptyState title="ไม่พบรายการผ่อน"/></>;
  const progress = calculateInstallmentRemaining(schedules); const percent = Math.round((progress.paidCount / plan.totalInstallments) * 100);
  const markPaid = async (scheduleId: string) => { await db.installmentSchedules.update(scheduleId, { status: 'PAID', paidAt: todayBangkok(), updatedAt: nowIso() }); const remaining = await db.installmentSchedules.where('installmentPlanId').equals(plan.id).filter((item) => item.status !== 'PAID' && item.status !== 'SKIPPED').count(); if (remaining === 0) await db.installmentPlans.update(plan.id, { status: 'COMPLETED', updatedAt: nowIso() }); showToast('บันทึกงวดที่ชำระแล้ว'); };
  return <><PageHeader title={plan.name} description={`${card?.name ?? 'ไม่พบบัตร'} · ${plan.totalInstallments} งวด`} action={<Link to="/installments" className="btn-secondary !min-h-10 !px-3"><ArrowLeft size={18}/>กลับ</Link>}/><section className="card"><div className="grid grid-cols-2 gap-4"><div><p className="text-xs text-slate-500">จ่ายแล้ว</p><p className="mt-1 text-xl font-extrabold">{progress.paidCount} งวด</p><MoneyText cents={progress.paidCents} className="text-sm text-slate-500"/></div><div><p className="text-xs text-slate-500">คงเหลือ</p><p className="mt-1 text-xl font-extrabold">{progress.remainingCount} งวด</p><MoneyText cents={progress.remainingCents} className="text-sm text-slate-500"/></div></div><div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full bg-brand-600" style={{ width: `${percent}%` }}/></div><div className="mt-2 flex justify-between text-xs text-slate-500"><span>เริ่ม {formatMonthThai(plan.startMonth)}</span><span>สิ้นสุด {formatMonthThai(plan.endMonth)}</span></div></section><section className="mt-5"><h2 className="section-title mb-3">ตารางงวดทั้งหมด</h2><div className="space-y-3">{schedules.map((item) => { const txStatus = item.status === 'PENDING' ? 'PENDING' : item.status === 'PAID' ? 'PAID' : item.status === 'PARTIAL' ? 'PARTIAL' : item.status === 'OVERDUE' ? 'OVERDUE' : 'SKIPPED'; return <article key={item.id} className="card"><div className="flex items-center justify-between gap-3"><div><p className="font-semibold">งวด {item.installmentNumber}/{plan.totalInstallments}</p><p className="text-xs text-slate-500">{formatMonthThai(item.monthKey)}</p></div><div className="text-right"><MoneyText cents={item.amountCents} className="font-bold"/><div className="mt-1"><StatusBadge status={txStatus}/></div></div></div>{item.status !== 'PAID' && item.status !== 'SKIPPED' && <button type="button" className="btn-secondary mt-3 w-full !min-h-9 text-sm text-emerald-700" onClick={() => void markPaid(item.id)}><Check size={17}/>ทำเครื่องหมายว่าชำระแล้ว</button>}</article>; })}</div></section></>;
}
```

## `src/pages/InstallmentFormPage.tsx`

```tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { PageHeader } from '../components/AppLayout';
import { useToast } from '../components/Toast';
import { db } from '../db/database';
import type { MonthKey } from '../types/models';
import { calculateInstallmentEndMonth, generateInstallmentSchedules } from '../services/installmentService';
import { createId, nowIso } from '../utils/id';
import { bahtToSatang } from '../utils/money';
import { currentMonthKey, todayBangkok } from '../utils/date';

const schema = z.object({
  name: z.string().min(1), fullPrice: z.coerce.number().positive(), financedAmount: z.coerce.number().positive(), downPayment: z.coerce.number().min(0), purchaseDate: z.string().min(1),
  creditCardId: z.string().uuid('กรุณาเลือกบัตรเครดิต'), categoryId: z.string().optional(), totalInstallments: z.coerce.number().int().min(1).max(120),
  startMonth: z.string().regex(/^\d{4}-\d{2}$/), interest: z.coerce.number().min(0), fee: z.coerce.number().min(0), customAmounts: z.string().optional(), notes: z.string().optional()
});
type Values = z.infer<typeof schema>;
export function InstallmentFormPage() {
  const navigate = useNavigate(); const { showToast } = useToast(); const cards = useLiveQuery(() => db.creditCards.filter((item) => item.isActive).toArray(), [], []); const categories = useLiveQuery(() => db.categories.filter((item) => item.isActive).toArray(), [], []);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: '', fullPrice: 0, financedAmount: 0, downPayment: 0, purchaseDate: todayBangkok(), creditCardId: '', categoryId: '', totalInstallments: 6, startMonth: currentMonthKey(), interest: 0, fee: 0, customAmounts: '', notes: '' } });
  const submit = async (values: Values) => {
    const id = createId(); const now = nowIso(); const totalCents = bahtToSatang(values.financedAmount + values.interest + values.fee);
    const customAmountsCents = values.customAmounts?.trim() ? values.customAmounts.split(',').map((value) => bahtToSatang(value.trim())) : undefined;
    const schedules = generateInstallmentSchedules({ installmentPlanId: id, totalAmountCents: totalCents, totalInstallments: values.totalInstallments, startMonth: values.startMonth as MonthKey, customAmountsCents });
    const endMonth = calculateInstallmentEndMonth(values.startMonth as MonthKey, values.totalInstallments);
    await db.transaction('rw', db.installmentPlans, db.installmentSchedules, async () => {
      await db.installmentPlans.add({ id, name: values.name, fullPriceCents: bahtToSatang(values.fullPrice), financedAmountCents: bahtToSatang(values.financedAmount), downPaymentCents: bahtToSatang(values.downPayment), purchaseDate: values.purchaseDate, creditCardId: values.creditCardId, categoryId: values.categoryId || undefined, totalInstallments: values.totalInstallments, standardInstallmentCents: schedules[0]?.amountCents ?? 0, startMonth: values.startMonth as MonthKey, endMonth, interestCents: bahtToSatang(values.interest), feeCents: bahtToSatang(values.fee), status: 'ACTIVE', notes: values.notes || undefined, createdAt: now, updatedAt: now });
      await db.installmentSchedules.bulkAdd(schedules);
    });
    showToast('เพิ่มแผนผ่อนและสร้างตารางงวดแล้ว'); navigate('/installments');
  };
  return <><PageHeader title="เพิ่มรายการผ่อน" description="ระบบจะกระจายเศษสตางค์ไปยังงวดสุดท้าย" action={<Link to="/installments" className="btn-secondary !min-h-10 !px-3"><ArrowLeft size={18}/>กลับ</Link>}/><form className="space-y-4" onSubmit={handleSubmit(submit)}><div className="card space-y-4"><div><label className="label" htmlFor="name">ชื่อสินค้า</label><input id="name" className="input" {...register('name')}/></div><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="fullPrice">ราคาเต็ม</label><input id="fullPrice" className="input" type="number" step="0.01" {...register('fullPrice')}/></div><div><label className="label" htmlFor="financedAmount">ยอดที่นำมาผ่อน</label><input id="financedAmount" className="input" type="number" step="0.01" {...register('financedAmount')}/></div></div><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="downPayment">เงินดาวน์</label><input id="downPayment" className="input" type="number" step="0.01" {...register('downPayment')}/></div><div><label className="label" htmlFor="purchaseDate">วันที่ซื้อ</label><input id="purchaseDate" className="input" type="date" {...register('purchaseDate')}/></div></div><div><label className="label" htmlFor="creditCardId">บัตรเครดิต</label><select id="creditCardId" className="input" {...register('creditCardId')}><option value="">เลือกบัตร</option>{cards.map((item) => <option key={item.id} value={item.id}>{item.name} •••• {item.last4}</option>)}</select>{errors.creditCardId && <p className="mt-1 text-xs text-red-600">{errors.creditCardId.message}</p>}</div><div><label className="label" htmlFor="categoryId">หมวดหมู่</label><select id="categoryId" className="input" {...register('categoryId')}><option value="">ไม่ระบุ</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div></div><div className="card space-y-4"><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="totalInstallments">จำนวนงวด</label><input id="totalInstallments" className="input" type="number" min="1" max="120" {...register('totalInstallments')}/></div><div><label className="label" htmlFor="startMonth">เดือนเริ่มชำระ</label><input id="startMonth" className="input" type="month" {...register('startMonth')}/></div></div><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="interest">ดอกเบี้ยรวม</label><input id="interest" className="input" type="number" step="0.01" {...register('interest')}/></div><div><label className="label" htmlFor="fee">ค่าธรรมเนียมรวม</label><input id="fee" className="input" type="number" step="0.01" {...register('fee')}/></div></div><div><label className="label" htmlFor="customAmounts">ยอดแต่ละงวดเอง (ไม่บังคับ)</label><input id="customAmounts" className="input" placeholder="เช่น 1000,1000,999.99" {...register('customAmounts')}/><p className="mt-1 text-xs text-slate-500">ถ้ากรอก ต้องมีจำนวนยอดเท่ากับจำนวนงวด และยอดรวมต้องตรงกับยอดผ่อน + ดอกเบี้ย + ค่าธรรมเนียม</p></div><div><label className="label" htmlFor="notes">หมายเหตุ</label><textarea id="notes" className="input" rows={3} {...register('notes')}/></div></div><button type="submit" className="btn-primary sticky bottom-24 w-full" disabled={isSubmitting}><Save size={19}/>สร้างตารางผ่อน</button></form></>;
}
```

## `src/pages/InstallmentsPage.tsx`

```tsx
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/AppLayout';
import { EmptyState } from '../components/EmptyState';
import { MoneyText } from '../components/MoneyText';
import { useToast } from '../components/Toast';
import { db } from '../db/database';
import { deleteInstallmentPlan } from '../services/repository';
import { calculateInstallmentRemaining } from '../services/installmentService';
import { formatMonthThai } from '../utils/date';

export function InstallmentsPage() {
  const { showToast } = useToast(); const plans = useLiveQuery(() => db.installmentPlans.toArray(), [], []); const schedules = useLiveQuery(() => db.installmentSchedules.toArray(), [], []); const cards = useLiveQuery(() => db.creditCards.toArray(), [], []); const cardMap = new Map(cards.map((item) => [item.id, item.name]));
  const remove = async (id: string) => { if (!confirm('ลบแผนผ่อนและตารางงวดทั้งหมดหรือไม่?')) return; await deleteInstallmentPlan(id); showToast('ลบแผนผ่อนแล้ว'); };
  return <><PageHeader title="รายการผ่อน" description="ติดตามยอดคงเหลือและงวดที่กำลังจ่าย" action={<Link to="/installments/new" className="btn-primary !min-h-10 !px-3"><Plus size={18}/>เพิ่ม</Link>}/>{plans.length === 0 ? <EmptyState title="ยังไม่มีรายการผ่อน" description="เพิ่มแผนผ่อนเพื่อให้ระบบสร้างตารางงวดอัตโนมัติ"/> : <div className="space-y-4">{plans.map((plan) => { const planSchedules = schedules.filter((item) => item.installmentPlanId === plan.id); const progress = calculateInstallmentRemaining(planSchedules); const percent = plan.totalInstallments === 0 ? 0 : Math.round((progress.paidCount / plan.totalInstallments) * 100); return <article key={plan.id} className="card"><Link to={`/installments/${plan.id}`} className="block"><div className="flex items-start justify-between gap-3"><div><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${plan.status === 'ACTIVE' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800'}`}>{plan.status === 'ACTIVE' ? 'กำลังผ่อน' : plan.status === 'COMPLETED' ? 'ผ่อนครบแล้ว' : 'ยกเลิก'}</span><h2 className="mt-2 font-bold">{plan.name}</h2><p className="mt-1 text-xs text-slate-500">{cardMap.get(plan.creditCardId) ?? 'ไม่พบบัตร'} · สิ้นสุด {formatMonthThai(plan.endMonth)}</p></div><MoneyText cents={progress.remainingCents} className="font-bold"/></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-brand-600" style={{ width: `${percent}%` }}/></div><div className="mt-2 flex justify-between text-xs text-slate-500"><span>จ่ายแล้ว {progress.paidCount}/{plan.totalInstallments} งวด</span><span>{percent}%</span></div></Link><button type="button" aria-label="ลบแผนผ่อน" className="mt-3 flex items-center gap-1 text-xs font-semibold text-red-600" onClick={() => void remove(plan.id)}><Trash2 size={15}/>ลบแผนผ่อน</button></article>; })}</div>}</>;
}
```

## `src/pages/MorePage.tsx`

```tsx
import { ArchiveRestore, ChartNoAxesCombined, CircleDollarSign, FolderCog, Landmark, ListRestart, Settings } from 'lucide-react';
import { PageHeader, SectionLink } from '../components/AppLayout';

export function MorePage() {
  return <><PageHeader title="เพิ่มเติม" description="จัดการข้อมูลและตั้งค่า PayPlan"/><div className="space-y-3"><SectionLink to="/forecast" title="ประมาณการ 12–24 เดือน" description="ดูภาระรวม เงินคงเหลือ และเดือนที่ผ่อนหมด" icon={ChartNoAxesCombined}/><SectionLink to="/installments" title="รายการผ่อน" description="สร้างแผนผ่อนและติดตามทุกงวด" icon={CircleDollarSign}/><SectionLink to="/recurring" title="รายการประจำ" description="รายรับและค่าใช้จ่ายที่เกิดซ้ำ" icon={ListRestart}/><SectionLink to="/accounts" title="บัญชีและช่องทางเก็บเงิน" description="เงินสด บัญชีธนาคาร และ E-Wallet" icon={Landmark}/><SectionLink to="/categories" title="หมวดหมู่" description="เพิ่ม แก้ไขสี และปิดใช้งานหมวดหมู่" icon={FolderCog}/><SectionLink to="/backup" title="Backup & Restore" description="ส่งออก JSON, CSV และนำข้อมูลกลับเข้าแอป" icon={ArchiveRestore}/><SectionLink to="/settings" title="ตั้งค่า" description="ธีม มุมมองการคำนวณ และพื้นที่จัดเก็บ" icon={Settings}/></div><div className="mt-5 rounded-2xl bg-red-50 p-4 text-sm text-red-800 ring-1 ring-red-200 dark:bg-red-950/40 dark:text-red-200 dark:ring-red-900"><b>สำคัญ:</b> การล้าง Safari Site Data หรือการลบ PWA อาจทำให้ IndexedDB หาย ควร Export Backup ไปเก็บใน Files หรือ iCloud Drive เป็นประจำ</div></>;
}
```

## `src/pages/PlannerPage.tsx`

```tsx
import { useMemo, useState } from 'react';
import { Check, Pencil, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/AppLayout';
import { MonthPicker } from '../components/MonthPicker';
import { MoneyText } from '../components/MoneyText';
import { StatusBadge } from '../components/StatusBadge';
import { EmptyState } from '../components/EmptyState';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useMonthData } from '../hooks/useMonthData';
import { useSettings } from '../hooks/useSettings';
import type { MonthKey, TransactionStatus, TransactionType } from '../types/models';
import { currentMonthKey, formatDateThai, todayBangkok } from '../utils/date';
import { calculateMonthlySummary } from '../services/calculationService';
import { db } from '../db/database';
import { nowIso } from '../utils/id';
import { useToast } from '../components/Toast';
import { paymentMethodLabels, statusLabels, transactionTypeLabels } from '../utils/labels';

interface PlannerItem {
  id: string;
  source: 'TRANSACTION' | 'OCCURRENCE' | 'SCHEDULE';
  name: string;
  type: TransactionType | 'INSTALLMENT';
  amountCents: number;
  date?: string;
  categoryName: string;
  payment: string;
  cardName?: string;
  status: TransactionStatus;
  installmentLabel?: string;
  editPath: string;
}

export function PlannerPage() {
  const settings = useSettings();
  const { showToast } = useToast();
  const [month, setMonth] = useState<MonthKey>(currentMonthKey());
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | TransactionType | 'INSTALLMENT'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TransactionStatus>('ALL');
  const [deleteTarget, setDeleteTarget] = useState<PlannerItem | null>(null);
  const { transactions, occurrences, schedules, plans, rules, cards, categories } = useMonthData(month);
  const categoryMap = useMemo(() => new Map(categories.map((item) => [item.id, item.name])), [categories]);
  const cardMap = useMemo(() => new Map(cards.map((item) => [item.id, item.name])), [cards]);
  const ruleMap = useMemo(() => new Map(rules.map((item) => [item.id, item.name])), [rules]);
  const planMap = useMemo(() => new Map(plans.map((item) => [item.id, item])), [plans]);

  const matchingTransactions = transactions.filter((item) => {
    const targetMonth = item.paymentMethod === 'CREDIT_CARD' && settings.calculationView === 'PAYMENT_MONTH'
      ? (item.paymentMonth ?? item.monthKey)
      : item.monthKey;
    return targetMonth === month;
  });

  const items: PlannerItem[] = [
    ...matchingTransactions.map((item) => ({
      id: item.id,
      source: 'TRANSACTION' as const,
      name: item.name,
      type: item.type,
      amountCents: item.amountCents,
      date: item.date,
      categoryName: categoryMap.get(item.categoryId ?? '') ?? 'ไม่ระบุ',
      payment: paymentMethodLabels[item.paymentMethod],
      cardName: cardMap.get(item.creditCardId ?? ''),
      status: item.status,
      editPath: `/add?id=${item.id}`
    })),
    ...occurrences.map((item) => ({
      id: item.id,
      source: 'OCCURRENCE' as const,
      name: ruleMap.get(item.recurringRuleId) ?? 'รายการประจำ',
      type: item.type,
      amountCents: item.actualAmountCents ?? item.plannedAmountCents,
      date: item.dueDate,
      categoryName: categoryMap.get(item.categoryId ?? '') ?? 'ไม่ระบุ',
      payment: paymentMethodLabels[item.paymentMethod],
      cardName: cardMap.get(item.creditCardId ?? ''),
      status: item.status,
      editPath: `/recurring/${item.recurringRuleId}/edit?scope=MONTH&month=${month}`
    })),
    ...schedules.map((item) => {
      const plan = planMap.get(item.installmentPlanId);
      const status: TransactionStatus = item.status === 'PENDING' ? 'PENDING'
        : item.status === 'PAID' ? 'PAID'
          : item.status === 'PARTIAL' ? 'PARTIAL'
            : item.status === 'OVERDUE' ? 'OVERDUE'
              : 'SKIPPED';
      return {
        id: item.id,
        source: 'SCHEDULE' as const,
        name: plan?.name ?? 'รายการผ่อน',
        type: 'INSTALLMENT' as const,
        amountCents: item.amountCents,
        categoryName: categoryMap.get(plan?.categoryId ?? '') ?? 'ไม่ระบุ',
        payment: 'บัตรเครดิต',
        cardName: cardMap.get(plan?.creditCardId ?? ''),
        status,
        installmentLabel: `${item.installmentNumber}/${plan?.totalInstallments ?? '?'}`,
        editPath: `/installments/${item.installmentPlanId}`
      };
    })
  ].filter((item) => {
    const matchesSearch = `${item.name} ${item.categoryName} ${item.cardName ?? ''}`.toLowerCase().includes(query.toLowerCase());
    const matchesType = typeFilter === 'ALL' || item.type === typeFilter;
    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const groups: Array<[string, (item: PlannerItem) => boolean]> = [
    ['รายรับ', (item) => item.type === 'INCOME'],
    ['ค่าใช้จ่ายประจำ', (item) => item.source === 'OCCURRENCE' && item.type === 'EXPENSE'],
    ['ค่าใช้จ่ายทั่วไป', (item) => item.source === 'TRANSACTION' && item.type === 'EXPENSE' && !item.cardName],
    ['บัตรเครดิตแบบจ่ายเต็ม', (item) => item.source === 'TRANSACTION' && item.type === 'EXPENSE' && Boolean(item.cardName)],
    ['รายการผ่อน', (item) => item.type === 'INSTALLMENT'],
    ['เงินออม', (item) => item.type === 'SAVING'],
    ['เงินลงทุน', (item) => item.type === 'INVESTMENT']
  ];
  const summary = calculateMonthlySummary(month, transactions, occurrences, schedules, settings.calculationView);

  const markPaid = async (item: PlannerItem) => {
    const patch = { status: 'PAID', paidAt: todayBangkok(), updatedAt: nowIso() } as const;
    if (item.source === 'TRANSACTION') await db.transactions.update(item.id, { status: 'PAID', updatedAt: patch.updatedAt });
    if (item.source === 'OCCURRENCE') await db.recurringOccurrences.update(item.id, patch);
    if (item.source === 'SCHEDULE') await db.installmentSchedules.update(item.id, patch);
    showToast('ทำเครื่องหมายว่าชำระแล้ว');
  };

  const remove = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.source === 'TRANSACTION') {
      await db.transactions.delete(deleteTarget.id);
      showToast('ลบรายการแล้ว');
    } else if (deleteTarget.source === 'OCCURRENCE') {
      await db.recurringOccurrences.update(deleteTarget.id, { status: 'SKIPPED', updatedAt: nowIso() });
      showToast('ข้ามรายการประจำในเดือนนี้แล้ว');
    } else {
      await db.installmentSchedules.update(deleteTarget.id, { status: 'SKIPPED', updatedAt: nowIso() });
      showToast('ข้ามงวดนี้แล้ว');
    }
    setDeleteTarget(null);
  };

  return <>
    <PageHeader title="แผนรายเดือน" description={settings.calculationView === 'PAYMENT_MONTH' ? 'คำนวณตามเดือนที่ต้องชำระจริง' : 'คำนวณตามเดือนที่ซื้อ'} action={<Link to="/add" className="btn-primary !min-h-10 !px-3">เพิ่มรายการ</Link>}/>
    <MonthPicker value={month} onChange={setMonth}/>
    <div className="relative mt-4"><Search className="absolute left-3 top-3 text-slate-400" size={20}/><input className="input pl-10" placeholder="ค้นหาชื่อ หมวดหมู่ หรือบัตร" value={query} onChange={(event) => setQuery(event.target.value)}/></div>
    <div className="mt-3 grid grid-cols-2 gap-2">
      <select className="input" aria-label="กรองตามประเภท" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as typeof typeFilter)}><option value="ALL">ทุกประเภท</option>{Object.entries(transactionTypeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}<option value="INSTALLMENT">รายการผ่อน</option></select>
      <select className="input" aria-label="กรองตามสถานะ" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}><option value="ALL">ทุกสถานะ</option>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
    </div>
    <div className="mt-5 space-y-6">{groups.map(([title, predicate]) => {
      const groupItems = items.filter(predicate);
      if (groupItems.length === 0) return null;
      return <section key={title}><div className="mb-2 flex items-center justify-between"><h2 className="section-title">{title}</h2><MoneyText cents={groupItems.reduce((sum, item) => sum + item.amountCents, 0)} className="font-semibold"/></div><div className="space-y-3">{groupItems.map((item) => <article key={`${item.source}-${item.id}`} className="card"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate font-semibold">{item.name}</h3><p className="mt-1 text-xs text-slate-500">{item.categoryName} · {item.payment}{item.cardName ? ` · ${item.cardName}` : ''}</p>{item.date && <p className="mt-1 text-xs text-slate-500">ครบกำหนด/วันที่ {formatDateThai(item.date)}</p>}</div><MoneyText cents={item.amountCents} className="shrink-0 font-bold"/></div><div className="mt-3 flex flex-wrap items-center gap-2"><StatusBadge status={item.status}/>{item.installmentLabel && <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">งวด {item.installmentLabel}</span>}<div className="ml-auto flex gap-1">{item.status !== 'PAID' && <button type="button" aria-label="ชำระแล้ว" className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950" onClick={() => void markPaid(item)}><Check size={18}/></button>}<Link aria-label="แก้ไข" className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 dark:bg-slate-800" to={item.editPath}><Pencil size={18}/></Link><button type="button" aria-label={item.source === 'TRANSACTION' ? 'ลบ' : 'ข้ามเดือนนี้'} className="grid h-10 w-10 place-items-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950" onClick={() => setDeleteTarget(item)}><Trash2 size={18}/></button></div></div></article>)}</div></section>;
    })}</div>
    {items.length === 0 && <div className="mt-5"><EmptyState title="ไม่พบรายการในเดือนนี้" description="ลองเปลี่ยนตัวกรอง หรือกดเพิ่มรายการเพื่อเริ่มวางแผน"/></div>}
    <section className="sticky bottom-24 mt-6 rounded-2xl bg-slate-950 p-4 text-white shadow-xl dark:bg-brand-900"><div className="flex justify-between text-sm"><span>รายรับ</span><MoneyText cents={summary.incomeCents}/></div><div className="mt-2 flex justify-between text-sm"><span>ภาระทั้งหมด</span><MoneyText cents={summary.totalObligationCents}/></div><div className="my-3 border-t border-white/20"/><div className="flex justify-between text-lg font-extrabold"><span>เงินคงเหลือ</span><MoneyText cents={summary.remainingCents}/></div></section>
    <ConfirmDialog open={Boolean(deleteTarget)} title={deleteTarget?.source === 'TRANSACTION' ? 'ลบรายการนี้หรือไม่' : 'ข้ามรายการนี้ในเดือนนี้หรือไม่'} description={deleteTarget?.source === 'TRANSACTION' ? 'ข้อมูลที่ลบจะกู้คืนได้จากไฟล์ Backup เท่านั้น' : 'ระบบจะเก็บโครงสร้างรายการเดิมไว้ แต่ไม่นำยอดนี้มาคำนวณในเดือนนี้'} danger confirmText={deleteTarget?.source === 'TRANSACTION' ? 'ลบรายการ' : 'ข้ามเดือนนี้'} onClose={() => setDeleteTarget(null)} onConfirm={remove}/>
  </>;
}
```

## `src/pages/RecurringFormPage.tsx`

```tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Save } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { PageHeader } from '../components/AppLayout';
import { useToast } from '../components/Toast';
import { db } from '../db/database';
import type { MonthKey } from '../types/models';
import { clampDayInMonth, currentMonthKey, monthKeyToDate } from '../utils/date';
import { createId, nowIso } from '../utils/id';
import { bahtToSatang, satangToBaht } from '../utils/money';
import { paymentMethodLabels, transactionTypeLabels, necessityLabels } from '../utils/labels';
import { frequencyLabels } from './sharedLabels';
import { createRecurringOccurrence, recurringRuleOccursInMonth } from '../services/recurringService';
import { format, subDays } from 'date-fns';

const schema = z.object({
  name: z.string().min(1), type: z.enum(['INCOME', 'EXPENSE', 'SAVING', 'INVESTMENT']), amount: z.coerce.number().positive(), dayOfMonth: z.coerce.number().int().min(1).max(31),
  startDate: z.string().min(1), endDate: z.string().optional(), frequency: z.enum(['MONTHLY', 'EVERY_2_MONTHS', 'EVERY_3_MONTHS', 'EVERY_6_MONTHS', 'YEARLY']), categoryId: z.string().optional(),
  paymentMethod: z.enum(['CASH', 'BANK', 'EWALLET', 'CREDIT_CARD']), accountId: z.string().optional(), creditCardId: z.string().optional(),
  isActive: z.boolean(), necessity: z.enum(['ESSENTIAL', 'SHOULD_PAY', 'REDUCIBLE', 'NON_ESSENTIAL']), notes: z.string().optional(), targetMonth: z.string().regex(/^\d{4}-\d{2}$/)
});
type Values = z.infer<typeof schema>;
export function RecurringFormPage() {
  const { id } = useParams(); const [params] = useSearchParams(); const scope = params.get('scope') ?? 'ALL'; const requestedMonth = params.get('month') ?? currentMonthKey(); const navigate = useNavigate(); const { showToast } = useToast();
  const rule = useLiveQuery(() => id ? db.recurringRules.get(id) : undefined, [id]);
  const categories = useLiveQuery(() => db.categories.filter((item) => item.isActive).toArray(), [], []); const accounts = useLiveQuery(() => db.accounts.filter((item) => item.isActive).toArray(), [], []); const cards = useLiveQuery(() => db.creditCards.filter((item) => item.isActive).toArray(), [], []);
  const { register, handleSubmit, reset, watch, formState: { isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: '', type: 'EXPENSE', amount: 0, dayOfMonth: 1, startDate: `${currentMonthKey()}-01`, endDate: '', frequency: 'MONTHLY', paymentMethod: 'BANK', isActive: true, necessity: 'ESSENTIAL', targetMonth: requestedMonth, notes: '' } });
  useEffect(() => { if (rule) reset({ name: rule.name, type: rule.type, amount: satangToBaht(rule.estimatedAmountCents), dayOfMonth: rule.dayOfMonth, startDate: rule.startDate, endDate: rule.endDate ?? '', frequency: rule.frequency, categoryId: rule.categoryId, paymentMethod: rule.paymentMethod, accountId: rule.accountId, creditCardId: rule.creditCardId, isActive: rule.isActive, necessity: rule.necessity, notes: rule.notes, targetMonth: requestedMonth }); }, [rule, reset, requestedMonth]);
  const paymentMethod = watch('paymentMethod');
  const submit = async (values: Values) => {
    const now = nowIso();
    const payload = { name: values.name, type: values.type, estimatedAmountCents: bahtToSatang(values.amount), dayOfMonth: values.dayOfMonth, startDate: values.startDate, endDate: values.endDate || undefined, frequency: values.frequency, categoryId: values.categoryId || undefined, paymentMethod: values.paymentMethod, accountId: values.accountId || undefined, creditCardId: values.creditCardId || undefined, isActive: values.isActive, necessity: values.necessity, notes: values.notes || undefined, updatedAt: now };
    if (!id) { await db.recurringRules.add({ ...payload, id: createId(), createdAt: now }); showToast('เพิ่มรายการประจำแล้ว'); navigate('/recurring'); return; }
    if (!rule) throw new Error('ไม่พบรายการประจำ');
    const targetMonth = values.targetMonth as MonthKey;
    if (scope === 'MONTH') {
      if (!recurringRuleOccursInMonth(rule, targetMonth)) throw new Error('รายการนี้ไม่เกิดในเดือนที่เลือก');
      const existing = await db.recurringOccurrences.where('[recurringRuleId+monthKey]').equals([id, targetMonth]).first();
      const occurrence = existing ?? createRecurringOccurrence(rule, targetMonth);
      await db.recurringOccurrences.put({ ...occurrence, actualAmountCents: payload.estimatedAmountCents, dueDate: clampDayInMonth(targetMonth, values.dayOfMonth), categoryId: payload.categoryId, paymentMethod: payload.paymentMethod, accountId: payload.accountId, creditCardId: payload.creditCardId, notes: payload.notes, updatedAt: now });
      showToast('แก้ไขเฉพาะเดือนที่เลือกแล้ว');
    } else if (scope === 'FROM_MONTH') {
      const endDate = format(subDays(monthKeyToDate(targetMonth), 1), 'yyyy-MM-dd');
      await db.transaction('rw', db.recurringRules, async () => {
        await db.recurringRules.update(id, { endDate, updatedAt: now });
        await db.recurringRules.add({ ...payload, id: createId(), startDate: `${targetMonth}-01`, createdAt: now });
      });
      showToast('สร้างกฎใหม่ตั้งแต่เดือนที่เลือกแล้ว');
    } else { await db.recurringRules.update(id, payload); showToast('แก้ไขรายการประจำทั้งหมดแล้ว'); }
    navigate('/recurring');
  };
  const title = !id ? 'เพิ่มรายการประจำ' : scope === 'MONTH' ? 'แก้ไขเฉพาะเดือน' : scope === 'FROM_MONTH' ? 'แก้ไขตั้งแต่เดือนนี้' : 'แก้ไขทั้งรายการประจำ';
  return <><PageHeader title={title} action={<Link to="/recurring" className="btn-secondary !min-h-10 !px-3"><ArrowLeft size={18}/>กลับ</Link>}/><form className="space-y-4" onSubmit={handleSubmit(submit)}>{id && scope !== 'ALL' && <div className="card"><label className="label" htmlFor="targetMonth">เดือนที่ใช้การแก้ไข</label><input id="targetMonth" className="input" type="month" {...register('targetMonth')}/><p className="mt-2 text-xs text-slate-500">{scope === 'MONTH' ? 'แก้ยอดจริงและข้อมูลของเดือนนี้เท่านั้น' : 'ปิดกฎเดิมก่อนเดือนนี้ แล้วสร้างกฎใหม่ตั้งแต่เดือนนี้'}</p></div>}<div className="card space-y-4"><div><label className="label" htmlFor="name">ชื่อรายการ</label><input id="name" className="input" {...register('name')}/></div><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="type">ประเภท</label><select id="type" className="input" {...register('type')}>{Object.entries(transactionTypeLabels).map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></div><div><label className="label" htmlFor="amount">ยอดประมาณ (บาท)</label><input id="amount" className="input" type="number" step="0.01" {...register('amount')}/></div></div><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="dayOfMonth">วันที่ของเดือน</label><input id="dayOfMonth" className="input" type="number" min="1" max="31" {...register('dayOfMonth')}/></div><div><label className="label" htmlFor="frequency">ความถี่</label><select id="frequency" className="input" {...register('frequency')}>{Object.entries(frequencyLabels).map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></div></div>{scope !== 'MONTH' && <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="startDate">วันที่เริ่ม</label><input id="startDate" className="input" type="date" {...register('startDate')}/></div><div><label className="label" htmlFor="endDate">วันที่สิ้นสุด</label><input id="endDate" className="input" type="date" {...register('endDate')}/></div></div>}<div><label className="label" htmlFor="categoryId">หมวดหมู่</label><select id="categoryId" className="input" {...register('categoryId')}><option value="">ไม่ระบุ</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div></div><div className="card space-y-4"><div><label className="label" htmlFor="paymentMethod">ช่องทาง</label><select id="paymentMethod" className="input" {...register('paymentMethod')}>{Object.entries(paymentMethodLabels).map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></div>{(paymentMethod === 'BANK' || paymentMethod === 'EWALLET') && <div><label className="label" htmlFor="accountId">บัญชี</label><select id="accountId" className="input" {...register('accountId')}><option value="">ไม่ระบุ</option>{accounts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>}{paymentMethod === 'CREDIT_CARD' && <div><label className="label" htmlFor="creditCardId">บัตรเครดิต</label><select id="creditCardId" className="input" {...register('creditCardId')}><option value="">เลือกบัตร</option>{cards.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>}<div><label className="label" htmlFor="necessity">ความจำเป็น</label><select id="necessity" className="input" {...register('necessity')}>{Object.entries(necessityLabels).map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></div><label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="h-5 w-5" {...register('isActive')}/><span>เปิดใช้งาน</span></label><div><label className="label" htmlFor="notes">หมายเหตุ</label><textarea id="notes" className="input" rows={3} {...register('notes')}/></div></div><button type="submit" className="btn-primary sticky bottom-24 w-full" disabled={isSubmitting}><Save size={19}/>บันทึกรายการประจำ</button></form></>;
}
```

## `src/pages/RecurringPage.tsx`

```tsx
import { useLiveQuery } from 'dexie-react-hooks';
import { CalendarRange, Pencil, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/AppLayout';
import { EmptyState } from '../components/EmptyState';
import { MoneyText } from '../components/MoneyText';
import { db } from '../db/database';
import { deleteRecurringRule } from '../services/repository';
import { frequencyLabels } from './sharedLabels';
import { formatDateThai } from '../utils/date';
import { transactionTypeLabels } from '../utils/labels';
import { useToast } from '../components/Toast';

export function RecurringPage() {
  const { showToast } = useToast();
  const rules = useLiveQuery(() => db.recurringRules.toArray(), [], []);
  const categories = useLiveQuery(() => db.categories.toArray(), [], []);
  const categoryMap = new Map(categories.map((item) => [item.id, item.name]));
  const remove = async (id: string) => { if (!confirm('ลบรายการประจำและรายการรายเดือนที่สร้างจากกฎนี้หรือไม่?')) return; await deleteRecurringRule(id); showToast('ลบรายการประจำแล้ว'); };
  return <><PageHeader title="รายการประจำ" description="ระบบสร้าง Occurrence แยกในแต่ละเดือน เพื่อเก็บยอดจริงโดยไม่กระทบเดือนอื่น" action={<Link to="/recurring/new" className="btn-primary !min-h-10 !px-3"><Plus size={18}/>เพิ่ม</Link>}/>{rules.length === 0 ? <EmptyState title="ยังไม่มีรายการประจำ" description="เพิ่มเงินเดือน ค่าบ้าน ค่าไฟ หรือ Subscription ที่เกิดซ้ำ"/> : <div className="space-y-3">{rules.map((rule) => <article key={rule.id} className="card"><div className="flex items-start justify-between gap-3"><div><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${rule.type === 'INCOME' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'}`}>{transactionTypeLabels[rule.type]}</span><h2 className="mt-2 font-bold">{rule.name}</h2><p className="mt-1 text-xs text-slate-500">{categoryMap.get(rule.categoryId ?? '') ?? 'ไม่ระบุ'} · {frequencyLabels[rule.frequency]} · วันที่ {rule.dayOfMonth}</p><p className="mt-1 text-xs text-slate-500">เริ่ม {formatDateThai(rule.startDate)}{rule.endDate ? ` ถึง ${formatDateThai(rule.endDate)}` : ''}</p></div><MoneyText cents={rule.estimatedAmountCents} className="font-bold"/></div><div className="mt-4 flex flex-wrap gap-2"><Link className="btn-secondary !min-h-9 !px-3 text-xs" to={`/recurring/${rule.id}/edit?scope=ALL`}><Pencil size={15}/>ทั้งรายการ</Link><Link className="btn-secondary !min-h-9 !px-3 text-xs" to={`/recurring/${rule.id}/edit?scope=MONTH`}><CalendarRange size={15}/>เฉพาะเดือนนี้</Link><Link className="btn-secondary !min-h-9 !px-3 text-xs" to={`/recurring/${rule.id}/edit?scope=FROM_MONTH`}><CalendarRange size={15}/>ตั้งแต่เดือนนี้</Link><button type="button" className="ml-auto grid h-9 w-9 place-items-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950" onClick={() => void remove(rule.id)}><Trash2 size={17}/></button></div></article>)}</div>}</>;
}
```

## `src/pages/SettingsPage.tsx`

```tsx
import { useEffect, useState } from 'react';
import { ArrowLeft, Database, Save, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/AppLayout';
import { useToast } from '../components/Toast';
import { APP_VERSION, createDefaultCategories, createDefaultSettings } from '../db/defaults';
import { db } from '../db/database';
import { useSettings } from '../hooks/useSettings';
import { loadSampleData } from '../services/sampleDataService';
import { isPersistentStorage, requestPersistentStorage } from '../services/storageService';
import type { CalculationView, MonthKey } from '../types/models';
import { nowIso } from '../utils/id';

export function SettingsPage() {
  const settings = useSettings(); const { showToast } = useToast(); const [ownerName, setOwnerName] = useState(settings.ownerName); const [forecastStart, setForecastStart] = useState<MonthKey>(settings.forecastStartMonth); const [forecastMonths, setForecastMonths] = useState<12 | 24>(settings.forecastMonths); const [themeMode, setThemeMode] = useState(settings.themeMode); const [hideAmounts, setHideAmounts] = useState(settings.hideAmounts); const [reminderDays, setReminderDays] = useState(settings.backupReminderDays); const [calculationView, setCalculationView] = useState<CalculationView>(settings.calculationView); const [persistent, setPersistent] = useState(false); const [resetWord, setResetWord] = useState('');
  useEffect(() => { void isPersistentStorage().then(setPersistent); }, []);
  useEffect(() => { setOwnerName(settings.ownerName); setForecastStart(settings.forecastStartMonth); setForecastMonths(settings.forecastMonths); setThemeMode(settings.themeMode); setHideAmounts(settings.hideAmounts); setReminderDays(settings.backupReminderDays); setCalculationView(settings.calculationView); }, [settings]);
  const save = async () => { await db.settings.update('app-settings', { ownerName, forecastStartMonth: forecastStart, forecastMonths, themeMode, hideAmounts, backupReminderDays: reminderDays, calculationView, updatedAt: nowIso() }); showToast('บันทึกการตั้งค่าแล้ว'); };
  const persist = async () => { const granted = await requestPersistentStorage(); setPersistent(granted); await db.settings.update('app-settings', { persistentStorageGranted: granted, updatedAt: nowIso() }); showToast(granted ? 'Browser อนุญาต Persistent Storage แล้ว' : 'Browser ยังไม่อนุญาต Persistent Storage', granted ? 'success' : 'error'); };
  const sample = async () => { if (!confirm('โหลดข้อมูลตัวอย่างเพิ่มในข้อมูลปัจจุบันหรือไม่?')) return; try { await loadSampleData(); showToast('โหลดข้อมูลตัวอย่างแล้ว'); } catch (error) { showToast(error instanceof Error ? error.message : 'โหลดข้อมูลตัวอย่างไม่สำเร็จ', 'error'); } };
  const reset = async () => { if (resetWord !== 'ลบข้อมูลทั้งหมด') return showToast('คำยืนยันไม่ถูกต้อง', 'error'); await db.transaction('rw', [db.settings, db.accounts, db.creditCards, db.categories, db.transactions, db.recurringRules, db.recurringOccurrences, db.installmentPlans, db.installmentSchedules, db.statementPayments], async () => { await Promise.all([db.settings.clear(), db.accounts.clear(), db.creditCards.clear(), db.categories.clear(), db.transactions.clear(), db.recurringRules.clear(), db.recurringOccurrences.clear(), db.installmentPlans.clear(), db.installmentSchedules.clear(), db.statementPayments.clear()]); await db.settings.add(createDefaultSettings()); await db.categories.bulkAdd(createDefaultCategories()); }); setResetWord(''); showToast('รีเซ็ตข้อมูลทั้งหมดแล้ว'); };
  return <><PageHeader title="ตั้งค่า" description={`PayPlan v${APP_VERSION}`} action={<Link to="/more" className="btn-secondary !min-h-10 !px-3"><ArrowLeft size={18}/>กลับ</Link>}/><div className="space-y-4"><section className="card space-y-4"><h2 className="section-title">ทั่วไป</h2><div><label className="label" htmlFor="ownerName">ชื่อเจ้าของแอป</label><input id="ownerName" className="input" value={ownerName} onChange={(event) => setOwnerName(event.target.value)}/></div><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="currency">สกุลเงิน</label><input id="currency" className="input" value="THB – บาท" disabled/></div><div><label className="label" htmlFor="dateFormat">รูปแบบวันที่</label><input id="dateFormat" className="input" value="ประเทศไทย" disabled/></div></div><div><label className="label" htmlFor="calculationView">มุมมองการคำนวณ</label><select id="calculationView" className="input" value={calculationView} onChange={(event) => setCalculationView(event.target.value as CalculationView)}><option value="PAYMENT_MONTH">ตามเดือนที่ต้องชำระเงินจริง</option><option value="PURCHASE_MONTH">ตามเดือนที่ซื้อ</option></select></div></section><section className="card space-y-4"><h2 className="section-title">Forecast และการแสดงผล</h2><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="forecastStart">เดือนเริ่มต้น</label><input id="forecastStart" className="input" type="month" value={forecastStart} onChange={(event) => setForecastStart(event.target.value as MonthKey)}/></div><div><label className="label" htmlFor="forecastMonths">จำนวนเดือน</label><select id="forecastMonths" className="input" value={forecastMonths} onChange={(event) => setForecastMonths(Number(event.target.value) as 12 | 24)}><option value="12">12 เดือน</option><option value="24">24 เดือน</option></select></div></div><div><label className="label" htmlFor="themeMode">Theme</label><select id="themeMode" className="input" value={themeMode} onChange={(event) => setThemeMode(event.target.value as typeof themeMode)}><option value="SYSTEM">ตามระบบ</option><option value="LIGHT">สว่าง</option><option value="DARK">มืด</option></select></div><label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="h-5 w-5" checked={hideAmounts} onChange={(event) => setHideAmounts(event.target.checked)}/><span>ซ่อนยอดเงินเป็นค่าเริ่มต้น</span></label></section><section className="card space-y-4"><h2 className="section-title">Backup และพื้นที่จัดเก็บ</h2><div><label className="label" htmlFor="reminderDays">เตือนเมื่อไม่ได้ Backup เกินกี่วัน</label><input id="reminderDays" className="input" type="number" min="1" max="365" value={reminderDays} onChange={(event) => setReminderDays(Number(event.target.value))}/></div><div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800"><div className="flex items-center gap-2"><Database size={18}/><b>Persistent Storage: {persistent ? 'ได้รับอนุญาต' : 'ยังไม่ได้รับอนุญาต/ไม่รองรับ'}</b></div><p className="mt-1 text-xs text-slate-500">ช่วยลดโอกาสที่ Browser จะลบข้อมูลอัตโนมัติ แต่ไม่แทนการ Backup</p></div><button type="button" className="btn-secondary w-full" onClick={() => void persist()}>ขอ Persistent Storage</button></section><button type="button" className="btn-primary w-full" onClick={() => void save()}><Save size={18}/>บันทึกการตั้งค่า</button><section className="card"><h2 className="section-title">ข้อมูลสำหรับทดลอง</h2><p className="mt-1 text-sm text-slate-500">ข้อมูลตัวอย่างจะไม่ถูกโหลดอัตโนมัติ</p><button type="button" className="btn-secondary mt-4 w-full" onClick={() => void sample()}>โหลดข้อมูลตัวอย่าง</button></section><section className="rounded-2xl bg-red-50 p-4 ring-1 ring-red-200 dark:bg-red-950/30 dark:ring-red-900"><h2 className="section-title text-red-700 dark:text-red-300">Reset ข้อมูลทั้งหมด</h2><p className="mt-1 text-sm text-red-700/80 dark:text-red-300/80">Export Backup ก่อนดำเนินการ แล้วพิมพ์ “ลบข้อมูลทั้งหมด”</p><input className="input mt-4" value={resetWord} onChange={(event) => setResetWord(event.target.value)} placeholder="ลบข้อมูลทั้งหมด"/><button type="button" className="btn-danger mt-3 w-full" onClick={() => void reset()}><Trash2 size={18}/>ลบข้อมูลทั้งหมด</button></section></div></>;
}
```

## `src/pages/TransactionFormPage.tsx`

```tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Save } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { PageHeader } from '../components/AppLayout';
import { useToast } from '../components/Toast';
import { db } from '../db/database';
import type { MonthKey, PaymentMethod, TransactionType } from '../types/models';
import { calculateBillingMonth, calculatePaymentMonth, currentMonthKey, todayBangkok } from '../utils/date';
import { createId, nowIso } from '../utils/id';
import { bahtToSatang, satangToBaht } from '../utils/money';
import { necessityLabels, paymentMethodLabels, statusLabels, transactionTypeLabels } from '../utils/labels';

const formSchema = z.object({
  name: z.string().min(1, 'กรุณากรอกชื่อรายการ'),
  type: z.enum(['INCOME', 'EXPENSE', 'SAVING', 'INVESTMENT']),
  amount: z.coerce.number().positive('จำนวนเงินต้องมากกว่า 0'),
  date: z.string().min(1), monthKey: z.string().regex(/^\d{4}-\d{2}$/), categoryId: z.string().optional(),
  paymentMethod: z.enum(['CASH', 'BANK', 'EWALLET', 'CREDIT_CARD']), accountId: z.string().optional(), creditCardId: z.string().optional(),
  status: z.enum(['PLANNED', 'PENDING', 'PAID', 'PARTIAL', 'OVERDUE', 'SKIPPED', 'CANCELLED']),
  necessity: z.enum(['ESSENTIAL', 'SHOULD_PAY', 'REDUCIBLE', 'NON_ESSENTIAL']), merchant: z.string().optional(), notes: z.string().optional(),
  billingMonth: z.string().optional(), paymentMonth: z.string().optional()
}).superRefine((data, context) => {
  if (data.paymentMethod === 'CREDIT_CARD' && !data.creditCardId) context.addIssue({ code: 'custom', path: ['creditCardId'], message: 'กรุณาเลือกบัตรเครดิต' });
  if ((data.paymentMethod === 'BANK' || data.paymentMethod === 'EWALLET') && !data.accountId) context.addIssue({ code: 'custom', path: ['accountId'], message: 'กรุณาเลือกบัญชี' });
});
type FormValues = z.infer<typeof formSchema>;

export function TransactionFormPage() {
  const navigate = useNavigate(); const { showToast } = useToast(); const [params] = useSearchParams(); const editId = params.get('id');
  const item = useLiveQuery(() => editId ? db.transactions.get(editId) : undefined, [editId]);
  const categories = useLiveQuery(() => db.categories.filter((item) => item.isActive).toArray(), [], []);
  const accounts = useLiveQuery(() => db.accounts.filter((item) => item.isActive).toArray(), [], []);
  const cards = useLiveQuery(() => db.creditCards.filter((item) => item.isActive).toArray(), [], []);
  const today = todayBangkok(); const month = currentMonthKey();
  const { register, handleSubmit, watch, reset, setValue, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(formSchema), defaultValues: { name: '', type: 'EXPENSE', amount: 0, date: today, monthKey: month, paymentMethod: 'BANK', status: 'PENDING', necessity: 'ESSENTIAL', notes: '' }
  });
  const paymentMethod = watch('paymentMethod'); const selectedCardId = watch('creditCardId'); const date = watch('date');
  useEffect(() => { if (item) reset({ name: item.name, type: item.type, amount: satangToBaht(item.amountCents), date: item.date, monthKey: item.monthKey, categoryId: item.categoryId, paymentMethod: item.paymentMethod, accountId: item.accountId, creditCardId: item.creditCardId, status: item.status, necessity: item.necessity, merchant: item.merchant, notes: item.notes, billingMonth: item.billingMonth, paymentMonth: item.paymentMonth }); }, [item, reset]);
  useEffect(() => {
    if (paymentMethod !== 'CREDIT_CARD' || !selectedCardId || !date) return;
    const card = cards.find((entry) => entry.id === selectedCardId); if (!card) return;
    const billingMonth = calculateBillingMonth(date, card.statementDay); setValue('billingMonth', billingMonth); setValue('paymentMonth', calculatePaymentMonth(billingMonth, card.dueMonthOffset));
  }, [paymentMethod, selectedCardId, date, cards, setValue]);
  const onSubmit = async (values: FormValues) => {
    const now = nowIso(); const data = { name: values.name, type: values.type as TransactionType, amountCents: bahtToSatang(values.amount), date: values.date, monthKey: values.monthKey as MonthKey, categoryId: values.categoryId || undefined, paymentMethod: values.paymentMethod as PaymentMethod, accountId: values.accountId || undefined, creditCardId: values.creditCardId || undefined, status: values.status, necessity: values.necessity, merchant: values.merchant || undefined, notes: values.notes || undefined, billingMonth: values.paymentMethod === 'CREDIT_CARD' ? values.billingMonth as MonthKey : undefined, paymentMonth: values.paymentMethod === 'CREDIT_CARD' ? values.paymentMonth as MonthKey : undefined, updatedAt: now };
    if (editId) await db.transactions.update(editId, data); else await db.transactions.add({ ...data, id: createId(), createdAt: now });
    showToast(editId ? 'บันทึกการแก้ไขแล้ว' : 'เพิ่มรายการแล้ว'); navigate('/planner');
  };
  const fieldError = (name: keyof FormValues) => errors[name]?.message ? <p className="mt-1 text-xs text-red-600">{String(errors[name]?.message)}</p> : null;
  return <>
    <PageHeader title={editId ? 'แก้ไขรายการ' : 'เพิ่มรายการ'} description="รายรับ ค่าใช้จ่าย เงินออม หรือเงินลงทุน" action={<Link to="/planner" className="btn-secondary !min-h-10 !px-3"><ArrowLeft size={18}/>กลับ</Link>}/>
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <div className="card space-y-4"><div><label className="label" htmlFor="name">ชื่อรายการ</label><input id="name" className="input" {...register('name')}/>{fieldError('name')}</div>
      <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="type">ประเภท</label><select id="type" className="input" {...register('type')}>{Object.entries(transactionTypeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div><div><label className="label" htmlFor="amount">จำนวนเงิน (บาท)</label><input id="amount" className="input" type="number" step="0.01" inputMode="decimal" {...register('amount')}/>{fieldError('amount')}</div></div>
      <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="date">วันที่</label><input id="date" className="input" type="date" {...register('date')}/></div><div><label className="label" htmlFor="monthKey">เดือนที่คำนวณ</label><input id="monthKey" className="input" type="month" {...register('monthKey')}/></div></div>
      <div><label className="label" htmlFor="categoryId">หมวดหมู่</label><select id="categoryId" className="input" {...register('categoryId')}><option value="">ไม่ระบุ</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></div></div>
      <div className="card space-y-4"><div><label className="label" htmlFor="paymentMethod">ช่องทางการชำระ</label><select id="paymentMethod" className="input" {...register('paymentMethod')}>{Object.entries(paymentMethodLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
      {(paymentMethod === 'BANK' || paymentMethod === 'EWALLET') && <div><label className="label" htmlFor="accountId">บัญชี</label><select id="accountId" className="input" {...register('accountId')}><option value="">เลือกบัญชี</option>{accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}</select>{fieldError('accountId')}</div>}
      {paymentMethod === 'CREDIT_CARD' && <><div><label className="label" htmlFor="creditCardId">บัตรเครดิต</label><select id="creditCardId" className="input" {...register('creditCardId')}><option value="">เลือกบัตร</option>{cards.map((card) => <option key={card.id} value={card.id}>{card.name} •••• {card.last4}</option>)}</select>{fieldError('creditCardId')}</div><div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="billingMonth">เดือนเข้ารอบบิล</label><input id="billingMonth" className="input" type="month" {...register('billingMonth')}/></div><div><label className="label" htmlFor="paymentMonth">เดือนที่ชำระ</label><input id="paymentMonth" className="input" type="month" {...register('paymentMonth')}/></div></div><div><label className="label" htmlFor="merchant">ร้านค้า</label><input id="merchant" className="input" {...register('merchant')}/></div></>}
      <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="status">สถานะ</label><select id="status" className="input" {...register('status')}>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div><div><label className="label" htmlFor="necessity">ความจำเป็น</label><select id="necessity" className="input" {...register('necessity')}>{Object.entries(necessityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div></div>
      <div><label className="label" htmlFor="notes">หมายเหตุ</label><textarea id="notes" rows={3} className="input" {...register('notes')}/></div></div>
      <button type="submit" className="btn-primary sticky bottom-24 w-full" disabled={isSubmitting}><Save size={19}/>{isSubmitting ? 'กำลังบันทึก...' : 'บันทึกรายการ'}</button>
    </form>
  </>;
}
```

## `src/pages/sharedLabels.ts`

```ts
import type { RecurrenceFrequency } from '../types/models';
export const frequencyLabels: Record<RecurrenceFrequency, string> = {
  MONTHLY: 'ทุกเดือน', EVERY_2_MONTHS: 'ทุก 2 เดือน', EVERY_3_MONTHS: 'ทุก 3 เดือน', EVERY_6_MONTHS: 'ทุก 6 เดือน', YEARLY: 'ทุกปี'
};
```

## `src/schemas/backup.ts`

```ts
import { z } from 'zod';
import {
  accountSchema, categorySchema, creditCardSchema, installmentPlanSchema, installmentScheduleSchema,
  recurringOccurrenceSchema, recurringRuleSchema, settingsSchema, statementPaymentSchema, transactionSchema
} from './models';

export const backupSchema = z.object({
  backupVersion: z.literal(1),
  appVersion: z.string(),
  exportedAt: z.string().datetime(),
  settings: z.array(settingsSchema),
  accounts: z.array(accountSchema),
  creditCards: z.array(creditCardSchema),
  categories: z.array(categorySchema),
  transactions: z.array(transactionSchema),
  recurringRules: z.array(recurringRuleSchema),
  recurringOccurrences: z.array(recurringOccurrenceSchema),
  installmentPlans: z.array(installmentPlanSchema),
  installmentSchedules: z.array(installmentScheduleSchema),
  statementPayments: z.array(statementPaymentSchema)
});
```

## `src/schemas/models.ts`

```ts
import { z } from 'zod';

const id = z.string().uuid();
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const monthKey = z.string().regex(/^\d{4}-\d{2}$/);
const dateTime = z.string().datetime();
const cents = z.number().int().nonnegative();
const base = { id, createdAt: dateTime, updatedAt: dateTime };

export const settingsSchema = z.object({
  ...base,
  id: z.literal('app-settings'),
  ownerName: z.string().min(1), currency: z.literal('THB'),
  dateFormat: z.enum(['TH_SHORT', 'TH_LONG']), forecastStartMonth: monthKey,
  forecastMonths: z.union([z.literal(12), z.literal(24)]),
  themeMode: z.enum(['SYSTEM', 'LIGHT', 'DARK']), hideAmounts: z.boolean(),
  backupReminderDays: z.number().int().min(1).max(365), lastBackupAt: dateTime.optional(),
  persistentStorageGranted: z.boolean().optional(), calculationView: z.enum(['PAYMENT_MONTH', 'PURCHASE_MONTH']),
  appVersion: z.string()
});

export const accountSchema = z.object({
  ...base, name: z.string().min(1), type: z.enum(['CASH', 'BANK', 'EWALLET']), bank: z.string().optional(),
  initialBalanceCents: z.number().int(), isActive: z.boolean(), notes: z.string().optional()
});

export const categorySchema = z.object({
  ...base, name: z.string().min(1), icon: z.string().min(1), color: z.string().min(1), isActive: z.boolean(),
  appliesTo: z.array(z.enum(['INCOME', 'EXPENSE', 'SAVING', 'INVESTMENT'])).min(1)
});

export const creditCardSchema = z.object({
  ...base, name: z.string().min(1), issuer: z.string().min(1), last4: z.string().regex(/^\d{4}$/), limitCents: cents,
  statementDay: z.number().int().min(1).max(31), dueDay: z.number().int().min(1).max(31), dueMonthOffset: z.union([z.literal(0), z.literal(1)]),
  color: z.string().min(1), isActive: z.boolean(), notes: z.string().optional()
});

export const transactionSchema = z.object({
  ...base, name: z.string().min(1), type: z.enum(['INCOME', 'EXPENSE', 'SAVING', 'INVESTMENT']), amountCents: cents,
  date, monthKey, billingMonth: monthKey.optional(), paymentMonth: monthKey.optional(), categoryId: id.optional(),
  paymentMethod: z.enum(['CASH', 'BANK', 'EWALLET', 'CREDIT_CARD']), accountId: id.optional(), creditCardId: id.optional(),
  status: z.enum(['PLANNED', 'PENDING', 'PAID', 'PARTIAL', 'OVERDUE', 'SKIPPED', 'CANCELLED']),
  necessity: z.enum(['ESSENTIAL', 'SHOULD_PAY', 'REDUCIBLE', 'NON_ESSENTIAL']), merchant: z.string().optional(), notes: z.string().optional(), recurringOccurrenceId: id.optional()
});

export const recurringRuleSchema = z.object({
  ...base, name: z.string().min(1), type: z.enum(['INCOME', 'EXPENSE', 'SAVING', 'INVESTMENT']), estimatedAmountCents: cents,
  dayOfMonth: z.number().int().min(1).max(31), startDate: date, endDate: date.optional(),
  frequency: z.enum(['MONTHLY', 'EVERY_2_MONTHS', 'EVERY_3_MONTHS', 'EVERY_6_MONTHS', 'YEARLY']), categoryId: id.optional(),
  paymentMethod: z.enum(['CASH', 'BANK', 'EWALLET', 'CREDIT_CARD']), accountId: id.optional(), creditCardId: id.optional(), isActive: z.boolean(),
  necessity: z.enum(['ESSENTIAL', 'SHOULD_PAY', 'REDUCIBLE', 'NON_ESSENTIAL']), notes: z.string().optional()
});

export const recurringOccurrenceSchema = z.object({
  ...base, recurringRuleId: id, monthKey, dueDate: date, plannedAmountCents: cents, actualAmountCents: cents.optional(),
  type: z.enum(['INCOME', 'EXPENSE', 'SAVING', 'INVESTMENT']), categoryId: id.optional(), paymentMethod: z.enum(['CASH', 'BANK', 'EWALLET', 'CREDIT_CARD']),
  accountId: id.optional(), creditCardId: id.optional(), status: z.enum(['PLANNED', 'PENDING', 'PAID', 'PARTIAL', 'OVERDUE', 'SKIPPED', 'CANCELLED']),
  paidAt: date.optional(), notes: z.string().optional()
});

export const installmentPlanSchema = z.object({
  ...base, name: z.string().min(1), fullPriceCents: cents, financedAmountCents: cents, downPaymentCents: cents, purchaseDate: date,
  creditCardId: id, categoryId: id.optional(), totalInstallments: z.number().int().min(1).max(120), standardInstallmentCents: cents,
  startMonth: monthKey, endMonth: monthKey, interestCents: cents, feeCents: cents, status: z.enum(['ACTIVE', 'COMPLETED', 'CANCELLED']), notes: z.string().optional()
});

export const installmentScheduleSchema = z.object({
  ...base, installmentPlanId: id, installmentNumber: z.number().int().min(1), monthKey, amountCents: cents,
  status: z.enum(['PENDING', 'PAID', 'PARTIAL', 'OVERDUE', 'SKIPPED']), paidAt: date.optional(), notes: z.string().optional()
});

export const statementPaymentSchema = z.object({
  ...base, creditCardId: id, statementMonth: monthKey, dueDate: date, amountCents: cents, paidAmountCents: cents,
  status: z.enum(['WAITING_STATEMENT', 'PENDING', 'PAID', 'PARTIAL', 'OVERDUE']), paidAt: date.optional(), accountId: id.optional(), notes: z.string().optional()
});
```

## `src/services/backupService.ts`

```ts
import { db } from '../db/database';
import { backupSchema } from '../schemas/backup';
import type { ImportMode, PayPlanBackup } from '../types/backup';
import { APP_VERSION } from '../db/defaults';
import { nowIso } from '../utils/id';

export async function createBackup(): Promise<PayPlanBackup> {
  return {
    backupVersion: 1,
    appVersion: APP_VERSION,
    exportedAt: nowIso(),
    settings: await db.settings.toArray(),
    accounts: await db.accounts.toArray(),
    creditCards: await db.creditCards.toArray(),
    categories: await db.categories.toArray(),
    transactions: await db.transactions.toArray(),
    recurringRules: await db.recurringRules.toArray(),
    recurringOccurrences: await db.recurringOccurrences.toArray(),
    installmentPlans: await db.installmentPlans.toArray(),
    installmentSchedules: await db.installmentSchedules.toArray(),
    statementPayments: await db.statementPayments.toArray()
  };
}

export function parseBackup(text: string): PayPlanBackup {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { throw new Error('ไฟล์ไม่ใช่ JSON ที่ถูกต้อง'); }
  const result = backupSchema.safeParse(raw);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    throw new Error(`โครงสร้าง Backup ไม่ถูกต้อง: ${firstIssue?.path.join('.') || 'unknown'} ${firstIssue?.message || ''}`);
  }
  return result.data as PayPlanBackup;
}

export function backupCounts(backup: PayPlanBackup): Record<string, number> {
  return {
    บัญชี: backup.accounts.length,
    บัตรเครดิต: backup.creditCards.length,
    หมวดหมู่: backup.categories.length,
    รายการทั่วไป: backup.transactions.length,
    รายการประจำ: backup.recurringRules.length,
    รายการประจำรายเดือน: backup.recurringOccurrences.length,
    แผนผ่อน: backup.installmentPlans.length,
    งวดผ่อน: backup.installmentSchedules.length,
    การชำระใบแจ้งยอด: backup.statementPayments.length
  };
}

export async function importBackup(backup: PayPlanBackup, mode: ImportMode): Promise<void> {
  const tables = [
    db.settings, db.accounts, db.creditCards, db.categories, db.transactions,
    db.recurringRules, db.recurringOccurrences, db.installmentPlans,
    db.installmentSchedules, db.statementPayments
  ] as const;
  await db.transaction('rw', tables, async () => {
    if (mode === 'REPLACE') await Promise.all(tables.map((table) => table.clear()));
    await db.settings.bulkPut(backup.settings);
    await db.accounts.bulkPut(backup.accounts);
    await db.creditCards.bulkPut(backup.creditCards);
    await db.categories.bulkPut(backup.categories);
    await db.transactions.bulkPut(backup.transactions);
    await db.recurringRules.bulkPut(backup.recurringRules);
    await db.recurringOccurrences.bulkPut(backup.recurringOccurrences);
    await db.installmentPlans.bulkPut(backup.installmentPlans);
    await db.installmentSchedules.bulkPut(backup.installmentSchedules);
    await db.statementPayments.bulkPut(backup.statementPayments);
  });
}

export function backupFilename(exportedAt = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `payplan-backup-${exportedAt.getFullYear()}-${pad(exportedAt.getMonth() + 1)}-${pad(exportedAt.getDate())}-${pad(exportedAt.getHours())}${pad(exportedAt.getMinutes())}${pad(exportedAt.getSeconds())}.json`;
}

export async function saveBackupFile(): Promise<'SHARED' | 'DOWNLOADED'> {
  const backup = await createBackup();
  const file = new File([JSON.stringify(backup, null, 2)], backupFilename(), { type: 'application/json' });
  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    await navigator.share({ title: 'PayPlan Backup', files: [file] });
    return 'SHARED';
  }
  downloadBlob(file, file.name);
  return 'DOWNLOADED';
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
```

## `src/services/calculationService.ts`

```ts
import type {
  CreditCard,
  CreditCardStatementSummary,
  InstallmentPlan,
  InstallmentSchedule,
  MonthKey,
  MonthlySummary,
  RecurringOccurrence,
  Transaction
} from '../types/models';
import { calculateDueDate, isDateOverdue } from '../utils/date';

const excludedStatuses = new Set(['SKIPPED', 'CANCELLED']);

function effectiveOccurrenceAmount(item: RecurringOccurrence): number {
  return item.actualAmountCents ?? item.plannedAmountCents;
}

function transactionMatchesMonth(item: Transaction, monthKey: MonthKey, view: 'PAYMENT_MONTH' | 'PURCHASE_MONTH'): boolean {
  if (item.paymentMethod !== 'CREDIT_CARD') return item.monthKey === monthKey;
  return view === 'PAYMENT_MONTH' ? (item.paymentMonth ?? item.monthKey) === monthKey : item.monthKey === monthKey;
}

export function calculateCreditCardStatement(
  card: CreditCard,
  statementMonth: MonthKey,
  transactions: Transaction[],
  recurringOccurrences: RecurringOccurrence[],
  schedules: InstallmentSchedule[],
  plans: InstallmentPlan[]
): CreditCardStatementSummary {
  const fullPaymentCents = transactions
    .filter((item) => item.creditCardId === card.id && item.type === 'EXPENSE' && item.billingMonth === statementMonth && !excludedStatuses.has(item.status))
    .reduce((sum, item) => sum + item.amountCents, 0);
  const recurringCents = recurringOccurrences
    .filter((item) => item.creditCardId === card.id && item.monthKey === statementMonth && item.type === 'EXPENSE' && !excludedStatuses.has(item.status))
    .reduce((sum, item) => sum + effectiveOccurrenceAmount(item), 0);
  const cardPlanIds = new Set(plans.filter((plan) => plan.creditCardId === card.id).map((plan) => plan.id));
  const installmentCents = schedules
    .filter((item) => cardPlanIds.has(item.installmentPlanId) && item.monthKey === statementMonth && !['SKIPPED'].includes(item.status))
    .reduce((sum, item) => sum + item.amountCents, 0);
  return {
    creditCardId: card.id,
    statementMonth,
    dueDate: calculateDueDate(statementMonth, card.dueDay, card.dueMonthOffset),
    fullPaymentCents,
    recurringCents,
    installmentCents,
    totalCents: fullPaymentCents + recurringCents + installmentCents
  };
}

export function calculateMonthlySummary(
  monthKey: MonthKey,
  transactions: Transaction[],
  recurringOccurrences: RecurringOccurrence[],
  schedules: InstallmentSchedule[],
  view: 'PAYMENT_MONTH' | 'PURCHASE_MONTH' = 'PAYMENT_MONTH'
): MonthlySummary {
  const monthlyTransactions = transactions.filter((item) => transactionMatchesMonth(item, monthKey, view) && !excludedStatuses.has(item.status));
  const monthlyOccurrences = recurringOccurrences.filter((item) => item.monthKey === monthKey && !excludedStatuses.has(item.status));
  const monthlySchedules = schedules.filter((item) => item.monthKey === monthKey && item.status !== 'SKIPPED');

  const incomeCents = monthlyTransactions.filter((item) => item.type === 'INCOME').reduce((sum, item) => sum + item.amountCents, 0)
    + monthlyOccurrences.filter((item) => item.type === 'INCOME').reduce((sum, item) => sum + effectiveOccurrenceAmount(item), 0);

  const recurringCents = monthlyOccurrences.filter((item) => item.type === 'EXPENSE').reduce((sum, item) => sum + effectiveOccurrenceAmount(item), 0);
  const generalExpenseCents = monthlyTransactions.filter((item) => item.type === 'EXPENSE' && item.paymentMethod !== 'CREDIT_CARD').reduce((sum, item) => sum + item.amountCents, 0);
  const creditCardFullCents = monthlyTransactions.filter((item) => item.type === 'EXPENSE' && item.paymentMethod === 'CREDIT_CARD').reduce((sum, item) => sum + item.amountCents, 0);
  const installmentCents = monthlySchedules.reduce((sum, item) => sum + item.amountCents, 0);
  const savingCents = monthlyTransactions.filter((item) => item.type === 'SAVING').reduce((sum, item) => sum + item.amountCents, 0)
    + monthlyOccurrences.filter((item) => item.type === 'SAVING').reduce((sum, item) => sum + effectiveOccurrenceAmount(item), 0);
  const investmentCents = monthlyTransactions.filter((item) => item.type === 'INVESTMENT').reduce((sum, item) => sum + item.amountCents, 0)
    + monthlyOccurrences.filter((item) => item.type === 'INVESTMENT').reduce((sum, item) => sum + effectiveOccurrenceAmount(item), 0);

  const totalObligationCents = recurringCents + generalExpenseCents + creditCardFullCents + installmentCents + savingCents + investmentCents;
  const unpaidStatuses = new Set(['PLANNED', 'PENDING', 'PARTIAL', 'OVERDUE']);
  const unpaidCount = monthlyTransactions.filter((item) => unpaidStatuses.has(item.status)).length
    + monthlyOccurrences.filter((item) => unpaidStatuses.has(item.status)).length
    + monthlySchedules.filter((item) => item.status !== 'PAID' && item.status !== 'SKIPPED').length;

  return { monthKey, incomeCents, recurringCents, generalExpenseCents, creditCardFullCents, installmentCents, savingCents, investmentCents, totalObligationCents, remainingCents: incomeCents - totalObligationCents, unpaidCount };
}

export function calculateForecast(
  months: MonthKey[],
  transactions: Transaction[],
  recurringOccurrences: RecurringOccurrence[],
  schedules: InstallmentSchedule[],
  view: 'PAYMENT_MONTH' | 'PURCHASE_MONTH' = 'PAYMENT_MONTH'
): MonthlySummary[] {
  return months.map((month) => calculateMonthlySummary(month, transactions, recurringOccurrences, schedules, view));
}

export function countOverdueItems(transactions: Transaction[], occurrences: RecurringOccurrence[]): number {
  return transactions.filter((item) => isDateOverdue(item.date, item.status)).length
    + occurrences.filter((item) => isDateOverdue(item.dueDate, item.status)).length;
}
```

## `src/services/csvService.ts`

```ts
import { db } from '../db/database';
import type { MonthlySummary } from '../types/models';
import { downloadBlob } from './backupService';

function escapeCsv(value: string | number | undefined): string {
  const text = value === undefined ? '' : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number | undefined>>): void {
  const content = [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\r\n');
  downloadBlob(new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8' }), filename);
}

export async function exportTransactionsCsv(): Promise<void> {
  const rows = await db.transactions.toArray();
  downloadCsv('transactions.csv', ['id', 'ชื่อ', 'ประเภท', 'ยอดสตางค์', 'วันที่', 'เดือน', 'สถานะ', 'ช่องทาง', 'หมายเหตุ'],
    rows.map((item) => [item.id, item.name, item.type, item.amountCents, item.date, item.monthKey, item.status, item.paymentMethod, item.notes]));
}

export async function exportInstallmentPlansCsv(): Promise<void> {
  const rows = await db.installmentPlans.toArray();
  downloadCsv('installment-plans.csv', ['id', 'ชื่อ', 'ยอดผ่อน', 'จำนวนงวด', 'เริ่ม', 'สิ้นสุด', 'สถานะ'],
    rows.map((item) => [item.id, item.name, item.financedAmountCents, item.totalInstallments, item.startMonth, item.endMonth, item.status]));
}

export async function exportInstallmentSchedulesCsv(): Promise<void> {
  const rows = await db.installmentSchedules.toArray();
  downloadCsv('installment-schedules.csv', ['id', 'แผนผ่อน', 'งวด', 'เดือน', 'ยอดสตางค์', 'สถานะ', 'วันที่จ่าย'],
    rows.map((item) => [item.id, item.installmentPlanId, item.installmentNumber, item.monthKey, item.amountCents, item.status, item.paidAt]));
}

export async function exportStatementsCsv(): Promise<void> {
  const rows = await db.statementPayments.toArray();
  downloadCsv('credit-card-statements.csv', ['id', 'บัตรเครดิต', 'เดือนใบแจ้งยอด', 'ครบกำหนด', 'ยอด', 'จ่ายแล้ว', 'สถานะ'],
    rows.map((item) => [item.id, item.creditCardId, item.statementMonth, item.dueDate, item.amountCents, item.paidAmountCents, item.status]));
}

export function exportMonthlySummaryCsv(summaries: MonthlySummary[]): void {
  downloadCsv('monthly-summary.csv', ['เดือน', 'รายรับ', 'ประจำ', 'ทั่วไป', 'บัตรเครดิต', 'ผ่อน', 'ออม', 'ลงทุน', 'ภาระรวม', 'คงเหลือ'],
    summaries.map((item) => [item.monthKey, item.incomeCents, item.recurringCents, item.generalExpenseCents, item.creditCardFullCents, item.installmentCents, item.savingCents, item.investmentCents, item.totalObligationCents, item.remainingCents]));
}
```

## `src/services/installmentService.ts`

```ts
import type { InstallmentSchedule, MonthKey } from '../types/models';
import { addMonthsToKey } from '../utils/date';
import { createId, nowIso } from '../utils/id';

export interface GenerateInstallmentInput {
  installmentPlanId: string;
  totalAmountCents: number;
  totalInstallments: number;
  startMonth: MonthKey;
  customAmountsCents?: number[];
}

export function createInstallmentAmounts(totalAmountCents: number, totalInstallments: number): number[] {
  if (!Number.isInteger(totalAmountCents) || totalAmountCents < 0) throw new Error('ยอดผ่อนต้องเป็นจำนวนเต็มสตางค์และไม่ติดลบ');
  if (!Number.isInteger(totalInstallments) || totalInstallments < 1) throw new Error('จำนวนงวดต้องมากกว่า 0');
  const base = Math.floor(totalAmountCents / totalInstallments);
  const amounts = Array.from({ length: totalInstallments }, () => base);
  amounts[totalInstallments - 1] = totalAmountCents - base * (totalInstallments - 1);
  return amounts;
}

export function generateInstallmentSchedules(input: GenerateInstallmentInput): InstallmentSchedule[] {
  const amounts = input.customAmountsCents ?? createInstallmentAmounts(input.totalAmountCents, input.totalInstallments);
  if (amounts.length !== input.totalInstallments) throw new Error('จำนวนยอดรายงวดไม่ตรงกับจำนวนงวด');
  if (amounts.some((amount) => !Number.isInteger(amount) || amount < 0)) throw new Error('ยอดรายงวดไม่ถูกต้อง');
  if (amounts.reduce((sum, amount) => sum + amount, 0) !== input.totalAmountCents) throw new Error('ยอดรวมรายงวดไม่ตรงกับยอดที่ต้องผ่อน');
  const now = nowIso();
  return amounts.map((amountCents, index) => ({
    id: createId(),
    installmentPlanId: input.installmentPlanId,
    installmentNumber: index + 1,
    monthKey: addMonthsToKey(input.startMonth, index),
    amountCents,
    status: 'PENDING',
    createdAt: now,
    updatedAt: now
  }));
}

export function calculateInstallmentEndMonth(startMonth: MonthKey, totalInstallments: number): MonthKey {
  if (totalInstallments < 1) throw new Error('จำนวนงวดต้องมากกว่า 0');
  return addMonthsToKey(startMonth, totalInstallments - 1);
}

export function calculateInstallmentRemaining(schedules: InstallmentSchedule[]): { paidCents: number; remainingCents: number; paidCount: number; remainingCount: number } {
  const paid = schedules.filter((item) => item.status === 'PAID');
  const active = schedules.filter((item) => item.status !== 'SKIPPED');
  const totalCents = active.reduce((sum, item) => sum + item.amountCents, 0);
  const paidCents = paid.reduce((sum, item) => sum + item.amountCents, 0);
  return { paidCents, remainingCents: totalCents - paidCents, paidCount: paid.length, remainingCount: active.length - paid.length };
}
```

## `src/services/occurrenceSync.ts`

```ts
import { db } from '../db/database';
import type { MonthKey } from '../types/models';
import { createRecurringOccurrence, recurringRuleOccursInMonth } from './recurringService';

export async function ensureRecurringOccurrences(monthKeys: MonthKey[]): Promise<void> {
  const rules = await db.recurringRules.filter((item) => item.isActive).toArray();
  const existing = await db.recurringOccurrences.where('monthKey').anyOf(monthKeys).toArray();
  const keys = new Set(existing.map((item) => `${item.recurringRuleId}:${item.monthKey}`));
  const additions = rules.flatMap((rule) => monthKeys
    .filter((monthKey) => recurringRuleOccursInMonth(rule, monthKey) && !keys.has(`${rule.id}:${monthKey}`))
    .map((monthKey) => createRecurringOccurrence(rule, monthKey)));
  if (additions.length > 0) await db.recurringOccurrences.bulkAdd(additions);
}
```

## `src/services/recurringService.ts`

```ts
import type { MonthKey, RecurrenceFrequency, RecurringOccurrence, RecurringRule } from '../types/models';
import { clampDayInMonth, isMonthWithin, monthKeyToDate, toMonthKey } from '../utils/date';
import { createId, nowIso } from '../utils/id';
import { differenceInCalendarMonths, parseISO, startOfMonth } from 'date-fns';

export function recurrenceInterval(frequency: RecurrenceFrequency): number {
  return { MONTHLY: 1, EVERY_2_MONTHS: 2, EVERY_3_MONTHS: 3, EVERY_6_MONTHS: 6, YEARLY: 12 }[frequency];
}

export function recurringRuleOccursInMonth(rule: RecurringRule, monthKey: MonthKey): boolean {
  if (!rule.isActive || !isMonthWithin(monthKey, rule.startDate, rule.endDate)) return false;
  const offset = differenceInCalendarMonths(startOfMonth(monthKeyToDate(monthKey)), startOfMonth(parseISO(rule.startDate)));
  return offset >= 0 && offset % recurrenceInterval(rule.frequency) === 0;
}

export function createRecurringOccurrence(rule: RecurringRule, monthKey: MonthKey): RecurringOccurrence {
  if (!recurringRuleOccursInMonth(rule, monthKey)) throw new Error('รายการประจำนี้ไม่เกิดในเดือนที่เลือก');
  const now = nowIso();
  return {
    id: createId(), recurringRuleId: rule.id, monthKey,
    dueDate: clampDayInMonth(monthKey, rule.dayOfMonth),
    plannedAmountCents: rule.estimatedAmountCents,
    type: rule.type, categoryId: rule.categoryId, paymentMethod: rule.paymentMethod,
    accountId: rule.accountId, creditCardId: rule.creditCardId,
    status: rule.type === 'INCOME' ? 'PLANNED' : 'PENDING', notes: rule.notes,
    createdAt: now, updatedAt: now
  };
}

export function monthKeyFromRuleStart(rule: RecurringRule): MonthKey {
  return toMonthKey(parseISO(rule.startDate));
}
```

## `src/services/repository.ts`

```ts
import { db } from '../db/database';
import type { BaseEntity } from '../types/models';
import { createId, nowIso } from '../utils/id';

export function withCreateMeta<T extends Omit<BaseEntity, 'id' | 'createdAt' | 'updatedAt'>>(data: T): T & BaseEntity {
  const now = nowIso();
  return { ...data, id: createId(), createdAt: now, updatedAt: now };
}

export function withUpdateMeta<T extends Partial<BaseEntity>>(data: T): T & { updatedAt: string } {
  return { ...data, updatedAt: nowIso() };
}

export async function deleteTransaction(id: string): Promise<void> { await db.transactions.delete(id); }
export async function deleteRecurringRule(id: string): Promise<void> {
  await db.transaction('rw', db.recurringRules, db.recurringOccurrences, async () => {
    await db.recurringRules.delete(id);
    await db.recurringOccurrences.where('recurringRuleId').equals(id).delete();
  });
}
export async function deleteInstallmentPlan(id: string): Promise<void> {
  await db.transaction('rw', db.installmentPlans, db.installmentSchedules, async () => {
    await db.installmentPlans.delete(id);
    await db.installmentSchedules.where('installmentPlanId').equals(id).delete();
  });
}
```

## `src/services/sampleDataService.ts`

```ts
import { db } from '../db/database';
import type { Account, CreditCard, InstallmentPlan, RecurringRule, Transaction } from '../types/models';
import { addMonthsToKey, calculateBillingMonth, calculatePaymentMonth, currentMonthKey } from '../utils/date';
import { createId, nowIso } from '../utils/id';
import { calculateInstallmentEndMonth, generateInstallmentSchedules } from './installmentService';

export async function loadSampleData(): Promise<void> {
  const now = nowIso();
  const month = currentMonthKey();
  const categories = await db.categories.toArray();
  const findCategory = (name: string) => categories.find((item) => item.name === name)?.id;
  const bank: Account = { id: createId(), name: 'บัญชีเงินเดือน', type: 'BANK', bank: 'KBank', initialBalanceCents: 2500000, isActive: true, createdAt: now, updatedAt: now };
  const cash: Account = { id: createId(), name: 'เงินสด', type: 'CASH', initialBalanceCents: 300000, isActive: true, createdAt: now, updatedAt: now };
  const kbank: CreditCard = { id: createId(), name: 'KBank Platinum', issuer: 'KBank', last4: '1234', limitCents: 8000000, statementDay: 20, dueDay: 10, dueMonthOffset: 1, color: '#16a34a', isActive: true, createdAt: now, updatedAt: now };
  const scb: CreditCard = { id: createId(), name: 'SCB UP2ME', issuer: 'SCB', last4: '5678', limitCents: 5000000, statementDay: 25, dueDay: 15, dueMonthOffset: 1, color: '#7e22ce', isActive: true, createdAt: now, updatedAt: now };
  const rules: RecurringRule[] = [
    { id: createId(), name: 'เงินเดือน', type: 'INCOME', estimatedAmountCents: 3500000, dayOfMonth: 28, startDate: `${month}-01`, frequency: 'MONTHLY', categoryId: findCategory('รายได้'), paymentMethod: 'BANK', accountId: bank.id, isActive: true, necessity: 'ESSENTIAL', createdAt: now, updatedAt: now },
    { id: createId(), name: 'ค่าอินเทอร์เน็ต', type: 'EXPENSE', estimatedAmountCents: 65000, dayOfMonth: 5, startDate: `${month}-01`, frequency: 'MONTHLY', categoryId: findCategory('บ้าน'), paymentMethod: 'CREDIT_CARD', creditCardId: kbank.id, isActive: true, necessity: 'ESSENTIAL', createdAt: now, updatedAt: now },
    { id: createId(), name: 'ค่าโทรศัพท์', type: 'EXPENSE', estimatedAmountCents: 59900, dayOfMonth: 10, startDate: `${month}-01`, frequency: 'MONTHLY', categoryId: findCategory('Subscription'), paymentMethod: 'CREDIT_CARD', creditCardId: scb.id, isActive: true, necessity: 'ESSENTIAL', createdAt: now, updatedAt: now },
    { id: createId(), name: 'ค่าไฟ', type: 'EXPENSE', estimatedAmountCents: 120000, dayOfMonth: 18, startDate: `${month}-01`, frequency: 'MONTHLY', categoryId: findCategory('บ้าน'), paymentMethod: 'BANK', accountId: bank.id, isActive: true, necessity: 'ESSENTIAL', createdAt: now, updatedAt: now },
    { id: createId(), name: 'ค่าอาหารแมว', type: 'EXPENSE', estimatedAmountCents: 180000, dayOfMonth: 3, startDate: `${month}-01`, frequency: 'MONTHLY', categoryId: findCategory('สัตว์เลี้ยง'), paymentMethod: 'CREDIT_CARD', creditCardId: kbank.id, isActive: true, necessity: 'ESSENTIAL', createdAt: now, updatedAt: now }
  ];
  const purchaseDate = `${month}-07`;
  const billingMonth = calculateBillingMonth(purchaseDate, kbank.statementDay);
  const transactions: Transaction[] = [{
    id: createId(), name: 'ของใช้ในบ้าน', type: 'EXPENSE', amountCents: 129900, date: purchaseDate, monthKey: month,
    billingMonth, paymentMonth: calculatePaymentMonth(billingMonth, kbank.dueMonthOffset), categoryId: findCategory('บ้าน'),
    paymentMethod: 'CREDIT_CARD', creditCardId: kbank.id, status: 'PENDING', necessity: 'SHOULD_PAY', merchant: 'ห้างสรรพสินค้า', createdAt: now, updatedAt: now
  }];
  const makePlan = (name: string, cardId: string, total: number, terms: number, startOffset: number): { plan: InstallmentPlan; schedules: ReturnType<typeof generateInstallmentSchedules> } => {
    const id = createId(); const startMonth = addMonthsToKey(month, startOffset); const endMonth = calculateInstallmentEndMonth(startMonth, terms);
    const plan: InstallmentPlan = { id, name, fullPriceCents: total, financedAmountCents: total, downPaymentCents: 0, purchaseDate: `${month}-05`, creditCardId: cardId, categoryId: findCategory('ช้อปปิ้ง'), totalInstallments: terms, standardInstallmentCents: Math.floor(total / terms), startMonth, endMonth, interestCents: 0, feeCents: 0, status: 'ACTIVE', createdAt: now, updatedAt: now };
    return { plan, schedules: generateInstallmentSchedules({ installmentPlanId: id, totalAmountCents: total, totalInstallments: terms, startMonth }) };
  };
  const plan6 = makePlan('เครื่องใช้ไฟฟ้า', kbank.id, 1200000, 6, 0);
  const plan10 = makePlan('โทรศัพท์มือถือ', scb.id, 2599000, 10, 0);
  await db.transaction('rw', [db.accounts, db.creditCards, db.recurringRules, db.transactions, db.installmentPlans, db.installmentSchedules], async () => {
    await db.accounts.bulkAdd([bank, cash]); await db.creditCards.bulkAdd([kbank, scb]); await db.recurringRules.bulkAdd(rules); await db.transactions.bulkAdd(transactions);
    await db.installmentPlans.bulkAdd([plan6.plan, plan10.plan]); await db.installmentSchedules.bulkAdd([...plan6.schedules, ...plan10.schedules]);
  });
}
```

## `src/services/storageService.ts`

```ts
export async function requestPersistentStorage(): Promise<boolean> {
  if (!navigator.storage?.persist) return false;
  return navigator.storage.persist();
}

export async function isPersistentStorage(): Promise<boolean> {
  if (!navigator.storage?.persisted) return false;
  return navigator.storage.persisted();
}
```

## `src/tests/calculation.test.ts`

```ts
import { describe, expect, it } from 'vitest';
import type { CreditCard, InstallmentPlan, InstallmentSchedule, RecurringOccurrence, Transaction } from '../types/models';
import { calculateCreditCardStatement, calculateForecast, calculateMonthlySummary, countOverdueItems } from '../services/calculationService';

const now = new Date().toISOString();
const card: CreditCard = { id: crypto.randomUUID(), name: 'KBank', issuer: 'KBank', last4: '1234', limitCents: 10000000, statementDay: 20, dueDay: 10, dueMonthOffset: 1, color: '#000', isActive: true, createdAt: now, updatedAt: now };
const tx = (overrides: Partial<Transaction>): Transaction => ({ id: crypto.randomUUID(), name: 'รายการ', type: 'EXPENSE', amountCents: 10000, date: '2026-07-07', monthKey: '2026-07', paymentMethod: 'BANK', status: 'PENDING', necessity: 'ESSENTIAL', createdAt: now, updatedAt: now, ...overrides });
const occurrence = (overrides: Partial<RecurringOccurrence>): RecurringOccurrence => ({ id: crypto.randomUUID(), recurringRuleId: crypto.randomUUID(), monthKey: '2026-07', dueDate: '2026-07-10', plannedAmountCents: 5000, type: 'EXPENSE', paymentMethod: 'BANK', status: 'PENDING', createdAt: now, updatedAt: now, ...overrides });

describe('monthly calculations', () => {
  it('คำนวณรายรับ ภาระ และเงินคงเหลือ', () => {
    const summary = calculateMonthlySummary('2026-07', [tx({ type: 'INCOME', amountCents: 50000 }), tx({ amountCents: 10000 })], [occurrence({ plannedAmountCents: 5000 })], [], 'PAYMENT_MONTH');
    expect(summary.incomeCents).toBe(50000);
    expect(summary.totalObligationCents).toBe(15000);
    expect(summary.remainingCents).toBe(35000);
  });
  it('บัตรเครดิตนับตามเดือนชำระ ไม่ใช่เดือนซื้อ', () => {
    const purchase = tx({ paymentMethod: 'CREDIT_CARD', creditCardId: card.id, billingMonth: '2026-07', paymentMonth: '2026-08' });
    expect(calculateMonthlySummary('2026-07', [purchase], [], [], 'PAYMENT_MONTH').creditCardFullCents).toBe(0);
    expect(calculateMonthlySummary('2026-08', [purchase], [], [], 'PAYMENT_MONTH').creditCardFullCents).toBe(10000);
    expect(calculateMonthlySummary('2026-07', [purchase], [], [], 'PURCHASE_MONTH').creditCardFullCents).toBe(10000);
  });
  it('ไม่รับ statement payment มาคำนวณซ้ำ เพราะสรุปรับเฉพาะต้นทางค่าใช้จ่าย', () => {
    const purchase = tx({ paymentMethod: 'CREDIT_CARD', creditCardId: card.id, paymentMonth: '2026-07' });
    const summary = calculateMonthlySummary('2026-07', [purchase], [], [], 'PAYMENT_MONTH');
    expect(summary.totalObligationCents).toBe(10000);
  });
  it('คำนวณใบแจ้งยอดเฉพาะแผนผ่อนของบัตรนั้น', () => {
    const plan: InstallmentPlan = { id: crypto.randomUUID(), name: 'มือถือ', fullPriceCents: 30000, financedAmountCents: 30000, downPaymentCents: 0, purchaseDate: '2026-07-01', creditCardId: card.id, totalInstallments: 3, standardInstallmentCents: 10000, startMonth: '2026-07', endMonth: '2026-09', interestCents: 0, feeCents: 0, status: 'ACTIVE', createdAt: now, updatedAt: now };
    const schedule: InstallmentSchedule = { id: crypto.randomUUID(), installmentPlanId: plan.id, installmentNumber: 1, monthKey: '2026-07', amountCents: 10000, status: 'PENDING', createdAt: now, updatedAt: now };
    const statement = calculateCreditCardStatement(card, '2026-07', [tx({ paymentMethod: 'CREDIT_CARD', creditCardId: card.id, billingMonth: '2026-07', paymentMonth: '2026-08' })], [occurrence({ paymentMethod: 'CREDIT_CARD', creditCardId: card.id })], [schedule], [plan]);
    expect(statement.fullPaymentCents).toBe(10000);
    expect(statement.recurringCents).toBe(5000);
    expect(statement.installmentCents).toBe(10000);
    expect(statement.totalCents).toBe(25000);
    expect(statement.dueDate).toBe('2026-08-10');
  });
  it('คำนวณ forecast หลายเดือน', () => {
    const result = calculateForecast(['2026-07', '2026-08'], [tx({ type: 'INCOME', amountCents: 50000 }), tx({ paymentMethod: 'CREDIT_CARD', paymentMonth: '2026-08' })], [], [], 'PAYMENT_MONTH');
    expect(result).toHaveLength(2);
    expect(result[1]?.creditCardFullCents).toBe(10000);
  });
  it('ตรวจรายการเกินกำหนดและไม่นับรายการจ่ายแล้ว', () => {
    expect(countOverdueItems([tx({ date: '2020-01-01' }), tx({ date: '2020-01-01', status: 'PAID' })], [occurrence({ dueDate: '2020-01-01' })])).toBe(2);
  });
});
```

## `src/tests/date.test.ts`

```ts
import { describe, expect, it } from 'vitest';
import { addMonthsToKey, calculateBillingMonth, calculateDueDate, calculatePaymentMonth, clampDayInMonth } from '../utils/date';

describe('credit-card and month date logic', () => {
  it('ข้ามปีจากธันวาคมไปมกราคม', () => expect(addMonthsToKey('2026-12', 1)).toBe('2027-01'));
  it('ซื้อก่อนและในวันตัดรอบอยู่รอบเดิม', () => {
    expect(calculateBillingMonth('2026-07-07', 20)).toBe('2026-07');
    expect(calculateBillingMonth('2026-07-20', 20)).toBe('2026-07');
  });
  it('ซื้อหลังวันตัดรอบอยู่รอบถัดไป', () => expect(calculateBillingMonth('2026-07-21', 20)).toBe('2026-08'));
  it('คำนวณเดือนชำระข้ามปี', () => expect(calculatePaymentMonth('2026-12', 1)).toBe('2027-01'));
  it('ปรับวันครบกำหนดเมื่อเดือนไม่มีวันที่นั้น', () => {
    expect(calculateDueDate('2026-01', 31, 1)).toBe('2026-02-28');
    expect(calculateDueDate('2028-01', 31, 1)).toBe('2028-02-29');
  });
  it('รองรับวันตัดรอบ 28, 29, 30 และ 31', () => {
    expect(calculateBillingMonth('2026-02-28', 28)).toBe('2026-02');
    expect(calculateBillingMonth('2028-02-29', 29)).toBe('2028-02');
    expect(calculateBillingMonth('2026-04-30', 30)).toBe('2026-04');
    expect(calculateBillingMonth('2026-01-31', 31)).toBe('2026-01');
  });
  it('clamp วันกุมภาพันธ์ปีอธิกสุรทิน', () => expect(clampDayInMonth('2028-02', 31)).toBe('2028-02-29'));
});
```

## `src/tests/installment.test.ts`

```ts
import { describe, expect, it } from 'vitest';
import { calculateInstallmentEndMonth, calculateInstallmentRemaining, createInstallmentAmounts, generateInstallmentSchedules } from '../services/installmentService';

describe('installment logic', () => {
  it('กระจายยอดหารไม่ลงตัวและใส่เศษสตางค์ในงวดสุดท้าย', () => {
    expect(createInstallmentAmounts(10000, 3)).toEqual([3333, 3333, 3334]);
  });
  it('สร้างงวดข้ามปีและคำนวณเดือนสิ้นสุด', () => {
    const schedules = generateInstallmentSchedules({ installmentPlanId: crypto.randomUUID(), totalAmountCents: 10001, totalInstallments: 3, startMonth: '2026-12' });
    expect(schedules.map((item) => item.monthKey)).toEqual(['2026-12', '2027-01', '2027-02']);
    expect(schedules.at(-1)?.amountCents).toBe(3335);
    expect(calculateInstallmentEndMonth('2026-12', 3)).toBe('2027-02');
  });
  it('รองรับยอดแต่ละงวดเอง งวดแรกและงวดสุดท้ายต่างกัน', () => {
    const schedules = generateInstallmentSchedules({ installmentPlanId: crypto.randomUUID(), totalAmountCents: 10000, totalInstallments: 3, startMonth: '2026-01', customAmountsCents: [4000, 3000, 3000] });
    expect(schedules.map((item) => item.amountCents)).toEqual([4000, 3000, 3000]);
  });
  it('คำนวณยอดผ่อนคงเหลือ', () => {
    const schedules = generateInstallmentSchedules({ installmentPlanId: crypto.randomUUID(), totalAmountCents: 9000, totalInstallments: 3, startMonth: '2026-01' });
    schedules[0]!.status = 'PAID';
    expect(calculateInstallmentRemaining(schedules)).toEqual({ paidCents: 3000, remainingCents: 6000, paidCount: 1, remainingCount: 2 });
  });
});
```

## `src/tests/money.test.ts`

```ts
import { describe, expect, it } from 'vitest';
import { bahtToSatang, formatMoney, satangToBaht } from '../utils/money';

describe('money utilities', () => {
  it('แปลงบาทเป็นสตางค์โดยไม่เกิด floating point error', () => {
    expect(bahtToSatang(650.78)).toBe(65078);
    expect(bahtToSatang('1,234.56')).toBe(123456);
  });
  it('แปลงสตางค์เป็นบาท', () => expect(satangToBaht(65078)).toBe(650.78));
  it('format เงินไทยและซ่อนยอด', () => {
    expect(formatMoney(65078)).toContain('650.78');
    expect(formatMoney(65078, true)).toBe('••••••');
  });
});
```

## `src/tests/recurring.test.ts`

```ts
import { describe, expect, it } from 'vitest';
import type { RecurringRule } from '../types/models';
import { createRecurringOccurrence, recurringRuleOccursInMonth } from '../services/recurringService';

const baseRule: RecurringRule = {
  id: crypto.randomUUID(), name: 'ค่าใช้จ่าย', type: 'EXPENSE', estimatedAmountCents: 100000, dayOfMonth: 31,
  startDate: '2026-01-01', frequency: 'MONTHLY', paymentMethod: 'BANK', isActive: true, necessity: 'ESSENTIAL',
  createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
};
describe('recurring occurrence', () => {
  it('สร้างรายการเดือนกุมภาพันธ์และ clamp วันที่ 31', () => {
    const item = createRecurringOccurrence(baseRule, '2026-02');
    expect(item.dueDate).toBe('2026-02-28');
  });
  it('ทุก 3 เดือนเกิดเฉพาะเดือนที่ตรงรอบ', () => {
    const rule = { ...baseRule, frequency: 'EVERY_3_MONTHS' as const };
    expect(recurringRuleOccursInMonth(rule, '2026-04')).toBe(true);
    expect(recurringRuleOccursInMonth(rule, '2026-05')).toBe(false);
  });
  it('ไม่เกิดหลังวันที่สิ้นสุด', () => {
    const rule = { ...baseRule, endDate: '2026-06-30' };
    expect(recurringRuleOccursInMonth(rule, '2026-07')).toBe(false);
  });
});
```

## `src/types/backup.ts`

```ts
import type {
  Account,
  AppSettings,
  Category,
  CreditCard,
  InstallmentPlan,
  InstallmentSchedule,
  RecurringOccurrence,
  RecurringRule,
  StatementPayment,
  Transaction
} from './models';

export interface PayPlanBackup {
  backupVersion: 1;
  appVersion: string;
  exportedAt: string;
  settings: AppSettings[];
  accounts: Account[];
  creditCards: CreditCard[];
  categories: Category[];
  transactions: Transaction[];
  recurringRules: RecurringRule[];
  recurringOccurrences: RecurringOccurrence[];
  installmentPlans: InstallmentPlan[];
  installmentSchedules: InstallmentSchedule[];
  statementPayments: StatementPayment[];
}

export type ImportMode = 'MERGE' | 'REPLACE';
```

## `src/types/models.ts`

```ts
export type MonthKey = `${number}-${string}`;
export type ISODate = string;
export type ISODateTime = string;

export interface BaseEntity {
  id: string;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export type TransactionType = 'INCOME' | 'EXPENSE' | 'SAVING' | 'INVESTMENT';
export type PaymentMethod = 'CASH' | 'BANK' | 'EWALLET' | 'CREDIT_CARD';
export type TransactionStatus = 'PLANNED' | 'PENDING' | 'PAID' | 'PARTIAL' | 'OVERDUE' | 'SKIPPED' | 'CANCELLED';
export type NecessityLevel = 'ESSENTIAL' | 'SHOULD_PAY' | 'REDUCIBLE' | 'NON_ESSENTIAL';
export type AccountType = 'CASH' | 'BANK' | 'EWALLET';
export type RecurrenceFrequency = 'MONTHLY' | 'EVERY_2_MONTHS' | 'EVERY_3_MONTHS' | 'EVERY_6_MONTHS' | 'YEARLY';
export type InstallmentStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
export type InstallmentScheduleStatus = 'PENDING' | 'PAID' | 'PARTIAL' | 'OVERDUE' | 'SKIPPED';
export type StatementStatus = 'WAITING_STATEMENT' | 'PENDING' | 'PAID' | 'PARTIAL' | 'OVERDUE';
export type CalculationView = 'PAYMENT_MONTH' | 'PURCHASE_MONTH';

export interface AppSettings extends BaseEntity {
  ownerName: string;
  currency: 'THB';
  dateFormat: 'TH_SHORT' | 'TH_LONG';
  forecastStartMonth: MonthKey;
  forecastMonths: 12 | 24;
  themeMode: 'SYSTEM' | 'LIGHT' | 'DARK';
  hideAmounts: boolean;
  backupReminderDays: number;
  lastBackupAt?: ISODateTime;
  persistentStorageGranted?: boolean;
  calculationView: CalculationView;
  appVersion: string;
}

export interface Account extends BaseEntity {
  name: string;
  type: AccountType;
  bank?: string;
  initialBalanceCents: number;
  isActive: boolean;
  notes?: string;
}

export interface Category extends BaseEntity {
  name: string;
  icon: string;
  color: string;
  isActive: boolean;
  appliesTo: TransactionType[];
}

export interface CreditCard extends BaseEntity {
  name: string;
  issuer: string;
  last4: string;
  limitCents: number;
  statementDay: number;
  dueDay: number;
  dueMonthOffset: 0 | 1;
  color: string;
  isActive: boolean;
  notes?: string;
}

export interface Transaction extends BaseEntity {
  name: string;
  type: TransactionType;
  amountCents: number;
  date: ISODate;
  monthKey: MonthKey;
  billingMonth?: MonthKey;
  paymentMonth?: MonthKey;
  categoryId?: string;
  paymentMethod: PaymentMethod;
  accountId?: string;
  creditCardId?: string;
  status: TransactionStatus;
  necessity: NecessityLevel;
  merchant?: string;
  notes?: string;
  recurringOccurrenceId?: string;
}

export interface RecurringRule extends BaseEntity {
  name: string;
  type: TransactionType;
  estimatedAmountCents: number;
  dayOfMonth: number;
  startDate: ISODate;
  endDate?: ISODate;
  frequency: RecurrenceFrequency;
  categoryId?: string;
  paymentMethod: PaymentMethod;
  accountId?: string;
  creditCardId?: string;
  isActive: boolean;
  necessity: NecessityLevel;
  notes?: string;
}

export interface RecurringOccurrence extends BaseEntity {
  recurringRuleId: string;
  monthKey: MonthKey;
  dueDate: ISODate;
  plannedAmountCents: number;
  actualAmountCents?: number;
  type: TransactionType;
  categoryId?: string;
  paymentMethod: PaymentMethod;
  accountId?: string;
  creditCardId?: string;
  status: TransactionStatus;
  paidAt?: ISODate;
  notes?: string;
}

export interface InstallmentPlan extends BaseEntity {
  name: string;
  fullPriceCents: number;
  financedAmountCents: number;
  downPaymentCents: number;
  purchaseDate: ISODate;
  creditCardId: string;
  categoryId?: string;
  totalInstallments: number;
  standardInstallmentCents: number;
  startMonth: MonthKey;
  endMonth: MonthKey;
  interestCents: number;
  feeCents: number;
  status: InstallmentStatus;
  notes?: string;
}

export interface InstallmentSchedule extends BaseEntity {
  installmentPlanId: string;
  installmentNumber: number;
  monthKey: MonthKey;
  amountCents: number;
  status: InstallmentScheduleStatus;
  paidAt?: ISODate;
  notes?: string;
}

export interface StatementPayment extends BaseEntity {
  creditCardId: string;
  statementMonth: MonthKey;
  dueDate: ISODate;
  amountCents: number;
  paidAmountCents: number;
  status: StatementStatus;
  paidAt?: ISODate;
  accountId?: string;
  notes?: string;
}

export interface MonthlySummary {
  monthKey: MonthKey;
  incomeCents: number;
  recurringCents: number;
  generalExpenseCents: number;
  creditCardFullCents: number;
  installmentCents: number;
  savingCents: number;
  investmentCents: number;
  totalObligationCents: number;
  remainingCents: number;
  unpaidCount: number;
}

export interface CreditCardStatementSummary {
  creditCardId: string;
  statementMonth: MonthKey;
  dueDate: ISODate;
  fullPaymentCents: number;
  recurringCents: number;
  installmentCents: number;
  totalCents: number;
}
```

## `src/utils/date.ts`

```ts
import { addMonths, endOfMonth, format, isAfter, isBefore, isValid, parseISO, setDate, startOfMonth } from 'date-fns';
import { th } from 'date-fns/locale';
import type { ISODate, MonthKey } from '../types/models';

export function toMonthKey(date: Date): MonthKey {
  return format(date, 'yyyy-MM') as MonthKey;
}

export function todayBangkok(): ISODate {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date());
}

export function currentMonthKey(): MonthKey {
  return todayBangkok().slice(0, 7) as MonthKey;
}

export function monthKeyToDate(monthKey: MonthKey): Date {
  const date = parseISO(`${monthKey}-01T00:00:00`);
  if (!isValid(date)) throw new Error('เดือนรูปแบบไม่ถูกต้อง');
  return date;
}

export function addMonthsToKey(monthKey: MonthKey, count: number): MonthKey {
  return toMonthKey(addMonths(monthKeyToDate(monthKey), count));
}

export function compareMonthKeys(a: MonthKey, b: MonthKey): number {
  return a.localeCompare(b);
}

export function formatMonthThai(monthKey: MonthKey): string {
  return format(monthKeyToDate(monthKey), 'MMMM yyyy', { locale: th });
}

export function formatDateThai(dateString: string, long = false): string {
  const date = parseISO(dateString);
  return format(date, long ? 'd MMMM yyyy' : 'd MMM yy', { locale: th });
}

export function clampDayInMonth(monthKey: MonthKey, day: number): ISODate {
  const monthStart = startOfMonth(monthKeyToDate(monthKey));
  const maxDay = endOfMonth(monthStart).getDate();
  return format(setDate(monthStart, Math.min(Math.max(day, 1), maxDay)), 'yyyy-MM-dd');
}

export function calculateBillingMonth(purchaseDate: ISODate, statementDay: number): MonthKey {
  const date = parseISO(purchaseDate);
  const purchaseMonth = toMonthKey(date);
  return date.getDate() <= statementDay ? purchaseMonth : addMonthsToKey(purchaseMonth, 1);
}

export function calculatePaymentMonth(billingMonth: MonthKey, dueMonthOffset: 0 | 1): MonthKey {
  return addMonthsToKey(billingMonth, dueMonthOffset);
}

export function calculateDueDate(statementMonth: MonthKey, dueDay: number, dueMonthOffset: 0 | 1): ISODate {
  return clampDayInMonth(calculatePaymentMonth(statementMonth, dueMonthOffset), dueDay);
}

export function isDateOverdue(dueDate: ISODate, status: string, today = new Date()): boolean {
  if (['PAID', 'SKIPPED', 'CANCELLED'].includes(status)) return false;
  const due = parseISO(`${dueDate}T23:59:59`);
  return isBefore(due, today);
}

export function isMonthWithin(monthKey: MonthKey, startDate: ISODate, endDate?: ISODate): boolean {
  const month = monthKeyToDate(monthKey);
  const start = startOfMonth(parseISO(startDate));
  if (isBefore(month, start)) return false;
  if (!endDate) return true;
  return !isAfter(month, startOfMonth(parseISO(endDate)));
}
```

## `src/utils/id.ts`

```ts
export function createId(): string {
  return crypto.randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}
```

## `src/utils/labels.ts`

```ts
import type { NecessityLevel, PaymentMethod, TransactionStatus, TransactionType } from '../types/models';

export const transactionTypeLabels: Record<TransactionType, string> = {
  INCOME: 'รายรับ', EXPENSE: 'ค่าใช้จ่าย', SAVING: 'เงินออม', INVESTMENT: 'เงินลงทุน'
};
export const statusLabels: Record<TransactionStatus, string> = {
  PLANNED: 'วางแผนไว้', PENDING: 'รอชำระ', PAID: 'ชำระแล้ว', PARTIAL: 'ชำระบางส่วน', OVERDUE: 'เกินกำหนด', SKIPPED: 'ข้ามเดือนนี้', CANCELLED: 'ยกเลิก'
};
export const paymentMethodLabels: Record<PaymentMethod, string> = {
  CASH: 'เงินสด', BANK: 'บัญชีธนาคาร', EWALLET: 'E-Wallet', CREDIT_CARD: 'บัตรเครดิต'
};
export const necessityLabels: Record<NecessityLevel, string> = {
  ESSENTIAL: 'จำเป็น', SHOULD_PAY: 'ควรจ่าย', REDUCIBLE: 'ลดได้', NON_ESSENTIAL: 'ไม่จำเป็น'
};
```

## `src/utils/money.ts`

```ts
export function bahtToSatang(value: number | string): number {
  const normalized = typeof value === 'string' ? value.replace(/,/g, '').trim() : value;
  const amount = Number(normalized);
  if (!Number.isFinite(amount)) {
    throw new Error('จำนวนเงินไม่ถูกต้อง');
  }
  return Math.round((amount + Number.EPSILON) * 100);
}

export function satangToBaht(cents: number): number {
  if (!Number.isInteger(cents)) {
    throw new Error('จำนวนสตางค์ต้องเป็นจำนวนเต็ม');
  }
  return cents / 100;
}

export function formatMoney(cents: number, hide = false): string {
  if (hide) return '••••••';
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(satangToBaht(cents));
}
```

## `tailwind.config.ts`

```ts
import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      boxShadow: { card: '0 8px 30px rgba(15, 23, 42, 0.08)' },
      colors: { brand: { 50: '#f0fdfa', 100: '#ccfbf1', 500: '#14b8a6', 600: '#0d9488', 700: '#0f766e', 900: '#134e4a' } }
    }
  },
  plugins: []
} satisfies Config;
```

## `tsconfig.app.json`

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": false,
    "types": ["vite/client", "vite-plugin-pwa/react"]
  },
  "include": ["src"]
}
```

## `tsconfig.json`

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

## `tsconfig.node.json`

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "ES2023",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "Bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "strict": true
  },
  "include": ["vite.config.ts", "scripts/**/*.mjs"]
}
```

## `vercel.json`

```json
{
  "headers": [
    {
      "source": "/sw.js",
      "headers": [{ "key": "Cache-Control", "value": "no-cache" }]
    }
  ]
}
```

## `vite.config.ts`

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          database: ['dexie', 'dexie-react-hooks'],
          charts: ['recharts']
        }
      }
    }
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icons/*.png', 'icon-source.svg'],
      manifest: {
        name: 'PayPlan – Personal Expense & Installment Planner',
        short_name: 'PayPlan',
        description: 'แผนค่าใช้จ่าย บัตรเครดิต และรายการผ่อนแบบ Local-first',
        lang: 'th',
        theme_color: '#0f766e',
        background_color: '#f8fafc',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: './#/',
        scope: './',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: false
      },
      devOptions: { enabled: true }
    })
  ]
});
```

