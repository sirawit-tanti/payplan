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
