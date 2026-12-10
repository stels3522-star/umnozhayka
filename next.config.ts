import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  /**
   * Динамические страницы по умолчанию стримят metadata в body.
   * Блокирующий режим для всех агентов держит title/description
   * в head — это важно для валидности HTML и SEO-краулеров.
   */
  htmlLimitedBots: /.*/,
  images: {
    // Современные форматы для next/image: меньше байт при том же качестве.
    formats: ["image/avif", "image/webp"],
    // Внешних изображений в проекте нет; локальные PNG оптимизируются Next.
    remotePatterns: [],
  },
};

export default nextConfig;
