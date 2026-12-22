// Draft privacy policy and terms. They describe what the app really does today; a lawyer must check them before launch.
// "{contact}" is replaced by NEXT_PUBLIC_CONTACT_EMAIL, or by a note that it is still missing.
export type LegalText = { title: string; lead: string; sections: { h: string; p: string[] }[] }
type Lang = 'en' | 'uz' | 'ru'

export const privacy: Record<Lang, LegalText> = {
  en: {
    title: 'Privacy policy',
    lead: 'What Lingora knows about you, why, and how to remove it.',
    sections: [
      { h: 'Who is responsible', p: ['[Name and address of the operator: to be completed before launch]', 'Contact: {contact}'] },
      { h: 'What we store', p: ['Account: your name, email and a protected form of your password. If you sign in with Google, we receive your name and email from Google.', 'Learning settings: your level, goals, study time, first language and time zone.', 'Learning record: your answers, lessons, word reviews, test results, XP and study time.', 'What you write: tutor conversations and texts from the writing lab and exam papers.', 'Speaking practice: only counts, such as how many words were recognised. Lingora does not store your voice or the words you said, also when you talk to Max.', 'If you use friends or the league: your nickname, friend list and league places.'] },
      { h: 'Why we use it', p: ['To run your account, choose your next exercises, show your progress and keep the service safe. We also count totals, such as active learners per day. We do not sell your data and show no advertising.'] },
      { h: 'Speech recognition', p: ['When you speak, your own browser turns speech into text. Some browsers, such as Chrome, send the sound to their maker for this. Their privacy rules apply to that step.'] },
      { h: 'AI features', p: ['The AI tutor, writing feedback and Smart Max are optional and only for people aged 18 or over who agree. Then the text you write in them, and recordings of your voice when you talk to Smart Max, are sent to the Google Gemini API. We use its free version: Google may use them to improve its products, and people may read or hear them. We do not add your name or email. Do not write personal or secret things there.', 'You can withdraw your agreement in Settings. We cannot delete copies that Google already has.'] },
      { h: 'Who helps us', p: ['Supabase stores the database and accounts. Vercel hosts the site. Google provides the AI features and Google sign-in if you use them. These companies may process data outside your country.'] },
      { h: 'What other learners see', p: ['Nothing, unless you choose a nickname. Friends you accept see your nickname, streak and XP this week. A league group sees your nickname and XP this week.'] },
      { h: 'Cookies', p: ['We use only the cookies needed to keep you signed in and remember your language. Your light or dark theme is saved in your browser. There are no tracking cookies.'] },
      { h: 'How long we keep it', p: ['Until you delete it. You can delete conversations and texts one by one, or your whole account in Settings. Deleting the account removes your record at once. Backup copies at our providers may remain for a limited time. A count of AI requests stays, without any link to you.'] },
      { h: 'Your rights', p: ['In Settings you can correct your details, download a copy of your data and delete your account. For anything else, write to the contact above.'] },
      { h: 'Children', p: ['If you are under 16, ask a parent or guardian before you create an account. The AI features are not for anyone under 18. [Age rules to be checked by a lawyer]'] },
      { h: 'Changes', p: ['If this policy changes in an important way, we will say so in the app before the change applies.'] },
    ],
  },
  uz: {
    title: 'Maxfiylik siyosati',
    lead: 'Lingora siz haqingizda nimani biladi, nima uchun va uni qanday oʻchirish mumkin.',
    sections: [
      { h: 'Kim javobgar', p: ['[Operator nomi va manzili: ishga tushirishdan oldin toʻldiriladi]', 'Aloqa: {contact}'] },
      { h: 'Nimalarni saqlaymiz', p: ['Hisob: ismingiz, email va parolning himoyalangan shakli. Google orqali kirsangiz, ism va emailni Googledan olamiz.', 'Oʻqish sozlamalari: daraja, maqsadlar, oʻqish vaqti, ona tili va vaqt mintaqasi.', 'Oʻqish natijalari: javoblar, darslar, soʻz takrorlash, test natijalari, XP va oʻqish vaqti.', 'Yozganlaringiz: tutor bilan suhbatlar, yozish laboratoriyasi va imtihon testlaridagi matnlar.', 'Gapirish mashqlari: faqat sonlar, masalan nechta soʻz tanilgani. Lingora ovozingizni ham, aytgan soʻzlaringizni ham saqlamaydi, Max bilan gaplashganda ham.', 'Doʻstlar yoki ligadan foydalansangiz: taxallus, doʻstlar roʻyxati va liga oʻrinlari.'] },
      { h: 'Nima uchun ishlatamiz', p: ['Hisobingizni yuritish, keyingi mashqlarni tanlash, natijani koʻrsatish va xizmat xavfsizligi uchun. Kunlik faol oʻquvchilar kabi umumiy sonlarni ham hisoblaymiz. Ma’lumotlaringizni sotmaymiz va reklama koʻrsatmaymiz.'] },
      { h: 'Nutqni tanish', p: ['Gapirganingizda nutqni matnga oʻz brauzeringiz aylantiradi. Chrome kabi ba’zi brauzerlar buning uchun ovozni oʻz ishlab chiqaruvchisiga yuboradi. Bu bosqichda ularning maxfiylik qoidalari amal qiladi.'] },
      { h: 'AI imkoniyatlari', p: ['AI tutor, yozma ish tahlili va aqlli Max ixtiyoriy va faqat rozi boʻlgan 18 yoshdan katta odamlar uchun. Shunda u yerda yozgan matningiz va aqlli Max bilan gaplashgandagi ovoz yozuvlaringiz Google Gemini API’ga yuboriladi. Biz uning bepul turidan foydalanamiz: Google ularni mahsulotlarini yaxshilash uchun ishlatishi, odamlar ularni oʻqishi yoki eshitishi mumkin. Biz ism yoki emailingizni qoʻshmaymiz. U yerda shaxsiy yoki maxfiy narsalarni yozmang.', 'Rozilikni Sozlamalarda qaytarib olishingiz mumkin. Googleda bor nusxalarni biz oʻchira olmaymiz.'] },
      { h: 'Bizga kim yordam beradi', p: ['Supabase ma’lumotlar bazasi va hisoblarni saqlaydi. Vercel saytni joylashtiradi. Google AI imkoniyatlari va Google orqali kirishni ta’minlaydi, agar ulardan foydalansangiz. Bu kompaniyalar ma’lumotlarni mamlakatingizdan tashqarida qayta ishlashi mumkin.'] },
      { h: 'Boshqa oʻquvchilar nimani koʻradi', p: ['Taxallus tanlamasangiz, hech narsani. Siz qabul qilgan doʻstlar taxallus, davomiylik va shu haftadagi XPni koʻradi. Liga guruhi taxallus va shu haftadagi XPni koʻradi.'] },
      { h: 'Cookie fayllari', p: ['Faqat tizimda qolishingiz va tilni eslab qolish uchun kerakli cookie’lardan foydalanamiz. Yorugʻ yoki qorongʻi mavzu brauzeringizda saqlanadi. Kuzatuvchi cookie yoʻq.'] },
      { h: 'Qancha saqlaymiz', p: ['Siz oʻchirguningizcha. Suhbat va matnlarni bittalab yoki butun hisobni Sozlamalarda oʻchirishingiz mumkin. Hisob oʻchirilganda natijalaringiz darhol yoʻqoladi. Xizmat koʻrsatuvchilardagi zaxira nusxalar cheklangan muddat qolishi mumkin. AI soʻrovlari soni sizga bogʻlanmagan holda qoladi.'] },
      { h: 'Huquqlaringiz', p: ['Sozlamalarda ma’lumotlarni tuzatish, nusxasini yuklab olish va hisobni oʻchirish mumkin. Boshqa masalada yuqoridagi manzilga yozing.'] },
      { h: 'Bolalar', p: ['16 yoshdan kichik boʻlsangiz, hisob ochishdan oldin ota-onangiz yoki vasiyingizdan soʻrang. AI imkoniyatlari 18 yoshdan kichiklar uchun emas. [Yosh qoidalarini yurist tekshiradi]'] },
      { h: 'Oʻzgarishlar', p: ['Siyosat muhim darajada oʻzgarsa, kuchga kirishidan oldin ilovada xabar beramiz.'] },
    ],
  },
  ru: {
    title: 'Политика конфиденциальности',
    lead: 'Что Lingora знает о вас, зачем и как это удалить.',
    sections: [
      { h: 'Кто отвечает', p: ['[Название и адрес оператора: заполнить до запуска]', 'Связь: {contact}'] },
      { h: 'Что мы храним', p: ['Аккаунт: имя, email и защищённая форма пароля. При входе через Google мы получаем от Google имя и email.', 'Настройки учёбы: уровень, цели, время занятий, родной язык и часовой пояс.', 'Учебные данные: ответы, уроки, повторения слов, результаты тестов, XP и время занятий.', 'Ваши тексты: беседы с репетитором, работы из лаборатории письма и экзаменационных заданий.', 'Говорение: только числа, например сколько слов распознано. Lingora не хранит ни голос, ни сказанные слова, в том числе в разговоре с Максом.', 'Если вы пользуетесь друзьями или лигой: ник, список друзей и места в лиге.'] },
      { h: 'Зачем это нужно', p: ['Чтобы вести аккаунт, подбирать упражнения, показывать прогресс и защищать сервис. Мы также считаем общие числа, например активных учеников в день. Мы не продаём данные и не показываем рекламу.'] },
      { h: 'Распознавание речи', p: ['Когда вы говорите, речь в текст превращает ваш браузер. Некоторые браузеры, например Chrome, отправляют для этого звук своему разработчику. На этом шаге действуют его правила конфиденциальности.'] },
      { h: 'Функции AI', p: ['AI-репетитор, разбор текстов и умный Макс необязательны и доступны только согласившимся людям от 18 лет. Тогда написанный там текст и записи вашего голоса в разговоре с умным Максом отправляются в Google Gemini API. Мы используем бесплатную версию: Google может использовать их для улучшения своих продуктов, и люди могут их прочитать или прослушать. Имя и email мы не добавляем. Не пишите там личного и секретного.', 'Согласие можно отозвать в настройках. Копии, которые уже есть у Google, мы удалить не можем.'] },
      { h: 'Кто нам помогает', p: ['Supabase хранит базу данных и аккаунты. Vercel размещает сайт. Google обеспечивает функции AI и вход через Google, если вы ими пользуетесь. Эти компании могут обрабатывать данные за пределами вашей страны.'] },
      { h: 'Что видят другие ученики', p: ['Ничего, если вы не выбрали ник. Принятые вами друзья видят ник, серию и XP за неделю. Группа лиги видит ник и XP за неделю.'] },
      { h: 'Cookie', p: ['Мы используем только cookie, нужные для входа и запоминания языка. Светлая или тёмная тема хранится в вашем браузере. Следящих cookie нет.'] },
      { h: 'Сколько мы храним данные', p: ['Пока вы их не удалите. Беседы и тексты можно удалить по одному, а весь аккаунт — в настройках. При удалении аккаунта учебные данные исчезают сразу. Резервные копии у наших поставщиков могут сохраняться ограниченное время. Число запросов к AI остаётся без связи с вами.'] },
      { h: 'Ваши права', p: ['В настройках можно исправить данные, скачать их копию и удалить аккаунт. По другим вопросам пишите по адресу выше.'] },
      { h: 'Дети', p: ['Если вам меньше 16 лет, спросите родителя или опекуна, прежде чем создавать аккаунт. Функции AI не предназначены для тех, кому нет 18. [Возрастные правила проверит юрист]'] },
      { h: 'Изменения', p: ['О важных изменениях мы сообщим в приложении до того, как они вступят в силу.'] },
    ],
  },
}

export const terms: Record<Lang, LegalText> = {
  en: {
    title: 'Terms of use',
    lead: 'The rules for using Lingora, in plain words.',
    sections: [
      { h: 'The service', p: ['Lingora helps you learn English. It is run by [name of the operator: to be completed before launch]. Contact: {contact}', 'It is free at the moment. If paid parts are added later, you will never be charged without agreeing first.'] },
      { h: 'Your account', p: ['Use your own email, keep your password secret and use one account. If you are under 16, you need permission from a parent or guardian. You can delete your account at any time in Settings.'] },
      { h: 'Results are estimates', p: ['Levels and scores in Lingora are practice estimates. They are not an official CEFR certificate or an exam result.', 'Lingora is not connected with IELTS or its owners. The practice papers are our own.'] },
      { h: 'AI can be wrong', p: ['AI answers and corrections can contain mistakes. Do not rely on them for important decisions. AI features are only for people aged 18 or over, have daily limits and may be unavailable.'] },
      { h: 'Fair use', p: ['Do not try to break the service, copy its content in bulk, use scripts to earn XP, or choose rude or misleading nicknames. We may replace such a nickname or close an account that harms others.'] },
      { h: 'Content', p: ['Lessons, texts and questions belong to Lingora. You may use them for your own learning. What you write stays yours; you allow us to store and process it to run the service.'] },
      { h: 'Availability', p: ['We work to keep Lingora correct and available, but cannot promise that it never fails. [Limits of liability and governing law: to be completed by a lawyer]'] },
      { h: 'Changes', p: ['If these terms change in an important way, we will say so in the app first.'] },
    ],
  },
  uz: {
    title: 'Foydalanish shartlari',
    lead: 'Lingoradan foydalanish qoidalari, oddiy soʻzlar bilan.',
    sections: [
      { h: 'Xizmat', p: ['Lingora ingliz tilini oʻrganishga yordam beradi. Uni [operator nomi: ishga tushirishdan oldin toʻldiriladi] yuritadi. Aloqa: {contact}', 'Hozircha u bepul. Keyinchalik pulli qismlar qoʻshilsa, roziligingizsiz hech qachon pul olinmaydi.'] },
      { h: 'Hisobingiz', p: ['Oʻz emailingizdan foydalaning, parolni sir saqlang va bitta hisob oching. 16 yoshdan kichik boʻlsangiz, ota-ona yoki vasiy ruxsati kerak. Hisobni istalgan payt Sozlamalarda oʻchirishingiz mumkin.'] },
      { h: 'Natijalar taxminiy', p: ['Lingoradagi daraja va ballar mashq uchun taxminiy baho. Ular rasmiy CEFR sertifikati yoki imtihon natijasi emas.', 'Lingora IELTS yoki uning egalari bilan bogʻliq emas. Mashq testlari oʻzimizniki.'] },
      { h: 'AI xato qilishi mumkin', p: ['AI javoblari va tuzatishlarida xato boʻlishi mumkin. Muhim qarorlarda ularga tayanmang. AI imkoniyatlari faqat 18 yoshdan kattalar uchun, kunlik cheklovga ega va ishlamay qolishi mumkin.'] },
      { h: 'Halol foydalanish', p: ['Xizmatni buzishga urinmang, materiallarni ommaviy koʻchirmang, XP yigʻish uchun skript ishlatmang, qoʻpol yoki aldamchi taxallus tanlamang. Bunday taxallusni almashtirishimiz yoki boshqalarga zarar yetkazgan hisobni yopishimiz mumkin.'] },
      { h: 'Materiallar', p: ['Darslar, matnlar va savollar Lingoraga tegishli. Ulardan oʻzingiz oʻqish uchun foydalanishingiz mumkin. Yozganlaringiz sizniki boʻlib qoladi; xizmat ishlashi uchun ularni saqlash va qayta ishlashga ruxsat berasiz.'] },
      { h: 'Ishlash kafolati', p: ['Lingora toʻgʻri va uzluksiz ishlashi uchun harakat qilamiz, lekin hech qachon uzilmasligiga va’da bera olmaymiz. [Javobgarlik chegarasi va amaldagi qonun: yurist toʻldiradi]'] },
      { h: 'Oʻzgarishlar', p: ['Shartlar muhim darajada oʻzgarsa, avval ilovada xabar beramiz.'] },
    ],
  },
  ru: {
    title: 'Условия использования',
    lead: 'Правила Lingora простыми словами.',
    sections: [
      { h: 'Сервис', p: ['Lingora помогает учить английский. Оператор: [название: заполнить до запуска]. Связь: {contact}', 'Сейчас сервис бесплатный. Если позже появятся платные части, деньги никогда не спишут без вашего согласия.'] },
      { h: 'Ваш аккаунт', p: ['Используйте свой email, храните пароль в тайне и заводите один аккаунт. Если вам меньше 16 лет, нужно разрешение родителя или опекуна. Удалить аккаунт можно в любой момент в настройках.'] },
      { h: 'Результаты приблизительны', p: ['Уровни и баллы в Lingora — учебная оценка. Это не официальный сертификат CEFR и не результат экзамена.', 'Lingora не связана с IELTS и его владельцами. Тренировочные задания составлены нами.'] },
      { h: 'AI может ошибаться', p: ['В ответах и исправлениях AI бывают ошибки. Не полагайтесь на них в важных решениях. Функции AI доступны только с 18 лет, имеют дневные лимиты и могут быть недоступны.'] },
      { h: 'Честное использование', p: ['Не пытайтесь нарушить работу сервиса, массово копировать материалы, набирать XP скриптами и выбирать грубые или обманные ники. Такой ник мы можем заменить, а аккаунт, который вредит другим, закрыть.'] },
      { h: 'Материалы', p: ['Уроки, тексты и вопросы принадлежат Lingora. Вы можете использовать их для своей учёбы. Написанное вами остаётся вашим; вы разрешаете хранить и обрабатывать это для работы сервиса.'] },
      { h: 'Доступность', p: ['Мы стараемся, чтобы Lingora работала верно и без перерывов, но не можем обещать, что сбоев не будет. [Пределы ответственности и применимое право: заполнит юрист]'] },
      { h: 'Изменения', p: ['О важных изменениях условий мы сначала сообщим в приложении.'] },
    ],
  },
}
