# Manual test checklist

Start the backend (`npm run dev` in `backend/`) and the frontend (`npm run dev` in `frontend/`),
then open http://localhost:5173 and go through the list. Use a fresh email address.

## 1. Registration and login

- [ ] Open `/` while logged out: you are sent to `/login`.
- [ ] Register with different passwords in the two password fields: the error "Passwords do not match." appears.
- [ ] Register with a password shorter than 8 characters: the browser or the server rejects it.
- [ ] Register correctly: you land on the Dashboard and your name is shown in the navigation bar.
- [ ] Log out, then register again with the same email: "This email is already registered."
- [ ] Log in with a wrong password: "Invalid email or password."
- [ ] Log in correctly: the Dashboard opens.
- [ ] Reload the page (F5): you stay logged in.
- [ ] While logged in, open `/login`: you are sent to the Dashboard.

## 2. Shifts

- [ ] Dashboard of a new user shows zeros and the button "Add your first shift"; the button opens the Shifts page.
- [ ] Add a day shift 09:00 - 17:30 at 50 ILS/h: duration 8h 30m, earnings 425.00.
- [ ] Add a night shift 22:00 - 06:00 at 40 ILS/h: duration 8h 00m, earnings 320.00, label "+1 day".
- [ ] While typing in the form, the preview (duration and earnings) updates.
- [ ] Try start time = end time: the error "Start time and end time cannot be the same." is shown.
- [ ] Add a shift in a different month: the month filter switches to that month automatically.
- [ ] Click "Show all": shifts from all months are listed.
- [ ] Pick an empty month: "No shifts in this month."
- [ ] Edit a shift (change the end time or rate): the row and the statistics are recalculated.
- [ ] Delete a shift: click "Cancel" first (nothing is deleted), then confirm (the shift disappears).
- [ ] The Dashboard cards (this month / all time) match the totals of the Shifts page.

## 3. Access rights

- [ ] Register a second user: their Shifts page is empty and does not show the first user's shifts.

## 4. Responsive design

- [ ] Narrow the browser window to phone width: the menu collapses behind the burger button,
      shifts are shown as cards, nothing is cut off.

## 5. Failures

- [ ] Stop the backend and try to log in: "The server is not available right now."
- [ ] Start the backend again: logging in works without reloading the page.
