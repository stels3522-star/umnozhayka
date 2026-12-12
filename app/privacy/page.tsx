import type { Metadata } from "next";
import Link from "next/link";

import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Политика конфиденциальности — Умножай-ка",
  description:
    "Политика конфиденциальности сервиса «Умножай-ка»: обработка персональных данных в соответствии с 152-ФЗ, включая данные несовершеннолетних.",
  path: "/privacy",
  keywords: [
    "политика конфиденциальности",
    "персональные данные",
    "152-ФЗ",
    "Умножай-ка",
  ],
});

const lastUpdated = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "Europe/Moscow",
}).format(new Date());

export default function PrivacyPage() {
  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-purple-100 via-pink-50 to-yellow-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Кнопка назад */}
        <Link
          href="/"
          className="inline-flex min-h-touch items-center gap-2 text-purple-700 font-bold hover:text-purple-900 mb-6"
        >
          ← На главную
        </Link>

        <div className="bg-white rounded-3xl border-4 border-purple-300 shadow-2xl p-5 sm:p-8 md:p-12">
          <h1 className="font-display font-black text-2xl sm:text-4xl md:text-5xl text-purple-800 mb-8 break-words">
            Политика конфиденциальности
          </h1>

          <div className="prose prose-lg max-w-none text-gray-800 space-y-6">
            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                1. Общие положения
              </h2>
              <p>
                Настоящая Политика конфиденциальности (далее — Политика)
                разработана в соответствии с Федеральным законом от 27.07.2006
                № 152-ФЗ «О персональных данных» и определяет порядок обработки
                персональных данных пользователей сайта «Умножай-ка» (далее —
                Сайт).
              </p>
              <p>
                Оператор персональных данных: ИП Радченков Игорь Владимирович
                (ИНН 501300212900, ОГРНИП 326508100498442).
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                2. Какие данные мы собираем
              </h2>
              <p>Мы обрабатываем следующие категории данных:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <strong>Данные родителя:</strong> имя, адрес электронной почты
                </li>
                <li>
                  <strong>Данные ребёнка:</strong> имя, возраст, прогресс
                  обучения (результаты упражнений)
                </li>
                <li>
                  <strong>Технические данные:</strong> cookie-файлы, IP-адрес,
                  тип браузера
                </li>
              </ul>
              <p className="mt-4">
                Мы <strong>не собираем</strong> паспортные данные, данные о
                местоположении, фотографии и иную избыточную информацию.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                3. Особенности обработки данных детей
              </h2>
              <p>
                Сайт предназначен для детей в возрасте от 7 до 10 лет. Обработка
                персональных данных несовершеннолетних осуществляется{" "}
                <strong>только с согласия их законных представителей</strong>{" "}
                (родителей или опекунов).
              </p>
              <p>
                Регистрируясь на Сайте, родитель подтверждает, что даёт согласие
                на обработку персональных данных своего ребёнка в целях
                обеспечения образовательного процесса.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                4. Цели обработки данных
              </h2>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  Создание и ведение личного кабинета родителя и профиля ребёнка
                </li>
                <li>
                  Сохранение прогресса обучения и результатов упражнений
                </li>
                <li>Предоставление доступа к платному контенту по подписке</li>
                <li>
                  Отправка уведомлений о прогрессе (с согласия родителя)
                </li>
                <li>Улучшение работы Сайта</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                5. Хранение данных
              </h2>
              <p>
                Персональные данные обрабатываются и хранятся{" "}
                <strong>на территории Российской Федерации</strong> в
                соответствии с требованиями ч. 5 ст. 18 Федерального закона
                № 152-ФЗ.
              </p>
              <p>
                Данные хранятся в течение срока действия подписки и 30 дней
                после её окончания, после чего удаляются, если родитель не
                запросил их сохранение.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                6. Передача данных третьим лицам
              </h2>
              <p>
                Мы <strong>не передаём</strong> персональные данные третьим
                лицам, за исключением случаев:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  Обработка платежей через платёжного агента (ЮKassa) — только
                  данные, необходимые для оплаты
                </li>
                <li>Требования законодательства РФ</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                7. Cookie-файлы
              </h2>
              <p>
                Сайт использует файлы cookie для работы, авторизации и
                аналитики. Продолжая использовать сайт, пользователь соглашается
                с обработкой cookie в соответствии с настоящей политикой.
                Пользователь может отключить cookie в настройках браузера, что
                может ограничить функциональность сайта.
              </p>
              <p>Сайт использует cookie-файлы для:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Идентификации пользователя (session cookie)</li>
                <li>
                  Сохранения настроек (например, включение/выключение звуков)
                </li>
                <li>Запоминания согласия на использование cookie</li>
              </ul>
              <p className="mt-4">
                Пользователь может отключить cookie в настройках браузера, но
                это может повлиять на работу Сайта.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                8. Аналитика и файлы cookie
              </h2>
              <p>
                Для улучшения работы сайта и анализа посещаемости мы используем
                сервис веб-аналитики Яндекс.Метрика (ООО «Яндекс», 123112, г.
                Москва, ул. Тестовская, д. 10). Яндекс.Метрика использует файлы
                cookie и собирает обезличенные данные о посещениях сайта,
                включая IP-адрес, тип браузера, операционную систему, источник
                перехода и действия пользователя на сайте. Эти данные
                обрабатываются в соответствии с политикой конфиденциальности
                Яндекса (
                <a
                  href="https://yandex.ru/legal/confidential/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-700 underline font-bold"
                >
                  https://yandex.ru/legal/confidential/
                </a>
                ). Оператор не передаёт третьим лицам персональные данные,
                собираемые Метрикой, кроме данных, обрабатываемых самим
                сервисом. Пользователь может отключить сбор данных Метрикой
                через настройки браузера (отключение файлов cookie) или сервис
                <a
                  href="https://yandex.ru/support/metrika/general/opt-out.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-700 underline font-bold"
                >
                  {" "}
                  https://yandex.ru/support/metrika/general/opt-out.html
                </a>
                .
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                9. Права пользователя
              </h2>
              <p>Родитель (законный представитель) вправе:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Получить информацию об обработке персональных данных</li>
                <li>Требовать уточнения, блокирования или удаления данных</li>
                <li>Отозвать согласие на обработку данных</li>
                <li>Обжаловать действия оператора в Роскомнадзор</li>
              </ul>
              <p className="mt-4">
                Для реализации прав направляйте запрос на email:
                <a
                  href="mailto:project1975@list.ru"
                  className="inline-flex min-h-touch items-center text-purple-700 underline font-bold"
                >
                  {" "}
                  project1975@list.ru
                </a>
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                10. Безопасность данных
              </h2>
              <p>
                Оператор принимает необходимые организационные и технические
                меры для защиты персональных данных от неправомерного или
                случайного доступа, уничтожения, изменения, блокирования,
                копирования и распространения.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-purple-700 mt-8 mb-4">
                11. Изменения Политики
              </h2>
              <p>
                Оператор вправе вносить изменения в настоящую Политику. Новая
                редакция вступает в силу с момента её размещения на Сайте.
              </p>
            </section>

            <div className="space-y-4 mt-12 pt-6 border-t-2 border-purple-200">
              <p className="text-gray-600">
                <strong>Дата последнего обновления:</strong> {lastUpdated}
              </p>
              <p className="text-gray-600 mt-2">
                <strong>Контакты оператора:</strong> ИП Радченков И.В., email:
                project1975@list.ru
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
