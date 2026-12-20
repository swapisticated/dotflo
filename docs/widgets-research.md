# widgets: how nothing os and minimaa do them (2026-12-20)

sources: the screenshots on the play listings of nothing launcher, nothing widgets and minimaa, home screenshots the minimaa developer and users posted, reviews of nothing's widgets, and the widget guidelines from android and apple. the images are in `refs/` on the owner's machine (not in the repo: they are other people's work). nothing here comes from using the apps.

## what you see on a nothing home

- **flat solid tiles.** white on a light wallpaper, near-black on dark. no border, no shadow, no gradient. the wallpaper shows between them.
- **three shapes on one grid:** circle, rounded square, pill. they are mixed freely. a circle clock sits next to a square weather tile next to a pill.
- **three sizes:**
  - 1x1: a circle with one glyph. a toggle (auto-rotate) or a status (weather icon).
  - 2x1: a pill. record (red dot + "REC"), torch, steps (a walking figure on a dotted line).
  - 2x2: analog clock, weather, media, battery, photos, a folder drawn as a circle holding four icons.
  - since os 4.0 weather, steps and screen time also come in 1x1 and 2x1.
- **one thing per widget.** a big graphic and at most two short lines of text. weather is "6°", a cloud, "London". nothing else.
- **dot matrix is for pictures, not for text.** the cloud, the sun, the walking figure are dots. labels and numbers are an ordinary sans, sometimes a serif. this keeps everything readable.
- **red is state.** the second hand, the record dot, and a toggle that is on: the whole torch pill turns red.
- **more by swiping inside the widget.** weather swipes up from icon to high and low; steps from today to week to month; media to track info. three tiny dots on the widget's edge show there are more levels.
- **tap is the main action.** toggles switch, media plays or pauses, the rest open their app. media also takes left and right swipes for the next track.
- **apps are bare circles** with a one-colour icon and no label. a row of four, then a full-width search pill at the very bottom.
- on the lock screen the same widgets appear as outlines.

## what you see on minimaa's "something" home

- **a hero on top.** the dot-matrix clock, four digits in one line with a colon, large, with no tile behind it.
- **then one wide tile (4x2):** the week. a small red dot, the month in spaced mono capitals, seven circles for the days, today filled white.
- **then two squares (2x2):** media and one more (battery as a dot battery with "69%", or a small game).
  - media tile: a tiny mono header ("SYSTEM_MEDIA / 001" and a red dot), the title in bold mono capitals, the artist under it, a small dot equaliser bottom left, a large white round pause button bottom right.
- **tiles are outlined.** a hairline border, a fill barely lighter than the background, corners about 28.
- **apps:** three or four in a row. a circle with a hairline, inside it either a dot-matrix pictogram of the app or a single dot. under it the name in tiny spaced mono capitals.
- **sizes step down the screen:** hero, wide, squares, circles. a lot of air between the rows.
- text is always mono capitals with wide spacing. that is their voice.
- weak spots visible in the shots: "tap to play, double tap to pause" written inside a widget; long titles cut with an ellipsis.

## what the platform guidelines say

- android: a widget fills its grid cells; touch targets at least 48dp; when a widget gets bigger, show more, do not just scale up; no stale content; empty states must still look intended.
- apple: a widget is for a glance. the smallest size has one tap target and at most four pieces of information. tapping goes to exactly what was shown. 16pt margins, and inner corners concentric with the tile's corners. do not write instructions inside a widget. do not show "last updated".

## what both get right, and our current home does not

our home today (`braun.html`): a headline, then four 2x2 tiles of equal size, each a grid of small dots with a tiny label.

1. **no hero.** four equal squares give the eye nowhere to start. both references have one thing that is clearly the biggest.
2. **dots carry too much.** we draw tasks, month and messages as tiny dots; they need study to read. the references use dots for one picture and plain type for the fact.
3. **one size only.** they mix 1x1, 2x1, 2x2 and 4x2. size says importance.
4. **no small actions.** nothing's 1x1 and 2x1 widgets are where torch, record and timers live. we removed our row of switches for looking like clutter; as widgets on the grid they would belong.
5. **labels too faint.** 11px grey under a dot grid is easy to miss. theirs are few, but clear.
6. **apps have no names.** minimaa labels them; nothing does not. ours do not, and our icons are placeholders.

## what we already have that they do not

- the two-line headline that states what is live.
- reading and replying to a message without leaving home.
- a full page behind every widget, in the same style.
- light and dark both.

## proposal for our widgets (for the owner to accept or change)

- **sizes:** 1x1 circle, 2x1 pill, 2x2 square or circle, 4x2 wide. four columns, 8px gaps.
- **anatomy of a 2x2:** one dot picture or one big number, one line of bold text for the fact, one line of mono for the context. nothing else.
- **dots only where a picture helps:** the clock, the weather symbol, the battery, the equaliser, the day-progress field. tasks and messages become text.
- **default home, top to bottom:** headline · dot clock as the hero (4x2) · week strip or next event (4x2) · music disc (2x2) and one more (2x2) · one row of 1x1 and 2x1 actions (torch, timer, record) · apps · dock.
- **state in the accent:** an action that is on fills with the accent. an unread count is an accent dot.
- **more inside a widget:** a tap opens the full page (we have these). a vertical swipe inside the widget for a second level can come later.
- **tiles:** keep our flat `--sf` fill; try a hairline outline for the dark theme, as minimaa does, because our fill is hard to see on black.
- **never write instructions inside a widget.**
