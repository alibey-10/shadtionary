A phone input is a field for a phone number, with a button in front for the flag and the code of the country.

Use it when your visitors come from more than one country. If they all come from one, a plain [Text Field](/content/text-field) is enough.

## Also known as

- **Phone number field**
- **Country code picker**
- **Telephone input**
- **International phone input**

## Component Anatomy

| Part | Role |
|------|------|
| **Label** | Says which number you ask for |
| **Country selector** | Opens the list of countries |
| **Flag** | Shows the chosen country |
| **Country code** | The number for the country, such as +49 |
| **Number field** | The rest of the number |
| **Hint** | An example, and why you ask for it |

## Common use cases

Use a phone input when **a call or a text message must arrive**:

- **Logging in** — a code by text message
- **Delivery** — a driver who does not find the door
- **Bookings** — a call if the weather turns
- **Contacts** — an address book across borders

Avoid a phone input when an email is enough (use a text field), when you check a code that you sent (use an input OTP), or when people pick only a country (use a combobox).

**Guess the country**, but let people change it. **Accept a number with its code** when it is pasted in whole. **Allow spaces**, and tidy up yourself. **Say why you need it**, or many leave it empty.

## In a prompt

Pasting a number with its code also sets the country, spaces are allowed, and the list of countries can be searched by typing.
