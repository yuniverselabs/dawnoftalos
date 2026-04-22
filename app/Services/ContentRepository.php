<?php

declare(strict_types=1);

namespace App\Services;

final class ContentRepository
{
    private string $contentRoot;
    private array $config;
    private bool $loaded = false;
    /** @var array<int, array<string, mixed>> */
    private array $items = [];

    public function __construct(array $config)
    {
        $this->config = $config;
        $this->contentRoot = rtrim($config['content_root'], '/');
    }

    /** @return array<int, array<string, mixed>> */
    public function getAllPublishedContent(): array
    {
        $this->load();
        return $this->sortByPublishedDate(
            array_values(array_filter($this->items, static fn(array $item): bool => $item['status'] === 'published'))
        );
    }

    /** @return array<int, array<string, mixed>> */
    public function getAllByType(string $type): array
    {
        $this->load();
        $filtered = array_values(array_filter(
            $this->items,
            static fn(array $item): bool => $item['status'] === 'published' && $item['type'] === $type
        ));
        return $this->sortByPublishedDate($filtered);
    }

    /** @return array<int, array<string, mixed>> */
    public function getLatestByType(string $type, int $limit): array
    {
        return array_slice($this->getAllByType($type), 0, $limit);
    }

    /** @param array<string, mixed> $item
     *  @return array<int, array<string, mixed>>
     */
    public function getRelatedNewsForItem(array $item, int $limit = 3): array
    {
        $newsItems = $this->getAllByType('news');
        if ($newsItems === []) {
            return [];
        }

        $targetTags = array_map(static fn(string $tag): string => mb_strtolower(trim($tag)), $item['tags'] ?? []);
        $targetTagSet = array_values(array_filter($targetTags, static fn(string $tag): bool => $tag !== ''));
        $scored = [];

        foreach ($newsItems as $candidate) {
            if ($item['type'] === 'news' && $candidate['slug'] === $item['slug']) {
                continue;
            }

            if ($targetTagSet === []) {
                continue;
            }

            $candidateTags = array_map(static fn(string $tag): string => mb_strtolower(trim($tag)), $candidate['tags'] ?? []);
            $candidateTags = array_values(array_filter($candidateTags, static fn(string $tag): bool => $tag !== ''));
            $intersectionCount = count(array_intersect($targetTagSet, $candidateTags));
            if ($intersectionCount <= 0) {
                continue;
            }
            $candidate['_match_score'] = $intersectionCount;
            $scored[] = $candidate;
        }

        if ($scored !== []) {
            usort($scored, static function (array $a, array $b): int {
                $scoreCmp = ($b['_match_score'] <=> $a['_match_score']);
                if ($scoreCmp !== 0) {
                    return $scoreCmp;
                }
                return strcmp((string) $b['published_at'], (string) $a['published_at']);
            });

            return array_slice($scored, 0, $limit);
        }

        $fallback = array_values(array_filter($newsItems, static function (array $candidate) use ($item): bool {
            if ($item['type'] === 'news' && $candidate['slug'] === $item['slug']) {
                return false;
            }
            return true;
        }));

        return array_slice($fallback, 0, $limit);
    }

    /** @param array<string, mixed> $glossaryItem
     *  @return array<int, array<string, mixed>>
     */
    public function getRelatedArticlesForGlossary(array $glossaryItem, int $limit = 4): array
    {
        return $this->getRelatedNewsForItem($glossaryItem, $limit);
    }

    /** @return array<string, mixed>|null */
    public function findByTypeAndSlug(string $type, string $slug): ?array
    {
        $this->load();
        foreach ($this->items as $item) {
            if ($item['status'] !== 'published') {
                continue;
            }
            if ($item['type'] === $type && $item['slug'] === $slug) {
                return $item;
            }
        }
        return null;
    }

    /** @return array<string, mixed>|null */
    public function findPageBySlug(string $slug): ?array
    {
        return $this->findByTypeAndSlug('page', $slug);
    }

    /** @return array<int, array<string, mixed>> */
    public function getByTaxonomy(string $taxonomy, string $termSlug): array
    {
        $this->load();
        $field = $taxonomy === 'category' ? 'categories' : 'tags';
        $filtered = array_values(array_filter($this->items, function (array $item) use ($field, $termSlug): bool {
            if ($item['status'] !== 'published') {
                return false;
            }
            foreach ($item[$field] as $term) {
                if ($this->slugify($term) === $termSlug) {
                    return true;
                }
            }
            return false;
        }));

        return $this->sortByPublishedDate($filtered);
    }

    /** @return array<string, mixed>|null */
    public function getTaxonomyTerm(string $taxonomy, string $termSlug): ?array
    {
        $terms = $this->getTaxonomyIndex($taxonomy);
        return $terms[$termSlug] ?? null;
    }

    /** @return array<int, array<string, string>> */
    public function getSitemapEntries(): array
    {
        $this->load();
        $entries = [];
        foreach ($this->items as $item) {
            if ($item['status'] !== 'published') {
                continue;
            }
            $entries[] = [
                'url' => $item['url'],
                'lastmod' => $item['updated_at'] ?: $item['published_at'],
            ];
        }

        foreach (['category', 'tag'] as $taxonomy) {
            foreach ($this->getTaxonomyIndex($taxonomy) as $slug => $term) {
                $entries[] = [
                    'url' => '/' . $taxonomy . '/' . $slug . '/',
                    'lastmod' => date('Y-m-d'),
                ];
            }
        }

        return $entries;
    }

    private function load(): void
    {
        if ($this->loaded) {
            return;
        }

        $paths = ['pages' => 'page'];
        foreach (array_keys($this->config['post_types']) as $type) {
            $paths[$type] = $type;
        }

        foreach ($paths as $folder => $type) {
            $dir = $this->contentRoot . '/' . $folder;
            if (!is_dir($dir)) {
                continue;
            }

            $files = glob($dir . '/*.md');
            if (!is_array($files)) {
                continue;
            }

            foreach ($files as $file) {
                $item = $this->parseContentFile($file, $type);
                if ($item !== null) {
                    $this->items[] = $item;
                }
            }
        }

        $this->loaded = true;
    }

    /** @return array<string, mixed>|null */
    private function parseContentFile(string $file, string $defaultType): ?array
    {
        $raw = file_get_contents($file);
        if ($raw === false) {
            return null;
        }

        $metadata = [];
        $body = $raw;
        if (preg_match('/\A---\R(.*?)\R---\R?(.*)\z/s', $raw, $matches) === 1) {
            $metadata = $this->parseFrontMatter($matches[1]);
            $body = $matches[2];
        }

        $slug = $this->slugify($metadata['slug'] ?? pathinfo($file, PATHINFO_FILENAME));
        $type = strtolower((string) ($metadata['type'] ?? $defaultType));
        $excerpt = trim((string) ($metadata['excerpt'] ?? ''));
        if ($excerpt === '') {
            $excerpt = $this->createExcerpt($body);
        }

        $publishedAt = (string) ($metadata['published_at'] ?? date('Y-m-d'));
        $updatedAt = (string) ($metadata['updated_at'] ?? '');
        $categories = $this->normalizeTaxonomy($metadata['categories'] ?? []);
        $tags = $this->normalizeTaxonomy($metadata['tags'] ?? []);
        $title = trim((string) ($metadata['title'] ?? $slug));
        $image = $this->resolveImagePath(
            $type,
            $slug,
            $title,
            $tags,
            $categories,
            trim((string) ($metadata['image'] ?? ''))
        );
        $imageAlt = trim((string) ($metadata['image_alt'] ?? ($title . ' cover image')));

        return [
            'title' => $title,
            'slug' => $slug,
            'type' => $type,
            'status' => strtolower((string) ($metadata['status'] ?? 'published')),
            'excerpt' => $excerpt,
            'categories' => $categories,
            'tags' => $tags,
            'published_at' => $publishedAt,
            'updated_at' => $updatedAt,
            'seo_title' => trim((string) ($metadata['seo_title'] ?? '')),
            'seo_description' => trim((string) ($metadata['seo_description'] ?? '')),
            'image' => $image,
            'image_alt' => $imageAlt,
            'body' => trim($body),
            'html' => Markdown::toHtml($body),
            'url' => $type === 'page' ? '/' . $slug . '/' : '/' . $type . '/' . $slug . '/',
            'source_path' => $file,
        ];
    }

    /** @return array<string, mixed> */
    private function parseFrontMatter(string $frontMatter): array
    {
        $data = [];
        $lines = preg_split('/\R/', $frontMatter) ?: [];
        foreach ($lines as $line) {
            $line = trim($line);
            if ($line === '' || str_starts_with($line, '#')) {
                continue;
            }
            $parts = explode(':', $line, 2);
            if (count($parts) !== 2) {
                continue;
            }
            $key = trim($parts[0]);
            $value = trim($parts[1]);
            $data[$key] = $this->parseScalarValue($value);
        }

        return $data;
    }

    /** @return string|array<int, string>|bool */
    private function parseScalarValue(string $value): string|array|bool
    {
        if ($value === 'true') {
            return true;
        }
        if ($value === 'false') {
            return false;
        }
        if (preg_match('/^\[(.*)\]$/', $value, $matches) === 1) {
            $parts = array_map('trim', explode(',', $matches[1]));
            $parts = array_filter($parts, static fn(string $part): bool => $part !== '');
            return array_values(array_map(function (string $part): string {
                return trim($part, " \t\n\r\0\x0B\"'");
            }, $parts));
        }
        return trim($value, " \t\n\r\0\x0B\"'");
    }

    /** @param array<int, string>|string $terms */
    private function normalizeTaxonomy(array|string $terms): array
    {
        if (is_string($terms)) {
            $terms = array_map('trim', explode(',', $terms));
        }

        $clean = array_values(array_filter(array_map(static fn(string $term): string => trim($term), $terms)));
        sort($clean);
        return $clean;
    }

    /** @param array<int, string> $tags @param array<int, string> $categories */
    private function resolveImagePath(
        string $type,
        string $slug,
        string $title,
        array $tags,
        array $categories,
        string $configuredImage
    ): string {
        if ($configuredImage !== '') {
            return $configuredImage;
        }

        $base = '/assets/images/royalty-free/';
        $haystack = mb_strtolower($slug . ' ' . $title . ' ' . implode(' ', $tags) . ' ' . implode(' ', $categories));

        if ($type === 'news') {
            if ($this->containsAny($haystack, ['safety', 'guardrail', 'red teaming', 'risk', 'ethic'])) {
                return $base . 'news-safety.jpg';
            }
            if ($this->containsAny($haystack, ['automation', 'workflow', 'operations', 'agent'])) {
                return $base . 'news-automation.jpg';
            }
            if ($this->containsAny($haystack, ['research', 'benchmark', 'paper', 'discovery'])) {
                return $base . 'news-research.jpg';
            }
            if ($this->containsAny($haystack, ['enterprise', 'platform', 'adoption', 'team'])) {
                return $base . 'news-enterprise.jpg';
            }
            if ($this->containsAny($haystack, ['image', 'visual', 'creative', 'multimodal'])) {
                return $base . 'news-creative.jpg';
            }
            return $base . $this->pickFromPool($slug, [
                'news-general.jpg',
                'news-enterprise.jpg',
                'news-research.jpg',
                'news-automation.jpg',
            ]);
        }

        if ($type === 'tutorial') {
            if ($this->containsAny($haystack, ['office', 'meeting', 'document', 'operations'])) {
                return $base . 'tutorial-office.jpg';
            }
            if ($this->containsAny($haystack, ['image', 'illustration', 'creative', 'design', 'visual'])) {
                return $base . 'tutorial-creative.jpg';
            }
            if ($this->containsAny($haystack, ['developer', 'coding', 'code', 'software'])) {
                return $base . 'tutorial-developer.jpg';
            }
            if ($this->containsAny($haystack, ['research', 'literature', 'analysis'])) {
                return $base . 'tutorial-research.jpg';
            }
            if ($this->containsAny($haystack, ['medical', 'health'])) {
                return $base . 'tutorial-medical.jpg';
            }
            return $base . 'tutorial-operations.jpg';
        }

        if ($type === 'tools') {
            if ($this->containsAny($haystack, ['writing', 'draft', 'presentation', 'content'])) {
                return $base . 'tools-writing.jpg';
            }
            if ($this->containsAny($haystack, ['coding', 'developer', 'software', 'programming'])) {
                return $base . 'tools-coding.jpg';
            }
            if ($this->containsAny($haystack, ['image', 'design', 'creative'])) {
                return $base . 'tools-image.jpg';
            }
            if ($this->containsAny($haystack, ['spreadsheet', 'data', 'analytics'])) {
                return $base . 'tools-data.jpg';
            }
            if ($this->containsAny($haystack, ['support', 'customer', 'service'])) {
                return $base . 'tools-support.jpg';
            }
            if ($this->containsAny($haystack, ['automation', 'workflow', 'operations'])) {
                return $base . 'tools-automation.jpg';
            }
            if ($this->containsAny($haystack, ['research', 'citation', 'knowledge'])) {
                return $base . 'tools-research.jpg';
            }
            if ($this->containsAny($haystack, ['video', 'editing', 'short-form'])) {
                return $base . 'tools-video.jpg';
            }
            return $base . $this->pickFromPool($slug, [
                'tools-writing.jpg',
                'tools-coding.jpg',
                'tools-data.jpg',
                'tools-automation.jpg',
            ]);
        }

        return $base . $this->pickFromPool($slug, [
            'generic-tech-1.jpg',
            'generic-tech-2.jpg',
            'generic-tech-3.jpg',
        ]);
    }

    /** @param array<int, string> $values */
    private function containsAny(string $haystack, array $values): bool
    {
        foreach ($values as $value) {
            if ($value !== '' && str_contains($haystack, $value)) {
                return true;
            }
        }
        return false;
    }

    /** @param array<int, string> $pool */
    private function pickFromPool(string $seed, array $pool): string
    {
        if ($pool === []) {
            return 'generic-tech-1.jpg';
        }
        $index = abs(crc32($seed)) % count($pool);
        return $pool[$index];
    }

    private function slugify(string $text): string
    {
        $text = strtolower(trim($text));
        $text = preg_replace('/[^a-z0-9]+/', '-', $text) ?? '';
        return trim($text, '-') ?: 'item';
    }

    private function createExcerpt(string $body): string
    {
        $plain = trim(preg_replace('/\s+/', ' ', strip_tags($body)) ?? '');
        return mb_substr($plain, 0, 160) . (mb_strlen($plain) > 160 ? '…' : '');
    }

    /** @param array<int, array<string, mixed>> $items */
    private function sortByPublishedDate(array $items): array
    {
        usort($items, static function (array $a, array $b): int {
            return strcmp((string) $b['published_at'], (string) $a['published_at']);
        });
        return $items;
    }

    /** @return array<string, array<string, mixed>> */
    private function getTaxonomyIndex(string $taxonomy): array
    {
        $field = $taxonomy === 'category' ? 'categories' : 'tags';
        $index = [];
        foreach ($this->items as $item) {
            if ($item['status'] !== 'published') {
                continue;
            }
            foreach ($item[$field] as $term) {
                $slug = $this->slugify($term);
                if (!isset($index[$slug])) {
                    $index[$slug] = [
                        'slug' => $slug,
                        'name' => $term,
                        'count' => 0,
                    ];
                }
                $index[$slug]['count']++;
            }
        }
        uasort($index, static fn(array $a, array $b): int => strcmp($a['name'], $b['name']));
        return $index;
    }
}
