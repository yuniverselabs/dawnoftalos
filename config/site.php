<?php

$root = dirname(__DIR__);

return [
    'site_name' => 'Dawn of Talos',
    'site_tagline' => 'AI news, glossary guides, and workflow-ready tools.',
    'site_url' => rtrim((string) (getenv('SITE_URL') ?: 'https://dawnoftalos.com'), '/'),
    'default_meta_description' => 'Dawn of Talos helps readers stay on top of AI trends with clear headlines, practical tools, and glossary explainers.',
    'default_social_image' => '/assets/images/royalty-free/social-default.jpg',
    'organization_name' => 'Dawn of Talos',
    'organization_logo' => '/assets/images/legacy-home/logo-large.png',
    'twitter_site' => '@dawnoftalos',
    'social_profiles' => [],
    'ads' => [
        'enabled' => false,
        'client' => '',
        'slots' => [
            'infeed' => '',
            'sidebar' => '',
            'footer' => '',
        ],
    ],
    'content_root' => $root . '/content',
    'post_types' => [
        'news' => ['label' => 'News'],
        'glossary' => ['label' => 'Glossary'],
        'tutorial' => ['label' => 'Tutorials'],
        'tools' => ['label' => 'Tools'],
    ],
];
