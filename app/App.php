<?php

declare(strict_types=1);

namespace App;

use App\Services\ContentRepository;
use App\Services\SearchService;

final class App
{
    private array $config;
    private ContentRepository $repository;
    private SearchService $searchService;

    public function __construct(array $config)
    {
        $this->config = $config;
        $this->repository = new ContentRepository($config);
        $this->searchService = new SearchService();
    }

    public function run(): void
    {
        $path = trim((string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH), '/');

        if ($path === 'sitemap.xml') {
            $this->renderSitemap();
            return;
        }

        if ($path === 'robots.txt') {
            $this->renderRobots();
            return;
        }

        if ($path === 'feed.xml') {
            $this->renderFeed();
            return;
        }

        if ($path === '') {
            $latestNews = $this->repository->getLatestByType('news', 10);
            $highlights = [];
            foreach (array_keys($this->config['post_types']) as $type) {
                if ($type === 'news') {
                    continue;
                }
                $highlights[$type] = $this->repository->getLatestByType($type, 3);
            }

            $this->render('home', [
                'meta' => [
                    'title' => $this->config['site_name'],
                    'description' => $this->config['default_meta_description'],
                    'canonical' => $this->absoluteUrl('/'),
                    'type' => 'website',
                    'image' => $this->absoluteUrl((string) $this->config['default_social_image']),
                    'keywords' => 'AI news, AI glossary, AI tools, AI trends, AI workflows',
                    'schema' => [
                        '@context' => 'https://schema.org',
                        '@type' => 'WebSite',
                        'name' => $this->config['site_name'],
                        'url' => $this->absoluteUrl('/'),
                        'potentialAction' => [
                            '@type' => 'SearchAction',
                            'target' => $this->absoluteUrl('/search?q={search_term_string}'),
                            'query-input' => 'required name=search_term_string',
                        ],
                    ],
                ],
                'latestNews' => $latestNews,
                'highlights' => $highlights,
            ]);
            return;
        }

        if ($path === 'search') {
            $query = trim((string) ($_GET['q'] ?? ''));
            $results = [];
            if ($query !== '') {
                $results = $this->searchService->search(
                    $this->repository->getAllPublishedContent(),
                    $query
                );
            }

            $this->render('search', [
                'meta' => [
                    'title' => $query !== '' ? 'Search: ' . $query : 'Search',
                    'description' => 'Search across AI news, glossary entries, and resources.',
                    'canonical' => $this->absoluteUrl('/search' . ($query !== '' ? '?q=' . urlencode($query) : '')),
                    'type' => 'website',
                    'image' => $this->absoluteUrl((string) $this->config['default_social_image']),
                    'robots' => 'noindex,follow',
                ],
                'query' => $query,
                'results' => $results,
            ]);
            return;
        }

        if (preg_match('#^(category|tag)/([a-z0-9-]+)/?$#i', $path, $matches) === 1) {
            $taxonomy = strtolower($matches[1]);
            $termSlug = strtolower($matches[2]);
            $items = $this->repository->getByTaxonomy($taxonomy, $termSlug);
            $term = $this->repository->getTaxonomyTerm($taxonomy, $termSlug);

            if ($term === null) {
                $this->renderNotFound();
                return;
            }

            $this->render('taxonomy', [
                'meta' => [
                    'title' => ucfirst($taxonomy) . ': ' . $term['name'],
                    'description' => 'Browse ' . $taxonomy . ' archive for ' . $term['name'] . '.',
                    'canonical' => $this->absoluteUrl('/' . $taxonomy . '/' . $termSlug . '/'),
                    'type' => 'website',
                    'image' => $this->absoluteUrl((string) $this->config['default_social_image']),
                ],
                'taxonomy' => $taxonomy,
                'term' => $term,
                'items' => $items,
            ]);
            return;
        }

        if (preg_match('#^([a-z0-9-]+)/([a-z0-9-]+)/?$#i', $path, $matches) === 1) {
            $type = strtolower($matches[1]);
            $slug = strtolower($matches[2]);
            if (array_key_exists($type, $this->config['post_types'])) {
                $item = $this->repository->findByTypeAndSlug($type, $slug);
                if ($item !== null) {
                    if ($type === 'glossary') {
                        $relatedNews = $this->repository->getRelatedNewsForItem($item, 3);
                        $this->render('glossary-single', [
                            'meta' => [
                                'title' => $item['seo_title'] ?: $item['title'],
                                'description' => $item['seo_description'] ?: ($item['excerpt'] ?: $this->config['default_meta_description']),
                                'canonical' => $this->absoluteUrl($item['url']),
                                'type' => 'article',
                                'image' => $this->absoluteUrl((string) $this->config['default_social_image']),
                                'schema' => $this->schemaForItem($item),
                            ],
                            'item' => $item,
                            'relatedNews' => $relatedNews,
                        ]);
                        return;
                    }
                    $relatedNews = [];
                    if (in_array($type, ['news', 'tutorial', 'tools'], true)) {
                        $relatedNews = $this->repository->getRelatedNewsForItem($item, 3);
                    }
                    $this->render('single', [
                        'meta' => [
                            'title' => $item['seo_title'] ?: $item['title'],
                            'description' => $item['seo_description'] ?: ($item['excerpt'] ?: $this->config['default_meta_description']),
                            'canonical' => $this->absoluteUrl($item['url']),
                            'type' => 'article',
                            'image' => $this->absoluteUrl((string) $this->config['default_social_image']),
                            'schema' => $this->schemaForItem($item),
                        ],
                        'item' => $item,
                        'relatedNews' => $relatedNews,
                    ]);
                    return;
                }
            }
        }

        if (preg_match('#^([a-z0-9-]+)/?$#i', $path, $matches) === 1) {
            $slug = strtolower($matches[1]);
            if (array_key_exists($slug, $this->config['post_types'])) {
                $label = $this->config['post_types'][$slug]['label'] ?? ucfirst($slug);
                $items = $this->repository->getAllByType($slug);
                if ($slug === 'glossary') {
                    $this->render('glossary-index', [
                        'meta' => [
                            'title' => $label,
                            'description' => 'Browse the Dawn of Talos glossary of AI terms and definitions.',
                            'canonical' => $this->absoluteUrl('/' . $slug . '/'),
                            'type' => 'website',
                            'image' => $this->absoluteUrl((string) $this->config['default_social_image']),
                            'schema' => [
                                '@context' => 'https://schema.org',
                                '@type' => 'CollectionPage',
                                'name' => $label,
                                'url' => $this->absoluteUrl('/' . $slug . '/'),
                            ],
                        ],
                        'type' => $slug,
                        'label' => $label,
                        'items' => $items,
                        'searchQuery' => trim((string) ($_GET['q'] ?? '')),
                    ]);
                    return;
                }
                $this->render('archive', [
                    'meta' => [
                        'title' => $label,
                        'description' => 'Latest entries in ' . $label . '.',
                        'canonical' => $this->absoluteUrl('/' . $slug . '/'),
                        'type' => 'website',
                        'image' => $this->absoluteUrl((string) $this->config['default_social_image']),
                        'schema' => [
                            '@context' => 'https://schema.org',
                            '@type' => 'CollectionPage',
                            'name' => $label,
                            'url' => $this->absoluteUrl('/' . $slug . '/'),
                        ],
                    ],
                    'type' => $slug,
                    'label' => $label,
                    'items' => $items,
                ]);
                return;
            }

            $page = $this->repository->findPageBySlug($slug);
            if ($page !== null) {
                $contactForm = null;
                if ($slug === 'contact') {
                    $contactForm = $this->handleContactForm();
                }
                $this->render('page', [
                    'meta' => [
                        'title' => $page['seo_title'] ?: $page['title'],
                        'description' => $page['seo_description'] ?: ($page['excerpt'] ?: $this->config['default_meta_description']),
                        'canonical' => $this->absoluteUrl($page['url']),
                        'type' => 'website',
                        'image' => $this->absoluteUrl((string) $this->config['default_social_image']),
                        'schema' => [
                            '@context' => 'https://schema.org',
                            '@type' => 'WebPage',
                            'name' => $page['title'],
                            'url' => $this->absoluteUrl($page['url']),
                        ],
                    ],
                    'page' => $page,
                    'contactForm' => $contactForm,
                ]);
                return;
            }
        }

        $this->renderNotFound();
    }

    private function renderNotFound(): void
    {
        $this->render('404', [
            'meta' => [
                'title' => 'Page not found',
                'description' => 'The requested page could not be found.',
                'canonical' => $this->absoluteUrl('/404'),
                'robots' => 'noindex,nofollow',
                'type' => 'website',
                'image' => $this->absoluteUrl((string) $this->config['default_social_image']),
            ],
        ], 404);
    }

    private function render(string $view, array $data = [], int $statusCode = 200): void
    {
        http_response_code($statusCode);
        $config = $this->config;
        $meta = $data['meta'] ?? [];

        extract($data, EXTR_SKIP);

        ob_start();
        require __DIR__ . '/Views/' . $view . '.php';
        $content = (string) ob_get_clean();

        require __DIR__ . '/Views/layout.php';
    }

    private function renderSitemap(): void
    {
        header('Content-Type: application/xml; charset=UTF-8');
        $entries = $this->repository->getSitemapEntries();
        $base = rtrim($this->config['site_url'], '/');
        echo '<?xml version="1.0" encoding="UTF-8"?>';
        echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
        echo '<url><loc>' . htmlspecialchars($base . '/', ENT_QUOTES, 'UTF-8') . '</loc></url>';
        foreach ($entries as $entry) {
            echo '<url>';
            echo '<loc>' . htmlspecialchars($base . $entry['url'], ENT_QUOTES, 'UTF-8') . '</loc>';
            if (!empty($entry['lastmod'])) {
                echo '<lastmod>' . htmlspecialchars($entry['lastmod'], ENT_QUOTES, 'UTF-8') . '</lastmod>';
            }
            echo '</url>';
        }
        echo '<url><loc>' . htmlspecialchars($base . '/feed.xml', ENT_QUOTES, 'UTF-8') . '</loc></url>';
        echo '</urlset>';
    }

    private function renderRobots(): void
    {
        header('Content-Type: text/plain; charset=UTF-8');
        echo "User-agent: *\n";
        echo "Allow: /\n";
        echo "Disallow: /search\n";
        echo "Sitemap: " . $this->absoluteUrl('/sitemap.xml') . "\n";
        echo "Sitemap: " . $this->absoluteUrl('/feed.xml') . "\n";
    }

    private function renderFeed(): void
    {
        header('Content-Type: application/rss+xml; charset=UTF-8');
        $base = rtrim((string) $this->config['site_url'], '/');
        $items = $this->repository->getLatestByType('news', 50);
        echo '<?xml version="1.0" encoding="UTF-8"?>';
        echo '<rss version="2.0"><channel>';
        echo '<title>' . htmlspecialchars((string) $this->config['site_name'], ENT_QUOTES, 'UTF-8') . '</title>';
        echo '<link>' . htmlspecialchars($base . '/news/', ENT_QUOTES, 'UTF-8') . '</link>';
        echo '<description>' . htmlspecialchars((string) $this->config['default_meta_description'], ENT_QUOTES, 'UTF-8') . '</description>';
        echo '<language>en-us</language>';
        foreach ($items as $item) {
            echo '<item>';
            echo '<title>' . htmlspecialchars((string) $item['title'], ENT_QUOTES, 'UTF-8') . '</title>';
            echo '<link>' . htmlspecialchars($base . (string) $item['url'], ENT_QUOTES, 'UTF-8') . '</link>';
            echo '<guid isPermaLink="true">' . htmlspecialchars($base . (string) $item['url'], ENT_QUOTES, 'UTF-8') . '</guid>';
            echo '<description>' . htmlspecialchars((string) $item['excerpt'], ENT_QUOTES, 'UTF-8') . '</description>';
            echo '<pubDate>' . date(DATE_RSS, strtotime((string) $item['published_at']) ?: time()) . '</pubDate>';
            echo '</item>';
        }
        echo '</channel></rss>';
    }

    private function absoluteUrl(string $path): string
    {
        return rtrim($this->config['site_url'], '/') . $path;
    }

    /** @return array<string, mixed> */
    private function handleContactForm(): array
    {
        $state = [
            'sent' => false,
            'error' => '',
            'values' => [
                'name' => '',
                'email' => '',
                'message' => '',
            ],
        ];

        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
            return $state;
        }

        $name = trim((string) ($_POST['name'] ?? ''));
        $email = trim((string) ($_POST['email'] ?? ''));
        $message = trim((string) ($_POST['message'] ?? ''));

        $state['values'] = [
            'name' => $name,
            'email' => $email,
            'message' => $message,
        ];

        if ($name === '' || $email === '' || $message === '') {
            $state['error'] = 'Please complete all fields before submitting.';
            return $state;
        }

        if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            $state['error'] = 'Please enter a valid email address.';
            return $state;
        }

        $to = 'info@dawnoftalos.com';
        $subject = 'Dawn of Talos contact form submission';
        $body = "Name: {$name}\nEmail: {$email}\n\nMessage:\n{$message}\n";
        $headers = [
            'From: Dawn of Talos <no-reply@dawnoftalos.com>',
            'Reply-To: ' . $email,
            'Content-Type: text/plain; charset=UTF-8',
        ];

        $sent = mail($to, $subject, $body, implode("\r\n", $headers));

        if (!$sent) {
            $logDir = dirname(__DIR__) . '/storage';
            if (!is_dir($logDir)) {
                @mkdir($logDir, 0755, true);
            }
            $logLine = date('c') . " | {$name} <{$email}> | " . str_replace(["\r", "\n"], ' ', $message) . PHP_EOL;
            @file_put_contents($logDir . '/contact-submissions.log', $logLine, FILE_APPEND);
            $sent = true;
        }

        if ($sent) {
            $state['sent'] = true;
            $state['values'] = ['name' => '', 'email' => '', 'message' => ''];
            return $state;
        }

        $state['error'] = 'Unable to send your message right now. Please try again shortly.';
        return $state;
    }

    private function schemaForItem(array $item): array
    {
        if ($item['type'] === 'glossary') {
            return [
                '@context' => 'https://schema.org',
                '@type' => 'DefinedTerm',
                'name' => $item['title'],
                'description' => $item['excerpt'],
                'url' => $this->absoluteUrl($item['url']),
                'inDefinedTermSet' => $this->absoluteUrl('/glossary/'),
            ];
        }

        return [
            '@context' => 'https://schema.org',
            '@type' => 'Article',
            'headline' => $item['title'],
            'description' => $item['excerpt'],
            'datePublished' => $item['published_at'],
            'dateModified' => $item['updated_at'] ?: $item['published_at'],
            'mainEntityOfPage' => [
                '@type' => 'WebPage',
                '@id' => $this->absoluteUrl($item['url']),
            ],
            'author' => [
                '@type' => 'Organization',
                'name' => $this->config['organization_name'] ?? $this->config['site_name'],
            ],
            'publisher' => [
                '@type' => 'Organization',
                'name' => $this->config['organization_name'] ?? $this->config['site_name'],
                'logo' => [
                    '@type' => 'ImageObject',
                    'url' => $this->absoluteUrl((string) ($this->config['organization_logo'] ?? $this->config['default_social_image'])),
                ],
            ],
            'image' => $this->absoluteUrl((string) $this->config['default_social_image']),
            'keywords' => implode(', ', $item['tags'] ?? []),
        ];
    }
}
