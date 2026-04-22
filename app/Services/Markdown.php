<?php

declare(strict_types=1);

namespace App\Services;

final class Markdown
{
    public static function toHtml(string $markdown): string
    {
        $lines = preg_split('/\R/', trim($markdown)) ?: [];
        $html = [];
        $inList = false;

        foreach ($lines as $line) {
            $line = rtrim($line);
            if ($line === '') {
                if ($inList) {
                    $html[] = '</ul>';
                    $inList = false;
                }
                continue;
            }

            if (preg_match('/^\s*-\s+(.+)$/', $line, $matches) === 1) {
                if (!$inList) {
                    $html[] = '<ul>';
                    $inList = true;
                }
                $html[] = '<li>' . self::inline($matches[1]) . '</li>';
                continue;
            }

            if ($inList) {
                $html[] = '</ul>';
                $inList = false;
            }

            if (preg_match('/^###\s+(.+)$/', $line, $matches) === 1) {
                $html[] = '<h3>' . self::inline($matches[1]) . '</h3>';
                continue;
            }
            if (preg_match('/^##\s+(.+)$/', $line, $matches) === 1) {
                $html[] = '<h2>' . self::inline($matches[1]) . '</h2>';
                continue;
            }
            if (preg_match('/^#\s+(.+)$/', $line, $matches) === 1) {
                $html[] = '<h1>' . self::inline($matches[1]) . '</h1>';
                continue;
            }

            $html[] = '<p>' . self::inline($line) . '</p>';
        }

        if ($inList) {
            $html[] = '</ul>';
        }

        return implode("\n", $html);
    }

    private static function inline(string $text): string
    {
        $safe = htmlspecialchars($text, ENT_QUOTES, 'UTF-8');
        $safe = preg_replace_callback(
            '/\[(.*?)\]\(((?:https?:\/\/|\/)[^\s)]+)\)/',
            static function (array $matches): string {
                $label = $matches[1];
                $href = $matches[2];
                if (str_starts_with($href, '/')) {
                    return '<a href="' . $href . '">' . $label . '</a>';
                }
                return '<a href="' . $href . '" target="_blank" rel="noopener noreferrer">' . $label . '</a>';
            },
            $safe
        ) ?? $safe;
        $safe = preg_replace('/\*\*(.*?)\*\*/', '<strong>$1</strong>', $safe) ?? $safe;
        $safe = preg_replace('/\*(.*?)\*/', '<em>$1</em>', $safe) ?? $safe;
        $safe = preg_replace('/`([^`]+)`/', '<code>$1</code>', $safe) ?? $safe;
        return $safe;
    }
}
