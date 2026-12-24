# Changelog

## 1.2.0 (unreleased)

- A small "Made with Flexium by Pedro Luis García Leiva" line under the site footer, with links to Flexium in the
  Moodle plugins directory, to the author on LinkedIn and to the code on GitHub. It can be switched off in the Footer
  settings (*Show the Flexium credit*).
- *Help and feedback* at the top of the Flexium settings: links to a short "Using Flexium?" form and to open an issue
  on GitHub. The page sends nothing.
- Child themes of Flexium work as Flexium does: the Flexium settings (colours, raw SCSS, background picture) also reach
  Boost's SCSS callbacks in a child theme, and the catalogue link and the page head styles are added on its pages.
- For add-ons and child themes (such as Flexium Pro): every Flexium setting is now read and saved in one place
  (`\theme_flexium\local\config`), with two hooks: `\theme_flexium\hook\design_config` puts other values on top for
  the current user (a design), and `\theme_flexium\hook\before_config_save` lets an add-on save a wand's value
  elsewhere. Without add-ons nothing changes.

## 1.1.1 (2026-12-15)

- Fixed: the hero of the home page did not adapt to small screens (#6). Its title now grows with the window, from
  phones to large screens, the text is smaller on phones, the side margins are narrower and, on wide screens, the
  title uses more of the band. On phones the search button goes under the search box, whose text was cut. The call to
  action and the catalogue header also have narrower margins on phones.
- Uploaded pictures in the hero, the call to action and the catalogue header get a dark layer, so the white text
  stays readable on any picture. The six default headers, colours and gradients look the same.
- 16 more icons for the feature boxes of the home page.
- Catalogue edit mode, *All settings*: the options are grouped by where they are on the page. *Filters panel* and
  *Quick filters* open the filters drawer while they are edited, so the part is highlighted, and a note tells when a
  part is not on this page (*Course page*, for example).
- Edit mode: *Unsaved changes* and the *Save* button turn red when there is something to save, and stay lit while the
  rest of the page is shaded (catalogue, home page, footer and the other editors).
- Edit mode on phones: the *Background styles* and *Page margins* buttons show only their icons, so they cover less.
- Fixed: in the side panels of the home page and the footer, entries with long titles (feature boxes, questions...)
  made the panel scroll sideways. Multi-language titles now show in your language there, without their tags.

## 1.1.0 (2026-12-14)

- Your own backgrounds for the coloured bands (#6): the hero and call to action of the home page and the catalogue
  header can use an uploaded picture, any colour or a two-colour gradient, besides the six default headers. Pictures
  are kept in a library (up to 30) shared by every band. On light backgrounds texts and buttons turn dark.
- Free icon colours for the feature boxes of the home page, for all boxes or for each one (#6).
- *Background styles* (edit mode, bottom left): the page background, for all pages or only the home page or the
  catalogue, which can each have their own.
- *Top bar* (edit mode, navigation bar): the background (colour, gradient or picture, with a suggested picture size)
  and text colour of the top bar, with a warning when the text is hard to read.
- The top bar panel also sets the colours of the selected and hovered menu items; without them, these items follow
  the text colour on a light tint of it, so they stay readable.
- *Help button* (edit mode, next to Moodle's "?" button): show or hide the button, and its background and icon
  colours.
- A colour editor in every background panel: suggested colours and gradients, and a colour picker in the panel
  itself (colour area, hue, eyedropper, HEX or RGB value).
- The top bar text colour now also applies to Moodle 5.3's primary navigation items and the *Edit mode* label.
- Catalogue edit mode: the magic wands no longer cover the open filters drawer, and the filter editor has room
  below it.
- Fixed: in edit mode, the home page, the footer and the catalogue header and quick filters showed multi-language
  texts with their language tags (`<span lang="en" class="multilang">…`). The editors still show the texts as typed,
  tags included, but the page shows them as visitors will see them, also while typing: like Moodle's in-place
  editing, the server runs the filters on them (the saved texts come with the page, the new ones are sent shortly
  after typing stops).
- New web services (site administrators): theme_flexium_save_background, theme_flexium_delete_background,
  theme_flexium_save_page_backgrounds, theme_flexium_save_navbar_style, theme_flexium_save_help_button and
  theme_flexium_format_texts.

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
