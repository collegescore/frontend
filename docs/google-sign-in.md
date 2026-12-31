# Google sign-in setup

The code asks Supabase to sign people in with Google and brings them back to
`/login`, which sends them on to the page they came from. It needs the settings
below. The Google client secret goes only in Supabase, never in this repository or
in a `NEXT_PUBLIC_` variable.

## 1. Put the legal pages online

Google checks these, so deploy them first:

- [ ] <https://collegescore.org/privacy>
- [ ] <https://collegescore.org/terms>

## 2. Prove you own the domain

- [ ] In [Google Search Console](https://search.google.com/search-console), add
      `collegescore.org` as a **Domain** property and add the TXT record it gives
      you to the domain's DNS. Use a Google account that is an owner or editor of
      the Google Cloud project.

## 3. Google Auth Platform

Supabase already has a Google client, whose ID starts with `816571521357`. That
number is its Google Cloud project number. If you can open that project in the
[Google Cloud console](https://console.cloud.google.com/auth), use it. If not,
create a new project and client, and replace the ID and secret in Supabase.

- [ ] **Branding:** app name `College Score`, a support email, home page
      `https://collegescore.org`, and the privacy and terms addresses above.
- [ ] **Branding > Authorized domains:** `collegescore.org` and
      `kllpqbzgdkwvruuodylk.supabase.co`.
- [ ] **Audience:** User type **External**, then **Publish app**. Until it is
      published, only the test users you list can sign in.
- [ ] **Data access:** only `openid`, `.../auth/userinfo.email`, and
      `.../auth/userinfo.profile`. Adding any other scope means changing the
      privacy policy and may need a longer review by Google.
- [ ] **Clients** (create one only if you need a new one): type **Web application**, with this authorized
      redirect URI:

      https://kllpqbzgdkwvruuodylk.supabase.co/auth/v1/callback

- [ ] Submit the branding for verification.

## 4. Supabase

In the Supabase project `kllpqbzgdkwvruuodylk`, under **Authentication**:

- [ ] **Sign In / Providers > Google:** already on. If you made a new client, paste
      in its ID and secret. Google shows the full secret only once.
- [ ] **URL Configuration > Site URL:** `https://collegescore.org`. If this is
      left as `localhost`, people can be sent there after signing in.
- [ ] **URL Configuration > Redirect URLs:**
  - `https://collegescore.org/**`
  - `https://www.collegescore.org/**`
  - `http://localhost:3000/**`

## 5. Try it

- [ ] From a college's review page, choose **Continue with Google**. You should
      come back to the same college's review form.
- [ ] Start again and cancel at Google. The login page should explain that sign-in
      did not finish, and let you try again.
- [ ] Do both with only the keyboard, and with a screen reader.
- [ ] Submit a test review while signed in with Google.
- [ ] Sign in with Google using an address that already has a password account, and
      check in Supabase under **Authentication > Users** that there is still one
      account.

## Keeping the promises in the privacy policy

- **Deleting an account** is done by hand. Delete the person's rows in `reviews`
  (matched by `user_id`), then the user under **Authentication > Users**. Also
  remove them from the mailing list if they ask, and update the college's averages.
- **Changes:** email everyone with an account before changing how Google data is
  used. Update `legalUpdated` in `src/config/site.ts` whenever either page changes.
- **Contact address:** it is set once, in `src/config/site.ts`.
