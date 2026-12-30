# Brodovsky Commercial Real Estate

[Open the Sacramento site](https://antoniemykallewis-source.github.io/brodovsky/docs/)

## Why the design works this way

The first screen answers two questions. Where does Mike work, and which route should I take? A tenant or buyer can jump straight to availability. The owner route puts help with leasing, selling and managing a property together. The broker’s number stays within reach.

The cover is Stephen Leonardi’s photograph of Tower Bridge at dusk. A separate phone crop leaves the main actions above the span. Deep navy and white carry most of the interface. Cobalt distinguishes the next action or the current selection. Brodovsky Lift is a custom set of capital letters drawn for this site. Schibsted Grotesk sets the reading text and property information.

## What to try

- Open the stack of listing photos on the river. Drag the pictures, swipe, use the arrow keys or jump to an address with a thumbnail. Save a property and close the preview. The bookmark follows it into the main catalog.
- Move across a property photo to look inside. On a touchscreen, swipe the picture. For a keyboard, focus the link and use the left and right arrows. Prices and areas remain visible. Each listing opens on its own URL.
- Switch between leases and sales. Properties that stay in the grid move to their new positions. Opening a property and using the browser’s Back button restores the selected filter. Where supported, the photo travels into the detail view.
- Expand a gallery image. Pinch, double-tap or use the zoom controls. Inspect the image by dragging or using arrow keys. Escape closes the viewer. Copy link shares the selected photo. On a property page, Print brief opens a one-page sheet you can take on a tour or save as a PDF.
- Scroll past the last listing in the unfiltered grid. The illustration is an original drawing of Tower Bridge. The lift span, counterweights and sailboat move together as you scroll. The skyline stays still.
- On larger screens, focus or hover over each service to preview one of Mike’s buildings. On small screens, use the service links directly.

The browser controls page scrolling. The interaction layer uses scroll snap, scroll-driven CSS, the Web Animations API, pointer events and same-origin View Transitions. The routes, photographs and pricing remain available without browser support for the optional motion. Reduced motion keeps the bridge illustration still, removes the page transitions and switches to immediate scrolling.

The inventory is a manually maintained snapshot. Confirm terms with Mike. The GitHub Pages build offers a direct phone number, the existing brokerage form and clearly identified email drafts. A calendar reservation or automatic email needs a configured provider.

## 2026 studio references

The strongest reference was local. On [LPAS’s Cosumnes River College spread](https://www.awwwards.com/inspiration/flexible-and-scalable-portfolio-pages-lpas), a line drawing, a broad exterior and interior photography tell different parts of the same Sacramento building’s story. That suggested a useful constraint for Brodovsky. Every illustration should refer to an actual place. Every service image should lead to a building a visitor can inspect.

### Lettering and photography

- [Son Daven](https://www.awwwards.com/sites/son-daven) makes the connection between local architecture and graphic detail feel specific to the Carpathians. Here the lift towers supplied the proportions for the capital letters. The bridge in the postmark is drawn separately at stamp size.
- [Tengile MalaMala Collection](https://www.awwwards.com/inspiration/page-layout-tengile-malamala-collection) uses the space between architectural features to position the type. The longest Sacramento line stops before the nearer tower. On phones the full headline moves above both towers.
- [Mittel Grotesk](https://tympanus.net/codrops/2026/12/17/mittel-grotesk-variable-font/) describes testing type in context. Four different headline treatments were compared against the same bridge photo. The custom face stays with the wordmark and a few large headings. Schibsted handles names, dollar amounts, units and form fields.
- [Thebe Magugu’s collection archive](https://www.awwwards.com/inspiration/collections-archive-as-a-bookshelf-thebe-magugu) gives an archive the physical character of books. The preview here opens from a stack of Sacramento postcards. The first print is The Orleans, the first property in the preview.

### Finding a property

- [ERA Residence](https://www.awwwards.com/inspiration/listing-page-era-residence) and [LIKOVA](https://www.awwwards.com/inspiration/property-finder-likova) keep commercial information easy to scan alongside the architecture. The Brodovsky sale and lease tabs sit at the lower edge of each image. Price and size share a baseline, with the lease basis spelled out beside the rate.
- [Grids](https://www.awwwards.com/sites/grids-1) explores how changing proportions sets the pace of a page. The seven-property view opens with two large photographs, then settles into three columns. Filtered results and small screens use simpler arrangements.
- [Dwell](https://www.awwwards.com/inspiration/contact-us-dwell-a-new-way-home) keeps property photography in its interest form. The inquiry here includes the selected building, street address and suite so someone comparing locations can double-check before requesting a tour.
- [OTTO Vase U (III)](https://www.cssdesignawards.com/sites/otto-vase-u-iii/50738/) and [The Fold](https://www.cssdesignawards.com/sites/the-fold/50839/) informed the printed sheet. It leads with one photograph and the terms someone would check at a showing. Contact details and the source date stay on that same page.
- [Noho’s development notes](https://tympanus.net/codrops/2026/10/15/noho-redesign/) discuss the cost of motion outside the viewport. A CSS view timeline lifts Brodovsky’s name behind the traced Sacramento roofs as they come into view. The static composition is complete when motion is reduced or the browser lacks timeline support.

## Research on motion and free code

### Awarded interaction design

- [Casa Momo](https://www.awwwards.com/sites/casa-momo), Awwwards Site of the Day, December 2, 2026. Lucas Roßmann’s [tunnel parallax](https://www.awwwards.com/inspiration/tunnel-parallax-section-casa-momo) and [apartment gallery](https://www.awwwards.com/inspiration/apartment-gallery-casa-momo) suggest a shallow shift in depth as Tower Bridge scrolls away. Keep the photograph clipped inside its frame, move it slightly slower than the copy, and let the listing section arrive at normal scroll speed.
- [Belgrade Arbor](https://www.awwwards.com/sites/belgrade-arbor), Site of the Day, October 17, 2026. Square43 Studio gives [business and retail spaces](https://www.awwwards.com/inspiration/business-retail-spaces-belgrade-arbor-real-estate) a dedicated visual treatment and keeps [filters](https://www.awwwards.com/inspiration/filters-belgrade-arbor-real-estate) explicit. Keep filter labels and results legible while photos change.
- [Realevate](https://www.awwwards.com/sites/realevate), Site of the Day, September 27, 2026. Its [selection-card transitions](https://www.awwwards.com/inspiration/page-transition-2-realevate) suggest carrying the selected listing photo into the detail page. Let Back return the user to the same card.
- [Kononenko Architectural Bureau](https://www.awwwards.com/sites/kononenko-architectural-bureau), Site of the Day, August 23, 2026. The designers’ [Codrops case study](https://tympanus.net/codrops/2026/09/18/kononenko-architectural-bureau/), September 18, explains the interruptible transitions between grid, list and gallery. Identify photos by listing ID across layout changes. Preserve search, filter state, focus and scroll position.

### Implementation references

- Bramus, [Scroll-driven animations](https://developer.chrome.com/docs/css-ui/scroll-driven-animations), May 5, 2023. Tie the hero image transform to the containing section’s view timeline. Use an oversized image within an overflow clip, a small travel range and a static base layout. Keep native anchors, touch, keyboard and browser scrolling.
- Bramus, [Cross-document view transitions](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document), updated April 14, 2024. Opt in on both same-origin pages. Only the chosen property image should receive a matching transition name. Clear temporary names after the transition so back/forward cache restores cleanly.
- Adam Argyle, [Carousels with CSS](https://developer.chrome.com/blog/carousels-with-css/), March 20, 2025. Pair scroll snap with visible previous/next buttons and a selected thumbnail. Treat emerging scroll controls as optional enhancements.
- Hiroki Watanabe, [SVG Mask Transitions on Scroll](https://tympanus.net/codrops/2026/03/11/svg-mask-transitions-on-scroll-with-gsap-and-scrolltrigger/), March 11, 2026. For a service-photo change, try one brief architectural wipe aligned to the column grid. Maintain the photo’s aspect ratio.
- Tom Miller, [Creating Scroll-Driven SVG Map Animations](https://tympanus.net/codrops/2026/05/21/creating-scroll-driven-svg-map-animations-with-gsap/), May 21, 2026. Connect a focused place label and its genuine map point with a drawn stroke. Preserve readable text links without motion.

### Commercially reusable code

Each package below contains an MIT license permitting commercial use and modification. Retain the copyright and permission notice for each package shipped. The linked npm releases include license files. The implementations here were written for this site. No code from these four packages, award-site artwork or footage was bundled.

| Package | Verified license | Practical application |
| --- | --- | --- |
| [Motion 15.0.3](https://motion.dev/docs/scroll) | [MIT, package/LICENSE.md](https://registry.npmjs.org/motion/-/motion-15.0.3.tgz) | Bind a transform to native ScrollTimeline where supported. |
| [PhotoSwipe 5.4.4](https://photoswipe.com/opening-or-closing-transition/) | [MIT, package/LICENSE](https://registry.npmjs.org/photoswipe/-/photoswipe-5.4.4.tgz) | Enlarge the selected thumbnail into a full-screen gallery. Built-in reduced-motion handling. |
| [Anime.js 5.1.0](https://animejs.com/documentation/events/onscroll/) | [MIT, package/LICENSE.md](https://registry.npmjs.org/animejs/-/animejs-5.1.0.tgz) | Synchronize a short [SVG line draw](https://animejs.com/documentation/svg/createdrawable/) with the market section. |
| [Swiper 14.5.0](https://swiperjs.com/swiper-api) | [MIT, package/LICENSE](https://registry.npmjs.org/swiper/-/swiper-14.5.0.tgz) | Native scroll-snap mode for simple rails or the Thumbs module for a linked gallery. |

## 50 ways a commercial real estate site can feel generic

These are design review questions, grouped by topic. The numbers help with discussion. There is no verified frequency ranking or reliable way to determine authorship from these traits. The first two sources show recurring visual choices in generated work. The other sources cover usability, trust, accessibility and real listings. The brokerage-specific recommendations below are editorial judgments.

**Customer test**

On a phone, can a tenant find space, compare rent and size, open the right listing, and tell whether an inquiry actually went through? Fix anything that stops them first.

### Visual identity

1. **Interchangeable logo.** Check whether the name and mark are legible together in the mobile header and on a property flyer.
2. **Purple-to-blue gradient by default.** Derive the palette from the brokerage’s existing signage or local environment.
3. **Glowing blobs behind content.** Let a recognizable street, building or landscape provide depth.
4. **Decorative blueprint grids.** Use a real parcel diagram or floor plan when geometry conveys information.
5. **Frosted glass on every panel.** Give prices, navigation and forms an opaque background.
6. **Every surface casts a shadow.** Reserve elevation for menus or dialogs that overlap the page.
7. **Pill shapes on every label.** Keep ordinary details like city and area in plain text. Make controls visibly interactive.
8. **Icons inside identical colored squares.** Keep icons that clarify an action, such as calling or saving a property.
9. **Confetti, sparkles and emoji as decoration.** Use a restrained set of symbols matched to the brand.
10. **Diagonal arrows everywhere.** Use descriptive links. Signal external destinations only when useful.

### Type and layout

11. **A default typeface chosen on autopilot.** Test the real company name, longest street address and rent figures in the proposed family.
12. **One obligatory italic or brightly colored word in every heading.** Let the wording and hierarchy establish emphasis.
13. **A tiny uppercase label repeating each heading.** Remove the duplicate and retain useful context such as the neighborhood.
14. **A billboard headline that pushes the action offscreen.** Test the first screen on a small phone and shorten the line.
15. **Letters touching at display sizes.** Check real words at each breakpoint and loosen tracking where needed.
16. **Tiny gray prices and qualifications.** Give lease terms, units and restrictions the same care as the headline.
17. **Centered paragraphs stretching across the viewport.** Left-align longer explanations in a readable column.
18. **One identical three-card row after another.** Use a list for comparisons, a map for locations and plain prose for the broker’s story.
19. **Boxes nested inside more boxes.** Group related information with spacing and a clear heading.
20. **01, 02, 03 on unrelated sections.** Reserve numbering for an actual sequence, such as requesting and confirming a showing.

### Writing and credibility

21. **A slogan any company could use.** State the market, property type and service in the opening copy.
22. **Repeated promises of exceptional results.** Explain a specific action, such as checking operating costs against nearby leases.
23. **Every sentence follows the same rhetorical formula.** Vary sentence length and put the customer’s question first.
24. **Long introductory paragraphs before practical facts.** Lead with availability, location, price and size when verified.
25. **Generic “Learn more” links.** Name the result, such as “View floor plan” or “Compare rents.”
26. **Unsupported achievement counters.** Show documented transactions with dates and the broker’s actual role, or omit the section.
27. **Anonymous five-star praise.** Use approved, attributable testimonials only.
28. **Decorative customer logo strips.** Publish logos only with permission and explain the business relationship.
29. **A faceless “local team.”** Identify the responsible broker and provide verified license and contact details.
30. **Fictional inventory that looks available.** Keep sample listings out of the live catalog. Offer a property search request if inventory is unavailable.

### Images and property information

31. **Generic downtown stock art.** Use licensed, correctly identified images of the actual local market.
32. **A staged handshake instead of a broker.** Show an authorized portrait of the person who will answer.
33. **Unrelated photos presented as one property.** Verify every gallery image against the address and separate neighborhood views.
34. **Photos buried under dark overlays.** Place copy beside the image or shade only the area behind the text.
35. **A crop that cuts off the storefront or entrance.** Set mobile focal points and test portrait and landscape screens.
36. **A map pin implying false precision.** Mark the verified address or clearly identify a city-level location.
37. **Prices without a basis.** Distinguish asking price, monthly rent and annual rent per square foot. Identify extra charges when known.
38. **Same three facts for every building.** Include verified loading and clear height for warehouses, frontage for retail, and zoning for land.

### Interaction and accessibility

39. **Three equally loud calls to action.** Give the main task priority and keep secondary actions easy to find.
40. **A carousel that takes control away.** Offer previous, next and pause controls, or leave the image still.
41. **Constant pulsing and bouncing.** Use brief feedback for meaningful changes and respect reduced-motion settings.
42. **Decorative controls with no result.** Exercise every save, share, download and map control on a real device.
43. **Search filters vanish on Back.** Restore the results, scroll position and focus to the property the visitor opened.
44. **A blank page after filtering.** Explain there are no matches and offer a visible reset.
45. **Hover-only property details.** Make essentials visible and provide tap and keyboard equivalents.
46. **Sticky bars covering controls.** Test keyboard focus, narrow screens and zoom with the header and phone dock visible.
47. **Tiny crowded touch targets.** Allow generous space around bookmarks, menu items and gallery controls.
48. **Placeholder text standing in for field labels.** Keep labels visible and identify optional fields.
49. **A vague error that wipes the form.** Preserve the draft and say which field needs correction.
50. **A success screen before delivery.** Distinguish opening an email draft, receiving a request and confirming a tour. Give the broker’s direct number as a fallback.

### Sources and examples

- [Anthropic, Improving frontend design through Skills](https://claude.com/resources/articles/improving-frontend-design-through-skills). The model maker compares generated landing pages, blogs and dashboards and discusses recurring fonts and gradients. These are illustrative examples.
- [Impeccable, AI design tells](https://impeccable.style/slop/). A practitioner’s illustrated catalog of common patterns including nested cards, eyebrow badges, gradient text and repeating grids. Its aesthetic preferences are subjective.
- [Nielsen Norman Group, How Users Read on the Web](https://www.nngroup.com/articles/how-users-read-on-the-web/). A usability study compares promotional prose with concise, objective and scannable alternatives.
- [Stanford, Guidelines for Web Credibility](https://credibility.stanford.edu/guidelines/index.html). Research-based guidance on verifiable claims, credentials, contact information and real people.
- [Nielsen Norman Group, Photos as Web Content](https://www.nngroup.com/articles/photos-as-web-content/). Eye-tracking examples include FreshBooks staff portraits and a comparison of informative bookcase photos with less useful television thumbnails.
- [Baymard, Product Listing UX](https://baymard.com/research-articles/product-listing-information). E-commerce research on visible pricing and category-specific attributes. The property comparison advice here applies that principle to real estate.
- [LoopNet, Sacramento commercial space for lease](https://www.loopnet.com/search/commercial-real-estate/sacramento-ca/for-lease/). The local results reviewed showed area ranges and annual rates at Depot Park, and clear height at 1780 Bell Avenue. Inventory changes. These examples imply no relationship with the brokerage.
- [Nielsen Norman Group, 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/). General guidance on feedback, user control, error prevention and recovery.
- [W3C, Web Content Accessibility Guidelines 2.2](https://www.w3.org/TR/WCAG22/). The normative reference for contrast, keyboard access, reflow, focus visibility, target sizing and moving content.
- [W3C Web Accessibility Initiative, Forms Tutorial](https://www.w3.org/WAI/tutorials/forms/). Practical guidance on form labels, instructions, validation and meaningful feedback.
