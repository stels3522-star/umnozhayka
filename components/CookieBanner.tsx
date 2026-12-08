'use client'

import { useEffect, useState } from 'react'

import Link from 'next/link'

export default function CookieBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem('cookieConsent')
    if (!consent) {
      // Показываем баннер через 1 секунду после загрузки
      const timer = setTimeout(() => setVisible(true), 1000)
      return () => clearTimeout(timer)
    }
  }, [])

  const accept = () => {
    localStorage.setItem('cookieConsent', 'accepted')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 max-h-[70dvh] overflow-y-auto border-t-4 border-purple-400 bg-white/95 p-4 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl backdrop-blur-sm">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-4">
        <div className="flex-1 text-sm md:text-base">
          <p className="font-display font-bold text-gray-900 mb-1">
            🍪 Мы используем cookie
          </p>
          <p className="text-gray-700">
            Чтобы сайт работал правильно и запоминал ваш прогресс.
            Продолжая использовать сайт, вы соглашаетесь с{' '}
            <Link
              href="/privacy"
              className="inline-flex min-h-touch items-center text-purple-700 underline font-bold hover:text-purple-900"
            >
              Политикой конфиденциальности
            </Link>
            .
          </p>
        </div>
        <button
          onClick={accept}
          className="bg-purple-700 text-white font-black min-h-touch px-8 py-3 rounded-2xl shadow-lg hover:bg-purple-800 transition-colors whitespace-nowrap"
        >
          Понятно
        </button>
      </div>
    </div>
  )
}
