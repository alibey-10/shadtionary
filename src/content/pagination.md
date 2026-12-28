Pagination is a row of page numbers, with previous and next buttons, that splits a long list into pages. You see where you are and can jump to another page.

Use it when a list is too long for one page and people may want to come back to the same spot. It shows how much there is, which a list that keeps loading more does not.

## Also known as

- **Pager** — often only the previous and next buttons, without numbers
- **Page numbers**
- **Page navigation**
- **Infinite scroll** — a different thing: more items load by themselves as you reach the end

## Component Anatomy

| Part | Role |
|------|------|
| **Pagination** (Root) | The whole row |
| **PaginationPrevious** | Goes back one page |
| **PaginationLink** | A page number; click it to jump there |
| **Current page** | The page you are on, marked so it stands out |
| **PaginationEllipsis** | Three dots for the page numbers left out |
| **PaginationNext** | Goes on to the next page |

## Common use cases

Use pagination when people **look through a long list and need to find their way back**:

- **Search results** — ten or twenty on each page
- **Tables** — orders, users or invoices, often below a data table
- **Shops** — all the products in one category
- **Archives** — older articles or photos

Avoid pagination when everything fits on one page, or for the steps of a form (use a stepper). To swipe through a few pictures in one place, use a carousel.

**The page number belongs in the address**, so that people can share a page or go back to it. **On a phone**, show fewer numbers, because small ones close together are hard to tap.

## In a prompt

Mark the current page, and turn off Previous on the first page and Next on the last one.
