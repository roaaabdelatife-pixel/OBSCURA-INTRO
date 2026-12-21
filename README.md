# OBSCURA — Part 02: Cinematic Video & Sound Production

> **OBSCURA — Every Detail Has a Story.**

حزمة الإنتاج السينمائي والصوتي الكاملة (فيديوهات 1080p Full HD مضغوطة للويب `H.264 / BT.709 / AAC +faststart` ومكتبة صوتية موحدة `MP3 128kbps`) متوافقة مع الهوية البصرية لمشروع **OBSCURA** (`#09111D`, `#D6AC66`, `#F5E8CF`).

---

## هيكل الملفات (Repository Structure)

### 01 — Opening Scene (`01_Opening_Scene/`)
| الملف | المدة | الوصف |
|---|---|---|
| `OBSCURA_Opening_16s.mp4` | `16.5s` | مشهد البداية السينمائي المكثّف (صمت ومطر وساعة حائط -> فتح درج المكتب -> وضع الملف وختم `CLASSIFIED — OBS-001` -> فتح الرسالة القديمة وظهور النص الإنجليزي والعربي -> صوت القفل القديم وظهور شعار `OBSCURA` وزر `ENTER THE ARCHIVE`) |
| `OBSCURA_Opening_Short_5s.mp4` | `5.5s` | Intro مختصر للدخول في المرات التالية (فتح القفل + شعار `OBSCURA` بتأثير ذهبي هادئ + `ENTER THE ARCHIVE`) |
| `../فديو الافتتاحيه.mp4` | `29.6s` | النسخة المطوّلة الكاملة للمشهد الافتتاحي (مؤثرات صوتية وموسيقى) |

### 02 — The Archivist (`02_The_Archivist/`)
4 مقاطع سينمائية قصيرة (`6.5s` لكل مقطع) لشخصية **أمين الأرشيف** بدون كشف الهوية مع مؤثر حضور غامض:
- `archivist_01_expected_early.mp4` — «كنت أتوقع وصولك مبكراً.»
- `archivist_02_dont_trust.mp4` — «لا تثق بكل ما تقرأه.»
- `archivist_03_file_mismatch.mp4` — «هناك شيء في هذا الملف لا يتطابق.»
- `archivist_04_truth_not_as_seems.mp4` — «الحقيقة ليست دائماً كما تبدو.»

### 03 — Sound Identity (`03_Sound_Identity/`)
مكتبة صوتية موحدة وجاهزة للتحكم المنفصل (`Background Music` / `Sound Effects` / `Master Volume` / `Mute`):

**Background Music (`BGM/` — مقاطع `32s` قابلة للتكرار السلس `Seamless Loop`):**
- `bgm_01_ambient_mystery.mp3` — Ambient Mystery
- `bgm_02_dark_detective.mp3` — Dark Detective Atmosphere
- `bgm_03_psychological_suspense.mp3` — Psychological Suspense
- `bgm_04_cinematic_tension.mp3` — Soft Cinematic Tension

**Sound Effects (`SFX/` — 11 مؤثراً صوتياً خفيفاً للويب):**
- `sfx_01_rain_loop.mp3` — صوت المطر (Loop)
- `sfx_02_clock_tick_chime.mp3` — دقات الساعة القديمة
- `sfx_03_drawer_open.mp3` — فتح درج المكتب الخشبي
- `sfx_04_page_turn.mp3` — تقليب / فتح الأوراق
- `sfx_05_file_place_wood.mp3` — وضع الملف على الخشب
- `sfx_06_stamp_seal.mp3` — صوت الختم الأرشيفي
- `sfx_07_clue_discovered.mp3` — صوت اكتشاف دليل جديد
- `sfx_08_case_transition.mp3` — صوت الانتقال بين القضايا
- `sfx_09_door_open.mp3` — صوت فتح باب الأرشيف
- `sfx_10_lock_unlock.mp3` — صوت فتح القفل القديم
- `sfx_11_archivist_appear.mp3` — مؤثر ظهور أمين الأرشيف

### 04 — Case Completion (`04_Case_Completion/`)
- `OBSCURA_Case_Closed_Full.mp4` (`12.0s`) — التسلسل الكامل: تهدئة الإضاءة -> الملف بالمنتصف -> ختم `CASE CLOSED` -> تقرير التحقيق (النتيجة، الأدلة، الدقة، التلميحات، التقييم) -> رسالة أمين الأرشيف «أحسنت... لكن هذه لم تكن القضية الوحيدة.»
- `OBSCURA_Case_Closed_Clean.mp4` (`9.5s`) — نسخة نظيفة بدون أرقام ثابتة (لتركيب أرقام النتيجة الحقيقية من الموقع كـ HTML Overlay فوقها) + رسالة أمين الأرشيف الختامية.

### 05 — Cinematic Case Transitions (`05_Case_Transitions/`)
مشاهد انتقالية قصيرة (`5.0s` لكل مشهد) بأجواء وصوتيات مخصصة لكل قضية:
- `transition_01_clocks.mp4` — `OBS-H01` سر صانع الساعات (تروس نحاسية + دقات ورنين ساعة قديمة)
- `transition_02_observatory.mp4` — `OBS-M02` منتصف الليل في المرصد (قبة المرصد الليلية + صوت الرياح)
- `transition_03_museum.mp4` — `OBS-H02` اختفاء القيّم — قاعة المتحف (قاعة متحف مظلمة + صدى خطوات على الرخام)

### 06 — Audio & Cinematic Effects Interactive Suite (`06_Audio_Visual_Suite/`)
حزمة المؤثرات الصوتية والبصرية التفاعلية الكاملة مع صفحة المعاينة:
- `preview.html` + `Open-Preview.cmd` — صفحة المعاينة التفاعلية لتجربة جميع الأصوات والحركات ونظام التحكم في الصوت.
- `js/obscura-audio.js` — نظام التحكم الموحد في الصوت (`Master`, `BGM`, `SFX`, `Character Voice`, `Mute All`, `localStorage`, Fade, Anti-Spam).
- `js/obscura-effects.js` + `css/obscura-fx.css` — الحركات التفاعلية المتزامنة (وميض المصباح، الكتابة التدريجية، لحظة اكتشاف الدليل، ختم `CASE CLOSED`، المشهد الافتتاحي، وظهور أمين الأرشيف).
- `audio/` — صوت المطر والرياح (`ambient/`)، 6 أصوات ورقية (`paper/`)، 5 أجواء موسيقية (`bgm/`)، 4 جمل بصوت أمين الأرشيف الرجالي (`voice/`)، و12 مؤثراً تفاعلياً (`sfx/`).
- `video/` + `assets/` — المشاهد السينمائية والصور اللازمة للمعاينة المستقلة.

### 07 — Case Introductions (`07_Case_Intros/`)
مقدمات سينمائية صامتة (8 ثوانٍ، `1920×1080` `16:9`، بدون مسار صوتي) لكل قضية:
- `OBS-H04_The_Thirteenth_File_Intro.mp4` (`8.0s` — صامت) — مقدمة قضية **OBS-H04: The Thirteenth File / الملف الثالث عشر**.
- `OBS-M01_The_Forged_Signature_Intro.mp4` (`8.0s` — صامت) — مقدمة قضية **OBS-M01: The Forged Signature / التوقيع المزور**.
- `OBS-M02_Midnight_at_the_Observatory_Intro.mp4` (`8.0s` — صامت) — مقدمة قضية **OBS-M02: Midnight at the Observatory / منتصف الليل في المرصد**.

---

## ملاحظات الدمج في الموقع
- يراعى توفير زر **SKIP** تفاعلي (HTML Overlay) فوق الفيديوهات وتخزين `localStorage` لعدم إجبار اللاعب على مشاهدة المشهد الكامل في كل دخول.
- يبدأ تشغيل الصوت بعد أول تفاعل للمستخدم مراعاةً لقيود Autoplay في المتصفحات، مع حفظ إعدادات الصوت (`BGM`, `SFX`, `Master`, `Mute`) محلياً.
