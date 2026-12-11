# Changelog

## 1.0.4 (2026-12-11)

- Fixed: course cards kept showing untranslated names after turning on the *Multi-Language Content* filter, *Filter
  all strings* or *Content and headings*: the catalogue cached the course data per language only, and these settings
  fire no event that purges it. The cache key now also carries the filter settings, so the next request formats the
  names again (course full and short names, categories, summaries, tags and custom field values).
- CUSTOMISING.md: what course cards translate, and with which settings.

## 1.0.3 (2026-12-03)

- Multi-language content (and the other text filters) in every text typed in the theme's editors (#2):
  - home page: every section text, item lists included (features, steps, testimonials, FAQ, logos), and the HTML of
    the text section;
  - footer: titles, texts, links, contact details and copyright;
  - catalogue: banner title and text, quick filter names and filter group names;
  - course cards and catalogue filters: tags and keyword custom field values.

  Plain texts follow Moodle's rule for strings such as course names: filtered when "Filter all strings" is on and
  the filter applies to "Content and headings". The HTML of the home page text section is filtered as content. In
  edit mode the editors show the saved texts, language tags included, so they can be changed.
- Fixed: an "&" in a FAQ answer of the home page showed as "&amp;".

## 1.0.2 (2026-11-06)

- Every source file carries the Moodle licence header, including the built JavaScript files (js/esm/build) and the
  browser tests (#1).
- The heading of the catalogue filters drawer is its own template (theme_flexium/catalogdrawerheading), like Boost's
  course index drawer heading (#2).

## 1.0.1 (2026-10-20)

- Fixed: names with "&" (courses, categories, filter options, the site name, news) showed as "&amp;" in the
  catalogue, the home page and the footer.
- Fixed: the "Filters" heading of the filters panel is aligned with the filters below it.
- "Latest courses" order: courses created in the same second show the newest first.
- Tests: responsive browser tests on phones, tablets (portrait and landscape) and a small laptop, and PHPUnit tests for
  the fixes above.

## 1.0.0 (2026-10-20)

First stable release. Flexium: a flexible Moodle theme. Design more. Code less.

- Course catalogue on the course index page:
  - search, and filters from categories, tags and course custom fields, with faceted counts;
  - quick filters, start-date range and sorting;
  - grid and list views, pagination and a course quick view (per course: automatic, shown or hidden).
- In-place editing with magic wands (edit mode, site administrators only), with live preview, discard and save:
  - the page heading and breadcrumbs;
  - the filters and blocks drawer buttons;
  - the catalogue header, the results toolbar and the views;
  - the course cards (image, texts, badges and footer);
  - the filters panel and the quick filters.
- Home page builder: ten templates and fourteen section types, added, moved, duplicated and deleted in place.
- Footer builder: columns of blocks (text, links, contact details, social networks, logo, legal links, copyright,
  site support, login information, user tour), moved by drag and drop.
- Page margins for the whole site, the home page and the catalogue, adjusted in place.
- "Catalogue" link in the top menu, unless the custom menu items already link to the catalogue.
- Appearance settings: colours with a contrast check, fonts, corner radius, shadows, background and login images,
  breadcrumbs, and raw SCSS.
- Favicon, used when the site has not uploaded its own.
- Privacy API: the catalogue user preferences, and Google Fonts declared as an external location (only used when an
  administrator chooses a Google font).
- Uninstalling removes the "Quick view" course custom field that the installation adds.
- Documentation: README, INSTALL and CUSTOMISING guides.
- Tests: PHPUnit suite, Playwright browser tests (every magic wand, the home page and footer builders), and a
  moodle-plugin-ci workflow.
