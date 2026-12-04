<?php
/**
 * Plugin Name: Alizé Residence Headless CMS
 * Plugin URI: https://alize-residence.com
 * Description: Luxury Admin Control Center, Custom Post Types, Visual Menu Builder (VI/EN/ZH + Live Preview + Media Picker), Visual Meta Editor, Lead Capture API, Site Settings, and Next.js ISR + Upstash Redis On-Demand Revalidation for Alizé Residence Đà Nẵng.
 * Version: 2.2.0
 * Author: Alizé Residence Dev Team
 * License: GPLv2 or later
 * Text Domain: alize-headless-cms
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('Alize_Headless_CMS')) {
final class Alize_Headless_CMS {
    private const OPTION_KEY      = 'alize_headless_settings';
    private const NAV_OPTION_KEY  = 'alize_navigation_settings';
    private const HOME_OPTION_KEY = 'alize_home_settings';
    private const META_KEY        = 'alize_meta';

    private const CUSTOM_POST_TYPES = [
        'apartment'     => ['singular' => 'Căn hộ',          'plural' => 'Căn hộ (Apartments)',    'icon' => 'dashicons-building',       'route' => '/apartments'],
        'floor_level'   => ['singular' => 'Phân tầng',       'plural' => 'Phân tầng (Floorplans)', 'icon' => 'dashicons-grid-view',      'route' => '/floorplans'],
        'unit_typology' => ['singular' => 'Loại hình căn',   'plural' => 'Loại hình (Typologies)', 'icon' => 'dashicons-layout',         'route' => '/floorplans'],
        'gallery_item'  => ['singular' => 'Thư viện',        'plural' => 'Thư viện (Gallery)',     'icon' => 'dashicons-format-gallery', 'route' => '/gallery'],
        'legal_doc'     => ['singular' => 'Hồ sơ pháp lý',   'plural' => 'Pháp lý (Legal)',        'icon' => 'dashicons-media-document', 'route' => '/legal'],
        'sales_kit'     => ['singular' => 'Tài liệu bán',    'plural' => 'Sales Kit',              'icon' => 'dashicons-portfolio',      'route' => '/sales-kit'],
        'faq_item'      => ['singular' => 'Câu hỏi FAQ',     'plural' => 'FAQ',                    'icon' => 'dashicons-editor-help',    'route' => '/faq'],
    ];

    public static function init(): void {
        add_action('init', [self::class, 'register_post_types']);
        add_action('init', [self::class, 'register_meta_fields']);
        add_action('rest_api_init', [self::class, 'register_rest_routes']);
        add_action('admin_menu', [self::class, 'register_admin_menus']);
        add_action('admin_init', [self::class, 'register_settings']);
        add_action('admin_enqueue_scripts', [self::class, 'enqueue_admin_assets']);
        add_action('admin_head', [self::class, 'render_global_admin_theme']);
        add_action('admin_post_alize_sync_cache', [self::class, 'handle_manual_sync_cache']);
        add_action('wp_dashboard_setup', [self::class, 'register_dashboard_widget']);
        add_action('add_meta_boxes', [self::class, 'register_meta_boxes']);
        add_action('save_post', [self::class, 'save_meta_box'], 10, 2);

        // Next.js On-Demand Revalidation webhooks
        add_action('save_post', [self::class, 'trigger_revalidation_on_save'], 20, 2);
        add_action('trashed_post', [self::class, 'trigger_revalidation_by_id']);
        add_action('deleted_post', [self::class, 'trigger_revalidation_by_id']);
        add_action('update_option_' . self::OPTION_KEY, [self::class, 'trigger_site_settings_revalidation']);
        add_action('update_option_' . self::NAV_OPTION_KEY, [self::class, 'trigger_navigation_revalidation']);
        add_action('update_option_' . self::HOME_OPTION_KEY, [self::class, 'trigger_home_revalidation']);

        // Headless SEO protection: never index CMS domain & optional frontend redirect
        add_action('send_headers', [self::class, 'send_noindex_header']);
        add_action('template_redirect', [self::class, 'maybe_redirect_frontend']);

        // Admin columns for Leads
        add_filter('manage_alize_lead_posts_columns', [self::class, 'lead_columns']);
        add_action('manage_alize_lead_posts_custom_column', [self::class, 'render_lead_column'], 10, 2);
    }

    public static function enqueue_admin_assets(string $hook): void {
        $is_alize_page = strpos($hook, 'alize-') !== false || $hook === 'post.php' || $hook === 'post-new.php';
        if ($is_alize_page) {
            wp_enqueue_media();
        }
    }

    public static function render_global_admin_theme(): void {
        $page = isset($_GET['page']) ? sanitize_text_field(wp_unslash($_GET['page'])) : '';
        $is_alize_screen = strpos($page, 'alize-') === 0;
        ?>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet" />
        <style id="alize-global-admin-theme">
            :root {
                --alize-navy: #121622;
                --alize-navy-soft: #1b2234;
                --alize-gold: #8B7043;
                --alize-gold-hover: #745c35;
                --alize-champagne: #E0AC87;
                --alize-linen: #F6F4EF;
                --alize-sand: #F0EBE1;
                --alize-surface: #FFFFFF;
                --alize-border: #E5E0D5;
                --alize-ink: #151926;
                --alize-muted: #666B7A;
            }

            /* Global Warm Canvas & Typography */
            html.wp-toolbar, body.wp-admin, #wpcontent, #wpbody {
                background: var(--alize-linen) !important;
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                color: var(--alize-ink);
                -webkit-font-smoothing: antialiased;
            }

            /* Top Admin Bar */
            #wpadminbar {
                background: var(--alize-navy) !important;
                border-bottom: 1px solid rgba(224, 172, 135, 0.14);
                box-shadow: 0 2px 12px rgba(18, 22, 34, 0.14);
            }
            #wpadminbar .ab-item, #wpadminbar a.ab-item, #wpadminbar > #wp-toolbar span.ab-label {
                color: rgba(244, 243, 237, 0.86) !important;
                font-family: 'Inter', sans-serif !important;
            }
            #wpadminbar .ab-top-menu > li:hover > .ab-item,
            #wpadminbar .ab-top-menu > li.hover > .ab-item,
            #wpadminbar .menupop .ab-sub-wrapper {
                background: var(--alize-navy-soft) !important;
                color: var(--alize-champagne) !important;
            }

            /* Luxury Midnight Navy Sidebar */
            #adminmenuback, #adminmenuwrap, #adminmenu {
                background: var(--alize-navy) !important;
            }
            #adminmenu {
                padding: 10px 0 24px !important;
            }
            #adminmenu li.menu-top {
                margin: 2px 8px !important;
                border-radius: 8px;
            }
            #adminmenu a {
                color: rgba(244, 243, 237, 0.78) !important;
                font-size: 13px !important;
                font-weight: 500 !important;
                border-radius: 8px;
                transition: background 0.15s ease, color 0.15s ease;
            }
            #adminmenu div.wp-menu-image:before {
                color: rgba(224, 172, 135, 0.72) !important;
            }
            #adminmenu li.menu-top:hover,
            #adminmenu li.opensub > a.menu-top,
            #adminmenu li > a.menu-top:focus {
                background: rgba(255, 255, 255, 0.06) !important;
                color: #FFFFFF !important;
                border-radius: 8px;
            }
            #adminmenu li.wp-has-current-submenu a.wp-has-current-submenu,
            #adminmenu li.current a.menu-top,
            .folded #adminmenu li.wp-has-current-submenu,
            .folded #adminmenu li.current.menu-top {
                background: linear-gradient(90deg, var(--alize-gold) 0%, #9f814e 100%) !important;
                color: #FFFFFF !important;
                font-weight: 600 !important;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(139, 112, 67, 0.28);
            }
            #adminmenu li.wp-has-current-submenu div.wp-menu-image:before,
            #adminmenu li.current a.menu-top div.wp-menu-image:before {
                color: #FFFFFF !important;
            }
            #adminmenu .wp-submenu {
                background: var(--alize-navy-soft) !important;
                border-radius: 8px;
                margin-top: 4px !important;
                padding: 6px 0 !important;
            }
            #adminmenu .wp-submenu a {
                padding: 7px 14px !important;
                font-size: 12.5px !important;
                color: rgba(244, 243, 237, 0.72) !important;
            }
            #adminmenu .wp-submenu li.current a,
            #adminmenu .wp-submenu a:hover {
                color: var(--alize-champagne) !important;
                font-weight: 600 !important;
            }
            ul#adminmenu a.wp-has-current-submenu:after,
            ul#adminmenu > li.current > a.current:after {
                display: none !important;
            }
            #adminmenu li.wp-menu-separator {
                height: 1px !important;
                margin: 10px 14px !important;
                background: rgba(224, 172, 135, 0.12) !important;
            }

            /* Unified Modern Buttons across ALL WP Screens (Zero WP Blue Clash) */
            .wp-core-ui .button-primary {
                background: var(--alize-ink) !important;
                border-color: var(--alize-ink) !important;
                color: #FFFFFF !important;
                border-radius: 8px !important;
                font-weight: 600 !important;
                font-size: 13px !important;
                min-height: 36px !important;
                line-height: 34px !important;
                padding: 0 16px !important;
                box-shadow: 0 2px 6px rgba(21, 25, 38, 0.12) !important;
                transition: all 0.16s ease !important;
            }
            .wp-core-ui .button-primary:hover,
            .wp-core-ui .button-primary:focus {
                background: var(--alize-gold) !important;
                border-color: var(--alize-gold) !important;
                color: #FFFFFF !important;
                box-shadow: 0 4px 12px rgba(139, 112, 67, 0.28) !important;
            }
            .wp-core-ui .button,
            .wp-core-ui .button-secondary {
                background: #FFFFFF !important;
                border: 1px solid #DCD6C8 !important;
                color: var(--alize-ink) !important;
                border-radius: 8px !important;
                font-weight: 500 !important;
                font-size: 13px !important;
                min-height: 36px !important;
                line-height: 34px !important;
                padding: 0 14px !important;
                transition: all 0.16s ease !important;
            }
            .wp-core-ui .button:hover,
            .wp-core-ui .button-secondary:hover {
                border-color: var(--alize-gold) !important;
                color: var(--alize-gold) !important;
                background: #FCFBF8 !important;
            }
            .wp-core-ui .button-small {
                min-height: 28px !important;
                line-height: 26px !important;
                padding: 0 10px !important;
                font-size: 12px !important;
            }

            /* Unified Inputs, Tables & Metaboxes */
            .wp-admin input[type="text"],
            .wp-admin input[type="url"],
            .wp-admin input[type="email"],
            .wp-admin input[type="number"],
            .wp-admin input[type="search"],
            .wp-admin select,
            .wp-admin textarea {
                border: 1px solid #DCD6C8 !important;
                border-radius: 8px !important;
                background: #FFFFFF;
                color: var(--alize-ink);
                transition: border-color 0.15s ease, box-shadow 0.15s ease;
            }
            .wp-admin input:focus,
            .wp-admin select:focus,
            .wp-admin textarea:focus {
                border-color: var(--alize-gold) !important;
                box-shadow: 0 0 0 3px rgba(139, 112, 67, 0.14) !important;
                outline: none !important;
            }
            .wp-list-table {
                border: 1px solid var(--alize-border) !important;
                border-radius: 12px !important;
                overflow: hidden;
                box-shadow: 0 2px 10px rgba(21, 25, 38, 0.03) !important;
            }
            .wp-list-table thead th, .wp-list-table tfoot th {
                background: #FAF8F3 !important;
                border-bottom: 1px solid var(--alize-border) !important;
                font-weight: 600 !important;
                color: var(--alize-ink) !important;
            }
            .postbox {
                border: 1px solid var(--alize-border) !important;
                border-radius: 12px !important;
                box-shadow: 0 2px 10px rgba(21, 25, 38, 0.03) !important;
                overflow: hidden;
            }
            .postbox .postbox-header {
                border-bottom: 1px solid #F0ECE2 !important;
                background: #FAF8F3;
            }
            a { color: var(--alize-gold); }
            a:hover { color: var(--alize-ink); }
            #wpfooter { color: var(--alize-muted); font-size: 12px; }

            <?php if ($is_alize_screen): ?>
            /* Clean distraction-free canvas on Alizé Studio pages (suppress noisy WP/RankMath banners) */
            #wpbody-content > .notice,
            #wpbody-content > .updated,
            #wpbody-content > .error,
            .rank-math-notice,
            .notice.notice-warning,
            .notice.notice-info {
                display: none !important;
            }
            <?php endif; ?>
        </style>
        <?php
    }

    public static function register_post_types(): void {
        foreach (self::CUSTOM_POST_TYPES as $slug => $config) {
            register_post_type($slug, [
                'labels' => [
                    'name'          => $config['plural'],
                    'singular_name' => $config['singular'],
                    'add_new_item'  => 'Thêm ' . $config['singular'],
                    'edit_item'     => 'Chỉnh sửa ' . $config['singular'],
                ],
                'public'              => true,
                'publicly_queryable'  => true,
                'show_ui'             => true,
                'show_in_rest'        => true,
                'rest_base'           => $slug,
                'menu_icon'           => $config['icon'],
                'supports'            => ['title', 'editor', 'excerpt', 'thumbnail', 'custom-fields', 'page-attributes'],
                'has_archive'         => false,
                'rewrite'             => ['slug' => str_replace('_', '-', $slug)],
            ]);
        }

        register_post_type('alize_lead', [
            'labels' => [
                'name'          => 'Khách hàng (Leads)',
                'singular_name' => 'Khách hàng',
            ],
            'public'              => false,
            'publicly_queryable'  => false,
            'show_ui'             => true,
            'show_in_rest'        => false,
            'menu_icon'           => 'dashicons-email-alt',
            'supports'            => ['title', 'editor', 'custom-fields'],
            'capabilities'        => [
                'create_posts' => 'do_not_allow',
            ],
            'map_meta_cap'        => true,
        ]);
    }

    public static function register_meta_fields(): void {
        $types = array_merge(['post', 'page'], array_keys(self::CUSTOM_POST_TYPES));

        foreach ($types as $post_type) {
            register_post_meta($post_type, self::META_KEY, [
                'type'              => 'string',
                'description'       => 'Structured JSON metadata and vi/en/zh translations for Alizé Headless Frontend',
                'single'            => true,
                'show_in_rest'      => true,
                'sanitize_callback' => [self::class, 'sanitize_json_meta'],
                'auth_callback'     => static function () {
                    return current_user_can('edit_posts');
                },
            ]);

            foreach ([
                'rank_math_focus_keyword',
                'rank_math_description',
                'rank_math_title',
                'rank_math_facebook_title',
                'rank_math_facebook_description',
                'rank_math_facebook_image',
            ] as $rm_key) {
                register_post_meta($post_type, $rm_key, [
                    'type'              => 'string',
                    'single'            => true,
                    'show_in_rest'      => true,
                    'sanitize_callback' => 'sanitize_text_field',
                    'auth_callback'     => static function () {
                        return current_user_can('edit_posts');
                    },
                ]);
            }
        }
    }

    public static function sanitize_json_meta($value): string {
        if (is_array($value) || is_object($value)) {
            $encoded = wp_json_encode($value, JSON_UNESCAPED_UNICODE);
            return is_string($encoded) ? $encoded : '{}';
        }
        $str = is_string($value) ? trim($value) : '';
        if ($str === '') {
            return '{}';
        }
        $decoded = json_decode($str, true);
        if (json_last_error() !== JSON_ERROR_NONE) {
            return '{}';
        }
        $reencoded = wp_json_encode($decoded, JSON_UNESCAPED_UNICODE);
        return is_string($reencoded) ? $reencoded : '{}';
    }

    public static function register_meta_boxes(): void {
        $screens = array_merge(['post', 'page'], array_keys(self::CUSTOM_POST_TYPES));
        foreach ($screens as $screen) {
            add_meta_box(
                'alize_structured_meta',
                'Alizé CMS — Dữ liệu cấu trúc & Bản dịch (VI / EN / ZH)',
                [self::class, 'render_meta_box'],
                $screen,
                'normal',
                'high'
            );
        }
    }

    public static function render_meta_box(\WP_Post $post): void {
        wp_nonce_field('alize_save_meta', 'alize_meta_nonce');
        $raw = get_post_meta($post->ID, self::META_KEY, true);
        $decoded = is_string($raw) && $raw !== '' ? json_decode($raw, true) : [];
        if (!is_array($decoded)) {
            $decoded = [];
        }
        $formatted = wp_json_encode($decoded, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if (!is_string($formatted)) {
            $formatted = '{}';
        }
        ?>
        <style>
            .alize-mb-tabs { display:flex; gap:8px; border-bottom:1px solid #dcdcde; margin-bottom:14px; padding-bottom:8px; }
            .alize-mb-tab { border:1px solid #dcdcde; background:#f6f7f7; color:#151926; padding:6px 14px; border-radius:4px; cursor:pointer; font-weight:600; font-size:12px; }
            .alize-mb-tab.active { background:#151926; color:#F4F3ED; border-color:#151926; }
            .alize-mb-grid { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:12px; margin-bottom:12px; }
            .alize-mb-field label { display:block; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:#646970; margin-bottom:4px; }
            .alize-mb-field input, .alize-mb-field textarea { width:100%; }
            .alize-mb-hint { background:#F4F3ED; border-left:3px solid #8B7043; padding:8px 12px; font-size:12px; color:#151926; margin-bottom:12px; }
            @media (max-width: 900px) { .alize-mb-grid { grid-template-columns:1fr; } }
        </style>
        <div id="alize-metabox-app">
            <div class="alize-mb-hint">
                <strong>Đồng bộ tự động:</strong> Mọi thay đổi tại đây (thông số hiển thị, ảnh đại diện, bản dịch Tiếng Anh / Tiếng Trung) sẽ tự cập nhật lên giao diện Next.js ngay khi bạn nhấn <strong>Cập nhật / Đăng</strong>.
            </div>
            <div class="alize-mb-tabs">
                <button type="button" class="alize-mb-tab active" data-mb-tab="visual">Chỉnh sửa trực quan</button>
                <button type="button" class="alize-mb-tab" data-mb-tab="i18n">Bản dịch EN / ZH</button>
                <button type="button" class="alize-mb-tab" data-mb-tab="json">JSON nâng cao (Kỹ thuật)</button>
            </div>

            <div data-mb-panel="visual" id="alize-mb-visual-fields"></div>
            <div data-mb-panel="i18n" id="alize-mb-i18n-fields" style="display:none;"></div>
            <div data-mb-panel="json" style="display:none;">
                <p class="description" style="margin-bottom:6px;">Dữ liệu JSON gốc của <code>alize_meta</code>. Chỉ chỉnh trực tiếp khi cần thêm trường mới.</p>
                <textarea
                    name="alize_meta_json"
                    id="alize_meta_json"
                    rows="14"
                    style="width:100%;font-family:monospace;font-size:12px;line-height:1.5;background:#fafafa;"
                ><?php echo esc_textarea($formatted); ?></textarea>
            </div>
        </div>
        <script>
        (function () {
            const textarea = document.getElementById('alize_meta_json');
            const visualBox = document.getElementById('alize-mb-visual-fields');
            const i18nBox = document.getElementById('alize-mb-i18n-fields');
            if (!textarea || !visualBox || !i18nBox) return;

            let data = {};
            try { data = JSON.parse(textarea.value || '{}') || {}; } catch (e) { data = {}; }

            const IMAGE_KEYS = ['image', 'coverImage', 'previewImage', 'floorPlateImage', 'plan2DImage', 'plan3DImage'];
            const LABELS = {
                id: 'Mã định danh (ID)',
                code: 'Mã hiệu',
                number: 'Số căn hộ',
                block: 'Tòa / Block',
                floor: 'Tầng',
                bedrooms: 'Số phòng ngủ',
                bathrooms: 'Số phòng tắm',
                area: 'Diện tích (m²)',
                grossArea: 'Diện tích tim tường (m²)',
                netArea: 'Diện tích thông thủy (m²)',
                balconyArea: 'Ban công (m²)',
                terrace: 'Sân thượng / Terrace (m²)',
                ceilingHeight: 'Chiều cao trần',
                completion: 'Tiến độ bàn giao',
                typology: 'Phân loại (Typology)',
                category: 'Danh mục',
                categoryLabel: 'Nhãn danh mục',
                date: 'Ngày hiển thị',
                readTime: 'Thời gian đọc',
                featured: 'Nổi bật (Featured)',
                coverImage: 'Ảnh bìa (URL)',
                image: 'Ảnh chính (URL)',
                previewImage: 'Ảnh xem trước (URL)',
                downloadUrl: 'Link tải tài liệu (PDF/URL)',
                documentUrl: 'Link hồ sơ pháp lý (PDF/URL)',
                fileSize: 'Dung lượng tệp',
                fileFormat: 'Định dạng tệp',
                authority: 'Cơ quan ban hành',
                issueDate: 'Ngày ban hành',
                status: 'Trạng thái',
                badge: 'Nhãn nổi bật (Badge)',
                location: 'Vị trí / Khu vực',
                question: 'Câu hỏi (VI)',
                answer: 'Câu trả lời (VI)',
                title: 'Tiêu đề hiển thị (VI)',
                name: 'Tên hiển thị (VI)',
                summary: 'Tóm tắt (VI)',
                description: 'Mô tả chi tiết (VI)',
            };

            function syncToTextarea() {
                textarea.value = JSON.stringify(data, null, 2);
            }

            function renderVisual() {
                const keys = Object.keys(data).filter((k) => k !== 'translations' && (typeof data[k] === 'string' || typeof data[k] === 'number' || typeof data[k] === 'boolean'));
                if (keys.length === 0) {
                    visualBox.innerHTML = '<p class="description">Mục này chưa có trường dữ liệu cấu trúc nào. Chuyển sang tab <strong>JSON nâng cao</strong> để thêm dữ liệu.</p>';
                    return;
                }
                const grid = document.createElement('div');
                grid.className = 'alize-mb-grid';
                keys.forEach((key) => {
                    const val = data[key];
                    const wrap = document.createElement('div');
                    wrap.className = 'alize-mb-field';
                    const label = document.createElement('label');
                    label.textContent = LABELS[key] || key;
                    wrap.appendChild(label);

                    if (typeof val === 'boolean') {
                        const chk = document.createElement('input');
                        chk.type = 'checkbox';
                        chk.style.width = 'auto';
                        chk.checked = val;
                        chk.addEventListener('change', () => { data[key] = chk.checked; syncToTextarea(); });
                        const span = document.createElement('span');
                        span.textContent = ' Bật';
                        wrap.appendChild(chk);
                        wrap.appendChild(span);
                    } else if (typeof val === 'string' && val.length > 90) {
                        const ta = document.createElement('textarea');
                        ta.rows = 3;
                        ta.value = val;
                        ta.addEventListener('input', () => { data[key] = ta.value; syncToTextarea(); });
                        wrap.appendChild(ta);
                    } else {
                        const row = document.createElement('div');
                        row.style.display = 'flex';
                        row.style.gap = '6px';
                        const inp = document.createElement('input');
                        inp.type = typeof val === 'number' ? 'number' : 'text';
                        inp.step = 'any';
                        inp.value = String(val);
                        inp.addEventListener('input', () => {
                            data[key] = typeof val === 'number' ? (inp.value === '' ? 0 : Number(inp.value)) : inp.value;
                            syncToTextarea();
                        });
                        row.appendChild(inp);

                        if (IMAGE_KEYS.includes(key) && window.wp && wp.media) {
                            const btn = document.createElement('button');
                            btn.type = 'button';
                            btn.className = 'button';
                            btn.textContent = 'Chọn ảnh';
                            btn.addEventListener('click', () => {
                                const frame = wp.media({ title: 'Chọn ảnh cho ' + key, multiple: false, library: { type: 'image' } });
                                frame.on('select', () => {
                                    const att = frame.state().get('selection').first().toJSON();
                                    if (att && att.url) {
                                        inp.value = att.url;
                                        data[key] = att.url;
                                        syncToTextarea();
                                    }
                                });
                                frame.open();
                            });
                            row.appendChild(btn);
                        }
                        wrap.appendChild(row);
                    }
                    grid.appendChild(wrap);
                });
                visualBox.innerHTML = '';
                visualBox.appendChild(grid);
            }

            function renderI18n() {
                const tr = data.translations || {};
                const langs = [
                    { code: 'en', label: 'Tiếng Anh (EN)' },
                    { code: 'zh', label: 'Tiếng Trung (ZH)' },
                ];
                i18nBox.innerHTML = '';
                const grid = document.createElement('div');
                grid.className = 'alize-mb-grid';

                langs.forEach((lang) => {
                    const col = document.createElement('div');
                    col.style.border = '1px solid #e5e5e5';
                    col.style.borderRadius = '6px';
                    col.style.padding = '12px';
                    col.style.background = '#fcfcfc';
                    const h = document.createElement('h4');
                    h.textContent = lang.label;
                    h.style.margin = '0 0 10px';
                    col.appendChild(h);

                    const obj = (tr && typeof tr[lang.code] === 'object' && tr[lang.code]) ? tr[lang.code] : {};
                    const fields = Object.keys(obj).filter((k) => typeof obj[k] === 'string');
                    if (fields.length === 0) {
                        const p = document.createElement('p');
                        p.className = 'description';
                        p.textContent = 'Chưa có bản dịch chữ cho ngôn ngữ này. Có thể thêm trong tab JSON nâng cao.';
                        col.appendChild(p);
                    } else {
                        fields.forEach((fk) => {
                            const fwrap = document.createElement('div');
                            fwrap.className = 'alize-mb-field';
                            fwrap.style.marginBottom = '8px';
                            const fl = document.createElement('label');
                            fl.textContent = LABELS[fk] || fk;
                            fwrap.appendChild(fl);

                            const cur = obj[fk] || '';
                            const el = cur.length > 80 ? document.createElement('textarea') : document.createElement('input');
                            if (el.tagName === 'TEXTAREA') el.rows = 3;
                            else el.type = 'text';
                            el.value = cur;
                            el.addEventListener('input', () => {
                                data.translations = data.translations || {};
                                data.translations[lang.code] = data.translations[lang.code] || {};
                                data.translations[lang.code][fk] = el.value;
                                syncToTextarea();
                            });
                            fwrap.appendChild(el);
                            col.appendChild(fwrap);
                        });
                    }
                    grid.appendChild(col);
                });
                i18nBox.appendChild(grid);
            }

            renderVisual();
            renderI18n();

            document.querySelectorAll('#alize-metabox-app .alize-mb-tab').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const tab = btn.getAttribute('data-mb-tab');
                    if (tab !== 'json') {
                        try { data = JSON.parse(textarea.value || '{}') || {}; } catch (e) {}
                        renderVisual();
                        renderI18n();
                    }
                    document.querySelectorAll('#alize-metabox-app .alize-mb-tab').forEach((b) => b.classList.remove('active'));
                    btn.classList.add('active');
                    document.querySelectorAll('#alize-metabox-app [data-mb-panel]').forEach((p) => {
                        p.style.display = p.getAttribute('data-mb-panel') === tab ? 'block' : 'none';
                    });
                });
            });
        })();
        </script>
        <?php
    }

    public static function save_meta_box(int $post_id, \WP_Post $post): void {
        if (!isset($_POST['alize_meta_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['alize_meta_nonce'])), 'alize_save_meta')) {
            return;
        }
        if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) {
            return;
        }
        if (!current_user_can('edit_post', $post_id)) {
            return;
        }
        if (isset($_POST['alize_meta_json'])) {
            $raw = wp_unslash($_POST['alize_meta_json']);
            update_post_meta($post_id, self::META_KEY, self::sanitize_json_meta($raw));
        }
    }

    public static function register_rest_routes(): void {
        register_rest_route('alize/v1', '/site-settings', [
            'methods'             => 'GET',
            'callback'            => [self::class, 'get_site_settings_response'],
            'permission_callback' => '__return_true',
        ]);

        register_rest_route('alize/v1', '/navigation', [
            'methods'             => 'GET',
            'callback'            => [self::class, 'get_navigation_response'],
            'permission_callback' => '__return_true',
        ]);

        register_rest_route('alize/v1', '/navigation', [
            'methods'             => 'POST',
            'callback'            => [self::class, 'update_navigation_response'],
            'permission_callback' => static function () {
                return current_user_can('manage_options');
            },
        ]);

        register_rest_route('alize/v1', '/home', [
            'methods'             => 'GET',
            'callback'            => [self::class, 'get_home_response'],
            'permission_callback' => '__return_true',
        ]);

        register_rest_route('alize/v1', '/home', [
            'methods'             => 'POST',
            'callback'            => [self::class, 'update_home_response'],
            'permission_callback' => static function () {
                return current_user_can('manage_options');
            },
        ]);

        register_rest_route('alize/v1', '/leads', [
            'methods'             => 'POST',
            'callback'            => [self::class, 'create_lead_response'],
            'permission_callback' => static function () {
                return current_user_can('edit_posts');
            },
        ]);
    }

    public static function get_settings(): array {
        $defaults = [
            'frontend_url'      => 'https://alize-residence.com',
            'revalidate_secret' => '',
            'redirect_frontend' => 0,
            'nap_name'          => 'Alizé Residence Đà Nẵng',
            'nap_phone'         => '+84965355355',
            'nap_display_phone' => '+84 (965) 355-355',
            'nap_email'         => 'contact@alize-residence.com',
            'nap_address'       => 'Đường Võ Nguyên Giáp, Phường Phước Mỹ, Sơn Trà, Đà Nẵng',
            'llms_intro'        => 'Alizé Residence is a luxury oceanfront condotel and penthouse complex situated directly on My Khe Beach in Da Nang, Vietnam. Developed by A&T Group with aerodynamic architectural design by Aedas, the project features 39 above-ground floors and 3 basements.',
        ];
        $saved = get_option(self::OPTION_KEY, []);
        return is_array($saved) ? wp_parse_args($saved, $defaults) : $defaults;
    }

    public static function get_default_navigation(): array {
        $s = self::get_settings();
        return [
            'items' => [
                [
                    'id'             => 'home',
                    'href'           => '/',
                    'enabled'        => true,
                    'show_in_footer' => false,
                    'title_vi'       => 'TRANG CHỦ',
                    'title_en'       => 'HOME',
                    'title_zh'       => '首页',
                    'sub_vi'         => 'MỘT NƠI ĐỂ TRỞ VỀ — BỜ BIỂN MỸ KHÊ',
                    'sub_en'         => 'A PLACE TO RETURN TO — MY KHE BEACH',
                    'sub_zh'         => '一处心之归所 — 岘港美溪海滩',
                    'image'          => 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=85&w=1400',
                ],
                [
                    'id'             => 'apartments',
                    'href'           => '/apartments',
                    'enabled'        => true,
                    'show_in_footer' => true,
                    'title_vi'       => 'BỘ SƯU TẬP CĂN HỘ',
                    'title_en'       => 'RESIDENCES COLLECTION',
                    'title_zh'       => '公馆臻藏',
                    'sub_vi'         => '25 CĂN HỘ & PENTHOUSE THƯỢNG LƯU',
                    'sub_en'         => '25 LUXURY APARTMENTS & PENTHOUSES',
                    'sub_zh'         => '限量 25 套一线滨海奢华公馆与顶层复式',
                    'image'          => 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=85&w=1400',
                ],
                [
                    'id'             => 'floorplans',
                    'href'           => '/floorplans',
                    'enabled'        => true,
                    'show_in_footer' => true,
                    'title_vi'       => 'MẶT BẰNG & PHỐI CẢNH',
                    'title_en'       => 'FLOOR PLANS & PERSPECTIVES',
                    'title_zh'       => '平面规划与户型图',
                    'sub_vi'         => 'SƠ ĐỒ PHÂN TẦNG & CĂN HỘ',
                    'sub_en'         => 'VERTICAL ZONING & SUITES',
                    'sub_zh'         => '空间垂直分区与套房',
                    'image'          => 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=85&w=1400',
                ],
                [
                    'id'             => 'gallery',
                    'href'           => '/gallery',
                    'enabled'        => true,
                    'show_in_footer' => true,
                    'title_vi'       => 'THƯ VIỆN HÌNH ẢNH',
                    'title_en'       => 'VISUAL GALLERY',
                    'title_zh'       => '视觉画廊',
                    'sub_vi'         => 'KIẾN TRÚC & PHỐI CẢNH 4K',
                    'sub_en'         => '4K ARCHITECTURAL ARCHIVE',
                    'sub_zh'         => '4K 建筑艺术与漫游',
                    'image'          => 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=85&w=1400',
                ],
                [
                    'id'             => 'news',
                    'href'           => '/news',
                    'enabled'        => true,
                    'show_in_footer' => true,
                    'title_vi'       => 'NHẬT KÝ & TIN TỨC',
                    'title_en'       => 'JOURNAL & NEWS',
                    'title_zh'       => '专栏与动态',
                    'sub_vi'         => 'TIẾN ĐỘ THI CÔNG & KIẾN TRÚC',
                    'sub_en'         => 'CONSTRUCTION PROGRESS & ARCHITECTURE',
                    'sub_zh'         => '工程进展与当代建筑哲学',
                    'image'          => 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=85&w=1400',
                ],
                [
                    'id'             => 'legal',
                    'href'           => '/legal',
                    'enabled'        => true,
                    'show_in_footer' => true,
                    'title_vi'       => 'TÀI LIỆU PHÁP LÝ',
                    'title_en'       => 'LEGAL DOSSIER',
                    'title_zh'       => '法定合规文件',
                    'sub_vi'         => 'MINH BẠCH & BẢO CHỨNG 100%',
                    'sub_en'         => '100% STATUTORY TRANSPARENCY',
                    'sub_zh'         => '100% 权威确权与公开透明',
                    'image'          => 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=85&w=1400',
                ],
                [
                    'id'             => 'sales-kit',
                    'href'           => '/sales-kit',
                    'enabled'        => false,
                    'show_in_footer' => false,
                    'title_vi'       => 'TÀI LIỆU BÁN HÀNG',
                    'title_en'       => 'SALES KIT & BROCHURE',
                    'title_zh'       => '销售资料包',
                    'sub_vi'         => 'BROCHURE 4K, BẢNG GIÁ & CHÍNH SÁCH',
                    'sub_en'         => '4K BROCHURE, PRICE LIST & POLICIES',
                    'sub_zh'         => '4K 官方楼书、价格表与认购政策',
                    'image'          => 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&q=85&w=1400',
                ],
                [
                    'id'             => 'faq',
                    'href'           => '/faq',
                    'enabled'        => true,
                    'show_in_footer' => true,
                    'title_vi'       => 'CÂU HỎI THƯỜNG GẶP',
                    'title_en'       => 'FREQUENTLY ASKED QUESTIONS',
                    'title_zh'       => '常见问题解答',
                    'sub_vi'         => 'GIẢI ĐÁP PHÁP LÝ, VẬN HÀNH & ĐẦU TƯ',
                    'sub_en'         => 'LEGAL, OPERATIONS & INVESTMENT GUIDE',
                    'sub_zh'         => '产权法务、托管收益与置业指南',
                    'image'          => 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&q=85&w=1400',
                ],
                [
                    'id'             => 'contact',
                    'href'           => '/contact',
                    'enabled'        => true,
                    'show_in_footer' => true,
                    'title_vi'       => 'ĐẶT LỊCH HẸN TƯ VẤN',
                    'title_en'       => 'BOOK A PRIVATE VISIT',
                    'title_zh'       => '预约私人品鉴',
                    'sub_vi'         => 'ĐẶC QUYỀN TIẾP ĐÓN RIÊNG TƯ',
                    'sub_en'         => 'BESPOKE CONCIERGE & APPOINTMENTS',
                    'sub_zh'         => '专属贵宾接待与管家服务',
                    'image'          => 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=85&w=1400',
                ],
            ],
            'header_cta' => [
                'primary_href'      => '/apartments',
                'primary_label_vi'  => 'CHỌN MỘT CĂN HỘ',
                'primary_label_en'  => 'SELECT AN APARTMENT',
                'primary_label_zh'  => '精选海景公馆',
                'secondary_href'    => '/contact',
                'secondary_label_vi'=> 'Liên hệ',
                'secondary_label_en'=> 'Contact',
                'secondary_label_zh'=> '联系我们',
            ],
            'meta' => [
                'tagline_vi'          => 'BỘ SƯU TẬP GIỚI HẠN 25 CĂN HỘ',
                'tagline_en'          => 'LIMITED COLLECTION OF 25 RESIDENCES',
                'tagline_zh'          => '限量 25 套一线滨海奢华公馆',
                'phone'               => $s['nap_phone'],
                'display_phone'       => $s['nap_display_phone'],
                'email'               => $s['nap_email'],
                'address_vi'          => 'Võ Nguyên Giáp, Bãi biển Mỹ Khê, Đà Nẵng',
                'address_en'          => 'Vo Nguyen Giap, My Khe Beach, Da Nang',
                'address_zh'          => '岘港 武元甲路 美溪海滩',
                'map_url'             => 'https://maps.google.com/?q=16.0617,108.2435',
                'coordinates_vi'      => '16°03\'42.1"N 108°14\'36.6"E — MỸ KHÊ • ĐÀ NẴNG',
                'coordinates_en'      => '16°03\'42.1"N 108°14\'36.6"E — MY KHE • DA NANG',
                'coordinates_zh'      => '16°03\'42.1"N 108°14\'36.6"E — 美溪海滩 • 岘港',
                'quick_link_href'     => '/apartments',
                'quick_link_label_vi' => 'Bộ sưu tập',
                'quick_link_label_en' => 'Residences',
                'quick_link_label_zh' => '海景公馆',
            ],
            'socials' => [
                [
                    'id'      => 'instagram',
                    'label'   => 'Instagram',
                    'url'     => 'https://www.instagram.com/alizeresidence.danang',
                    'enabled' => true,
                ],
                [
                    'id'      => 'facebook',
                    'label'   => 'Facebook',
                    'url'     => 'https://www.facebook.com/alizeresidence.danang',
                    'enabled' => true,
                ],
                [
                    'id'      => 'zalo',
                    'label'   => 'Zalo',
                    'url'     => 'https://zalo.me/84965355355',
                    'enabled' => false,
                ],
            ],
        ];
    }

    public static function get_navigation(): array {
        $defaults = self::get_default_navigation();
        $saved = get_option(self::NAV_OPTION_KEY, null);
        if (!is_array($saved) || empty($saved['items'])) {
            return $defaults;
        }
        return [
            'items'      => array_values($saved['items']),
            'header_cta' => wp_parse_args($saved['header_cta'] ?? [], $defaults['header_cta']),
            'meta'       => wp_parse_args($saved['meta'] ?? [], $defaults['meta']),
            'socials'    => is_array($saved['socials'] ?? null) ? array_values($saved['socials']) : $defaults['socials'],
        ];
    }

    public static function sanitize_navigation($input): array {
        $defaults = self::get_default_navigation();
        if (!is_array($input) || !empty($input['_reset_defaults'])) {
            return $defaults;
        }

        $raw_items = is_array($input['items'] ?? null) ? $input['items'] : [];
        $items = [];
        $index = 1;
        foreach ($raw_items as $row) {
            if (!is_array($row)) {
                continue;
            }
            $href = trim(sanitize_text_field($row['href'] ?? ''));
            $title_vi = sanitize_text_field($row['title_vi'] ?? '');
            if ($href === '' && $title_vi === '') {
                continue;
            }
            $id_raw = sanitize_title($row['id'] ?? $title_vi);
            $id = $id_raw !== '' ? $id_raw : ('item-' . $index);
            $items[] = [
                'id'             => $id,
                'href'           => $href !== '' ? $href : '/',
                'enabled'        => !empty($row['enabled']),
                'show_in_footer' => !empty($row['show_in_footer']),
                'title_vi'       => $title_vi,
                'title_en'       => sanitize_text_field($row['title_en'] ?? $title_vi),
                'title_zh'       => sanitize_text_field($row['title_zh'] ?? $title_vi),
                'sub_vi'         => sanitize_text_field($row['sub_vi'] ?? ''),
                'sub_en'         => sanitize_text_field($row['sub_en'] ?? ''),
                'sub_zh'         => sanitize_text_field($row['sub_zh'] ?? ''),
                'image'          => esc_url_raw(trim($row['image'] ?? '')),
            ];
            $index++;
        }

        if (empty($items)) {
            $items = $defaults['items'];
        }

        $cta_in = is_array($input['header_cta'] ?? null) ? $input['header_cta'] : [];
        $header_cta = [
            'primary_href'       => sanitize_text_field($cta_in['primary_href'] ?? $defaults['header_cta']['primary_href']),
            'primary_label_vi'   => sanitize_text_field($cta_in['primary_label_vi'] ?? $defaults['header_cta']['primary_label_vi']),
            'primary_label_en'   => sanitize_text_field($cta_in['primary_label_en'] ?? $defaults['header_cta']['primary_label_en']),
            'primary_label_zh'   => sanitize_text_field($cta_in['primary_label_zh'] ?? $defaults['header_cta']['primary_label_zh']),
            'secondary_href'     => sanitize_text_field($cta_in['secondary_href'] ?? $defaults['header_cta']['secondary_href']),
            'secondary_label_vi' => sanitize_text_field($cta_in['secondary_label_vi'] ?? $defaults['header_cta']['secondary_label_vi']),
            'secondary_label_en' => sanitize_text_field($cta_in['secondary_label_en'] ?? $defaults['header_cta']['secondary_label_en']),
            'secondary_label_zh' => sanitize_text_field($cta_in['secondary_label_zh'] ?? $defaults['header_cta']['secondary_label_zh']),
        ];

        $meta_in = is_array($input['meta'] ?? null) ? $input['meta'] : [];
        $meta = [
            'tagline_vi'          => sanitize_text_field($meta_in['tagline_vi'] ?? $defaults['meta']['tagline_vi']),
            'tagline_en'          => sanitize_text_field($meta_in['tagline_en'] ?? $defaults['meta']['tagline_en']),
            'tagline_zh'          => sanitize_text_field($meta_in['tagline_zh'] ?? $defaults['meta']['tagline_zh']),
            'phone'               => sanitize_text_field($meta_in['phone'] ?? $defaults['meta']['phone']),
            'display_phone'       => sanitize_text_field($meta_in['display_phone'] ?? $defaults['meta']['display_phone']),
            'email'               => sanitize_email($meta_in['email'] ?? $defaults['meta']['email']),
            'address_vi'          => sanitize_text_field($meta_in['address_vi'] ?? $defaults['meta']['address_vi']),
            'address_en'          => sanitize_text_field($meta_in['address_en'] ?? $defaults['meta']['address_en']),
            'address_zh'          => sanitize_text_field($meta_in['address_zh'] ?? $defaults['meta']['address_zh']),
            'map_url'             => esc_url_raw($meta_in['map_url'] ?? $defaults['meta']['map_url']),
            'coordinates_vi'      => sanitize_text_field($meta_in['coordinates_vi'] ?? $defaults['meta']['coordinates_vi']),
            'coordinates_en'      => sanitize_text_field($meta_in['coordinates_en'] ?? $defaults['meta']['coordinates_en']),
            'coordinates_zh'      => sanitize_text_field($meta_in['coordinates_zh'] ?? $defaults['meta']['coordinates_zh']),
            'quick_link_href'     => sanitize_text_field($meta_in['quick_link_href'] ?? $defaults['meta']['quick_link_href']),
            'quick_link_label_vi' => sanitize_text_field($meta_in['quick_link_label_vi'] ?? $defaults['meta']['quick_link_label_vi']),
            'quick_link_label_en' => sanitize_text_field($meta_in['quick_link_label_en'] ?? $defaults['meta']['quick_link_label_en']),
            'quick_link_label_zh' => sanitize_text_field($meta_in['quick_link_label_zh'] ?? $defaults['meta']['quick_link_label_zh']),
        ];

        $raw_socials = is_array($input['socials'] ?? null) ? $input['socials'] : $defaults['socials'];
        $socials = [];
        foreach ($raw_socials as $idx => $soc) {
            if (!is_array($soc)) {
                continue;
            }
            $label = sanitize_text_field($soc['label'] ?? '');
            $url = esc_url_raw(trim($soc['url'] ?? ''));
            if ($label === '') {
                continue;
            }
            $socials[] = [
                'id'      => sanitize_title($soc['id'] ?? $label) ?: ('social-' . $idx),
                'label'   => $label,
                'url'     => $url,
                'enabled' => !empty($soc['enabled']),
            ];
        }

        return [
            'items'      => $items,
            'header_cta' => $header_cta,
            'meta'       => $meta,
            'socials'    => $socials,
        ];
    }

    public static function get_navigation_response(): \WP_REST_Response {
        return new \WP_REST_Response(self::get_navigation(), 200);
    }

    public static function update_navigation_response(\WP_REST_Request $request): \WP_REST_Response {
        $params = $request->get_json_params();
        if (!is_array($params)) {
            return new \WP_REST_Response(['ok' => false, 'error' => 'Invalid JSON payload'], 400);
        }
        $sanitized = self::sanitize_navigation($params);
        update_option(self::NAV_OPTION_KEY, $sanitized);
        self::send_revalidate_webhook('navigation', '');
        return new \WP_REST_Response(['ok' => true, 'navigation' => $sanitized], 200);
    }

    public static function get_site_settings_response(): \WP_REST_Response {
        $settings = self::get_settings();
        return new \WP_REST_Response([
            'name'          => $settings['nap_name'],
            'telephone'     => $settings['nap_phone'],
            'displayPhone'  => $settings['nap_display_phone'],
            'email'         => $settings['nap_email'],
            'address'       => $settings['nap_address'],
            'llmsIntro'     => $settings['llms_intro'],
            'frontendUrl'   => $settings['frontend_url'],
        ], 200);
    }

    public static function create_lead_response(\WP_REST_Request $request): \WP_REST_Response {
        $params = $request->get_json_params();
        if (!is_array($params)) {
            $params = $request->get_params();
        }

        $full_name      = sanitize_text_field($params['fullName'] ?? '');
        $phone          = sanitize_text_field($params['phone'] ?? '');
        $email          = sanitize_email($params['email'] ?? '');
        $typology       = sanitize_text_field($params['typology'] ?? 'all');
        $preferred_time = sanitize_text_field($params['preferredTime'] ?? '');
        $message        = sanitize_textarea_field($params['message'] ?? '');
        $locale         = sanitize_text_field($params['locale'] ?? 'vi');

        if ($full_name === '' || $phone === '') {
            return new \WP_REST_Response(['ok' => false, 'error' => 'Missing required fields (fullName, phone).'], 400);
        }

        $content = sprintf(
            "Họ tên: %s\nĐiện thoại: %s\nEmail: %s\nLoại hình quan tâm: %s\nThời gian liên hệ: %s\nNgôn ngữ: %s\n\nLời nhắn:\n%s",
            $full_name,
            $phone,
            $email,
            $typology,
            $preferred_time,
            $locale,
            $message
        );

        $post_id = wp_insert_post([
            'post_type'    => 'alize_lead',
            'post_status'  => 'publish',
            'post_title'   => sprintf('%s — %s (%s)', $full_name, $phone, strtoupper($typology)),
            'post_content' => $content,
        ], true);

        if (is_wp_error($post_id)) {
            return new \WP_REST_Response(['ok' => false, 'error' => $post_id->get_error_message()], 500);
        }

        update_post_meta($post_id, 'lead_full_name', $full_name);
        update_post_meta($post_id, 'lead_phone', $phone);
        update_post_meta($post_id, 'lead_email', $email);
        update_post_meta($post_id, 'lead_typology', $typology);
        update_post_meta($post_id, 'lead_preferred_time', $preferred_time);
        update_post_meta($post_id, 'lead_locale', $locale);

        $settings = self::get_settings();
        $admin_email = get_option('admin_email');
        if (is_email($admin_email)) {
            wp_mail(
                $admin_email,
                '[Alizé Residence] Khách hàng mới: ' . $full_name . ' (' . $phone . ')',
                $content,
                ['Content-Type: text/plain; charset=UTF-8']
            );
        }

        return new \WP_REST_Response([
            'ok'     => true,
            'leadId' => $post_id,
            'notify' => $settings['nap_email'],
        ], 201);
    }

    public static function register_admin_menus(): void {
        // Unified Branded Top-Level Control Center right below WP Dashboard
        add_menu_page(
            'Alizé Residence CMS — Trung tâm điều khiển',
            'Alizé CMS',
            'edit_posts',
            'alize-hub',
            [self::class, 'render_hub_page'],
            'dashicons-admin-multisite',
            3
        );

        add_submenu_page(
            'alize-hub',
            'Tổng quan Alizé CMS',
            'Tổng quan',
            'edit_posts',
            'alize-hub',
            [self::class, 'render_hub_page']
        );

        add_submenu_page(
            'alize-hub',
            'Trang chủ Alizé Residence (Home Page)',
            'Trang chủ (Home)',
            'manage_options',
            'alize-home',
            [self::class, 'render_home_page']
        );

        add_submenu_page(
            'alize-hub',
            'Menu & Điều hướng Next.js',
            'Menu & Giao diện',
            'manage_options',
            'alize-navigation',
            [self::class, 'render_navigation_page']
        );

        add_submenu_page(
            'alize-hub',
            'Cài đặt & Đồng bộ Next.js',
            'Cài đặt & Cache',
            'manage_options',
            'alize-headless-cms',
            [self::class, 'render_settings_page']
        );

        add_submenu_page(
            'alize-hub',
            'Hướng dẫn vận hành Alizé CMS',
            'Hướng dẫn sử dụng',
            'edit_posts',
            'alize-guide',
            [self::class, 'render_guide_page']
        );
    }

    public static function register_dashboard_widget(): void {
        wp_add_dashboard_widget(
            'alize_quick_control_widget',
            'Alizé Residence — Điều khiển nhanh Website Next.js',
            [self::class, 'render_dashboard_widget']
        );
    }

    public static function render_dashboard_widget(): void {
        $s = self::get_settings();
        ?>
        <p style="margin-top:0;">Truy cập nhanh các khu vực quản trị nội dung và giao diện của <strong><?php echo esc_html($s['nap_name']); ?></strong>:</p>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:12px;">
            <a href="<?php echo esc_url(admin_url('admin.php?page=alize-hub')); ?>" class="button button-primary" style="text-align:center;">Trung tâm Alizé CMS</a>
            <a href="<?php echo esc_url(admin_url('admin.php?page=alize-home')); ?>" class="button button-secondary" style="text-align:center;">Chỉnh Trang chủ (Home)</a>
            <a href="<?php echo esc_url(admin_url('admin.php?page=alize-navigation')); ?>" class="button" style="text-align:center;">Chỉnh Menu &amp; Header</a>
            <a href="<?php echo esc_url(admin_url('edit.php?post_type=apartment')); ?>" class="button" style="text-align:center;">Quản lý Căn hộ</a>
            <a href="<?php echo esc_url(admin_url('edit.php?post_type=alize_lead')); ?>" class="button" style="text-align:center;">Khách hàng (Leads)</a>
            <a href="<?php echo esc_url(admin_url('admin.php?page=alize-guide')); ?>" class="button" style="text-align:center;">Hướng dẫn sử dụng</a>
        </div>
        <?php
    }

    public static function register_settings(): void {
        register_setting('alize_headless_group', self::OPTION_KEY, [
            'sanitize_callback' => [self::class, 'sanitize_settings'],
        ]);

        register_setting('alize_navigation_group', self::NAV_OPTION_KEY, [
            'sanitize_callback' => [self::class, 'sanitize_navigation'],
        ]);

        register_setting('alize_home_group', self::HOME_OPTION_KEY, [
            'sanitize_callback' => [self::class, 'sanitize_home'],
        ]);
    }

    public static function sanitize_settings($input): array {
        $in = is_array($input) ? $input : [];
        return [
            'frontend_url'      => esc_url_raw(rtrim($in['frontend_url'] ?? 'https://alize-residence.com', '/')),
            'revalidate_secret' => sanitize_text_field($in['revalidate_secret'] ?? ''),
            'redirect_frontend' => !empty($in['redirect_frontend']) ? 1 : 0,
            'nap_name'          => sanitize_text_field($in['nap_name'] ?? 'Alizé Residence Đà Nẵng'),
            'nap_phone'         => sanitize_text_field($in['nap_phone'] ?? '+84965355355'),
            'nap_display_phone' => sanitize_text_field($in['nap_display_phone'] ?? '+84 (965) 355-355'),
            'nap_email'         => sanitize_email($in['nap_email'] ?? 'contact@alize-residence.com'),
            'nap_address'       => sanitize_text_field($in['nap_address'] ?? ''),
            'llms_intro'        => sanitize_textarea_field($in['llms_intro'] ?? ''),
        ];
    }

    public static function handle_manual_sync_cache(): void {
        if (!current_user_can('manage_options')) {
            wp_die('Unauthorized');
        }
        check_admin_referer('alize_sync_cache_action');

        $settings = self::get_settings();
        $frontend = rtrim($settings['frontend_url'] ?? '', '/');
        $secret   = $settings['revalidate_secret'] ?? '';
        $status   = 'missing';

        if ($frontend !== '' && $secret !== '') {
            $resp = wp_remote_post($frontend . '/api/revalidate', [
                'timeout' => 8,
                'headers' => [
                    'Content-Type'        => 'application/json',
                    'x-revalidate-secret' => $secret,
                ],
                'body'    => wp_json_encode([
                    'postType' => 'all',
                    'slug'     => '',
                ]),
            ]);
            if (!is_wp_error($resp) && wp_remote_retrieve_response_code($resp) === 200) {
                $status = 'ok';
            } else {
                $status = 'error';
            }
        }

        $redirect = wp_get_referer() ?: admin_url('admin.php?page=alize-hub');
        wp_safe_redirect(add_query_arg('alize_sync', $status, $redirect));
        exit;
    }

    private static function render_admin_shell_header(string $active_slug, string $title, string $subtitle): void {
        $s = self::get_settings();
        $sync_state = isset($_GET['alize_sync']) ? sanitize_text_field(wp_unslash($_GET['alize_sync'])) : '';
        $tabs = [
            'alize-hub'          => ['label' => 'Tổng quan',          'icon' => 'dashicons-dashboard'],
            'alize-home'         => ['label' => 'Trang chủ',          'icon' => 'dashicons-admin-home'],
            'alize-navigation'   => ['label' => 'Menu & Giao diện',   'icon' => 'dashicons-menu-alt3'],
            'alize-headless-cms' => ['label' => 'Cài đặt & Cache',    'icon' => 'dashicons-admin-generic'],
            'alize-guide'        => ['label' => 'Hướng dẫn',          'icon' => 'dashicons-book-alt'],
        ];
        ?>
        <style>
            .alize-wrap { max-width:1520px; width:100%; margin:0; padding:22px 28px 64px 8px; box-sizing:border-box; color:#151926; }
            .alize-hero { position:relative; overflow:hidden; background:linear-gradient(135deg, #111521 0%, #1c2336 60%, #242b40 100%); color:#F4F3ED; border-radius:16px; padding:28px 32px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:20px; box-shadow:0 14px 36px rgba(17,21,33,0.14); border:1px solid rgba(224,172,135,0.18); }
            .alize-hero::after { content:''; position:absolute; top:-60px; right:-40px; width:340px; height:340px; background:radial-gradient(circle, rgba(224,172,135,0.2) 0%, rgba(224,172,135,0) 70%); pointer-events:none; }
            .alize-hero-badge { display:inline-flex; align-items:center; gap:7px; background:rgba(224,172,135,0.14); border:1px solid rgba(224,172,135,0.35); color:#E0AC87; font-size:10px; font-weight:700; letter-spacing:0.2em; text-transform:uppercase; padding:5px 12px; border-radius:999px; margin-bottom:10px; }
            .alize-hero h1 { font-family:'Playfair Display', Georgia, serif; color:#F8F6F0; font-size:28px; line-height:1.2; margin:0 0 6px; font-weight:600; padding:0; letter-spacing:-0.01em; }
            .alize-hero p { color:rgba(244,243,237,0.72); margin:0; font-size:13.5px; max-width:680px; line-height:1.55; }
            .alize-hero-actions { position:relative; z-index:2; display:flex; flex-wrap:wrap; gap:10px; align-items:center; }
            .alize-btn-gold { background:linear-gradient(135deg, #8B7043 0%, #a58652 100%) !important; border:1px solid rgba(224,172,135,0.35) !important; color:#fff !important; font-weight:600 !important; font-size:13px !important; border-radius:9px !important; padding:0 18px !important; height:40px !important; line-height:38px !important; cursor:pointer; text-decoration:none; display:inline-flex; align-items:center; gap:8px; box-shadow:0 4px 14px rgba(139,112,67,0.32); transition:all 0.16s ease; }
            .alize-btn-gold:hover { transform:translateY(-1px); box-shadow:0 6px 20px rgba(139,112,67,0.42); color:#fff !important; }
            .alize-btn-outline { background:rgba(255,255,255,0.07) !important; border:1px solid rgba(244,243,237,0.24) !important; color:#F4F3ED !important; font-weight:500 !important; font-size:13px !important; border-radius:9px !important; padding:0 16px !important; height:40px !important; line-height:38px !important; text-decoration:none; display:inline-flex; align-items:center; gap:7px; backdrop-filter:blur(8px); transition:all 0.16s ease; }
            .alize-btn-outline:hover { background:rgba(255,255,255,0.14) !important; border-color:rgba(224,172,135,0.5) !important; color:#fff !important; }

            /* Unified Segmented Pill Top Navigation */
            .alize-top-nav-wrap { margin:20px 0 24px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; }
            .alize-top-nav { display:inline-flex; flex-wrap:wrap; gap:4px; padding:5px; background:#FFFFFF; border:1px solid #E5E0D5; border-radius:12px; box-shadow:0 2px 8px rgba(21,25,38,0.04); }
            .alize-top-nav a { display:inline-flex; align-items:center; gap:7px; padding:9px 18px; border-radius:8px; text-decoration:none; font-weight:600; font-size:13px; color:#5A6070; background:transparent; transition:all 0.16s ease; }
            .alize-top-nav a:hover { color:#151926; background:#F6F4EF; }
            .alize-top-nav a.active { background:#151926; color:#F8F6F0; box-shadow:0 3px 10px rgba(21,25,38,0.16); }
            .alize-top-nav a.active .dashicons { color:#E0AC87; }

            /* Elevated Editorial Cards */
            .alize-card { background:#FFFFFF; border:1px solid #E5E0D5; border-radius:14px; padding:24px 28px; margin-bottom:20px; box-shadow:0 4px 18px rgba(21,25,38,0.035); }
            .alize-card h2 { font-family:'Playfair Display', Georgia, serif; margin:0 0 6px; font-size:19px; font-weight:600; color:#151926; }
            .alize-card-sub { margin:0 0 20px; color:#666B7A; font-size:13.5px; line-height:1.5; }

            /* Refined Toast Banners */
            .alize-banner-ok { background:#FFFFFF; border:1px solid #B7E4C7; border-left:4px solid #1B8A5A; padding:13px 18px; border-radius:10px; margin-bottom:18px; font-weight:600; font-size:13.5px; color:#115E3C; box-shadow:0 4px 12px rgba(27,138,90,0.08); }
            .alize-banner-warn { background:#FFFFFF; border:1px solid #F3D9A4; border-left:4px solid #C68B17; padding:13px 18px; border-radius:10px; margin-bottom:18px; font-size:13.5px; color:#7A5300; }
            .alize-banner-err { background:#FFFFFF; border:1px solid #F5C2C7; border-left:4px solid #C92A2A; padding:13px 18px; border-radius:10px; margin-bottom:18px; font-size:13.5px; color:#8A1C1E; }

            @media (max-width: 782px) {
                .alize-wrap { padding:14px 12px 48px 0; }
                .alize-hero { padding:20px; }
                .alize-hero h1 { font-size:22px; }
                .alize-card { padding:18px; }
            }
        </style>
        <div class="alize-wrap">
            <div class="alize-hero">
                <div style="position:relative;z-index:2;">
                    <div class="alize-hero-badge">● ALIZÉ STUDIO CMS v2.2</div>
                    <h1><?php echo esc_html($title); ?></h1>
                    <p><?php echo esc_html($subtitle); ?></p>
                </div>
                <div class="alize-hero-actions">
                    <?php if (!empty($s['frontend_url'])): ?>
                        <a href="<?php echo esc_url($s['frontend_url']); ?>" target="_blank" rel="noreferrer" class="alize-btn-outline">
                            Mở Website Next.js ↗
                        </a>
                    <?php endif; ?>
                    <?php if (current_user_can('manage_options')): ?>
                        <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" style="margin:0;">
                            <input type="hidden" name="action" value="alize_sync_cache" />
                            <?php wp_nonce_field('alize_sync_cache_action'); ?>
                            <button type="submit" class="alize-btn-gold">↻ Đồng bộ &amp; Xóa Cache</button>
                        </form>
                    <?php endif; ?>
                </div>
            </div>

            <div class="alize-top-nav-wrap">
                <nav class="alize-top-nav" aria-label="Alizé CMS Navigation">
                    <?php foreach ($tabs as $slug => $tab): ?>
                        <a href="<?php echo esc_url(admin_url('admin.php?page=' . $slug)); ?>" class="<?php echo $active_slug === $slug ? 'active' : ''; ?>">
                            <span class="dashicons <?php echo esc_attr($tab['icon']); ?>" style="font-size:16px;width:16px;height:16px;"></span>
                            <?php echo esc_html($tab['label']); ?>
                        </a>
                    <?php endforeach; ?>
                </nav>
            </div>

            <?php
            if (isset($_GET['settings-updated']) && $_GET['settings-updated'] === 'true') {
                echo '<div class="alize-banner-ok">✓ Đã lưu thay đổi thành công và đồng bộ làm mới Cache (Next.js ISR + Upstash Redis)!</div>';
            }
            if ($sync_state === 'ok') {
                echo '<div class="alize-banner-ok">✓ Đã kết nối Next.js và xóa sạch Cache ISR + Upstash Redis thành công!</div>';
            } elseif ($sync_state === 'missing') {
                echo '<div class="alize-banner-warn">⚠ Chưa cấu hình Frontend URL hoặc Revalidate Secret. Vui lòng kiểm tra trong mục <strong>Cài đặt &amp; Cache</strong>.</div>';
            } elseif ($sync_state === 'error') {
                echo '<div class="alize-banner-err">✕ Không thể gọi webhook <code>/api/revalidate</code> của Next.js (kiểm tra lại domain Frontend URL và Revalidate Secret).</div>';
            }
    }

    private static function render_admin_shell_footer(): void {
        echo '</div>';
    }

    public static function render_hub_page(): void {
        self::render_admin_shell_header(
            'alize-hub',
            'Trung tâm điều khiển Alizé Residence',
            'Quản lý tập trung toàn bộ nội dung đa ngôn ngữ (VI / EN / ZH), Menu giao diện, Rank Math SEO và Khách hàng (Leads).'
        );

        $collections = [
            ['type' => 'apartment',     'title' => 'Bộ sưu tập Căn hộ',    'desc' => 'Quản lý danh sách căn hộ, diện tích, tầng, tiện ích & thư viện ảnh.',   'icon' => 'dashicons-building',       'route' => '/apartments'],
            ['type' => 'floor_level',   'title' => 'Mặt bằng Phân tầng',   'desc' => 'Sơ đồ 39 tầng, cao độ, hướng view và nhóm phân khu.',                    'icon' => 'dashicons-grid-view',      'route' => '/floorplans'],
            ['type' => 'unit_typology', 'title' => 'Loại hình Căn hộ',     'desc' => 'Layout 2D / 3D, diện tích tim tường & thông thủy từng mẫu căn.',         'icon' => 'dashicons-layout',         'route' => '/floorplans'],
            ['type' => 'gallery_item',  'title' => 'Thư viện Hình ảnh 4K', 'desc' => 'Ảnh phối cảnh kiến trúc, nội thất, tiện ích biển Mỹ Khê.',               'icon' => 'dashicons-format-gallery', 'route' => '/gallery'],
            ['type' => 'post',          'title' => 'Nhật ký & Tin tức',    'desc' => 'Bài viết tiến độ thi công, thị trường, kiến trúc & chuyên mục.',         'icon' => 'dashicons-admin-post',     'route' => '/news'],
            ['type' => 'legal_doc',     'title' => 'Hồ sơ Pháp lý',        'desc' => 'Quy hoạch 1/500, giấy phép xây dựng, phê duyệt cơ quan chức năng.',      'icon' => 'dashicons-media-document', 'route' => '/legal'],
            ['type' => 'sales_kit',     'title' => 'Tài liệu bán hàng',    'desc' => 'Brochure 4K, bảng giá, chính sách bán hàng, bảng tính dòng tiền.',       'icon' => 'dashicons-portfolio',      'route' => '/sales-kit'],
            ['type' => 'faq_item',      'title' => 'Câu hỏi thường gặp',   'desc' => 'Giải đáp pháp lý, sở hữu người nước ngoài, vận hành 85/15.',             'icon' => 'dashicons-editor-help',    'route' => '/faq'],
            ['type' => 'page',          'title' => 'Trang Chính sách',     'desc' => 'Chính sách bảo mật (/privacy), Điều khoản (/terms), Quy chế.',           'icon' => 'dashicons-admin-page',     'route' => '/privacy'],
            ['type' => 'alize_lead',    'title' => 'Khách hàng (Leads)',   'desc' => 'Danh sách khách đăng ký tư vấn từ form liên hệ trên website Next.js.',   'icon' => 'dashicons-email-alt',      'route' => '/contact'],
        ];
        $home_data = self::get_home();
        $nav_data = self::get_navigation();
        $total_records = 0;
        foreach ($collections as $col_c) {
            if ($col_c['type'] === 'alize_lead') {
                continue;
            }
            $cnt = wp_count_posts($col_c['type']);
            $total_records += isset($cnt->publish) ? (int) $cnt->publish : 0;
        }
        $home_keys_total = count($home_data['copy']['vi']) + count($home_data['copy']['en']) + count($home_data['copy']['zh']);
        $menu_active_count = count(array_filter($nav_data['items'], static fn($it) => !empty($it['enabled'])));
        ?>
        <style>
            .alize-kpi-strip { display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:16px; margin-bottom:24px; }
            .alize-kpi-card { background:#FFFFFF; border:1px solid #E5E0D5; border-radius:14px; padding:18px 22px; display:flex; align-items:center; justify-content:space-between; box-shadow:0 3px 12px rgba(21,25,38,0.03); }
            .alize-kpi-label { font-size:11px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:#8B7043; margin-bottom:6px; }
            .alize-kpi-val { font-family:'Playfair Display', Georgia, serif; font-size:28px; font-weight:600; color:#151926; line-height:1.1; }
            .alize-kpi-sub { font-size:12px; color:#666B7A; margin-top:4px; }
            .alize-hub-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(310px, 1fr)); gap:18px; }
            .alize-hub-tile { background:#FFFFFF; border:1px solid #E5E0D5; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between; transition:transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease; }
            .alize-hub-tile:hover { border-color:#8B7043; transform:translateY(-3px); box-shadow:0 12px 26px rgba(21,25,38,0.07); }
            .alize-tile-top { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; margin-bottom:12px; }
            .alize-tile-icon { width:44px; height:44px; border-radius:11px; background:#F6F4EF; border:1px solid #EAE5D9; color:#8B7043; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
            .alize-tile-count { font-family:'Playfair Display', Georgia, serif; font-size:28px; font-weight:600; color:#151926; line-height:1; }
            .alize-tile-route { font-size:11px; font-family:monospace; color:#8B7043; background:#F6F4EF; border:1px solid #EAE5D9; padding:3px 9px; border-radius:999px; display:inline-block; margin-bottom:10px; }
            .alize-tile-actions { display:flex; gap:10px; margin-top:18px; padding-top:14px; border-top:1px solid #F2EFE8; }
            .alize-api-pills { display:flex; flex-wrap:wrap; gap:10px; margin-top:12px; }
            .alize-api-pill { font-family:monospace; font-size:12px; background:#FAF8F3; border:1px solid #E5E0D5; padding:8px 14px; border-radius:9px; text-decoration:none; color:#151926; transition:all 0.15s ease; display:inline-flex; align-items:center; gap:6px; }
            .alize-api-pill::before { content:''; width:7px; height:7px; border-radius:999px; background:#1B8A5A; }
            .alize-api-pill:hover { border-color:#8B7043; color:#8B7043; background:#FFFFFF; }
            @media (max-width: 1100px) { .alize-kpi-strip { grid-template-columns:repeat(2, minmax(0, 1fr)); } }
            @media (max-width: 640px) { .alize-kpi-strip { grid-template-columns:1fr; } }
        </style>

        <div class="alize-kpi-strip">
            <div class="alize-kpi-card">
                <div>
                    <div class="alize-kpi-label">Nội dung xuất bản</div>
                    <div class="alize-kpi-val"><?php echo esc_html((string) $total_records); ?></div>
                    <div class="alize-kpi-sub">9 danh mục trang con</div>
                </div>
                <div class="alize-tile-icon"><span class="dashicons dashicons-database"></span></div>
            </div>
            <div class="alize-kpi-card">
                <div>
                    <div class="alize-kpi-label">Trường Trang chủ</div>
                    <div class="alize-kpi-val"><?php echo esc_html((string) $home_keys_total); ?></div>
                    <div class="alize-kpi-sub">3 ngôn ngữ VI / EN / ZH</div>
                </div>
                <a href="<?php echo esc_url(admin_url('admin.php?page=alize-home')); ?>" class="button button-small">Chỉnh sửa</a>
            </div>
            <div class="alize-kpi-card">
                <div>
                    <div class="alize-kpi-label">Mục Menu Next.js</div>
                    <div class="alize-kpi-val"><?php echo esc_html((string) $menu_active_count); ?></div>
                    <div class="alize-kpi-sub">Đồng bộ Header &amp; Footer</div>
                </div>
                <a href="<?php echo esc_url(admin_url('admin.php?page=alize-navigation')); ?>" class="button button-small">Tùy chỉnh</a>
            </div>
            <div class="alize-kpi-card">
                <div>
                    <div class="alize-kpi-label">Kiến trúc Cache</div>
                    <div class="alize-kpi-val" style="font-size:20px;color:#1B8A5A;">● Đang hoạt động</div>
                    <div class="alize-kpi-sub">Next.js ISR + Upstash Redis</div>
                </div>
                <div class="alize-tile-icon" style="color:#1B8A5A;"><span class="dashicons dashicons-performance"></span></div>
            </div>
        </div>

        <div class="alize-hub-grid">
            <?php foreach ($collections as $col):
                $counts = wp_count_posts($col['type']);
                $published = isset($counts->publish) ? (int) $counts->publish : 0;
                $list_url = $col['type'] === 'post' ? admin_url('edit.php') : admin_url('edit.php?post_type=' . $col['type']);
                $new_url  = $col['type'] === 'post' ? admin_url('post-new.php') : admin_url('post-new.php?post_type=' . $col['type']);
            ?>
                <div class="alize-hub-tile">
                    <div>
                        <div class="alize-tile-top">
                            <div class="alize-tile-icon">
                                <span class="dashicons <?php echo esc_attr($col['icon']); ?>"></span>
                            </div>
                            <div style="text-align:right;">
                                <div class="alize-tile-count"><?php echo esc_html((string) $published); ?></div>
                                <div style="font-size:11px;color:#666B7A;margin-top:2px;">đang hiển thị</div>
                            </div>
                        </div>
                        <h3 style="margin:4px 0 6px;font-size:16px;font-weight:600;color:#151926;"><?php echo esc_html($col['title']); ?></h3>
                        <span class="alize-tile-route"><?php echo esc_html($col['route']); ?></span>
                        <p style="margin:0;font-size:13px;color:#5A6070;line-height:1.55;"><?php echo esc_html($col['desc']); ?></p>
                    </div>
                    <div class="alize-tile-actions">
                        <a href="<?php echo esc_url($list_url); ?>" class="button button-primary" style="flex:1;text-align:center;">Quản lý</a>
                        <?php if ($col['type'] !== 'alize_lead'): ?>
                            <a href="<?php echo esc_url($new_url); ?>" class="button">+ Thêm mới</a>
                        <?php endif; ?>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>

        <div class="alize-card" style="margin-top:24px;">
            <h2>Trạng thái REST API kết nối với Next.js &amp; Upstash Redis</h2>
            <p class="alize-card-sub">Bấm vào từng endpoint để kiểm tra trực tiếp dữ liệu JSON mà website Next.js đang đồng bộ:</p>
            <div class="alize-api-pills">
                <a class="alize-api-pill" href="<?php echo esc_url(rest_url('alize/v1/home')); ?>" target="_blank" rel="noreferrer">GET /alize/v1/home</a>
                <a class="alize-api-pill" href="<?php echo esc_url(rest_url('alize/v1/navigation')); ?>" target="_blank" rel="noreferrer">GET /alize/v1/navigation</a>
                <a class="alize-api-pill" href="<?php echo esc_url(rest_url('alize/v1/site-settings')); ?>" target="_blank" rel="noreferrer">GET /alize/v1/site-settings</a>
                <a class="alize-api-pill" href="<?php echo esc_url(rest_url('wp/v2/apartment?per_page=20')); ?>" target="_blank" rel="noreferrer">GET /wp/v2/apartment</a>
                <a class="alize-api-pill" href="<?php echo esc_url(rest_url('wp/v2/posts?per_page=20')); ?>" target="_blank" rel="noreferrer">GET /wp/v2/posts</a>
                <a class="alize-api-pill" href="<?php echo esc_url(rest_url('wp/v2/gallery_item?per_page=20')); ?>" target="_blank" rel="noreferrer">GET /wp/v2/gallery_item</a>
                <a class="alize-api-pill" href="<?php echo esc_url(rest_url('wp/v2/faq_item?per_page=20')); ?>" target="_blank" rel="noreferrer">GET /wp/v2/faq_item</a>
            </div>
        </div>
        <?php
        self::render_admin_shell_footer();
    }

    public static function render_navigation_page(): void {
        $nav = self::get_navigation();
        $opt = self::NAV_OPTION_KEY;
        $presets = [
            '/'           => 'Trang chủ (/)',
            '/apartments' => 'Bộ sưu tập căn hộ (/apartments)',
            '/floorplans' => 'Mặt bằng & Phối cảnh (/floorplans)',
            '/gallery'    => 'Thư viện hình ảnh (/gallery)',
            '/news'       => 'Nhật ký & Tin tức (/news)',
            '/legal'      => 'Tài liệu pháp lý (/legal)',
            '/sales-kit'  => 'Tài liệu bán hàng (/sales-kit)',
            '/faq'        => 'Câu hỏi thường gặp (/faq)',
            '/contact'    => 'Liên hệ & Đặt lịch (/contact)',
            '/privacy'    => 'Chính sách bảo mật (/privacy)',
            '/terms'      => 'Điều khoản sử dụng (/terms)',
            '/regulations'=> 'Quy chế hoạt động (/regulations)',
        ];

        self::render_admin_shell_header(
            'alize-navigation',
            'Menu & Điều hướng giao diện Next.js',
            'Chỉnh sửa trực quan toàn bộ Menu Overlay, nút CTA Header, Footer, ảnh xem trước & 3 ngôn ngữ (VI / EN / ZH) kèm chế độ Xem trước trực tiếp.'
        );
        ?>
        <style>
            .alize-subtabs { display:inline-flex; flex-wrap:wrap; gap:4px; padding:5px; background:#FFFFFF; border:1px solid #E5E0D5; border-radius:12px; margin-bottom:20px; box-shadow:0 2px 8px rgba(21,25,38,0.04); }
            .alize-subtab { border:none; background:transparent; color:#5A6070; padding:9px 16px; border-radius:8px; font-weight:600; font-size:13px; cursor:pointer; transition:all 0.15s ease; }
            .alize-subtab:hover { color:#151926; background:#F6F4EF; }
            .alize-subtab.active { background:#8B7043; color:#FFFFFF; box-shadow:0 3px 10px rgba(139,112,67,0.28); }
            .alize-acc-item { border:1px solid #E5E0D5; border-radius:12px; margin-bottom:12px; background:#FFFFFF; overflow:hidden; transition:border-color 0.16s ease, box-shadow 0.16s ease; }
            .alize-acc-item.open { border-color:#8B7043; box-shadow:0 8px 22px rgba(139,112,67,0.1); }
            .alize-acc-head { display:flex; align-items:center; justify-content:space-between; gap:14px; padding:14px 18px; background:#FAF8F3; cursor:pointer; user-select:none; }
            .alize-acc-left { display:flex; align-items:center; gap:14px; min-width:0; flex:1; }
            .alize-num-pill { background:#151926; color:#E0AC87; font-weight:700; font-size:12px; padding:5px 10px; border-radius:7px; letter-spacing:0.1em; flex-shrink:0; }
            .alize-mini-thumb { width:62px; height:40px; object-fit:cover; border-radius:7px; border:1px solid #DCD6C8; background:#F0EBE1; flex-shrink:0; }
            .alize-acc-title { font-weight:600; font-size:14.5px; color:#151926; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
            .alize-acc-href { font-family:monospace; font-size:11.5px; color:#8B7043; background:#F0EBE1; padding:2px 8px; border-radius:999px; display:inline-block; margin-top:3px; }
            .alize-acc-right { display:flex; align-items:center; gap:8px; flex-shrink:0; }
            .alize-toggle-pill { display:inline-flex; align-items:center; gap:5px; font-size:12px; font-weight:600; background:#FFFFFF; border:1px solid #DCD6C8; padding:5px 10px; border-radius:999px; color:#151926; }
            .alize-acc-body { display:none; padding:20px 22px; border-top:1px solid #EFECE3; background:#FFFFFF; }
            .alize-acc-item.open .alize-acc-body { display:block; }
            .alize-grid-3 { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:16px; }
            .alize-grid-2 { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:16px; }
            .alize-field { margin-bottom:12px; }
            .alize-field label { display:block; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:#666B7A; margin-bottom:5px; }
            .alize-field input[type="text"], .alize-field input[type="url"], .alize-field input[type="email"], .alize-field select { width:100%; padding:8px 12px; font-size:13.5px; }
            .alize-lang-box { background:#FAF8F3; border:1px solid #EAE5D9; border-radius:11px; padding:15px; }
            .alize-lang-box h4 { margin:0 0 12px; font-size:11.5px; color:#8B7043; text-transform:uppercase; letter-spacing:0.1em; }
            .alize-img-picker-row { display:flex; gap:10px; align-items:center; }
            .alize-sticky-save { position:sticky; bottom:18px; z-index:40; background:rgba(18,22,34,0.94); backdrop-filter:blur(12px); color:#F4F3ED; padding:14px 22px; border-radius:14px; border:1px solid rgba(224,172,135,0.22); display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; box-shadow:0 14px 32px rgba(18,22,34,0.26); margin-top:22px; }
            /* Live Preview */
            .alize-preview-stage { background:#F0EBE1; color:#151926; border:1px solid #d6d3c8; border-radius:12px; overflow:hidden; }
            .alize-preview-top { display:flex; align-items:center; justify-content:space-between; padding:12px 20px; border-bottom:1px solid rgba(21,25,38,0.1); background:#F0EBE1; }
            .alize-preview-body { display:grid; grid-template-columns:1.35fr 1fr; gap:24px; padding:24px; align-items:center; }
            .alize-preview-list { list-style:none; margin:0; padding:0; }
            .alize-preview-list li { padding:7px 10px; border-radius:6px; cursor:pointer; transition:all 0.15s ease; }
            .alize-preview-list li.active, .alize-preview-list li:hover { background:rgba(139,112,67,0.08); }
            .alize-preview-list .p-num { font-size:11px; font-weight:700; color:#8B7043; margin-right:10px; }
            .alize-preview-list .p-title { font-family:Georgia, serif; font-size:18px; text-transform:uppercase; letter-spacing:0.02em; }
            .alize-preview-list .p-sub { display:block; font-size:10px; font-weight:700; color:#8B7043; letter-spacing:0.14em; margin-left:26px; margin-top:2px; text-transform:uppercase; }
            .alize-preview-card { background:#F4F3ED; border:1px solid #D6D3C8; border-radius:10px; padding:14px; }
            .alize-preview-img-wrap { position:relative; aspect-ratio:16/9.5; border-radius:8px; overflow:hidden; background:#151926; }
            .alize-preview-img-wrap img { width:100%; height:100%; object-fit:cover; display:block; }
            .alize-preview-cap { position:absolute; left:12px; right:12px; bottom:10px; color:#fff; text-shadow:0 2px 8px rgba(0,0,0,0.65); }
            .alize-preview-bottom { display:flex; flex-wrap:wrap; justify-content:space-between; gap:10px; padding:10px 20px; border-top:1px solid rgba(21,25,38,0.1); font-size:10px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; color:rgba(21,25,38,0.65); }
            @media (max-width: 1024px) { .alize-grid-3, .alize-grid-2, .alize-preview-body { grid-template-columns:1fr; } }
        </style>

        <div class="alize-subtabs" role="tablist">
            <button type="button" class="alize-subtab active" data-nav-tab="items">1. Danh sách Menu (<?php echo count($nav['items']); ?>)</button>
            <button type="button" class="alize-subtab" data-nav-tab="cta">2. Nút CTA Header</button>
            <button type="button" class="alize-subtab" data-nav-tab="concierge">3. Concierge &amp; Thanh đáy</button>
            <button type="button" class="alize-subtab" data-nav-tab="socials">4. Mạng xã hội</button>
            <button type="button" class="alize-subtab" data-nav-tab="preview">5. Xem trước trực tiếp</button>
        </div>

        <form method="post" action="options.php" id="alize-navigation-form">
            <?php settings_fields('alize_navigation_group'); ?>

            <!-- TAB 1: MENU ITEMS ACCORDION -->
            <div data-nav-panel="items" class="alize-card">
                <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;">
                    <div>
                        <h2>Danh sách mục Menu Overlay &amp; Footer</h2>
                        <p class="alize-card-sub" style="margin-bottom:0;">Bấm vào từng dòng để mở rộng chỉnh 3 ngôn ngữ &amp; ảnh preview. Dùng nút ↑ / ↓ để đổi thứ tự.</p>
                    </div>
                    <div style="display:flex;gap:8px;">
                        <button type="button" class="button" id="alize-expand-all">Mở tất cả</button>
                        <button type="button" class="button" id="alize-collapse-all">Thu gọn</button>
                        <button type="button" class="button button-primary" id="alize-add-menu-card">+ Thêm mục mới</button>
                    </div>
                </div>

                <div id="alize-acc-list">
                    <?php foreach ($nav['items'] as $idx => $item): ?>
                        <div class="alize-acc-item <?php echo $idx === 0 ? 'open' : ''; ?>" data-row-index="<?php echo (int) $idx; ?>">
                            <div class="alize-acc-head">
                                <div class="alize-acc-left">
                                    <span class="alize-num-pill"><?php echo esc_html(str_pad((string) ($idx + 1), 2, '0', STR_PAD_LEFT)); ?></span>
                                    <img class="alize-mini-thumb" src="<?php echo esc_url($item['image'] ?? ''); ?>" alt="" />
                                    <div style="min-width:0;">
                                        <div class="alize-acc-title"><?php echo esc_html($item['title_vi'] ?: 'Mục chưa đặt tên'); ?></div>
                                        <span class="alize-acc-href"><?php echo esc_html($item['href'] ?: '/'); ?></span>
                                    </div>
                                </div>
                                <div class="alize-acc-right" onclick="event.stopPropagation();">
                                    <label class="alize-toggle-pill">
                                        <input type="checkbox" name="<?php echo esc_attr($opt); ?>[items][<?php echo (int) $idx; ?>][enabled]" value="1" <?php checked(!empty($item['enabled'])); ?> /> Menu
                                    </label>
                                    <label class="alize-toggle-pill">
                                        <input type="checkbox" name="<?php echo esc_attr($opt); ?>[items][<?php echo (int) $idx; ?>][show_in_footer]" value="1" <?php checked(!empty($item['show_in_footer'])); ?> /> Footer
                                    </label>
                                    <button type="button" class="button button-small alize-move-up" title="Di chuyển lên">↑</button>
                                    <button type="button" class="button button-small alize-move-down" title="Di chuyển xuống">↓</button>
                                    <button type="button" class="button button-small alize-remove-card" style="color:#b32d2e;" title="Xóa mục">✕</button>
                                </div>
                            </div>

                            <div class="alize-acc-body">
                                <div class="alize-grid-3" style="margin-bottom:14px;">
                                    <div class="alize-field">
                                        <label>Đường dẫn trang (Route / URL)</label>
                                        <input type="text" class="alize-in-href" name="<?php echo esc_attr($opt); ?>[items][<?php echo (int) $idx; ?>][href]" value="<?php echo esc_attr($item['href'] ?? '/'); ?>" placeholder="/apartments hoặc https://..." />
                                    </div>
                                    <div class="alize-field">
                                        <label>Chọn nhanh trang có sẵn</label>
                                        <select class="alize-route-preset">
                                            <option value="">-- Giữ đường dẫn hiện tại --</option>
                                            <?php foreach ($presets as $p_href => $p_label): ?>
                                                <option value="<?php echo esc_attr($p_href); ?>" <?php selected($item['href'] ?? '', $p_href); ?>><?php echo esc_html($p_label); ?></option>
                                            <?php endforeach; ?>
                                        </select>
                                    </div>
                                    <div class="alize-field">
                                        <label>Mã định danh (ID không dấu)</label>
                                        <input type="text" name="<?php echo esc_attr($opt); ?>[items][<?php echo (int) $idx; ?>][id]" value="<?php echo esc_attr($item['id'] ?? ''); ?>" placeholder="vd: apartments" />
                                    </div>
                                </div>

                                <div class="alize-grid-3" style="margin-bottom:14px;">
                                    <div class="alize-lang-box">
                                        <h4>🇻🇳 Tiếng Việt (Mặc định)</h4>
                                        <div class="alize-field">
                                            <label>Tiêu đề Menu</label>
                                            <input type="text" class="alize-in-title-vi" name="<?php echo esc_attr($opt); ?>[items][<?php echo (int) $idx; ?>][title_vi]" value="<?php echo esc_attr($item['title_vi'] ?? ''); ?>" />
                                        </div>
                                        <div class="alize-field" style="margin-bottom:0;">
                                            <label>Phụ đề khi rê chuột</label>
                                            <input type="text" class="alize-in-sub-vi" name="<?php echo esc_attr($opt); ?>[items][<?php echo (int) $idx; ?>][sub_vi]" value="<?php echo esc_attr($item['sub_vi'] ?? ''); ?>" />
                                        </div>
                                    </div>
                                    <div class="alize-lang-box">
                                        <h4>🇬🇧 English</h4>
                                        <div class="alize-field">
                                            <label>Menu Title</label>
                                            <input type="text" class="alize-in-title-en" name="<?php echo esc_attr($opt); ?>[items][<?php echo (int) $idx; ?>][title_en]" value="<?php echo esc_attr($item['title_en'] ?? ''); ?>" />
                                        </div>
                                        <div class="alize-field" style="margin-bottom:0;">
                                            <label>Hover Subtitle</label>
                                            <input type="text" class="alize-in-sub-en" name="<?php echo esc_attr($opt); ?>[items][<?php echo (int) $idx; ?>][sub_en]" value="<?php echo esc_attr($item['sub_en'] ?? ''); ?>" />
                                        </div>
                                    </div>
                                    <div class="alize-lang-box">
                                        <h4>🇨🇳 中文 (Chinese)</h4>
                                        <div class="alize-field">
                                            <label>菜单标题</label>
                                            <input type="text" class="alize-in-title-zh" name="<?php echo esc_attr($opt); ?>[items][<?php echo (int) $idx; ?>][title_zh]" value="<?php echo esc_attr($item['title_zh'] ?? ''); ?>" />
                                        </div>
                                        <div class="alize-field" style="margin-bottom:0;">
                                            <label>副标题</label>
                                            <input type="text" class="alize-in-sub-zh" name="<?php echo esc_attr($opt); ?>[items][<?php echo (int) $idx; ?>][sub_zh]" value="<?php echo esc_attr($item['sub_zh'] ?? ''); ?>" />
                                        </div>
                                    </div>
                                </div>

                                <div class="alize-field" style="margin-bottom:0;">
                                    <label>Ảnh xem trước bên phải Menu Overlay (16:9.5)</label>
                                    <div class="alize-img-picker-row">
                                        <input type="url" class="alize-in-image" name="<?php echo esc_attr($opt); ?>[items][<?php echo (int) $idx; ?>][image]" value="<?php echo esc_attr($item['image'] ?? ''); ?>" placeholder="https://..." />
                                        <button type="button" class="button alize-pick-media" style="white-space:nowrap;">Chọn từ Thư viện ảnh</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    <?php endforeach; ?>
                </div>
            </div>

            <!-- TAB 2: HEADER CTA -->
            <div data-nav-panel="cta" class="alize-card" style="display:none;">
                <h2>Nút CTA góc trên bên phải Header</h2>
                <p class="alize-card-sub">Hiển thị cố định ở góc trên phải của tất cả các trang Next.js bên cạnh nút Mở Menu.</p>
                <div class="alize-grid-2">
                    <div class="alize-lang-box">
                        <h4>CTA chính (Chữ lớn Playfair)</h4>
                        <div class="alize-field"><label>Đường dẫn đích</label><input type="text" name="<?php echo esc_attr($opt); ?>[header_cta][primary_href]" value="<?php echo esc_attr($nav['header_cta']['primary_href']); ?>" /></div>
                        <div class="alize-field"><label>Nhãn Tiếng Việt</label><input type="text" name="<?php echo esc_attr($opt); ?>[header_cta][primary_label_vi]" value="<?php echo esc_attr($nav['header_cta']['primary_label_vi']); ?>" /></div>
                        <div class="alize-field"><label>Nhãn English</label><input type="text" name="<?php echo esc_attr($opt); ?>[header_cta][primary_label_en]" value="<?php echo esc_attr($nav['header_cta']['primary_label_en']); ?>" /></div>
                        <div class="alize-field" style="margin-bottom:0;"><label>Nhãn 中文</label><input type="text" name="<?php echo esc_attr($opt); ?>[header_cta][primary_label_zh]" value="<?php echo esc_attr($nav['header_cta']['primary_label_zh']); ?>" /></div>
                    </div>
                    <div class="alize-lang-box">
                        <h4>CTA phụ (Chữ nhỏ phía dưới)</h4>
                        <div class="alize-field"><label>Đường dẫn đích</label><input type="text" name="<?php echo esc_attr($opt); ?>[header_cta][secondary_href]" value="<?php echo esc_attr($nav['header_cta']['secondary_href']); ?>" /></div>
                        <div class="alize-field"><label>Nhãn Tiếng Việt</label><input type="text" name="<?php echo esc_attr($opt); ?>[header_cta][secondary_label_vi]" value="<?php echo esc_attr($nav['header_cta']['secondary_label_vi']); ?>" /></div>
                        <div class="alize-field"><label>Nhãn English</label><input type="text" name="<?php echo esc_attr($opt); ?>[header_cta][secondary_label_en]" value="<?php echo esc_attr($nav['header_cta']['secondary_label_en']); ?>" /></div>
                        <div class="alize-field" style="margin-bottom:0;"><label>Nhãn 中文</label><input type="text" name="<?php echo esc_attr($opt); ?>[header_cta][secondary_label_zh]" value="<?php echo esc_attr($nav['header_cta']['secondary_label_zh']); ?>" /></div>
                    </div>
                </div>
            </div>

            <!-- TAB 3: CONCIERGE & BOTTOM BAR -->
            <div data-nav-panel="concierge" class="alize-card" style="display:none;">
                <h2>Thông tin Concierge, Badge Tagline &amp; Thanh đáy Menu</h2>
                <p class="alize-card-sub">Đồng bộ tự động lên thẻ Concierge trong Menu Overlay (cả Desktop &amp; Mobile) và Footer.</p>
                <div class="alize-grid-3">
                    <div class="alize-lang-box">
                        <h4>Thông tin liên hệ trực tiếp</h4>
                        <div class="alize-field"><label>Hotline (Chuẩn E.164 cho nút gọi)</label><input type="text" id="alize-meta-phone" name="<?php echo esc_attr($opt); ?>[meta][phone]" value="<?php echo esc_attr($nav['meta']['phone']); ?>" /></div>
                        <div class="alize-field"><label>Hotline hiển thị</label><input type="text" id="alize-meta-display-phone" name="<?php echo esc_attr($opt); ?>[meta][display_phone]" value="<?php echo esc_attr($nav['meta']['display_phone']); ?>" /></div>
                        <div class="alize-field"><label>Email Concierge</label><input type="email" id="alize-meta-email" name="<?php echo esc_attr($opt); ?>[meta][email]" value="<?php echo esc_attr($nav['meta']['email']); ?>" /></div>
                        <div class="alize-field" style="margin-bottom:0;"><label>Google Maps URL</label><input type="url" name="<?php echo esc_attr($opt); ?>[meta][map_url]" value="<?php echo esc_attr($nav['meta']['map_url']); ?>" /></div>
                    </div>
                    <div class="alize-lang-box">
                        <h4>Badge nổi bật &amp; Địa chỉ ngắn</h4>
                        <div class="alize-field"><label>Badge Tagline (VI)</label><input type="text" id="alize-meta-tag-vi" name="<?php echo esc_attr($opt); ?>[meta][tagline_vi]" value="<?php echo esc_attr($nav['meta']['tagline_vi']); ?>" /></div>
                        <div class="alize-field"><label>Badge Tagline (EN)</label><input type="text" id="alize-meta-tag-en" name="<?php echo esc_attr($opt); ?>[meta][tagline_en]" value="<?php echo esc_attr($nav['meta']['tagline_en']); ?>" /></div>
                        <div class="alize-field"><label>Badge Tagline (ZH)</label><input type="text" id="alize-meta-tag-zh" name="<?php echo esc_attr($opt); ?>[meta][tagline_zh]" value="<?php echo esc_attr($nav['meta']['tagline_zh']); ?>" /></div>
                        <div class="alize-field"><label>Địa chỉ ngắn (VI)</label><input type="text" name="<?php echo esc_attr($opt); ?>[meta][address_vi]" value="<?php echo esc_attr($nav['meta']['address_vi']); ?>" /></div>
                        <div class="alize-field"><label>Địa chỉ ngắn (EN)</label><input type="text" name="<?php echo esc_attr($opt); ?>[meta][address_en]" value="<?php echo esc_attr($nav['meta']['address_en']); ?>" /></div>
                        <div class="alize-field" style="margin-bottom:0;"><label>Địa chỉ ngắn (ZH)</label><input type="text" name="<?php echo esc_attr($opt); ?>[meta][address_zh]" value="<?php echo esc_attr($nav['meta']['address_zh']); ?>" /></div>
                    </div>
                    <div class="alize-lang-box">
                        <h4>Thanh đáy Menu (Tọa độ &amp; Quick Link)</h4>
                        <div class="alize-field"><label>Tọa độ đáy Menu (VI)</label><input type="text" id="alize-meta-coord-vi" name="<?php echo esc_attr($opt); ?>[meta][coordinates_vi]" value="<?php echo esc_attr($nav['meta']['coordinates_vi']); ?>" /></div>
                        <div class="alize-field"><label>Tọa độ đáy Menu (EN)</label><input type="text" id="alize-meta-coord-en" name="<?php echo esc_attr($opt); ?>[meta][coordinates_en]" value="<?php echo esc_attr($nav['meta']['coordinates_en']); ?>" /></div>
                        <div class="alize-field"><label>Tọa độ đáy Menu (ZH)</label><input type="text" id="alize-meta-coord-zh" name="<?php echo esc_attr($opt); ?>[meta][coordinates_zh]" value="<?php echo esc_attr($nav['meta']['coordinates_zh']); ?>" /></div>
                        <div class="alize-field"><label>Quick Link đường dẫn</label><input type="text" name="<?php echo esc_attr($opt); ?>[meta][quick_link_href]" value="<?php echo esc_attr($nav['meta']['quick_link_href']); ?>" /></div>
                        <div class="alize-field" style="margin-bottom:0;">
                            <label>Quick Link nhãn (VI / EN / ZH)</label>
                            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
                                <input type="text" name="<?php echo esc_attr($opt); ?>[meta][quick_link_label_vi]" value="<?php echo esc_attr($nav['meta']['quick_link_label_vi']); ?>" />
                                <input type="text" name="<?php echo esc_attr($opt); ?>[meta][quick_link_label_en]" value="<?php echo esc_attr($nav['meta']['quick_link_label_en']); ?>" />
                                <input type="text" name="<?php echo esc_attr($opt); ?>[meta][quick_link_label_zh]" value="<?php echo esc_attr($nav['meta']['quick_link_label_zh']); ?>" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- TAB 4: SOCIALS -->
            <div data-nav-panel="socials" class="alize-card" style="display:none;">
                <h2>Liên kết Mạng xã hội (Thanh đáy Menu)</h2>
                <p class="alize-card-sub">Bật/tắt và cập nhật trang mạng xã hội chính thức của Alizé Residence.</p>
                <div class="alize-grid-3">
                    <?php foreach ($nav['socials'] as $s_idx => $soc): ?>
                        <div class="alize-lang-box">
                            <input type="hidden" name="<?php echo esc_attr($opt); ?>[socials][<?php echo (int) $s_idx; ?>][id]" value="<?php echo esc_attr($soc['id'] ?? ('social-' . $s_idx)); ?>" />
                            <div class="alize-field">
                                <label>Tên hiển thị</label>
                                <input type="text" name="<?php echo esc_attr($opt); ?>[socials][<?php echo (int) $s_idx; ?>][label]" value="<?php echo esc_attr($soc['label'] ?? ''); ?>" />
                            </div>
                            <div class="alize-field">
                                <label>Đường dẫn URL</label>
                                <input type="url" name="<?php echo esc_attr($opt); ?>[socials][<?php echo (int) $s_idx; ?>][url]" value="<?php echo esc_attr($soc['url'] ?? ''); ?>" />
                            </div>
                            <label style="font-weight:600;"><input type="checkbox" name="<?php echo esc_attr($opt); ?>[socials][<?php echo (int) $s_idx; ?>][enabled]" value="1" <?php checked(!empty($soc['enabled'])); ?> /> Hiển thị trên Menu</label>
                        </div>
                    <?php endforeach; ?>
                </div>
            </div>

            <!-- TAB 5: LIVE PREVIEW -->
            <div data-nav-panel="preview" class="alize-card" style="display:none;">
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
                    <div>
                        <h2>Xem trước trực tiếp Menu Overlay (Real-time)</h2>
                        <p class="alize-card-sub" style="margin-bottom:0;">Rê chuột qua từng mục bên trái để kiểm tra ảnh xem trước, phụ đề và đổi ngôn ngữ VI / EN / ZH.</p>
                    </div>
                    <div style="display:flex;gap:6px;">
                        <button type="button" class="button button-primary alize-pv-lang" data-lang="vi">VI</button>
                        <button type="button" class="button alize-pv-lang" data-lang="en">EN</button>
                        <button type="button" class="button alize-pv-lang" data-lang="zh">ZH</button>
                    </div>
                </div>
                <div class="alize-preview-stage">
                    <div class="alize-preview-top">
                        <strong style="letter-spacing:0.25em;color:#8B7043;">ALIZÉ RESIDENCE</strong>
                        <span style="font-size:11px;font-weight:700;letter-spacing:0.2em;">ĐÓNG ✕</span>
                    </div>
                    <div class="alize-preview-body">
                        <ul class="alize-preview-list" id="alize-pv-list"></ul>
                        <div class="alize-preview-card">
                            <div class="alize-preview-img-wrap">
                                <img id="alize-pv-img" src="" alt="" />
                                <div class="alize-preview-cap">
                                    <div id="alize-pv-num" style="font-size:10px;letter-spacing:0.2em;color:#E0AC87;font-weight:700;"></div>
                                    <div id="alize-pv-title" style="font-family:Georgia,serif;font-size:18px;text-transform:uppercase;"></div>
                                </div>
                            </div>
                            <div style="margin-top:12px;font-size:11px;display:flex;flex-direction:column;gap:6px;border-top:1px solid rgba(21,25,38,0.1);padding-top:10px;">
                                <div style="display:flex;justify-content:space-between;"><span style="opacity:0.6;">HOTLINE</span><strong id="alize-pv-phone" style="color:#8B7043;"></strong></div>
                                <div style="display:flex;justify-content:space-between;"><span style="opacity:0.6;">EMAIL</span><strong id="alize-pv-email"></strong></div>
                            </div>
                        </div>
                    </div>
                    <div class="alize-preview-bottom">
                        <span id="alize-pv-coord"></span>
                        <span>INSTAGRAM &nbsp;•&nbsp; FACEBOOK</span>
                    </div>
                </div>
            </div>

            <!-- STICKY SAVE BAR -->
            <div class="alize-sticky-save">
                <div style="font-size:13px;">
                    <strong>Sẵn sàng xuất bản?</strong> Nhấn lưu để cập nhật ngay lên Next.js (tự xóa Cache Redis &amp; ISR).
                </div>
                <div style="display:flex;align-items:center;gap:10px;">
                    <button type="submit" name="<?php echo esc_attr($opt); ?>[_reset_defaults]" value="1" class="alize-btn-outline" onclick="return confirm('Khôi phục toàn bộ Menu về mặc định 9 trang chuẩn Alizé?');">
                        Khôi phục mặc định
                    </button>
                    <button type="submit" class="alize-btn-gold">✓ Lưu Menu &amp; Đồng bộ Next.js</button>
                </div>
            </div>
        </form>

        <script>
        (function () {
            const optKey = <?php echo wp_json_encode($opt); ?>;
            const listEl = document.getElementById('alize-acc-list');
            let pvLang = 'vi';

            // Subtabs switching
            document.querySelectorAll('.alize-subtab').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const target = btn.getAttribute('data-nav-tab');
                    document.querySelectorAll('.alize-subtab').forEach((b) => b.classList.remove('active'));
                    btn.classList.add('active');
                    document.querySelectorAll('[data-nav-panel]').forEach((p) => {
                        p.style.display = p.getAttribute('data-nav-panel') === target ? 'block' : 'none';
                    });
                    if (target === 'preview') renderLivePreview();
                });
            });

            function reindexCards() {
                const cards = listEl.querySelectorAll('.alize-acc-item');
                cards.forEach((card, i) => {
                    const pill = card.querySelector('.alize-num-pill');
                    if (pill) pill.textContent = String(i + 1).padStart(2, '0');
                    card.querySelectorAll('input, select').forEach((el) => {
                        if (el.name) el.name = el.name.replace(/\[items\]\[\d+\]/, '[items][' + i + ']');
                    });
                });
                const tabBtn = document.querySelector('[data-nav-tab="items"]');
                if (tabBtn) tabBtn.textContent = '1. Danh sách Menu (' + cards.length + ')';
            }

            // Accordion, Reorder, Delete, Preset, Media Picker
            listEl.addEventListener('click', function (e) {
                const card = e.target.closest('.alize-acc-item');
                if (!card) return;

                if (e.target.closest('.alize-move-up')) {
                    if (card.previousElementSibling) {
                        listEl.insertBefore(card, card.previousElementSibling);
                        reindexCards();
                    }
                    return;
                }
                if (e.target.closest('.alize-move-down')) {
                    if (card.nextElementSibling) {
                        listEl.insertBefore(card.nextElementSibling, card);
                        reindexCards();
                    }
                    return;
                }
                if (e.target.closest('.alize-remove-card')) {
                    if (listEl.querySelectorAll('.alize-acc-item').length > 1 && confirm('Xóa mục menu này?')) {
                        card.remove();
                        reindexCards();
                    }
                    return;
                }
                if (e.target.closest('.alize-pick-media')) {
                    if (window.wp && wp.media) {
                        const frame = wp.media({ title: 'Chọn ảnh Preview cho Menu', multiple: false, library: { type: 'image' } });
                        frame.on('select', () => {
                            const att = frame.state().get('selection').first().toJSON();
                            if (att && att.url) {
                                const inp = card.querySelector('.alize-in-image');
                                const thumb = card.querySelector('.alize-mini-thumb');
                                if (inp) inp.value = att.url;
                                if (thumb) thumb.src = att.url;
                            }
                        });
                        frame.open();
                    }
                    return;
                }
                if (e.target.closest('.alize-acc-head')) {
                    card.classList.toggle('open');
                }
            });

            listEl.addEventListener('input', function (e) {
                const card = e.target.closest('.alize-acc-item');
                if (!card) return;
                if (e.target.classList.contains('alize-in-title-vi')) {
                    const t = card.querySelector('.alize-acc-title');
                    if (t) t.textContent = e.target.value || 'Mục chưa đặt tên';
                }
                if (e.target.classList.contains('alize-in-href')) {
                    const h = card.querySelector('.alize-acc-href');
                    if (h) h.textContent = e.target.value || '/';
                }
                if (e.target.classList.contains('alize-in-image')) {
                    const thumb = card.querySelector('.alize-mini-thumb');
                    if (thumb) thumb.src = e.target.value;
                }
            });

            listEl.addEventListener('change', function (e) {
                if (e.target.classList.contains('alize-route-preset') && e.target.value) {
                    const card = e.target.closest('.alize-acc-item');
                    const hrefInp = card.querySelector('.alize-in-href');
                    const hrefBadge = card.querySelector('.alize-acc-href');
                    if (hrefInp) hrefInp.value = e.target.value;
                    if (hrefBadge) hrefBadge.textContent = e.target.value;
                }
            });

            document.getElementById('alize-expand-all').addEventListener('click', () => {
                listEl.querySelectorAll('.alize-acc-item').forEach((c) => c.classList.add('open'));
            });
            document.getElementById('alize-collapse-all').addEventListener('click', () => {
                listEl.querySelectorAll('.alize-acc-item').forEach((c) => c.classList.remove('open'));
            });

            document.getElementById('alize-add-menu-card').addEventListener('click', () => {
                const first = listEl.querySelector('.alize-acc-item');
                if (!first) return;
                const clone = first.cloneNode(true);
                clone.classList.add('open');
                clone.querySelectorAll('input[type="text"], input[type="url"]').forEach((inp) => { inp.value = ''; });
                clone.querySelectorAll('input[type="checkbox"]').forEach((chk) => { chk.checked = true; });
                clone.querySelector('.alize-acc-title').textContent = 'Mục Menu mới';
                clone.querySelector('.alize-acc-href').textContent = '/duong-dan';
                clone.querySelector('.alize-mini-thumb').src = '';
                listEl.appendChild(clone);
                reindexCards();
                clone.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });

            // Live Preview renderer
            function collectPreviewItems() {
                const out = [];
                listEl.querySelectorAll('.alize-acc-item').forEach((card) => {
                    const enabled = card.querySelector('input[name$="[enabled]"]')?.checked;
                    if (!enabled) return;
                    const title = card.querySelector('.alize-in-title-' + pvLang)?.value || card.querySelector('.alize-in-title-vi')?.value || 'Untitled';
                    const sub = card.querySelector('.alize-in-sub-' + pvLang)?.value || card.querySelector('.alize-in-sub-vi')?.value || '';
                    const image = card.querySelector('.alize-in-image')?.value || '';
                    out.push({ title, sub, image });
                });
                return out;
            }

            function renderLivePreview() {
                const items = collectPreviewItems();
                const ul = document.getElementById('alize-pv-list');
                const img = document.getElementById('alize-pv-img');
                const num = document.getElementById('alize-pv-num');
                const title = document.getElementById('alize-pv-title');
                ul.innerHTML = '';

                function spotlight(i) {
                    const it = items[i];
                    if (!it) return;
                    img.src = it.image;
                    num.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(items.length).padStart(2, '0');
                    title.textContent = it.title;
                    ul.querySelectorAll('li').forEach((li, idx) => li.classList.toggle('active', idx === i));
                }

                items.forEach((it, i) => {
                    const li = document.createElement('li');
                    li.innerHTML = '<span class="p-num">' + String(i + 1).padStart(2, '0') + '</span><span class="p-title"></span><span class="p-sub"></span>';
                    li.querySelector('.p-title').textContent = it.title;
                    li.querySelector('.p-sub').textContent = it.sub;
                    li.addEventListener('mouseenter', () => spotlight(i));
                    li.addEventListener('click', () => spotlight(i));
                    ul.appendChild(li);
                });
                if (items.length > 0) spotlight(0);

                document.getElementById('alize-pv-phone').textContent = document.getElementById('alize-meta-display-phone')?.value || '';
                document.getElementById('alize-pv-email').textContent = document.getElementById('alize-meta-email')?.value || '';
                document.getElementById('alize-pv-coord').textContent = document.getElementById('alize-meta-coord-' + pvLang)?.value || '';
            }

            document.querySelectorAll('.alize-pv-lang').forEach((btn) => {
                btn.addEventListener('click', () => {
                    pvLang = btn.getAttribute('data-lang') || 'vi';
                    document.querySelectorAll('.alize-pv-lang').forEach((b) => {
                        b.classList.toggle('button-primary', b === btn);
                    });
                    renderLivePreview();
                });
            });
        })();
        </script>
        <?php
        self::render_admin_shell_footer();
    }

    public static function render_settings_page(): void {
        $s = self::get_settings();
        self::render_admin_shell_header(
            'alize-headless-cms',
            'Cài đặt Kết nối & Cache Next.js',
            'Cấu hình tên miền Next.js, khóa bảo mật Revalidate (ISR + Upstash Redis), thông tin doanh nghiệp (Local SEO NAP) và mô tả AI (llms.txt).'
        );
        ?>
        <style>
            .alize-set-grid { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:18px; }
            .alize-set-field { display:flex; flex-direction:column; gap:6px; }
            .alize-set-field label { font-size:11.5px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:#666B7A; }
            .alize-set-field input[type="text"], .alize-set-field input[type="url"], .alize-set-field input[type="email"], .alize-set-field textarea { width:100%; padding:10px 12px; font-size:13.5px; }
            .alize-set-full { grid-column:1 / -1; }
            .alize-switch-box { display:flex; align-items:center; gap:12px; background:#FAF8F3; border:1px solid #E5E0D5; padding:14px 16px; border-radius:10px; }
            @media (max-width: 900px) { .alize-set-grid { grid-template-columns:1fr; } }
        </style>
        <form method="post" action="options.php">
            <?php settings_fields('alize_headless_group'); ?>
            <div class="alize-card">
                <h2>1. Kết nối Headless Next.js &amp; Bảo vệ SEO CMS</h2>
                <p class="alize-card-sub">Mỗi khi bạn cập nhật bài viết, Trang chủ hoặc Menu, WordPress tự động gửi webhook xóa Cache tới Next.js &amp; Upstash Redis.</p>
                <div class="alize-set-grid">
                    <div class="alize-set-field">
                        <label for="frontend_url">Next.js Frontend URL</label>
                        <input name="<?php echo esc_attr(self::OPTION_KEY); ?>[frontend_url]" id="frontend_url" type="url" value="<?php echo esc_attr($s['frontend_url']); ?>" />
                    </div>
                    <div class="alize-set-field">
                        <label for="revalidate_secret">Revalidate Secret</label>
                        <input name="<?php echo esc_attr(self::OPTION_KEY); ?>[revalidate_secret]" id="revalidate_secret" type="text" value="<?php echo esc_attr($s['revalidate_secret']); ?>" />
                        <span style="font-size:12px;color:#666B7A;">Khớp chính xác với biến <code>REVALIDATE_SECRET</code> trong <code>.env.local</code> của Next.js.</span>
                    </div>
                    <div class="alize-set-field alize-set-full">
                        <label class="alize-switch-box" style="text-transform:none;letter-spacing:0;font-weight:500;color:#151926;cursor:pointer;">
                            <input name="<?php echo esc_attr(self::OPTION_KEY); ?>[redirect_frontend]" type="checkbox" value="1" <?php checked(1, (int) $s['redirect_frontend']); ?> />
                            <span><strong>Chuyển hướng CMS công khai:</strong> Tự chuyển khách truy cập domain WordPress sang website Next.js (vẫn giữ nguyên <code>/wp-admin</code> và <code>/wp-json</code>).</span>
                        </label>
                    </div>
                </div>
            </div>

            <div class="alize-card">
                <h2>2. Thông tin Doanh nghiệp (Local SEO NAP) &amp; AI Search (llms.txt)</h2>
                <p class="alize-card-sub">Nguồn dữ liệu chuẩn xác duy nhất cho Google Local SEO, Schema.org và trí tuệ nhân tạo đọc qua <code>/llms.txt</code>.</p>
                <div class="alize-set-grid">
                    <div class="alize-set-field">
                        <label for="nap_name">Tên dự án (NAP)</label>
                        <input name="<?php echo esc_attr(self::OPTION_KEY); ?>[nap_name]" id="nap_name" type="text" value="<?php echo esc_attr($s['nap_name']); ?>" />
                    </div>
                    <div class="alize-set-field">
                        <label for="nap_email">Email liên hệ</label>
                        <input name="<?php echo esc_attr(self::OPTION_KEY); ?>[nap_email]" id="nap_email" type="email" value="<?php echo esc_attr($s['nap_email']); ?>" />
                    </div>
                    <div class="alize-set-field">
                        <label for="nap_phone">Hotline (Chuẩn E.164)</label>
                        <input name="<?php echo esc_attr(self::OPTION_KEY); ?>[nap_phone]" id="nap_phone" type="text" value="<?php echo esc_attr($s['nap_phone']); ?>" />
                    </div>
                    <div class="alize-set-field">
                        <label for="nap_display_phone">Hotline hiển thị</label>
                        <input name="<?php echo esc_attr(self::OPTION_KEY); ?>[nap_display_phone]" id="nap_display_phone" type="text" value="<?php echo esc_attr($s['nap_display_phone']); ?>" />
                    </div>
                    <div class="alize-set-field alize-set-full">
                        <label for="nap_address">Địa chỉ dự án</label>
                        <input name="<?php echo esc_attr(self::OPTION_KEY); ?>[nap_address]" id="nap_address" type="text" value="<?php echo esc_attr($s['nap_address']); ?>" />
                    </div>
                    <div class="alize-set-field alize-set-full">
                        <label for="llms_intro">Mô tả cho AI Search (llms.txt)</label>
                        <textarea name="<?php echo esc_attr(self::OPTION_KEY); ?>[llms_intro]" id="llms_intro" rows="4"><?php echo esc_textarea($s['llms_intro']); ?></textarea>
                    </div>
                </div>
                <div style="margin-top:22px;display:flex;justify-content:flex-end;">
                    <button type="submit" class="alize-btn-gold">✓ Lưu cấu hình &amp; Đồng bộ Next.js</button>
                </div>
            </div>
        </form>
        <?php
        self::render_admin_shell_footer();
    }

    public static function render_guide_page(): void {
        self::render_admin_shell_header(
            'alize-guide',
            'Hướng dẫn vận hành Alizé CMS & Next.js',
            'Tài liệu nhanh dành cho biên tập viên nội dung, đội Marketing/SEO và kỹ thuật viên.'
        );
        ?>
        <style>
            .alize-guide-grid { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:16px; }
            .alize-guide-step { background:#faf9f5; border-left:3px solid #8B7043; padding:12px 14px; border-radius:6px; margin-bottom:10px; }
            .alize-guide-step strong { color:#151926; display:block; margin-bottom:4px; }
            @media (max-width: 960px) { .alize-guide-grid { grid-template-columns:1fr; } }
        </style>
        <div class="alize-guide-grid">
            <div class="alize-card">
                <h2>1. Chỉnh sửa Menu, Header CTA &amp; Footer</h2>
                <div class="alize-guide-step">
                    <strong>Bước 1: Mở Alizé CMS → Menu &amp; Giao diện</strong>
                    Bấm vào từng thẻ mục (<code>01</code>–<code>09</code>) để mở rộng. Bạn có thể sửa tên 3 ngôn ngữ <strong>VI / EN / ZH</strong>, phụ đề và chọn ảnh trực tiếp từ <strong>Thư viện ảnh</strong>.
                </div>
                <div class="alize-guide-step">
                    <strong>Bước 2: Bật/tắt &amp; Sắp xếp</strong>
                    Tick <strong>Menu</strong> để hiện trong Menu Overlay, tick <strong>Footer</strong> để hiện dưới chân trang. Dùng nút <strong>↑ / ↓</strong> để đổi thứ tự.
                </div>
                <div class="alize-guide-step">
                    <strong>Bước 3: Xem trước &amp; Lưu</strong>
                    Chuyển sang tab <strong>5. Xem trước trực tiếp</strong> để kiểm tra 3 ngôn ngữ, sau đó nhấn <strong>Lưu Menu &amp; Đồng bộ Next.js</strong>.
                </div>
            </div>

            <div class="alize-card">
                <h2>2. Quản lý Bài viết, Căn hộ &amp; Đa ngôn ngữ</h2>
                <div class="alize-guide-step">
                    <strong>Nội dung Tiếng Việt</strong>
                    Sửa trực tiếp <strong>Tiêu đề</strong>, <strong>Nội dung chính</strong> và <strong>Ảnh đại diện</strong> của bài viết / căn hộ / FAQ / Pháp lý / Sales Kit.
                </div>
                <div class="alize-guide-step">
                    <strong>Thông số &amp; Bản dịch EN / ZH</strong>
                    Cuộn xuống hộp <strong>Alizé CMS — Dữ liệu cấu trúc &amp; Bản dịch</strong>: dùng tab <em>Chỉnh sửa trực quan</em> để đổi diện tích, số tầng, link ảnh và tab <em>Bản dịch EN / ZH</em> để dịch không cần chạm vào JSON.
                </div>
                <div class="alize-guide-step">
                    <strong>SEO với Rank Math</strong>
                    Điền <strong>Focus Keyword</strong>, <strong>SEO Title</strong> và <strong>Meta Description</strong> trong hộp Rank Math bên dưới — Next.js tự động đọc chuẩn thẻ SEO &amp; Schema JSON-LD.
                </div>
            </div>

            <div class="alize-card">
                <h2>3. Xử lý Khách hàng (Leads) &amp; Bảo mật</h2>
                <div class="alize-guide-step">
                    <strong>Xem danh sách khách đăng ký</strong>
                    Vào <strong>Khách hàng (Leads)</strong> để xem đầy đủ Họ tên, SĐT, Email, loại căn quan tâm và ngôn ngữ khách gửi từ trang <code>/contact</code>.
                </div>
                <div class="alize-guide-step">
                    <strong>Không cho Google index domain CMS</strong>
                    Plugin tự gắn <code>X-Robots-Tag: noindex, nofollow</code> cho domain WordPress để bảo vệ SEO tuyệt đối cho tên miền chính Next.js.
                </div>
            </div>

            <div class="alize-card">
                <h2>4. Đồng bộ Cache Next.js &amp; Upstash Redis</h2>
                <div class="alize-guide-step">
                    <strong>Tự động khi nhấn Lưu/Cập nhật</strong>
                    WordPress tự gọi <code>POST /api/revalidate</code> kèm khóa bí mật để xóa sạch cache trên cả Next.js ISR lẫn Upstash Redis trong &lt; 1 giây.
                </div>
                <div class="alize-guide-step">
                    <strong>Làm mới thủ công bất kỳ lúc nào</strong>
                    Bấm nút vàng <strong>↻ Đồng bộ &amp; Xóa Cache Next.js</strong> ở góc trên bên phải màn hình Alizé CMS để làm mới toàn bộ website ngay lập tức.
                </div>
            </div>
        </div>
        <?php
        self::render_admin_shell_footer();
    }

    public static function get_default_home_media(): array {
        return [
            'og_image'                 => 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1200&auto=format&fit=crop',
            'second_slider_images'     => [
                'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1920',
                'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1920',
                'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1920',
            ],
            'third_bg_image'           => 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1920',
            'third_author_url'         => 'https://www.aedas.com',
            'fourth_parallax_image'    => 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200',
            'fifth_landmark_images'    => [
                '/landmarks/my-khe-beach.jpg',
                '/landmarks/cau-vang-bana.jpg',
                '/landmarks/ngu-hanh-son.jpg',
            ],
            'sixth_slides'             => [
                ['bedrooms' => '3',   'area' => '142 — 202 M²', 'image' => 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1400&auto=format&fit=crop'],
                ['bedrooms' => '2-3', 'area' => '124 — 244 M²', 'image' => 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?q=80&w=1400&auto=format&fit=crop'],
                ['bedrooms' => '4',   'area' => '250 — 300 M²', 'image' => 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?q=80&w=1400&auto=format&fit=crop'],
            ],
            'seventh_bg_images'        => [
                'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&q=80&w=1920',
                'https://images.unsplash.com/photo-1519643381401-22c77e60520e?auto=format&fit=crop&q=80&w=1920',
                'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=1920',
                'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=1920',
                'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=1920',
            ],
            'eighth_terrace_image'     => 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800',
            'eighth_balcony_image'     => 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1920',
            'eighth_slider_images'     => [
                'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1920',
                'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1920',
                'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1920',
            ],
            'architecture_split_image' => 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1920',
            'tenth_bg_image'           => 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=85&w=1920',
        ];
    }

    private static function get_home_field_groups(): array {
        return [
            'seo_hero' => [
                'label'  => '1. SEO & Hero',
                'fields' => [
                    'meta_title'                  => ['SEO Title Trang chủ', 'text'],
                    'meta_description'            => ['SEO Meta Description', 'textarea'],
                    'hero_brand'                  => ['Tên thương hiệu lớn (Hero H1)', 'text'],
                    'hero_tagline'                => ['Slogan Hero', 'text'],
                    'hero_developer'              => ['Tên Chủ đầu tư dưới Slogan', 'text'],
                    'a_place'                     => ['Chữ góc dưới trái (Hero)', 'text'],
                    'to_return_to'                => ['Chữ góc dưới phải (Hero)', 'text'],
                    'by_day'                      => ['Nút Ban ngày', 'text'],
                    'by_night'                    => ['Nút Ban đêm', 'text'],
                    'project_name'                    => ['Giới thiệu Hero — Thương hiệu lớn (ALIZÉ)', 'text'],
                    'project_overview_subtitle_line1' => ['Giới thiệu Hero — Phụ đề dòng 1', 'text'],
                    'project_overview_subtitle_line2' => ['Giới thiệu Hero — Phụ đề dòng 2', 'text'],
                    'project_overview_quote_line1'    => ['Giới thiệu Hero — Trích dẫn nghiêng dòng 1', 'text'],
                    'project_overview_quote_line2'    => ['Giới thiệu Hero — Trích dẫn nghiêng dòng 2', 'text'],
                    'project_spec_location_label'     => ['Thông số Hero 1 — Nhãn Vị trí', 'text'],
                    'project_spec_location_val'       => ['Thông số Hero 1 — Giá trị Vị trí', 'text'],
                    'project_developer_label'         => ['Thông số Hero 2 — Nhãn Chủ đầu tư', 'text'],
                    'project_developer_val'           => ['Thông số Hero 2 — Giá trị Chủ đầu tư', 'text'],
                    'project_spec_operator_label'     => ['Thông số Hero 3 — Nhãn Đơn vị phát triển', 'text'],
                    'project_operator_val'            => ['Thông số Hero 3 — Giá trị Đơn vị phát triển', 'text'],
                    'project_spec_area_label'         => ['Thông số Hero 4 — Nhãn Quỹ đất', 'text'],
                    'project_area_val'                => ['Thông số Hero 4 — Giá trị Quỹ đất', 'text'],
                    'project_spec_scale_label'        => ['Thông số Hero 5 — Nhãn Quy mô', 'text'],
                    'project_spec_scale_val'          => ['Thông số Hero 5 — Giá trị Quy mô', 'text'],
                    'project_spec_products_label'     => ['Thông số Hero 6 — Nhãn Sản phẩm', 'text'],
                    'project_spec_products_val'       => ['Thông số Hero 6 — Giá trị Sản phẩm', 'text'],
                    'project_spec_handover_label'     => ['Thông số Hero 7 — Nhãn Bàn giao dự kiến', 'text'],
                    'project_handover_val'            => ['Thông số Hero 7 — Giá trị Bàn giao dự kiến', 'text'],
                    'project_overview_footer_tagline' => ['Giới thiệu Hero — Khẩu hiệu chân trang', 'text'],
                    'project_subtitle'                => ['Phụ đề dự án (Trang Căn hộ)', 'text'],
                    'project_operator_label'          => ['Thông số mở rộng — Nhãn Đơn vị phát triển', 'text'],
                    'project_location_label'          => ['Thông số mở rộng — Nhãn Vị trí đầy đủ', 'text'],
                    'project_location_val'            => ['Thông số mở rộng — Giá trị Vị trí đầy đủ', 'text'],
                    'project_area_label'              => ['Thông số mở rộng — Nhãn Diện tích', 'text'],
                    'project_scale_label'             => ['Thông số mở rộng — Nhãn Quy mô đầy đủ', 'text'],
                    'project_scale_val'               => ['Thông số mở rộng — Giá trị Quy mô đầy đủ', 'text'],
                    'project_handover_label'          => ['Thông số mở rộng — Nhãn Thời gian bàn giao', 'text'],
                    'project_total_units_label'       => ['Thông số mở rộng — Nhãn Tổng số căn', 'text'],
                    'project_total_units_val'         => ['Thông số mở rộng — Giá trị Tổng số căn', 'text'],
                    'project_product_types_label'     => ['Thông số mở rộng — Nhãn Cơ cấu sản phẩm', 'text'],
                    'project_product_types_val'       => ['Thông số mở rộng — Giá trị Cơ cấu sản phẩm', 'text'],
                    'crafted'                         => ['Hotspot — Tiêu đề', 'text'],
                    'stone_desc'                      => ['Hotspot — Mô tả', 'textarea'],
                ],
            ],
            'sec2_3' => [
                'label'  => '2. Vị trí & Hồ bơi (Sec 2–3)',
                'fields' => [
                    'three_reasons'     => ['Sec 2 — Tiêu đề vòng cung', 'text'],
                    'costa'             => ['Sec 2 — Nhãn trái logo', 'text'],
                    'del_sol'           => ['Sec 2 — Nhãn phải logo', 'text'],
                    'trade_wind_story'  => ['Sec 2 — Câu chuyện Gió Tín Phong', 'textarea'],
                    'real_life_location'=> ['Sec 2 — Trích dẫn lớn (H2)', 'textarea'],
                    'location_heading'  => ['Sec 2 — Tiêu đề vị trí', 'text'],
                    'location_desc_1'   => ['Sec 2 — Mô tả vị trí (đoạn 1)', 'textarea'],
                    'location_desc_2'   => ['Sec 2 — Mô tả vị trí (đoạn 2)', 'textarea'],
                    'pool_quote_title'  => ['Sec 3 — Tiêu đề lớn (Ngôn ngữ của gió)', 'text'],
                    'pool_quote_desc'   => ['Sec 3 — Mô tả dưới tiêu đề', 'textarea'],
                    'pool_quote_author' => ['Sec 3 — Tác giả (Aedas)', 'text'],
                ],
            ],
            'sec4_5' => [
                'label'  => '3. Ý tưởng, Timeline & Kỳ quan (Sec 4–5)',
                'fields' => [
                    'the_concept'                 => ['Sec 4 — Nhãn Ý tưởng thiết kế', 'text'],
                    'concept_title'               => ['Sec 4 — Tiêu đề Ý tưởng', 'text'],
                    'concept_desc'                => ['Sec 4 — Mô tả Ý tưởng', 'textarea'],
                    'spain'                       => ['Sec 4 — Địa danh nhỏ (Đà Nẵng, Việt Nam)', 'text'],
                    'new_text'                    => ['Sec 4 — Tiêu đề lớn dòng 1', 'text'],
                    'golden_text'                 => ['Sec 4 — Tiêu đề lớn dòng 2', 'text'],
                    'mile_text'                   => ['Sec 4 — Tiêu đề lớn dòng 3', 'text'],
                    'between_marbella'            => ['Sec 4 — Tiêu đề vị trí Mỹ Khê', 'text'],
                    'between_marbella_desc'       => ['Sec 4 — Mô tả vị trí Mỹ Khê', 'textarea'],
                    'view_available'              => ['Nút CTA Xem căn hộ đang mở bán', 'text'],
                    'the_coast_wanted'            => ['Sec 4 — Tiêu đề Timeline', 'text'],
                    'yours'                       => ['Sec 4 — Chữ viết tay dưới Timeline', 'text'],
                    'this_year'                   => ['Sec 4 — Phụ đề Timeline', 'text'],
                    'timeline_love_bridge'        => ['Mốc 1 — Tên (Cầu Tình Yêu)', 'text'],
                    'timeline_love_bridge_time'   => ['Mốc 1 — Thời gian', 'text'],
                    'timeline_love_bridge_desc'   => ['Mốc 1 — Mô tả', 'textarea'],
                    'timeline_admin_center'       => ['Mốc 2 — Tên (Trung tâm hành chính)', 'text'],
                    'timeline_admin_center_time'  => ['Mốc 2 — Thời gian', 'text'],
                    'timeline_admin_center_desc'  => ['Mốc 2 — Mô tả', 'textarea'],
                    'timeline_cham_museum'        => ['Mốc 3 — Tên (Bảo tàng Chăm)', 'text'],
                    'timeline_cham_museum_time'   => ['Mốc 3 — Thời gian', 'text'],
                    'timeline_cham_museum_desc'   => ['Mốc 3 — Mô tả', 'textarea'],
                    'timeline_marble_mountains'   => ['Mốc 4 — Tên (Ngũ Hành Sơn)', 'text'],
                    'timeline_marble_mountains_time' => ['Mốc 4 — Thời gian', 'text'],
                    'timeline_marble_mountains_desc' => ['Mốc 4 — Mô tả', 'textarea'],
                    'timeline_son_tra'            => ['Mốc 5 — Tên (Bán đảo Sơn Trà)', 'text'],
                    'timeline_son_tra_time'       => ['Mốc 5 — Thời gian', 'text'],
                    'timeline_son_tra_desc'       => ['Mốc 5 — Mô tả', 'textarea'],
                    'timeline_hoi_an'             => ['Mốc 6 — Tên (Phố cổ Hội An)', 'text'],
                    'timeline_hoi_an_time'        => ['Mốc 6 — Thời gian', 'text'],
                    'timeline_hoi_an_desc'        => ['Mốc 6 — Mô tả', 'textarea'],
                    'timeline_my_son'             => ['Mốc 7 — Tên (Thánh địa Mỹ Sơn)', 'text'],
                    'timeline_my_son_time'        => ['Mốc 7 — Thời gian', 'text'],
                    'timeline_my_son_desc'        => ['Mốc 7 — Mô tả', 'textarea'],
                    'new_golden_mile'             => ['Sec 5 — Phụ đề Kỳ quan 1', 'text'],
                    'landmark_1_title'            => ['Sec 5 — Kỳ quan 1 Tiêu đề', 'text'],
                    'landmark_1_tag'              => ['Sec 5 — Kỳ quan 1 Tag', 'text'],
                    'landmark_2_title'            => ['Sec 5 — Kỳ quan 2 Tiêu đề', 'text'],
                    'landmark_2_sub'              => ['Sec 5 — Kỳ quan 2 Phụ đề', 'text'],
                    'landmark_2_tag'              => ['Sec 5 — Kỳ quan 2 Tag', 'text'],
                    'landmark_3_title'            => ['Sec 5 — Kỳ quan 3 Tiêu đề', 'text'],
                    'landmark_3_sub'              => ['Sec 5 — Kỳ quan 3 Phụ đề', 'text'],
                    'landmark_3_tag'              => ['Sec 5 — Kỳ quan 3 Tag', 'text'],
                ],
            ],
            'sec6_7' => [
                'label'  => '4. Căn hộ & Tiện ích (Sec 6–7)',
                'fields' => [
                    'bedrooms_label'   => ['Sec 6 — Nhãn Số phòng ngủ', 'text'],
                    'area_up_to_label' => ['Sec 6 — Nhãn Diện tích lên tới', 'text'],
                    'slide_1_title'    => ['Sec 6 — Slide 1 Tiêu đề', 'text'],
                    'slide_1_desc'     => ['Sec 6 — Slide 1 Mô tả', 'textarea'],
                    'slide_1_btn'      => ['Sec 6 — Slide 1 Chữ nút', 'text'],
                    'slide_2_title'    => ['Sec 6 — Slide 2 Tiêu đề', 'text'],
                    'slide_2_desc'     => ['Sec 6 — Slide 2 Mô tả', 'textarea'],
                    'slide_2_btn'      => ['Sec 6 — Slide 2 Chữ nút', 'text'],
                    'slide_3_title'    => ['Sec 6 — Slide 3 Tiêu đề', 'text'],
                    'slide_3_desc'     => ['Sec 6 — Slide 3 Mô tả', 'textarea'],
                    'slide_3_btn'      => ['Sec 6 — Slide 3 Chữ nút', 'text'],
                    'a_place_to_live'  => ['Sec 6 — Nhãn nhỏ dưới Slider (dùng \\n để xuống dòng)', 'textarea'],
                    'residences_range' => ['Sec 6 — Tiêu đề lớn dưới Slider', 'textarea'],
                    'gated_community'  => ['Sec 7 — Tiện ích 1 Tên', 'text'],
                    'seventh_quote_1'  => ['Sec 7 — Tiện ích 1 Mô tả', 'textarea'],
                    'swimming_pool'    => ['Sec 7 — Tiện ích 2 Tên', 'text'],
                    'seventh_quote_2'  => ['Sec 7 — Tiện ích 2 Mô tả', 'textarea'],
                    'parking_area'     => ['Sec 7 — Tiện ích 3 Tên', 'text'],
                    'seventh_quote_3'  => ['Sec 7 — Tiện ích 3 Mô tả', 'textarea'],
                    'spa_gym'          => ['Sec 7 — Tiện ích 4 Tên', 'text'],
                    'seventh_quote_4'  => ['Sec 7 — Tiện ích 4 Mô tả', 'textarea'],
                    'landscaping'      => ['Sec 7 — Tiện ích 5 Tên', 'text'],
                    'seventh_quote_5'  => ['Sec 7 — Tiện ích 5 Mô tả', 'textarea'],
                    'book_a_call_now'  => ['Nút CTA Đặt lịch tư vấn', 'text'],
                ],
            ],
            'sec8_arch' => [
                'label'  => '5. Không gian & Kiến trúc (Sec 8 & Split)',
                'fields' => [
                    'the_space'                 => ['Sec 8 — Tiêu đề lớn (xuống dòng bằng Enter)', 'textarea'],
                    'live_in'                   => ['Sec 8 — Chữ viết tay nổi bật', 'text'],
                    'optional_upgrades'         => ['Sec 8 — Tiêu đề nâng cấp tùy chọn', 'text'],
                    'private_jacuzzi'           => ['Sec 8 — Nâng cấp 1', 'text'],
                    'ev_charging'               => ['Sec 8 — Nâng cấp 2', 'text'],
                    'photovoltaic'              => ['Sec 8 — Nâng cấp 3', 'text'],
                    'every_detail'              => ['Sec 8 — Tiêu đề Đối tác (xuống dòng bằng Enter)', 'textarea'],
                    'underfloor_heating'        => ['Sec 8 — Mô tả vật liệu & hoàn thiện', 'textarea'],
                    'architecture'              => ['Architecture Split — Chữ khổng lồ giữa ảnh', 'text'],
                    'architecture_split_title'  => ['Architecture Split — Trích dẫn kiến trúc', 'textarea'],
                    'architecture_split_author' => ['Architecture Split — Tác giả', 'text'],
                    'architecture_split_studio' => ['Architecture Split — Mô tả Studio', 'text'],
                ],
            ],
            'sec9_10' => [
                'label'  => '6. Đối tác & Tầm nhìn (Sec 9–10)',
                'fields' => [
                    'developer_partners'      => ['Sec 9 — Nhãn trên cùng', 'text'],
                    'at_group_title'          => ['Sec 9 — Tiêu đề Chủ đầu tư', 'text'],
                    'at_group_desc_1'         => ['Sec 9 — Giới thiệu A&T Group (đoạn 1)', 'textarea'],
                    'at_group_desc_2'         => ['Sec 9 — Giới thiệu A&T Group (đoạn 2)', 'textarea'],
                    'developer'               => ['Accordion 1 — Nhãn', 'text'],
                    'developer_val'           => ['Accordion 1 — Tên đối tác', 'text'],
                    'developer_detail'        => ['Accordion 1 — Chi tiết', 'textarea'],
                    'sales_marketing'         => ['Accordion 2 — Nhãn', 'text'],
                    'sales_marketing_val'     => ['Accordion 2 — Tên đối tác', 'text'],
                    'sales_marketing_detail'  => ['Accordion 2 — Chi tiết', 'textarea'],
                    'architect_design'        => ['Accordion 3 — Nhãn', 'text'],
                    'architect_design_val'    => ['Accordion 3 — Tên đối tác', 'text'],
                    'architect_design_detail' => ['Accordion 3 — Chi tiết', 'textarea'],
                    'license_obtained'        => ['Accordion 4 — Nhãn', 'text'],
                    'license_obtained_val'    => ['Accordion 4 — Giá trị', 'text'],
                    'license_obtained_detail' => ['Accordion 4 — Chi tiết', 'textarea'],
                    'perfect_sea_views'       => ['Sec 10 — Tiêu đề lớn (xuống dòng bằng Enter)', 'textarea'],
                    'from_rooftop_terraces'   => ['Sec 10 — Phụ đề nhỏ dưới tiêu đề', 'text'],
                ],
            ],
        ];
    }

    public static function get_home(): array {
        $defaults = [
            'copy'  => ['vi' => [], 'en' => [], 'zh' => []],
            'media' => self::get_default_home_media(),
        ];
        $saved = get_option(self::HOME_OPTION_KEY, null);
        if (!is_array($saved)) {
            return $defaults;
        }
        $copy_in = is_array($saved['copy'] ?? null) ? $saved['copy'] : [];
        $media_in = is_array($saved['media'] ?? null) ? $saved['media'] : [];
        return [
            'copy' => [
                'vi' => is_array($copy_in['vi'] ?? null) ? $copy_in['vi'] : [],
                'en' => is_array($copy_in['en'] ?? null) ? $copy_in['en'] : [],
                'zh' => is_array($copy_in['zh'] ?? null) ? $copy_in['zh'] : [],
            ],
            'media' => wp_parse_args($media_in, $defaults['media']),
        ];
    }

    private static function sanitize_media_url(string $url): string {
        $trimmed = trim($url);
        if ($trimmed === '') {
            return '';
        }
        if (strpos($trimmed, '/') === 0) {
            return sanitize_text_field($trimmed);
        }
        return esc_url_raw($trimmed);
    }

    public static function sanitize_home($input): array {
        $current = self::get_home();
        $default_media = self::get_default_home_media();
        if (!is_array($input)) {
            return $current;
        }

        $copy = $current['copy'];
        if (is_array($input['copy'] ?? null)) {
            foreach (['vi', 'en', 'zh'] as $lang) {
                if (is_array($input['copy'][$lang] ?? null)) {
                    $clean_lang = $copy[$lang] ?? [];
                    foreach ($input['copy'][$lang] as $k => $v) {
                        $key = sanitize_key((string) $k);
                        if ($key === '' || !is_scalar($v)) {
                            continue;
                        }
                        $clean_lang[$key] = sanitize_textarea_field((string) $v);
                    }
                    $copy[$lang] = $clean_lang;
                }
            }
        }

        $m_in = is_array($input['media'] ?? null) ? $input['media'] : [];
        $cur_m = $current['media'];

        $sanitize_url_list = static function ($arr, array $fallback): array {
            if (!is_array($arr)) {
                return $fallback;
            }
            $out = [];
            foreach ($arr as $u) {
                $clean = self::sanitize_media_url((string) $u);
                if ($clean !== '') {
                    $out[] = $clean;
                }
            }
            return !empty($out) ? $out : $fallback;
        };

        $sixth_slides = $cur_m['sixth_slides'] ?? $default_media['sixth_slides'];
        if (is_array($m_in['sixth_slides'] ?? null)) {
            $slides_clean = [];
            foreach ($m_in['sixth_slides'] as $idx => $sl) {
                if (!is_array($sl)) {
                    continue;
                }
                $fb = $default_media['sixth_slides'][$idx] ?? $default_media['sixth_slides'][0];
                $slides_clean[] = [
                    'bedrooms' => sanitize_text_field($sl['bedrooms'] ?? $fb['bedrooms']),
                    'area'     => sanitize_text_field($sl['area'] ?? $fb['area']),
                    'image'    => self::sanitize_media_url((string) ($sl['image'] ?? $fb['image'])) ?: $fb['image'],
                ];
            }
            if (!empty($slides_clean)) {
                $sixth_slides = $slides_clean;
            }
        }

        $media = [
            'og_image'                 => self::sanitize_media_url((string) ($m_in['og_image'] ?? $cur_m['og_image'])) ?: $default_media['og_image'],
            'second_slider_images'     => $sanitize_url_list($m_in['second_slider_images'] ?? null, $cur_m['second_slider_images'] ?? $default_media['second_slider_images']),
            'third_bg_image'           => self::sanitize_media_url((string) ($m_in['third_bg_image'] ?? $cur_m['third_bg_image'])) ?: $default_media['third_bg_image'],
            'third_author_url'         => esc_url_raw((string) ($m_in['third_author_url'] ?? $cur_m['third_author_url'])) ?: $default_media['third_author_url'],
            'fourth_parallax_image'    => self::sanitize_media_url((string) ($m_in['fourth_parallax_image'] ?? $cur_m['fourth_parallax_image'])) ?: $default_media['fourth_parallax_image'],
            'fifth_landmark_images'    => $sanitize_url_list($m_in['fifth_landmark_images'] ?? null, $cur_m['fifth_landmark_images'] ?? $default_media['fifth_landmark_images']),
            'sixth_slides'             => $sixth_slides,
            'seventh_bg_images'        => $sanitize_url_list($m_in['seventh_bg_images'] ?? null, $cur_m['seventh_bg_images'] ?? $default_media['seventh_bg_images']),
            'eighth_terrace_image'     => self::sanitize_media_url((string) ($m_in['eighth_terrace_image'] ?? $cur_m['eighth_terrace_image'])) ?: $default_media['eighth_terrace_image'],
            'eighth_balcony_image'     => self::sanitize_media_url((string) ($m_in['eighth_balcony_image'] ?? $cur_m['eighth_balcony_image'])) ?: $default_media['eighth_balcony_image'],
            'eighth_slider_images'     => $sanitize_url_list($m_in['eighth_slider_images'] ?? null, $cur_m['eighth_slider_images'] ?? $default_media['eighth_slider_images']),
            'architecture_split_image' => self::sanitize_media_url((string) ($m_in['architecture_split_image'] ?? $cur_m['architecture_split_image'])) ?: $default_media['architecture_split_image'],
            'tenth_bg_image'           => self::sanitize_media_url((string) ($m_in['tenth_bg_image'] ?? $cur_m['tenth_bg_image'])) ?: $default_media['tenth_bg_image'],
        ];

        return [
            'copy'  => $copy,
            'media' => $media,
        ];
    }

    public static function get_home_response(): \WP_REST_Response {
        return new \WP_REST_Response(self::get_home(), 200);
    }

    public static function update_home_response(\WP_REST_Request $request): \WP_REST_Response {
        $params = $request->get_json_params();
        if (!is_array($params)) {
            return new \WP_REST_Response(['ok' => false, 'error' => 'Invalid JSON payload'], 400);
        }
        $sanitized = self::sanitize_home($params);
        update_option(self::HOME_OPTION_KEY, $sanitized);
        self::send_revalidate_webhook('home', '');
        return new \WP_REST_Response([
            'ok'          => true,
            'viKeyCount'  => count($sanitized['copy']['vi']),
            'enKeyCount'  => count($sanitized['copy']['en']),
            'zhKeyCount'  => count($sanitized['copy']['zh']),
            'mediaKeys'   => array_keys($sanitized['media']),
        ], 200);
    }

    private static function render_media_input_row(string $label, string $name, string $value): void {
        ?>
        <div class="alize-field">
            <label><?php echo esc_html($label); ?></label>
            <div style="display:flex;gap:8px;align-items:center;">
                <img src="<?php echo esc_url($value); ?>" alt="" class="alize-home-thumb" style="width:56px;height:36px;object-fit:cover;border-radius:5px;border:1px solid #d8d5cc;background:#f0ebe1;flex-shrink:0;" />
                <input type="text" class="alize-home-img-input" name="<?php echo esc_attr($name); ?>" value="<?php echo esc_attr($value); ?>" style="flex:1;" />
                <button type="button" class="button alize-home-pick-media" style="white-space:nowrap;">Chọn ảnh</button>
            </div>
        </div>
        <?php
    }

    public static function render_home_page(): void {
        $home = self::get_home();
        $opt = self::HOME_OPTION_KEY;
        $groups = self::get_home_field_groups();
        $m = $home['media'];

        self::render_admin_shell_header(
            'alize-home',
            'Quản lý Nội dung & Hình ảnh Trang chủ (Home Page)',
            'Chỉnh toàn bộ 11 Section trên Trang chủ Next.js theo 3 ngôn ngữ (VI / EN / ZH) và chọn ảnh trực tiếp từ Thư viện Media.'
        );
        ?>
        <style>
            .alize-home-shell { display:grid; grid-template-columns:270px minmax(0, 1fr); gap:22px; align-items:start; }
            .alize-home-rail { position:sticky; top:48px; background:#FFFFFF; border:1px solid #E5E0D5; border-radius:14px; padding:14px; box-shadow:0 4px 16px rgba(21,25,38,0.035); }
            .alize-home-rail-title { font-size:10.5px; font-weight:700; text-transform:uppercase; letter-spacing:0.14em; color:#8B7043; padding:6px 10px 10px; border-bottom:1px solid #F0ECE2; margin-bottom:8px; }
            .alize-subtabs { display:flex; flex-direction:column; gap:4px; }
            .alize-subtab { border:none; background:transparent; color:#5A6070; padding:11px 12px; border-radius:9px; font-weight:600; font-size:13px; cursor:pointer; text-align:left; transition:all 0.15s ease; display:flex; align-items:center; justify-content:space-between; }
            .alize-subtab:hover { background:#F6F4EF; color:#151926; }
            .alize-subtab.active { background:#151926; color:#F8F6F0; box-shadow:0 4px 12px rgba(21,25,38,0.16); }
            .alize-subtab.active::after { content:'→'; color:#E0AC87; font-size:12px; }
            .alize-home-toolbar { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; margin-bottom:18px; background:#FFFFFF; border:1px solid #E5E0D5; border-radius:14px; padding:14px 20px; box-shadow:0 3px 12px rgba(21,25,38,0.03); }
            .alize-lang-pills { display:inline-flex; gap:4px; padding:4px; background:#F6F4EF; border:1px solid #E5E0D5; border-radius:10px; }
            .alize-lang-pill { border:none; background:transparent; color:#5A6070; padding:7px 14px; border-radius:7px; font-weight:600; font-size:12.5px; cursor:pointer; transition:all 0.15s ease; }
            .alize-lang-pill:hover { color:#151926; }
            .alize-lang-pill.active { background:#151926; color:#E0AC87; box-shadow:0 2px 8px rgba(21,25,38,0.14); }
            .alize-grid-2 { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:18px; }
            .alize-grid-3 { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:16px; }
            .alize-field { margin-bottom:0; }
            .alize-field label { display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:11.5px; font-weight:600; color:#383D4C; margin-bottom:6px; }
            .alize-field input[type="text"], .alize-field input[type="url"], .alize-field textarea { width:100%; padding:9px 12px; font-size:13.5px; line-height:1.5; }
            .alize-home-thumb { width:72px !important; height:46px !important; border-radius:8px !important; }
            .alize-media-box { background:#FAF8F3; border:1px solid #EAE5D9; border-radius:12px; padding:18px 20px; margin-bottom:22px; }
            .alize-media-box h3 { margin:0 0 14px; font-size:11.5px; font-weight:700; color:#8B7043; text-transform:uppercase; letter-spacing:0.12em; }
            .alize-sticky-save { position:sticky; bottom:18px; z-index:40; background:rgba(18,22,34,0.94); backdrop-filter:blur(12px); color:#F4F3ED; padding:14px 22px; border-radius:14px; border:1px solid rgba(224,172,135,0.22); display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; box-shadow:0 14px 32px rgba(18,22,34,0.26); margin-top:22px; }
            @media (max-width: 1120px) { .alize-home-shell { grid-template-columns:1fr; } .alize-home-rail { position:static; } .alize-subtabs { flex-direction:row; flex-wrap:wrap; } .alize-subtab.active::after { display:none; } }
            @media (max-width: 860px) { .alize-grid-2, .alize-grid-3 { grid-template-columns:1fr; } }
        </style>

        <form method="post" action="options.php" id="alize-home-form">
            <?php settings_fields('alize_home_group'); ?>

            <div class="alize-home-shell">
                <aside class="alize-home-rail">
                    <div class="alize-home-rail-title">Khu vực Trang chủ (11 Sections)</div>
                    <div class="alize-subtabs" role="tablist">
                        <?php $g_i = 0; foreach ($groups as $g_key => $g_def): ?>
                            <button type="button" class="alize-subtab <?php echo $g_i === 0 ? 'active' : ''; ?>" data-home-tab="<?php echo esc_attr($g_key); ?>">
                                <?php echo esc_html($g_def['label']); ?>
                            </button>
                        <?php $g_i++; endforeach; ?>
                    </div>
                </aside>

                <div>
                    <div class="alize-home-toolbar">
                        <div>
                            <strong style="font-size:14px;color:#151926;">Ngôn ngữ biên tập</strong>
                            <div style="font-size:12px;color:#666B7A;margin-top:2px;">Đổi qua lại giữa VI / EN / ZH — bấm Lưu sẽ đồng bộ cả 3 ngôn ngữ cùng lúc.</div>
                        </div>
                        <div class="alize-lang-pills">
                            <button type="button" class="alize-lang-pill active" data-home-lang="vi">Tiếng Việt · <?php echo count($home['copy']['vi']); ?></button>
                            <button type="button" class="alize-lang-pill" data-home-lang="en">English · <?php echo count($home['copy']['en']); ?></button>
                            <button type="button" class="alize-lang-pill" data-home-lang="zh">中文 · <?php echo count($home['copy']['zh']); ?></button>
                        </div>
                    </div>

            <?php $p_i = 0; foreach ($groups as $g_key => $g_def): ?>
                <div class="alize-card" data-home-panel="<?php echo esc_attr($g_key); ?>" style="<?php echo $p_i === 0 ? '' : 'display:none;'; ?>">
                    <h2><?php echo esc_html($g_def['label']); ?></h2>
                    <p class="alize-card-sub">Mọi hình ảnh và chữ đều đồng bộ trực tiếp lên Trang chủ Next.js mà giữ nguyên 100% hiệu ứng cuộn &amp; WebGL.</p>

                    <?php if ($g_key === 'seo_hero'): ?>
                        <div class="alize-media-box">
                            <h3>Ảnh chia sẻ mạng xã hội (OpenGraph / OG Image)</h3>
                            <?php self::render_media_input_row('OG Image Trang chủ (1200×630)', $opt . '[media][og_image]', $m['og_image']); ?>
                        </div>
                    <?php elseif ($g_key === 'sec2_3'): ?>
                        <div class="alize-media-box">
                            <h3>Hình ảnh Section 2 (WebGL Slider) &amp; Section 3 (Hồ bơi Aedas)</h3>
                            <div class="alize-grid-2">
                                <?php foreach ([0, 1, 2] as $i): ?>
                                    <?php self::render_media_input_row('Sec 2 — Ảnh Slider ' . ($i + 1), $opt . '[media][second_slider_images][' . $i . ']', $m['second_slider_images'][$i] ?? ''); ?>
                                <?php endforeach; ?>
                                <?php self::render_media_input_row('Sec 3 — Ảnh nền Hồ bơi', $opt . '[media][third_bg_image]', $m['third_bg_image']); ?>
                            </div>
                            <div class="alize-field" style="margin-bottom:0;">
                                <label>Sec 3 — Đường dẫn Website Kiến trúc sư (Aedas)</label>
                                <input type="url" name="<?php echo esc_attr($opt); ?>[media][third_author_url]" value="<?php echo esc_attr($m['third_author_url']); ?>" />
                            </div>
                        </div>
                    <?php elseif ($g_key === 'sec4_5'): ?>
                        <div class="alize-media-box">
                            <h3>Hình ảnh Section 4 (Parallax) &amp; Section 5 (3 Kỳ quan Đà Nẵng)</h3>
                            <div class="alize-grid-2">
                                <?php self::render_media_input_row('Sec 4 — Ảnh Parallax bên phải', $opt . '[media][fourth_parallax_image]', $m['fourth_parallax_image']); ?>
                                <?php foreach (['Kỳ quan 1 (Mỹ Khê)', 'Kỳ quan 2 (Cầu Vàng)', 'Kỳ quan 3 (Ngũ Hành Sơn)'] as $li => $llabel): ?>
                                    <?php self::render_media_input_row('Sec 5 — ' . $llabel, $opt . '[media][fifth_landmark_images][' . $li . ']', $m['fifth_landmark_images'][$li] ?? ''); ?>
                                <?php endforeach; ?>
                            </div>
                        </div>
                    <?php elseif ($g_key === 'sec6_7'): ?>
                        <div class="alize-media-box">
                            <h3>Section 6 — Thông số &amp; Ảnh 3 Slide dòng căn hộ</h3>
                            <div class="alize-grid-3">
                                <?php foreach ([0, 1, 2] as $si): $sl = $m['sixth_slides'][$si] ?? ['bedrooms' => '', 'area' => '', 'image' => '']; ?>
                                    <div style="background:#fff;border:1px solid #e2e0d8;border-radius:8px;padding:10px;">
                                        <strong style="display:block;margin-bottom:8px;color:#151926;">Slide 0<?php echo (int) ($si + 1); ?></strong>
                                        <div class="alize-field"><label>Số phòng ngủ</label><input type="text" name="<?php echo esc_attr($opt); ?>[media][sixth_slides][<?php echo (int) $si; ?>][bedrooms]" value="<?php echo esc_attr($sl['bedrooms']); ?>" /></div>
                                        <div class="alize-field"><label>Diện tích</label><input type="text" name="<?php echo esc_attr($opt); ?>[media][sixth_slides][<?php echo (int) $si; ?>][area]" value="<?php echo esc_attr($sl['area']); ?>" /></div>
                                        <?php self::render_media_input_row('Ảnh Slide 0' . ($si + 1), $opt . '[media][sixth_slides][' . $si . '][image]', $sl['image']); ?>
                                    </div>
                                <?php endforeach; ?>
                            </div>
                        </div>
                        <div class="alize-media-box">
                            <h3>Section 7 — 5 Ảnh nền WebGL (5 Tiện ích đặc quyền)</h3>
                            <div class="alize-grid-2">
                                <?php foreach (['1. Cộng đồng khép kín', '2. Hồ bơi', '3. Khu vực đỗ xe', '4. Spa & Gym', '5. Cảnh quan'] as $ai => $alabel): ?>
                                    <?php self::render_media_input_row($alabel, $opt . '[media][seventh_bg_images][' . $ai . ']', $m['seventh_bg_images'][$ai] ?? ''); ?>
                                <?php endforeach; ?>
                            </div>
                        </div>
                    <?php elseif ($g_key === 'sec8_arch'): ?>
                        <div class="alize-media-box">
                            <h3>Hình ảnh Section 8 &amp; Architecture Split</h3>
                            <div class="alize-grid-2">
                                <?php self::render_media_input_row('Sec 8 — Ảnh Sunken Terrace (Trái)', $opt . '[media][eighth_terrace_image]', $m['eighth_terrace_image']); ?>
                                <?php self::render_media_input_row('Sec 8 — Ảnh Balcony lớn (Phải)', $opt . '[media][eighth_balcony_image]', $m['eighth_balcony_image']); ?>
                                <?php foreach ([0, 1, 2] as $ei): ?>
                                    <?php self::render_media_input_row('Sec 8 — Ảnh Slider ' . ($ei + 1), $opt . '[media][eighth_slider_images][' . $ei . ']', $m['eighth_slider_images'][$ei] ?? ''); ?>
                                <?php endforeach; ?>
                                <?php self::render_media_input_row('Architecture Split — Ảnh nền chia đôi', $opt . '[media][architecture_split_image]', $m['architecture_split_image']); ?>
                            </div>
                        </div>
                    <?php elseif ($g_key === 'sec9_10'): ?>
                        <div class="alize-media-box">
                            <h3>Hình ảnh Section 10 (Tầm nhìn biển vô cực)</h3>
                            <?php self::render_media_input_row('Sec 10 — Ảnh nền Parallax', $opt . '[media][tenth_bg_image]', $m['tenth_bg_image']); ?>
                        </div>
                    <?php endif; ?>

                    <?php foreach (['vi', 'en', 'zh'] as $lang): ?>
                        <div class="alize-home-lang-block" data-lang-block="<?php echo esc_attr($lang); ?>" style="<?php echo $lang === 'vi' ? '' : 'display:none;'; ?>">
                            <div class="alize-grid-2">
                                <?php foreach ($g_def['fields'] as $fkey => $fmeta):
                                    $flabel = $fmeta[0];
                                    $ftype  = $fmeta[1];
                                    $fval   = $home['copy'][$lang][$fkey] ?? '';
                                ?>
                                    <div class="alize-field">
                                        <label><?php echo esc_html($flabel); ?> <code style="font-weight:400;opacity:0.65;"><?php echo esc_html($fkey); ?></code></label>
                                        <?php if ($ftype === 'textarea'): ?>
                                            <textarea rows="3" name="<?php echo esc_attr($opt); ?>[copy][<?php echo esc_attr($lang); ?>][<?php echo esc_attr($fkey); ?>]"><?php echo esc_textarea($fval); ?></textarea>
                                        <?php else: ?>
                                            <input type="text" name="<?php echo esc_attr($opt); ?>[copy][<?php echo esc_attr($lang); ?>][<?php echo esc_attr($fkey); ?>]" value="<?php echo esc_attr($fval); ?>" />
                                        <?php endif; ?>
                                    </div>
                                <?php endforeach; ?>
                            </div>
                        </div>
                    <?php endforeach; ?>
                </div>
            <?php $p_i++; endforeach; ?>

            <div class="alize-sticky-save">
                <div style="font-size:13px;">
                    <strong>Lưu Trang chủ:</strong> Cập nhật đồng thời cả 3 ngôn ngữ (VI / EN / ZH) + hình ảnh và xóa Cache Next.js + Upstash Redis ngay lập tức.
                </div>
                <button type="submit" class="alize-btn-gold">✓ Lưu Trang chủ &amp; Đồng bộ Next.js</button>
            </div>
                </div>
            </div>
        </form>

        <script>
        (function () {
            document.querySelectorAll('.alize-subtab[data-home-tab]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const target = btn.getAttribute('data-home-tab');
                    document.querySelectorAll('.alize-subtab[data-home-tab]').forEach((b) => b.classList.remove('active'));
                    btn.classList.add('active');
                    document.querySelectorAll('[data-home-panel]').forEach((p) => {
                        p.style.display = p.getAttribute('data-home-panel') === target ? 'block' : 'none';
                    });
                });
            });

            document.querySelectorAll('.alize-lang-pill[data-home-lang]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const lang = btn.getAttribute('data-home-lang');
                    document.querySelectorAll('.alize-lang-pill[data-home-lang]').forEach((b) => b.classList.remove('active'));
                    btn.classList.add('active');
                    document.querySelectorAll('.alize-home-lang-block').forEach((blk) => {
                        blk.style.display = blk.getAttribute('data-lang-block') === lang ? 'block' : 'none';
                    });
                });
            });

            document.getElementById('alize-home-form').addEventListener('click', (e) => {
                const btn = e.target.closest('.alize-home-pick-media');
                if (!btn || !window.wp || !wp.media) return;
                const field = btn.closest('.alize-field');
                const inp = field.querySelector('.alize-home-img-input');
                const thumb = field.querySelector('.alize-home-thumb');
                const frame = wp.media({ title: 'Chọn ảnh cho Trang chủ', multiple: false, library: { type: 'image' } });
                frame.on('select', () => {
                    const att = frame.state().get('selection').first().toJSON();
                    if (att && att.url) {
                        if (inp) inp.value = att.url;
                        if (thumb) thumb.src = att.url;
                    }
                });
                frame.open();
            });

            document.getElementById('alize-home-form').addEventListener('input', (e) => {
                if (e.target.classList.contains('alize-home-img-input')) {
                    const thumb = e.target.closest('.alize-field')?.querySelector('.alize-home-thumb');
                    if (thumb) thumb.src = e.target.value;
                }
            });
        })();
        </script>
        <?php
        self::render_admin_shell_footer();
    }

    public static function trigger_home_revalidation(): void {
        self::send_revalidate_webhook('home', '');
    }

    public static function trigger_revalidation_on_save(int $post_id, \WP_Post $post): void {
        if (wp_is_post_revision($post_id) || wp_is_post_autosave($post_id)) {
            return;
        }
        if ($post->post_type === 'alize_lead') {
            return;
        }
        self::send_revalidate_webhook($post->post_type, $post->post_name);
    }

    public static function trigger_revalidation_by_id(int $post_id): void {
        $post = get_post($post_id);
        if (!$post || $post->post_type === 'alize_lead') {
            return;
        }
        self::send_revalidate_webhook($post->post_type, $post->post_name);
    }

    public static function trigger_site_settings_revalidation(): void {
        self::send_revalidate_webhook('site_settings', '');
    }

    public static function trigger_navigation_revalidation(): void {
        self::send_revalidate_webhook('navigation', '');
    }

    private static function send_revalidate_webhook(string $post_type, string $slug): void {
        $settings = self::get_settings();
        $frontend = rtrim($settings['frontend_url'] ?? '', '/');
        $secret   = $settings['revalidate_secret'] ?? '';

        if ($frontend === '' || $secret === '') {
            return;
        }

        wp_remote_post($frontend . '/api/revalidate', [
            'timeout'  => 5,
            'blocking' => false,
            'headers'  => [
                'Content-Type'        => 'application/json',
                'x-revalidate-secret' => $secret,
            ],
            'body'     => wp_json_encode([
                'postType' => $post_type,
                'slug'     => $slug,
            ]),
        ]);
    }

    public static function send_noindex_header(): void {
        if (!is_admin()) {
            header('X-Robots-Tag: noindex, nofollow', true);
        }
    }

    public static function maybe_redirect_frontend(): void {
        if (is_admin() || wp_doing_ajax() || (defined('REST_REQUEST') && REST_REQUEST)) {
            return;
        }
        $settings = self::get_settings();
        if (!empty($settings['redirect_frontend']) && !empty($settings['frontend_url'])) {
            wp_redirect($settings['frontend_url'], 301);
            exit;
        }
    }

    public static function lead_columns(array $columns): array {
        return [
            'cb'             => $columns['cb'] ?? '',
            'title'          => 'Khách hàng',
            'lead_phone'     => 'Điện thoại',
            'lead_email'     => 'Email',
            'lead_typology'  => 'Loại căn',
            'lead_locale'    => 'Ngôn ngữ',
            'date'           => 'Thời gian',
        ];
    }

    public static function render_lead_column(string $column, int $post_id): void {
        $val = get_post_meta($post_id, $column, true);
        echo esc_html(is_string($val) ? $val : '—');
    }
}

Alize_Headless_CMS::init();
}
