# Slip: version history

The version number is shown at the bottom of Settings in the app.

## 2.26 (19 Dec 2026)
- Slip is moving from 6pkg44tn.github.io/nx-claims to 6pkg44tn.github.io/slipapp. Once the new address is live, a copy opened from the old one shows the new address and how to move across: back up, add the new address to the Home Screen, and restore there.

## 2.25 (19 Dec 2026)
- Each scheme can set how many days after the purchase it accepts a receipt. NX Rewards starts at 30. Slip counts the purchase day as day 1, so the date it shows is on the safe side.
- Claims still to send show their last day in the list ("send by 30 Dec"), turn amber in the last 3 days, and red once the window has passed. The opened expense gives the date in full.
- The cashback panel says how many claims need sending within 3 days, or are past the window, and a new expense warns when its receipt is already too old.

## 2.24 (19 Dec 2026)
- A coffee cup in the top bar, beside Settings, opens the Ko-fi page.
- From the 50th expense, a card on the Add tab asks now and then for a coffee. Not now puts it off for 90 days, tapping the link for a year, and Don't show again for good. It waits while the backup reminder is showing.

## 2.23 (19 Dec 2026)
- The tip link now opens ko-fi.com/slipapp, the page's new address.

## 2.22 (19 Dec 2026)
- A "Buy me a coffee on Ko-fi" link at the foot of Settings, for anyone who'd like to tip.

## 2.21 (19 Dec 2026)
- Automatic backup now comes with a recovery code, shown once when you connect. Either the passphrase or the code opens the backup, on any phone and in a backup file.
- Forgot or change passphrase: the phone can set a new passphrase without the old one, and updates the backup on GitHub. The recovery code keeps working.
- New recovery code: makes a fresh code; the old one stops opening new backups.
- Change details now changes only the repository and the token while the phone has the backup key.
- A phone connected with 2.19 or 2.20 carries on by itself with the passphrase it had, and suggests making a recovery code.

## 2.20 (19 Dec 2026)
- A receipt can be saved as Claim only: its cashback claim is tracked and sent as usual, but it isn't counted as spending. It's left out of totals, budgets, the calendar's amounts, card rewards, reports and exports, and has no category, card or split.
- Claim-only receipts are listed with the month's expenses, marked Claim only, and Search has a Claim only filter. Their cashback counts towards the scheme's monthly cap as before.

## 2.19 (19 Dec 2026)
- Automatic backup: Settings can keep one backup of your expenses and settings up to date in a private GitHub repository of yours while Slip is open. It is scrambled with a passphrase of your choice before it leaves the phone, and each backup replaces the last (GitHub keeps the earlier versions). Photos aren't included.
- The Add tab and Settings say when the last automatic backup was made, and why one didn't work, such as no connection or an expired token.
- A new phone can restore from GitHub with the same details and passphrase. If the repository already has a backup, Slip asks whether to restore it or replace it.
- A backup file always has the same name (Slip backup), so saving it to the same folder in Files can replace the last one.
- The backup reminder comes after 10 new expenses, or 7 days after the last backup if anything has been added since. It stays away while automatic backups are working.
- Settings has a Reset option under Start again: delete only the expenses and their photos, or everything. It asks twice, and switches automatic backup off so the copy on GitHub stays as it is.

## 2.18 (19 Dec 2026)
- A change to a card's rate or limits applies from a date you choose (today unless you change it, and it can be in the past or the future). Each purchase earns what the card paid on the day of the purchase, so a receipt from before the change keeps the old rate however late you add it.
- Choosing All purchases instead recalculates every expense on the card, after asking once more.
- The card editor lists the card's earlier rates, with the date each ended; a date can be corrected or a line removed. The card list says since when a rate applies, and any change still to come.
- A gift card bought with a rewards card takes that card's cashback as it was on the day of the purchase.
- This replaces the 2.16 question ("New expenses only" or "Earlier ones too"). Expenses that question gave a rate of their own keep it.

## 2.17.2 (17 Dec 2026)
- The monthly report shows scheme cashback before card rewards, to match the cashback panel.

## 2.17.1 (17 Dec 2026)
- The cashback panel lists schemes first, then cards.

## 2.17 (17 Dec 2026)
- Settings lists gift cards in a section of their own, below the cards you pay with.
- Arrows beside each card move it up or down its list; that order is used wherever cards are listed, such as Paid with on an expense.
- 64 more shops are recognised by name on a receipt, chosen from a public list of NX Rewards retailers: well-known names with shops you can walk into. It is still only for naming the shop, not a record of what the scheme counts.

## 2.16 (17 Dec 2026)
- A gift card can be marked as bought with one of your rewards cards. Its discount and that card's cashback are added up for you: 4% off, then 1% back on what you paid, is 4.96%. Each expense still takes its own discount, keeps the stacked figure it was saved with, and says what it is made of.
- Changing a cashback or points card's rate or limits now asks which expenses the change applies to. "New expenses only" leaves earlier expenses with the rate they had and what they earned; "Earlier ones too" asks once more, then recalculates them.
- Settings has a Check for an update button beside the version number.

## 2.15 (17 Dec 2026)
- The app can be shown in French and in Traditional Chinese (Hong Kong). It follows the phone's language; Settings has a Language choice to pick one by hand.
- Dates, months, categories and currency names follow the language. Names you typed (shops, cards, schemes) are shown as typed.
- Search finds a category or month by the name shown on screen, and a card's rate for a category works with the category's name in either language.
- Claim emails and exported files stay in English.
- Shop names with accents or in Chinese are matched and counted properly: "Café Rouge" and "CAFE ROUGE" are the same shop, and each Chinese-named shop is counted on its own in the report.
- Lists typed with Chinese commas (，、) are split the same way as with ordinary commas.

## 2.14.1 (17 Dec 2026)
- Fixed: the monthly report showed a stray word, "null", when a month had no expenses or no card had been used.

## 2.14 (17 Dec 2026)
- Gift cards as a way to pay: the discount is entered on each expense, starts on the one last used at that shop, and stays with the expense, so later changes leave earlier expenses alone.
- A gift card can cover part of a total, with the rest on another card; each part earns at its own rate. Where the receipt prints the gift card amount, it is filled in.
- Schemes such as NX Rewards can still be ticked alongside a gift card.

## 2.13 (17 Dec 2026)
- Cashback panel: double arrows jump to the first month (or year) with expenses and back to now, in place of the Back link, so the cards no longer shift.
- Settings, Look: a cap or limit that is reached can show as a warning (amber, then red) or as a goal met (green).
- The reader finds the amount on receipts that print no total, such as a Morrisons receipt paid by gift card: it uses the payment lines, then the balance before deductions.
- A quick setup on first use: NX Rewards membership, how email is sent, the usual card and splitting. It can be run again from the top of Settings.
- Updates arrive whenever the app comes back to the front, not only when it is closed and reopened. Nothing reloads over a half-entered expense: a bar offers the update instead.

## 2.12 (17 Dec 2026)
- The cashback panel on the Add tab can look back: arrows step through earlier months, and a Month or Year switch shows a whole year, with a column for each month against the cap or limit. Tapping a column opens that month.
- For mail apps the NX Send shortcut can't reach (Proton Mail, for one): a single button copies the receipt photo and opens the filled-in draft, ready for the photo to be pasted in.

## 2.11 (17 Dec 2026)
- Cards and ways to pay: add each card in Settings with what it earns (cashback %, or points with an optional value), a different rate at some shops or categories, and limits per purchase, per month and per card year.
- Every expense records what it was paid with, starting on your usual card. Card rewards are worked out on the full amount charged to the card, and not at all when a partner paid.
- Cashback is shown in two groups: from your cards and from schemes. The report, the spreadsheet, statement import and search know about cards too.
- One tap on the name at the top goes back to the Add tab. Three quick taps still switch the hidden look.

## 2.10.1 (17 Dec 2026)
- Even word sizes in the small switches under Serif lettering.

## 2.10 (17 Dec 2026)
- Lettering choice in Settings: Classic or Serif.

## 2.9.1 (17 Dec 2026)
- A gentler shake.

## 2.9 (17 Dec 2026)
- A shake when the hidden look switches on, its diamond mark, and an unlisted icon link.

## 2.8 (17 Dec 2026)
- A hidden look, switched by three quick taps on the name.

## 2.7.2 (16 Dec 2026)
- The barcode under the month's total opens the month's report.

## 2.7.1 (16 Dec 2026)
- Receipts in another currency start with the NX claim unticked.

## 2.7 (16 Dec 2026)
- Other currencies: the day's exchange rate with an ≈ marker, or the amount your bank actually charged.

## 2.6 (16 Dec 2026)
- A switch for splitting, a separate copy of the app without splitting, and Send straight away.

## 2.5 (16 Dec 2026)
- Add and Track tabs, Settings behind the gear, colour themes, light and dark, the receipt look.

## 2.4 (16 Dec 2026)
- Renamed Slip, with a choice of icons. Month calendar. Splitting an expense with a partner. Updates show on the next open.

## 2.3 (16 Dec 2026)
- Backups that include the photos. Search across all months.

## 2.2 (15 Dec 2026)
- Spreadsheet export and bank statement import. The shortcut guide puts the message and photo in the same field.

## 2.1 (15 Dec 2026)
- Budgets and a monthly report.

## 2.0 (15 Dec 2026)
- A full expense tracker: Personal and Business books, categories, several reward schemes.

## 1.5 (15 Dec 2026)
- Receipt photos open full screen.

## 1.4 (15 Dec 2026)
- The purchase date is highlighted when it wasn't read from the receipt.

## 1.3.1 (15 Dec 2026)
- Opens the stored copy of the app when the site returns an error.

## 1.3 (15 Dec 2026)
- Send with photo, through the NX Send shortcut.

## 1.2 (15 Dec 2026)
- Reads dates and totals printed without a space. Shows which reader ran.

## 1.1 (15 Dec 2026)
- A new main reader (PaddleOCR), common UK shops recognised, a better guess at the shop name.

## 1.0 (15 Dec 2026)
- NX Receipt Claims: photograph a receipt, have it read on the phone, review it, and prepare the claim email, with a monthly cap tracker.
