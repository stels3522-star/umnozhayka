import type { Metadata } from "next";
import Link from "next/link";

import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Публичная оферта — Умножай-ка",
  description:
    "Публичная оферта сервиса «Умножай-ка»: условия подписки, стоимость, оплата, возврат средств и реквизиты исполнителя.",
  path: "/offer",
  keywords: [
    "публичная оферта",
    "условия подписки",
    "оплата",
    "Умножай-ка",
  ],
});

const publishedAt = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "Europe/Moscow",
}).format(new Date());

export default function OfferPage() {
  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-purple-100 via-pink-50 to-yellow-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/"
          className="inline-flex min-h-touch items-center gap-2 text-purple-700 font-bold hover:text-purple-900 mb-6"
        >
          ← На главную
        </Link>

        <div className="bg-white rounded-3xl border-4 border-purple-300 shadow-2xl p-5 sm:p-8 md:p-12">
          <h1 className="font-display font-black text-2xl sm:text-4xl md:text-5xl text-purple-800 mb-8 break-words">
            Публичная оферта
          </h1>

          <div className="prose prose-lg max-w-none text-gray-800 space-y-6">
            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                1. Общие положения
              </h2>
              <p>
                Настоящий документ является официальным предложением (публичной
                офертой) ИП Радченкова Игоря Владимировича (ИНН 501300212900,
                ОГРНИП 326508100498442), именуемого в дальнейшем «Исполнитель»,
                заключить договор на оказание услуг по предоставлению доступа к
                образовательному сервису «Умножай-ка» (далее — Сервис) на
                условиях, изложенных ниже.
              </p>
              <p>
                В соответствии с п. 2 ст. 437 ГК РФ данный документ является
                публичной офертой, и в случае принятия изложенных ниже условий
                физическое лицо (родитель или законный представитель ребёнка),
                производящее оплату услуг, становится Заказчиком.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                2. Предмет договора
              </h2>
              <p>
                Исполнитель обязуется предоставить Заказчику доступ к
                образовательному Сервису «Умножай-ка» — интерактивной платформе
                для изучения таблицы умножения детьми в возрасте 7-10 лет, а
                Заказчик обязуется оплатить эти услуги.
              </p>
              <p>Услуги включают:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Доступ к обучающим материалам (острова умножения ×2–×9)</li>
                <li>Адаптивную систему тренировки с фокусом на ошибках</li>
                <li>
                  Игровые элементы (битвы с драконом, звёзды, достижения)
                </li>
                <li>Подсказки от виртуального наставника Алёны</li>
                <li>Родительский кабинет с аналитикой прогресса</li>
                <li>Офлайн-режим (PWA)</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                3. Стоимость и порядок оплаты
              </h2>
              <p>
                <strong>3.1.</strong> Острова ×2 и ×3 доступны бесплатно
                навсегда с момента регистрации.
              </p>
              <p>
                <strong>3.2.</strong> Доступ к островам ×4–×9 и остальным
                платным функциям Сервиса предоставляется при наличии
                действующей месячной или годовой подписки.
              </p>
              <p>
                <strong>3.3.</strong> Стоимость месячной подписки составляет{" "}
                <strong>149 (сто сорок девять) рублей</strong>, годовой —{" "}
                <strong>990 (девятьсот девяносто) рублей</strong>.
              </p>
              <p>
                <strong>3.4.</strong> Оплата производится безналичным расчётом
                через платёжную систему ЮKassa на сайте Исполнителя.
              </p>
              <p>
                <strong>3.5.</strong> Подписка активируется автоматически после
                подтверждения оплаты: месячная действует 30 (тридцать)
                календарных дней, годовая — 365 (триста шестьдесят пять)
                календарных дней.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                4. Права и обязанности сторон
              </h2>
              <p>
                <strong>4.1. Исполнитель обязуется:</strong>
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Обеспечить доступ к Сервису в течение срока подписки</li>
                <li>
                  Обеспечить сохранность персональных данных в соответствии с
                  152-ФЗ
                </li>
                <li>
                  Не передавать данные третьим лицам, кроме случаев,
                  предусмотренных законом
                </li>
                <li>Технически поддерживать работоспособность Сервиса</li>
              </ul>

              <p className="mt-4">
                <strong>4.2. Заказчик обязуется:</strong>
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Предоставить достоверные данные при регистрации</li>
                <li>Своевременно оплачивать услуги</li>
                <li>Не передавать учётные данные третьим лицам</li>
                <li>Использовать Сервис в личных, некоммерческих целях</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                5. Ответственность сторон
              </h2>
              <p>
                <strong>5.1.</strong> Исполнитель не несёт ответственности за
                временные технические сбои, не зависящие от него.
              </p>
              <p>
                <strong>5.2.</strong> Исполнитель не несёт ответственности за
                результаты обучения — они зависят от регулярности и качества
                занятий ребёнка.
              </p>
              <p>
                <strong>5.3.</strong> Заказчик несёт ответственность за
                сохранность учётных данных и действия, совершённые с их
                использованием.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                6. Возврат средств
              </h2>
              <p>
                <strong>6.1.</strong> Заказчик вправе потребовать возврат
                средств в течение 14 (четырнадцати) календарных дней с момента
                оплаты, если услуги не были фактически оказаны (доступ к
                Сервису не предоставлялся по техническим причинам).
              </p>
              <p>
                <strong>6.2.</strong> Возврат не производится, если Заказчик
                использовал Сервис более 7 дней после оплаты.
              </p>
              <p>
                <strong>6.3.</strong> Для оформления возврата необходимо
                направить запрос на email: project1975@list.ru
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                7. Расторжение договора
              </h2>
              <p>
                <strong>7.1.</strong> Заказчик может отказаться от продления
                подписки в любой момент — доступ сохранится до конца
                оплаченного периода.
              </p>
              <p>
                <strong>7.2.</strong> Исполнитель вправе расторгнуть договор в
                случае нарушения Заказчиком условий оферты.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                8. Прочие условия
              </h2>
              <p>
                <strong>8.1.</strong> Оферта вступает в силу с момента её
                размещения на Сайте и действует до момента её отзыва
                Исполнителем.
              </p>
              <p>
                <strong>8.2.</strong> Исполнитель вправе вносить изменения в
                оферту. Новая редакция вступает в силу с момента публикации на
                Сайте.
              </p>
              <p>
                <strong>8.3.</strong> По всем вопросам, не урегулированным
                офертой, стороны руководствуются законодательством Российской
                Федерации.
              </p>
            </section>

            <section className="space-y-4 mt-12 pt-6 border-t-2 border-purple-200">
              <h2 className="font-display font-bold text-2xl text-purple-700 mb-4">
                Реквизиты Исполнителя
              </h2>
              <div className="bg-purple-50 rounded-2xl p-6 border-2 border-purple-200 space-y-2">
                <p>
                  <strong>ИП Радченков Игорь Владимирович</strong>
                </p>
                <p>ИНН: 501300212900</p>
                <p>ОГРНИП: 326508100498442</p>
                <p>
                  Email:{" "}
                  <a
                    href="mailto:project1975@list.ru"
                    className="inline-flex min-h-touch items-center text-purple-700 underline font-bold"
                  >
                    project1975@list.ru
                  </a>
                </p>
              </div>
              <p className="text-gray-600 mt-6">
                <strong>Дата публикации:</strong> {publishedAt}
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
