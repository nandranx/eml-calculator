# EML Calculator

An interactive explainer for the paper **All elementary functions from a single operator**.

Paper: https://arxiv.org/abs/2603.21852

It shows how familiar operations such as multiplication, powers, roots, and logarithms can be reconstructed from the single primitive

`eml(x, y) = exp(x) - ln(y)`

plus the constant `1`.

## What it includes
- a public-facing explainer page
- side-by-side comparison of standard math vs the paper's construction
- worked examples for constants, one-input functions, and two-input functions
- a small JavaScript implementation and verification script

## Supported operations
- constants: `1`, `0`, `2`, `e`
- one-input: identity, negate, reciprocal, exp, ln, square, sqrt
- two-input: add, subtract, multiply, divide, power, log base x of y

## Run locally
Open `index.html` in a browser.

## Deploy
Because this is a static site, it can be deployed directly with GitHub Pages, Netlify, Cloudflare Pages, or Vercel.

## Notes
- The primitive is evaluated with JavaScript `Math.exp` and `Math.log`.
- The derived constructions are kept close to the spirit of the paper.
- This version focuses on the core calculator basis and explainer UX, not the full trig/hyperbolic stack from the paper.
