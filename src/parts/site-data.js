/* Shared site details, used by both pages.

   Replace every [bracketed] value with your own — bracketed text renders
   highlighted on the page, so anything you miss is obvious rather than silent.

   Edit and commit; the site rebuilds itself. Changing any file in src/ starts
   the "Build site" action, which reassembles index.html and practice.html and
   commits them about a minute later. Running `python src/build.py` yourself
   still works and does exactly the same thing. */
window.SITE_DATA = {
  name:     '[Your Name]',
  role:     'Environmental GIS Analyst',
  years:    'eight',
  location: '[City, State]',
  email:    '[your email address]',
  phone:    '[your phone number]',

  /* How the two pages link to each other. These are paths within this site, so
     they keep working under any domain. Leave them relative. */
  practiceUrl: 'practice.html',   // the consulting site, linked from the gallery
  galleryUrl:  'index.html'       // the project gallery, linked from the consulting site
};
