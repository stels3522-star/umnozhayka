'use client'

import Image from 'next/image'
import Link from 'next/link'

export default function Footer() {
  return (
    <footer
      aria-label="Подвал сайта"
      className="bg-gradient-to-r from-purple-900 via-purple-800 to-pink-800 pb-[env(safe-area-inset-bottom)] text-white mt-12"
    >
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Логотип и описание */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Image
                src="/logo.png"
                alt="Умножай-ка — логотип"
                width={40}
                height={40}
                loading="lazy"
                unoptimized
                className="h-10 w-10 object-contain"
              />
              <span className="font-display font-bold text-xl">Умножай-ка</span>
            </div>
            <p className="text-purple-200 text-sm">
              Изучение таблицы умножения в игровой форме для детей 7-10 лет.
            </p>
          </div>

          {/* Ссылки */}
          <div>
            <h2 className="font-display font-bold text-lg mb-3">Информация</h2>
            <ul className="space-y-2 text-purple-200 text-sm">
              <li>
                <Link
                  href="/privacy"
                  className="inline-flex min-h-touch items-center hover:text-white transition-colors"
                >
                  Политика конфиденциальности
                </Link>
              </li>
              <li>
                <Link
                  href="/offer"
                  className="inline-flex min-h-touch items-center hover:text-white transition-colors"
                >
                  Публичная оферта
                </Link>
              </li>
            </ul>
          </div>

          {/* Контакты */}
          <div>
            <h2 className="font-display font-bold text-lg mb-3">Контакты</h2>
            <ul className="space-y-2 text-purple-200 text-sm">
              <li>ИП Радченков И.В.</li>
              <li>ИНН 501300212900</li>
              <li>ОГРНИП 326508100498442</li>
              <li>
                <a
                  href="mailto:project1975@list.ru"
                  className="inline-flex min-h-touch items-center hover:text-white transition-colors"
                >
                  project1975@list.ru
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-purple-700 mt-6 pt-6 text-center text-purple-300 text-xs">
          <p>© {new Date().getFullYear()} «Умножай-ка». Все права защищены.</p>
          <p className="mt-1">
            Данные обрабатываются и хранятся на территории Российской Федерации.
          </p>
          <p className="mt-3">
            От создателей —{" "}
            <a
              href="https://darkzone35.ru"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-touch items-center font-bold text-purple-200 underline decoration-purple-500 underline-offset-4 hover:text-white transition-colors"
            >
              Уютные рецепты: что приготовить из того, что есть
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
