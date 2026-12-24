# Amendment 1 to the round two rules: a second fetch attempt

Written on the evening of 23 December 2026 (Chicago time), after the frozen fetch step ran and before any reserve file was opened. So far only each file's first bytes have been read, by the fetch step, to see that it is a PDF.

## What happened

The frozen fetch step (`run2.py fetch`, commit 2415494) got 16 of the 20 reserve files. Four were not fetched, none of them because the file is gone or its host is not allowed:

- **T02 and T10.** The listed URL holds a space. curl refuses such a URL before asking for it ("URL rejected: Malformed input"). A browser sends the space as `%20`. This is a fault in the fetch code.
- **T03.** The connection broke three times with an HTTP/2 protocol error.
- **T15.** The connection was reset three times while it was being set up.

## What changes

One more attempt for these files only, by `webcopy/fetch_amendment1.py`. It asks for the same URL, on the same host, from the same container, with curl and the same User-Agent:

1. Characters that curl refuses in a URL are percent-encoded.
2. If every try ends in a connection error with no HTTP answer, three more tries are made over HTTP/1.1.

Nothing else is tried. The frozen rule against other routes stands: no scraping service, no cached copy, no search for a moved file. A file still not fetched is not tested. No frozen file is changed, and nothing after the fetch step is touched.

## How the result is reported

Two outcomes are worked out by the frozen rule, and both are reported:

- **As frozen:** the 16 files the frozen step fetched are tested and the other four are not.
- **As amended:** every file fetched by either attempt is tested.

If the two outcomes differ, Max decides which stands.

## Why this is not a repair

The freeze exists so that the converter cannot be tuned on the test files. The fetch step runs before any file is opened, and this change gives the converter nothing. It is written down and committed before the second attempt is made, so that it cannot be shaped by what the files hold.
