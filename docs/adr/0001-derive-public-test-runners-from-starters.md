# Derive public-test runners from starter archives

The extension derives a fixed public-test runner from the original downloaded starter archive and persists that runner in assignment metadata. Runner selection stays in extension code rather than accepting executable command text or capability metadata from the platform, preserving starter archive provenance and preventing platform data from becoming arbitrary local shell execution.

Live inspection of the editable assignment folder was rejected because students can add, rename, or delete tests after download. Supporting another course therefore requires an explicit detector and fixed command mapping in the extension; existing downloads remain usable but require redownload before Run Public Tests becomes available.
