<?php

declare(strict_types=1);

namespace App\Services;

final class SearchService
{
    /**
     * @param array<int, array<string, mixed>> $items
     * @return array<int, array<string, mixed>>
     */
    public function search(array $items, string $query): array
    {
        $terms = array_values(array_filter(preg_split('/\s+/', mb_strtolower(trim($query))) ?: []));
        if ($terms === []) {
            return [];
        }

        $results = [];
        foreach ($items as $item) {
            $score = $this->scoreItem($item, $terms);
            if ($score <= 0) {
                continue;
            }
            $item['_score'] = $score;
            $results[] = $item;
        }

        usort($results, static function (array $a, array $b): int {
            $scoreSort = ($b['_score'] <=> $a['_score']);
            if ($scoreSort !== 0) {
                return $scoreSort;
            }
            return strcmp((string) $b['published_at'], (string) $a['published_at']);
        });

        return $results;
    }

    /** @param array<string, mixed> $item @param array<int, string> $terms */
    private function scoreItem(array $item, array $terms): int
    {
        $title = mb_strtolower((string) ($item['title'] ?? ''));
        $excerpt = mb_strtolower((string) ($item['excerpt'] ?? ''));
        $body = mb_strtolower((string) ($item['body'] ?? ''));
        $categories = mb_strtolower(implode(' ', $item['categories'] ?? []));
        $tags = mb_strtolower(implode(' ', $item['tags'] ?? []));

        $score = 0;
        $matchedTerms = 0;

        foreach ($terms as $term) {
            $termMatched = false;
            if (str_contains($title, $term)) {
                $score += 10;
                $termMatched = true;
            }
            if (str_contains($excerpt, $term)) {
                $score += 5;
                $termMatched = true;
            }
            if (str_contains($body, $term)) {
                $score += 3;
                $termMatched = true;
            }
            if (str_contains($categories, $term)) {
                $score += 4;
                $termMatched = true;
            }
            if (str_contains($tags, $term)) {
                $score += 4;
                $termMatched = true;
            }
            if ($termMatched) {
                $matchedTerms++;
            }
        }

        if ($matchedTerms === count($terms) && $matchedTerms > 1) {
            $score += 10;
        }

        return $score;
    }
}
