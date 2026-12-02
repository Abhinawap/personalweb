# Can hand-write an HTML page skeleton with landmarks; headings and link text not yet solid

You hand-typed `handbuilt/about.html` and passed all 11 Lesson 1 checks: the doctype, `lang`, charset, title, the header/nav/main/footer landmarks with the nav inside the header, one h1, alt text and a `mailto:` link. Your first attempt had the nav outside the header and Work linking to `/work` instead of `/`; you fixed both after one hint.

**Stumbling block (fixed after a pointer, not yet retrieved unaided):** you used `<h2>` as a container, wrapping the contact links and the portrait, and wrote `<a>` elements with no text inside. That treats elements as boxes rather than as meaning, and it produces invisible links. The checker didn't catch it. You fixed it after being shown the target shape.

**Implications:** Lesson 2 should start with a quick retrieval check on "headings hold only heading text, links need visible text" before moving into CSS. When CSS arrives, stress that grouping and boxing is CSS's job (and `<div>`/`<section>`'s), never a heading's.
