# Component plan

**Decision:** four of these are installed: photo full screen (Morphing Dialog), phone filter sheet (Drawer), size guide (Side Panel) and notices (Sonner). Lens and Counter were turned down, and the rest are not installed.

One component per slot: 15 from React Bits and 35 from eight other libraries. Every React Bits, Magic UI, Aceternity, Motion Primitives, Animate UI, Cult UI, Kokonut UI, Origin UI and shadcn/ui address was fetched and answered. The Origin UI numbers still need a look on their own pages, because the names do not say what they are.

| # | Slot | Component | Source | Install command | Goes in |
|---|---|---|---|---|---|
| 1 | Phone menu | StaggeredMenu | React Bits | `npx shadcn@latest add https://reactbits.dev/r/StaggeredMenu-JS-CSS.json` | sections/header.liquid |
| 2 | Hero headline entrance | SplitText | React Bits | `npx shadcn@latest add https://reactbits.dev/r/SplitText-JS-CSS.json` | sections/hero.liquid |
| 3 | Collection heading entrance | BlurText | React Bits | `npx shadcn@latest add https://reactbits.dev/r/BlurText-JS-CSS.json` | sections/collection.liquid |
| 4 | Price change | Counter | React Bits | `npx shadcn@latest add https://reactbits.dev/r/Counter-JS-CSS.json` | ProductForm.vue |
| 5 | Free-delivery amount | CountUp | React Bits | `npx shadcn@latest add https://reactbits.dev/r/CountUp-JS-CSS.json` | CartDrawer.vue |
| 6 | Cart line add and remove | AnimatedList | React Bits | `npx shadcn@latest add https://reactbits.dev/r/AnimatedList-JS-CSS.json` | CartDrawer.vue |
| 7 | Lookbook gallery | DomeGallery | React Bits | `npx shadcn@latest add https://reactbits.dev/r/DomeGallery-JS-CSS.json` | new section |
| 8 | Journal grid | Masonry | React Bits | `npx shadcn@latest add https://reactbits.dev/r/Masonry-JS-CSS.json` | sections/blog.liquid |
| 9 | Collection list rows | FlowingMenu | React Bits | `npx shadcn@latest add https://reactbits.dev/r/FlowingMenu-JS-CSS.json` | sections/collections.liquid |
| 10 | Payment and partner logos | LogoLoop | React Bits | `npx shadcn@latest add https://reactbits.dev/r/LogoLoop-JS-CSS.json` | sections/footer.liquid |
| 11 | Card second photo | PixelTransition | React Bits | `npx shadcn@latest add https://reactbits.dev/r/PixelTransition-JS-CSS.json` | snippets/product-card.liquid |
| 12 | Primary button pull | Magnet | React Bits | `npx shadcn@latest add https://reactbits.dev/r/Magnet-JS-CSS.json` | shared button |
| 13 | Related products | Carousel | React Bits | `npx shadcn@latest add https://reactbits.dev/r/Carousel-JS-CSS.json` | sections/related-products.liquid |
| 14 | Page section reveal | FadeContent | React Bits | `npx shadcn@latest add https://reactbits.dev/r/FadeContent-JS-CSS.json` | sections/page.liquid |
| 15 | Product 3D file | ModelViewer | React Bits | `npx shadcn@latest add https://reactbits.dev/r/ModelViewer-JS-CSS.json` | sections/product.liquid |
| 16 | Quick add panel | sheet | shadcn/ui | `npx shadcn@latest add sheet` | sections/quick-add.liquid |
| 17 | Phone filter sheet | drawer | shadcn/ui | `npx shadcn@latest add drawer` | snippets/filters.liquid |
| 18 | Account menu | dropdown-menu | shadcn/ui | `npx shadcn@latest add dropdown-menu` | sections/header.liquid |
| 19 | Desktop shop panel | navigation-menu | shadcn/ui | `npx shadcn@latest add navigation-menu` | sections/header.liquid |
| 20 | Delivery and care | accordion | shadcn/ui | `npx shadcn@latest add accordion` | sections/product.liquid |
| 21 | Search | command | shadcn/ui | `npx shadcn@latest add command` | SearchDialog.vue |
| 22 | Added and copied notices | sonner | shadcn/ui | `npx shadcn@latest add sonner` | main.js |
| 23 | Icon hints | tooltip | shadcn/ui | `npx shadcn@latest add tooltip` | shared |
| 24 | Price range filter | slider | shadcn/ui | `npx shadcn@latest add slider` | snippets/filters.liquid |
| 25 | Size picker | toggle-group | shadcn/ui | `npx shadcn@latest add toggle-group` | ProductForm.vue |
| 26 | Breadcrumb | breadcrumb | shadcn/ui | `npx shadcn@latest add breadcrumb` | sections/product.liquid |
| 27 | Pages | pagination | shadcn/ui | `npx shadcn@latest add pagination` | snippets/pagination.liquid |
| 28 | Loading tiles | skeleton | shadcn/ui | `npx shadcn@latest add skeleton` | Looks.jsx |
| 29 | Empty cart and search | empty | shadcn/ui | `npx shadcn@latest add empty` | sections/cart.liquid |
| 30 | Instagram strip | marquee | Magic UI | `npx shadcn@latest add https://magicui.design/r/marquee.json` | sections/instagram.liquid |
| 31 | Product photo zoom | lens | Magic UI | `npx shadcn@latest add https://magicui.design/r/lens.json` | sections/product.liquid |
| 32 | Article reading progress | scroll-progress | Magic UI | `npx shadcn@latest add https://magicui.design/r/scroll-progress.json` | sections/article.liquid |
| 33 | Campaign film | hero-video-dialog | Magic UI | `npx shadcn@latest add https://magicui.design/r/hero-video-dialog.json` | new section |
| 34 | Fabric before and after | compare | Aceternity | `npx shadcn@latest add https://ui.aceternity.com/registry/compare.json` | new section |
| 35 | Making-of story | sticky-scroll-reveal | Aceternity | `npx shadcn@latest add https://ui.aceternity.com/registry/sticky-scroll-reveal.json` | new section |
| 36 | Customer quotes | animated-testimonials | Aceternity | `npx shadcn@latest add https://ui.aceternity.com/registry/animated-testimonials.json` | new section, needs real quotes |
| 37 | Hero photo rotation | images-slider | Aceternity | `npx shadcn@latest add https://ui.aceternity.com/registry/images-slider.json` | sections/hero.liquid |
| 38 | Email field | comp-01 | Origin UI | `npx shadcn@latest add https://coss.com/origin/r/comp-01.json` | sections/footer.liquid |
| 39 | Quantity stepper | comp-20 | Origin UI | `npx shadcn@latest add https://coss.com/origin/r/comp-20.json` | ProductForm.vue |
| 40 | Sort select | comp-200 | Origin UI | `npx shadcn@latest add https://coss.com/origin/r/comp-200.json` | snippets/filters.liquid |
| 41 | Product photo full screen | morphing-dialog | Motion Primitives | `npx shadcn@latest add https://motion-primitives.com/c/morphing-dialog.json` | sections/product.liquid |
| 42 | Option panel change | transition-panel | Motion Primitives | `npx shadcn@latest add https://motion-primitives.com/c/transition-panel.json` | ProductForm.vue |
| 43 | Button label change | text-morph | Motion Primitives | `npx shadcn@latest add https://motion-primitives.com/c/text-morph.json` | ProductForm.vue |
| 44 | Copy link button | components-buttons-copy | Animate UI | `npx shadcn@latest add https://animate-ui.com/r/components-buttons-copy.json` | ProductForm.vue |
| 45 | Look tabs | components-animate-tabs | Animate UI | `npx shadcn@latest add https://animate-ui.com/r/components-animate-tabs.json` | Looks.jsx |
| 46 | Size guide | side-panel | Cult UI | `npx shadcn@latest add https://cult-ui.com/r/side-panel.json` | sections/product.liquid |
| 47 | Order note | popover | Cult UI | `npx shadcn@latest add https://cult-ui.com/r/popover.json` | CartDrawer.vue |
| 48 | Outline button | texture-button | Cult UI | `npx shadcn@latest add https://cult-ui.com/r/texture-button.json` | shared button |
| 49 | Clear cart | hold-button | Kokonut UI | `npx shadcn@latest add https://kokonutui.com/r/hold-button.json` | sections/cart.liquid |
| 50 | Text link | slide-text-button | Kokonut UI | `npx shadcn@latest add https://kokonutui.com/r/slide-text-button.json` | shared link |
