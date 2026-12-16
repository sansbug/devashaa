/**
 * Privacy page, served at /privacy (the Worker's SPA fallback makes the path
 * work without a router).
 *
 * EVERY CLAIM HERE WAS AUDITED AGAINST THE CODE, AND THE FIRST DRAFT FAILED.
 * Eleven statements were false, overstated, or omitted a real data flow —
 * including "we never ask for your name" (there is a name field), "queried
 * locally" (the place search is a live request to our server on every
 * keystroke), and "never transmitted" (re-opening a saved chart re-sends it).
 *
 * So: do not edit this page from memory of how the system works. Check.
 * If you change what leaves the browser, what the API receives, or what the
 * accounts database holds, this page is part of that change.
 *
 * The hedges are load-bearing and were added because the unhedged version was
 * false:
 *   - birth details ARE sent to the chart API; the true claim is that nothing
 *     is written there, not that nothing is sent;
 *   - provider logs DO capture the place text and the user id, because those
 *     travel in the URL;
 *   - the operator CAN mount an offline password guess, because it holds the
 *     userid and the userid is the KDF salt;
 *   - Cloudflare D1 Time Travel is always on and cannot be disabled — 7 days
 *     on the free plan — so "deleted" is not instantly unrecoverable at the
 *     infrastructure level, even though what survives stays unreadable.
 *   - the Kundli Milan match list (web/kmatch-worker.js, owner 2026-12-14) is the ONE
 *     store we can read: opt-in, but its birth details and contact are plain rows, so the
 *     Time Travel caveat there brings back READABLE data. Say so wherever it applies.
 */

export default function Privacy({ onBack }) {
  return (
    <div className="page privacy">
      <button type="button" className="privacy-back" onClick={onBack}>← back to the chart</button>

      <h1>Privacy</h1>
      <p className="privacy-lede">
        Devashaa is a birth-chart calculator. Birth data is unusually
        identifying — a date, an exact time and a place is roughly one person
        per minute per town — so this page says exactly what is kept, where,
        what is sent, and what is not kept at all.
      </p>

      <section>
        <h2>The short version</h2>
        <ul className="privacy-list">
          <li>There are <strong>no cookies</strong>, no analytics, no trackers
            and no third-party scripts of any kind.</li>
          <li>Your saved charts live <strong>in your browser</strong>.</li>
          <li>If you create an account, your charts are <strong>encrypted on
            your device before they are sent</strong>. The server stores data it
            has no key for and cannot read.</li>
          <li>If you choose to list a kundli in the <strong>Kundli Milan match
            list</strong>, that one is different: it is stored so others can be
            matched with it, and we <strong>can read it</strong>. It is off unless
            you list a kundli, and “Remove from matching” deletes it. See below.</li>
          <li>Apart from that match list, we never ask for an email or phone number, and never for your own
            identity. The chart form has an optional <em>name</em> field — that
            is a label for the chart. Leave it blank or put anything you like;
            it travels and is stored with the chart's other details.</li>
        </ul>
      </section>

      <section>
        <h2>What is stored in your browser</h2>
        <p>These things, in <code>localStorage</code> — not cookies:</p>
        <ul className="privacy-list">
          <li><strong>Your saved charts</strong> — the name you typed, birth
            date, time and place.</li>
          <li><strong>Your saved matches</strong> (Kundli Milan): when you give
            a name and run a match, the two people's names, birth dates, times
            and places and the Guna total are kept here, and each named person
            joins your saved charts. The × beside a saved match removes it.</li>
          <li><strong>How often you open each saved chart</strong>, so the ones
            you use most come first. A count per chart, nothing more.</li>
          <li><strong>Your user id</strong>, if you made an account, so you do
            not have to retype it. Never your password.</li>
          <li><strong>Your theme</strong> and <strong>name style</strong>.</li>
          <li><strong>Your display choices</strong> — language, the simple or
            full view, whether references are shown, how a table is ordered,
            which one-time hints you have already seen, and a few markers that
            a setting was upgraded once. None of these holds anything about you
            or a chart.</li>
          <li><strong>Calibration events</strong>, only if you log any on the
            projection page: a month, a life area and whether it went well or
            badly. They are filed under that chart's birth date, time and place,
            so they carry the same details as a saved chart.</li>
          <li><strong>Which kundli you chose to study</strong> on the Learn
            pages: the saved chart’s id (its birth date, time and coordinates),
            or the word “book” for the book’s example. A kundli made there joins
            your saved charts.</li>
          <li>On <strong>Pūjā &amp; Havan</strong>: the place you chose for the
            timings, and the guide's settings (mode, language, voice).</li>
        </ul>
        <p>
          Nothing here is sent anywhere on its own. Some travel when you act:
          re-opening a saved chart sends its birth details to the
          calculation server exactly as casting a new one does, and your user id
          goes to the accounts server when you sign in, which is what it is for.
          Your password never does. Calibration events go to the calculation
          server only when you press the button that checks them, and, like a
          chart, are not kept there. The Pūjā place goes with each request for
          that day's timings.
        </p>
        <p>
          The site also keeps <strong>a copy of its own pages and files</strong>{' '}
          in your browser's cache, so it opens without a connection and can be
          installed as an app. That copy never includes a chart, an account or a
          shared link: those requests always go to the network.
        </p>
        <p>
          Signing in also <strong>copies the charts in your account into this
          browser</strong>, so they work offline. On a shared or borrowed
          machine they stay there until you clear the site data.
        </p>
        <p className="privacy-hedge">
          Your browser's own password manager may offer to save your password.
          That is your browser, not us.
        </p>
      </section>

      <section>
        <h2>What an account holds</h2>
        <p>Your user id, a hash of a verifier derived from your password —
          not the password — your charts as encrypted ciphertext, and two
          timestamps: when the account was created and when each chart was last
          saved. Those timestamps, and how many charts you have, are the only
          things about you the server can read.</p>
        <p>
          The encryption key is derived from your password <em>on your device</em>{' '}
          and is never transmitted. The value the server does receive comes from
          a separate, independent derivation, so there is no shortcut from what
          we store to your key.
        </p>
        <p className="privacy-strong">
          This means we cannot read your charts. Not "we choose not to" — we do
          not have the key.
        </p>
        <p>
          What we store <em>does</em> allow offline password guessing. Each
          guess costs 600,000 hashing rounds and must be repeated separately for
          every account, because your user id salts it — but{' '}
          <strong>your password strength is what actually protects the data.
          Choose a long one.</strong>
        </p>
        <p>
          Each chart is stored under an opaque identifier derived from your key,
          so the row names reveal nothing about a birth date or place, and two
          accounts holding the same birth data produce different identifiers —
          they cannot be matched to each other. The ciphertext is not padded, so
          its size hints at how long the name and place name are, though not
          what they say.
        </p>
        <p className="privacy-hedge">
          Encryption protects the contents, not the bookkeeping: we could still
          lose a record, or restore an older copy of one.
        </p>
        <p>
          Your user id is stored in the clear, and anyone can check whether a
          given one is registered — the signup form needs that to tell you an id
          is taken. <strong>Pick a user id that is not your real name.</strong>
        </p>
      </section>

      <section>
        <h2>What is sent to our calculation server</h2>
        <p>
          The birth details you enter are <strong>sent to our calculation
          server</strong> — they have to be, because that is where the
          astronomical engine runs. That request contains the name you typed,
          the date, the time, and the coordinates and time zone of the place.
        </p>
        <p>
          It is not the only request. <strong>The place box searches as you
          type</strong>, so the text you type there reaches that server before
          you cast anything. Your browser also checks that the server is up
          whenever you open the site — including this page. And exploring a
          chart sends more: the birth-time check re-sends the birth date, time,
          place and time zone, to cast the chart again a few minutes either
          side. Switching daśā system re-sends the birth moment, and
          opening a daśā period sends the computed planetary positions. The
          Janm Patrika sends the start time of each daśā period and the time
          zone, to work out the Vikram year and the Sun’s place at each start.
          Kundli Milan sends both people’s birth details to make their two
          charts, as casting a chart does. It then sends only the two Moon
          positions to count the Kootas. “Find the days” for a wedding sends
          the wedding place, the dates you choose, and each person’s Moon
          position and Lagn sign. It sends no birth details.
          On the Learn pages, choosing a saved kundli to study, or making a new
          one there, sends its birth details to cast it, as casting a chart does.
          The book’s example chart sends nothing.
        </p>
        <p>
          <strong>Nothing from any of those requests is written to disk or to
          any database.</strong> (The opt-in match list below is the one
          exception, and it is stored by Cloudflare, not by this server.) Charts are computed and returned; the places
          database is opened strictly read-only. Recent place searches are held
          in memory for speed and vanish when the server restarts.
        </p>
        <p className="privacy-hedge">
          One honest caveat: our hosting providers keep their own standard
          server logs — an IP address, a timestamp, the URL requested — the way
          every website does. We do not control those. Your birth date, time and
          coordinates travel in the request body and do not appear there. Two
          things do: the place text you type, because searching puts it in the
          URL, and your user id, because account requests put it in the path.
          So those logs can associate an IP address with a user id and with a
          place you searched for.
        </p>
      </section>

      <section>
        <h2>The Kundli Milan match list (only if you list a kundli)</h2>
        <p>
          On the Kundli Milan page, “Find my best matches” lets a signed-in
          person list a kundli so that people of the other gender can find it
          among their top matches. Nothing is listed unless you fill in that
          form and tick both boxes: that the person is 18 or older, and that it
          is your own kundli or the person agreed to be listed.
        </p>
        <p>
          <strong>What is stored, readable by us:</strong> the display name,
          woman or man, the city you give, the contact (phone or email) you
          give, the <strong>birth date, time and place</strong> with its
          coordinates and time zone, the Moon’s position, whether Mangal dosh is
          present, your user id, and which listings said “interested” in which.
          Unlike the account store this is <strong>not encrypted with a key only
          you hold</strong>. We chose to keep the full birth details so that more
          can be computed for matching later.
        </p>
        <p>
          <strong>Who sees what:</strong> another person sees the display name,
          the age in years, the city and the Guna count with their own kundli,
          and whether Mangal dosh is present. They <strong>never</strong> see the
          birth date, time or place, or your user id. The contact is shown only
          when both listings have said “interested” in each other. Your own
          birth details are returned only to your account.
        </p>
        <p>
          To count the Gunas, Cloudflare sends our calculation server the Moon
          positions and random listing ids only, no names or birth details.
          Nothing from that request is stored there.
        </p>
      </section>

      <section>
        <h2>Who else is involved</h2>
        <ul className="privacy-list">
          <li><strong>Cloudflare</strong> serves the site and stores accounts
            and the opt-in match list.</li>
          <li><strong>Render</strong> runs the calculation server. Your browser
            contacts it directly, so it sees your IP address.</li>
          <li><strong>GeoNames</strong> supplied the place database. We host our
            own copy, so searching never contacts GeoNames or any geocoding
            company — but the search does run on our server, as above.</li>
        </ul>
      </section>

      <section>
        <h2>Deleting your data</h2>
        <ul className="privacy-list">
          <li><strong>One chart</strong> — the × removes it from this browser,
            and from your account too if you are signed in. If you are not
            signed in, the encrypted copy stays on the server and will return
            the next time you sign in; use “remove” in the account panel to
            clear it for good.</li>
          <li><strong>Everything on this device</strong> — clear the site data
            in your browser.</li>
          <li><strong>A kundli in the match list</strong> — “Remove from
            matching” deletes the listing, its birth details and every
            “interested” to or from it, immediately.</li>
          <li><strong>Your whole account</strong> — “Delete account” removes the
            account, every stored chart and every kundli you listed for matching,
            immediately. There is no soft-delete and no approval step.</li>
        </ul>
        <p className="privacy-hedge">
          One caveat we cannot engineer away: Cloudflare keeps an automatic
          change log of our database that is always on and cannot be switched
          off — seven days on our current plan. A deletion could in principle be
          rolled back at that level. What would come back is your user id and
          the same unreadable ciphertext, never the contents of your charts,
          because the key has never been on our servers. The match list is
          the exception: a rolled-back deletion there would bring back its
          readable rows, birth details included, for up to those seven days.
        </p>
      </section>

      <section>
        <h2>Forgetting your password</h2>
        <p>
          There is no reset, because there is no email to send one to. Without
          your password the key cannot be re-derived and the stored charts stay
          permanently unreadable — <strong>including to us</strong>. The copies
          in your browser are unaffected.
        </p>
      </section>

      <section>
        <h2>Children</h2>
        <p>
          This is not a service aimed at children. Note that a chart cast for a
          child contains that child's birth date, time and place, which — as
          above — is identifying. Charts stay in your browser unless you save
          them to an account, where they are encrypted before they leave the
          device. Only people aged 18 or older can be listed for matching.
        </p>
      </section>

      <section>
        <h2>Checking any of this</h2>
        <p>
          The whole site is open source, including the encryption and the server
          that stores your data. Every claim here can be read in the code rather
          than taken on trust —{' '}
          <a href="https://github.com/sansbug/devashaa" rel="noreferrer">
            github.com/sansbug/devashaa
          </a>.
        </p>
        <p className="privacy-hedge">
          The first draft of this page was audited against that code and eleven
          of its claims were wrong or incomplete. They are corrected above. If
          you find another, the repository is the place to raise it.
        </p>
      </section>
    </div>
  )
}
