window.CONFIG = {
  /* Accounts. Both values are from Supabase (README.md, part 3). Both are meant to be public: the rules in
     supabase/schema.sql decide who may change what. Never put a key that starts with sb_secret_ here.
     If these are empty, reviews, lists and loadouts are saved only in each visitor's own browser. */
  supabaseUrl: 'https://nuusqaloznxjunlszhzm.supabase.co',
  supabaseKey: 'sb_publishable_oIrFcsHK6CluNkFsjKeeog_8pIpg-rI',
  /* Google login that comes back to login.html on this site, so Google shows this site's address and not Supabase's.
     This is the public Client ID. The Client Secret stays in Supabase. If it's empty, Google login goes through Supabase. */
  googleId: '',
  /* An email address for privacy and copyright requests. It is shown on the Terms, Privacy and Credits pages. */
  contact: ''
};
