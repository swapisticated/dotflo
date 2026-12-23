# dot icons: how others do it, and what was tried here (2026-12-24)

the owner asked for "proper aesthetic good adaptive dot icons" and threw out four sheets before this was looked up.
looked up first would have saved them.

## what others do

- **nothing** does not ship dot icons. its icon pack is one-colour line and solid shapes, redrawn by hand; apps that
  are not in it get an automatic one-colour version of their own icon, which reviewers say looks odd on many apps.
  dots are kept for type, widgets and the glyph matrix. nothing os 5.0's own post says the dot-matrix is now used
  "more intentionally, where it can define character rather than compromise readability".
- **the dot icon packs people install** (third party, several on the play store, 3,000 to 12,000 icons by their own
  count) draw each logo as a **line of dots**: the outline walked with dots the same distance apart, empty inside.
  the dots follow the curve, they do not sit on a grid. nobody says how they are made.
- **android 16, lawnchair, kvaesitso** make a one-colour icon for an app that has none by taking the colour out of its
  own icon. kvaesitso's docs call this "generally not recommended because icons may become illegible".
- **making small pixel pictures from a drawing by program** is a known hard problem (kopf 2013, inglis 2012, gerstner
  2012). the papers say themselves that the result is below what a person draws by hand.

## what was tried, in order

1. the logo filled into a grid of 11 to 17 dots. lumps. thrown out ("not good").
2. the same, with the logo moved and scaled until it fits the grid best. cleaner, still lumps.
3. the edge of the app's own logo walked with dots (from its picture, then from its vector drawing). good for a few
   icons; every stroke becomes two lines, so most icons are a crowd ("too dense", "even more ugly now").
4. **lawnicons** (apache-2.0, 11,461 icons, 24,647 apps in its list). every icon there is drawn with **one line**, so
   walking it with dots gives one line of dots. this is what the app does.

## what the app does

- the dots of every icon are worked out when the app is built (`design/tools/dot_icons.py`), 11 apart on the icon's
  192, a dot of 3: the owner's choice from 11, 14, 17 and from three dot sizes.
- a whole number of dots on every piece of a line; a dot on every corner; one dot where two lines meet.
- the app carries the dots (`android/app/src/main/assets/dotted`) and draws circles into a picture, once for each app.
- an app that is not in the list gets its one-colour icon. a bad dotted icon is worse than a plain one.

## not done

- icons with tight parts (a "31", an N) have dots close together. only redrawing those by hand would help.
- no way yet for a user to ask for an app that is missing.
