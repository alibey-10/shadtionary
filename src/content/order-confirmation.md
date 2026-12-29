An order confirmation is the page after paying. It says that it worked, gives you the order number and tells you what happens next.

Use it after every order, and send the same by email. Later, the [Order Tracker](/content/order-tracker) takes over.

## Also known as

- **Thank-you page**
- **Receipt page**
- **Order received page**
- **Success page**

## Component Anatomy

| Part | Role |
|------|------|
| **Success mark** | A tick that says it worked |
| **Heading** | Says thank you, best with the name |
| **Order number** | What to say when you call |
| **Ordered products** | What is on its way |
| **Next steps** | What happens now, and when |
| **Track button** | Opens the way of the parcel |
| **Receipt link** | Sends or shows the bill |

## Common use cases

Use an order confirmation when **somebody just paid or booked**:

- **Shops** — it worked, and it comes on Thursday
- **Tickets** — where to find them on the day
- **Appointments** — the time, the place and a calendar button
- **Donations** — thank you and a receipt

Avoid an order confirmation when only a setting was saved (use a toast), when the payment is not through yet (use an alert), or for a small form (use a line of text in its place).

**The first line says that it worked**, before anything else. **Do not sell right away**: news about the order comes first. **It must survive a reload** without paying twice.

## In a prompt

It can be reloaded and opened again from the email, never sends the order twice, and leads to the tracking page.
